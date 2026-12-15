<#
  RTM ENGLISH ACADEMY - local server (Windows PowerShell 5.1+, no install needed)

  - Serves the web app from .\public
  - Proxies AI services so API keys stay on this machine and never reach the browser:
      /api/tts            OpenAI Text-to-Speech          (AI reads)
      /api/stt            OpenAI or Azure Speech-to-Text (AI listens)
      /api/pronunciation  Azure Pronunciation Assessment (AI scores pronunciation from audio)
      /api/llm            Claude (Anthropic) or OpenAI   (AI understands, corrects, converses)
      /api/progress       learner progress (data\users\<id>.json)
  - Keys are read from .env on every request (edit .env, no restart needed).

  Run:  start.bat   (or)   powershell -ExecutionPolicy Bypass -File server.ps1
  NOTE: keep this file ASCII-only (Windows PowerShell 5.1 reads BOM-less files as ANSI).
#>
param([int]$Port = 0, [switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Net.Http

$Root    = Split-Path -Parent $MyInvocation.MyCommand.Path
$Public  = [IO.Path]::GetFullPath((Join-Path $Root 'public'))
$DataDir = Join-Path $Root 'data'
$UserDir = Join-Path $DataDir 'users'
$TtsDir  = Join-Path $DataDir 'tts-cache'
foreach ($d in @($DataDir, $UserDir, $TtsDir)) {
  if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d | Out-Null }
}

$Http = New-Object System.Net.Http.HttpClient
$Http.Timeout = [TimeSpan]::FromSeconds(30)

# ---------------------------------------------------------------- config
function Read-EnvFile {
  $cfg = @{}
  $path = Join-Path $Root '.env'
  if (Test-Path $path) {
    foreach ($line in [IO.File]::ReadAllLines($path)) {
      $t = $line.Trim()
      if ($t -eq '' -or $t.StartsWith('#')) { continue }
      $i = $t.IndexOf('=')
      if ($i -lt 1) { continue }
      $k = $t.Substring(0, $i).Trim()
      $v = $t.Substring($i + 1).Trim().Trim('"').Trim("'")
      $cfg[$k] = $v
    }
  }
  foreach ($k in @('OPENAI_API_KEY', 'ANTHROPIC_API_KEY', 'GEMINI_API_KEY', 'AZURE_SPEECH_KEY', 'AZURE_SPEECH_REGION')) {
    if (-not $cfg[$k]) {
      $ev = [Environment]::GetEnvironmentVariable($k)
      if ($ev) { $cfg[$k] = $ev }
    }
  }
  $defaults = @{
    PORT                = '8787'
    LLM_PROVIDER        = 'auto'
    ANTHROPIC_MODEL     = 'claude-opus-5-5'
    ANTHROPIC_EFFORT    = 'low'
    ANTHROPIC_FALLBACKS = 'default'
    OPENAI_LLM_MODEL    = 'gpt-4o-mini'
    OPENAI_TTS_MODEL    = 'gpt-4o-mini-tts'
    OPENAI_STT_MODEL    = 'gpt-4o-transcribe'
    GEMINI_MODEL        = 'gemini-3.1-flash-lite'
    GEMINI_FALLBACK_MODELS = 'gemini-3.5-flash-lite,gemini-flash-lite-latest'
  }
  foreach ($k in $defaults.Keys) {
    if (-not $cfg.ContainsKey($k) -or [string]::IsNullOrWhiteSpace($cfg[$k])) { $cfg[$k] = $defaults[$k] }
  }
  return $cfg
}

function Get-LlmProvider($cfg) {
  $p = ([string]$cfg.LLM_PROVIDER).ToLower()
  if ($p -eq 'anthropic' -and $cfg.ANTHROPIC_API_KEY) { return 'anthropic' }
  if ($p -eq 'openai' -and $cfg.OPENAI_API_KEY) { return 'openai' }
  if ($p -eq 'gemini' -and $cfg.GEMINI_API_KEY) { return 'gemini' }
  if ($p -eq 'auto') {
    if ($cfg.ANTHROPIC_API_KEY) { return 'anthropic' }
    if ($cfg.OPENAI_API_KEY) { return 'openai' }
    if ($cfg.GEMINI_API_KEY) { return 'gemini' }
  }
  return 'none'
}

# ---------------------------------------------------------------- http helpers
function Send-Bytes($ctx, [byte[]]$bytes, [string]$type, [int]$status = 200) {
  $res = $ctx.Response
  $res.StatusCode = $status
  $res.ContentType = $type
  $res.Headers.Add('X-Content-Type-Options', 'nosniff')
  $res.Headers.Add('Cache-Control', 'no-store')
  if ($null -eq $bytes) { $bytes = [byte[]]@() }
  $res.ContentLength64 = $bytes.Length
  if ($bytes.Length -gt 0) { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
  $res.OutputStream.Close()
}

function Send-Json($ctx, $obj, [int]$status = 200) {
  if ($obj -is [string]) { $json = $obj } else { $json = ConvertTo-Json -InputObject $obj -Depth 30 -Compress }
  Send-Bytes $ctx ([Text.Encoding]::UTF8.GetBytes($json)) 'application/json; charset=utf-8' $status
}

function Send-Error($ctx, [string]$message, [int]$status = 400) {
  Send-Json $ctx @{ error = $message } $status
}

function Read-Body($req) {
  $ms = New-Object IO.MemoryStream
  $req.InputStream.CopyTo($ms)
  return , $ms.ToArray()
}

function Invoke-Upstream([string]$Method, [string]$Url, [hashtable]$Headers, $Content, [int]$TimeoutSec = 0) {
  $m = New-Object System.Net.Http.HttpMethod -ArgumentList $Method
  $msg = New-Object System.Net.Http.HttpRequestMessage -ArgumentList $m, $Url
  if ($Headers) { foreach ($k in $Headers.Keys) { [void]$msg.Headers.TryAddWithoutValidation($k, [string]$Headers[$k]) } }
  if ($Content) { $msg.Content = $Content }
  if ($TimeoutSec -gt 0) {
    $cts = New-Object System.Threading.CancellationTokenSource -ArgumentList ([TimeSpan]::FromSeconds($TimeoutSec))
    $resp = $Http.SendAsync($msg, $cts.Token).GetAwaiter().GetResult()
  } else {
    $resp = $Http.SendAsync($msg).GetAwaiter().GetResult()
  }
  $bytes = $resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
  $ctype = ''
  if ($resp.Content.Headers.ContentType) { $ctype = $resp.Content.Headers.ContentType.ToString() }
  return [pscustomobject]@{
    Status = [int]$resp.StatusCode
    Bytes  = $bytes
    Type   = $ctype
    Text   = [Text.Encoding]::UTF8.GetString($bytes)
  }
}

function New-JsonContent($obj) {
  $json = ConvertTo-Json -InputObject $obj -Depth 30 -Compress
  return New-Object System.Net.Http.StringContent -ArgumentList $json, ([Text.Encoding]::UTF8), 'application/json'
}

function Send-UpstreamError($ctx, [string]$service, $r) {
  $detail = $r.Text
  if ($detail.Length -gt 600) { $detail = $detail.Substring(0, 600) }
  Write-Host ("  [{0}] upstream HTTP {1}: {2}" -f $service, $r.Status, $detail) -ForegroundColor Yellow
  Send-Json $ctx @{ error = "$service error (HTTP $($r.Status))"; detail = $detail } 502
}

function Get-Sha1([string]$s) {
  $sha = [Security.Cryptography.SHA1]::Create()
  $h = $sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($s))
  return (($h | ForEach-Object { $_.ToString('x2') }) -join '')
}

# ---------------------------------------------------------------- routes
function Invoke-StatusRoute($ctx, $cfg) {
  $llm = Get-LlmProvider $cfg
  $llmModel = ''
  if ($llm -eq 'anthropic') { $llmModel = $cfg.ANTHROPIC_MODEL }
  if ($llm -eq 'openai') { $llmModel = $cfg.OPENAI_LLM_MODEL }
  if ($llm -eq 'gemini') { $llmModel = $cfg.GEMINI_MODEL }
  Send-Json $ctx ([ordered]@{
      server   = $true
      openai   = [bool]$cfg.OPENAI_API_KEY
      azure    = [bool]($cfg.AZURE_SPEECH_KEY -and $cfg.AZURE_SPEECH_REGION)
      llm      = $llm
      llmModel = $llmModel
      ttsModel = $cfg.OPENAI_TTS_MODEL
      sttModel = $cfg.OPENAI_STT_MODEL
    })
}

function Invoke-TtsRoute($ctx, $cfg, [byte[]]$body) {
  if (-not $cfg.OPENAI_API_KEY) { Send-Error $ctx 'OPENAI_API_KEY is not configured' 503; return }
  $in = [Text.Encoding]::UTF8.GetString($body) | ConvertFrom-Json
  $text = [string]$in.text
  if ($text.Trim().Length -lt 1 -or $text.Length -gt 2000) { Send-Error $ctx 'text must be 1-2000 characters'; return }
  $voice = [string]$in.voice
  $allowed = @('alloy', 'ash', 'ballad', 'coral', 'echo', 'fable', 'nova', 'onyx', 'sage', 'shimmer', 'verse')
  if ($allowed -notcontains $voice) { $voice = 'coral' }
  $accent = 'us'
  if ([string]$in.accent -eq 'uk') { $accent = 'uk' }
  $model = $cfg.OPENAI_TTS_MODEL

  $file = Join-Path $TtsDir ((Get-Sha1 "$model|$voice|$accent|$text") + '.mp3')
  if (Test-Path $file) { Send-Bytes $ctx ([IO.File]::ReadAllBytes($file)) 'audio/mpeg'; return }

  $payload = [ordered]@{ model = $model; voice = $voice; input = $text; response_format = 'mp3' }
  if ($model -like 'gpt-4o*') {
    if ($accent -eq 'uk') {
      $payload.instructions = 'Speak in a clear, natural British English accent, like a friendly English teacher. Moderate, steady pace. Pronounce every word clearly.'
    } else {
      $payload.instructions = 'Speak in a clear, natural American English accent, like a friendly English teacher. Moderate, steady pace. Pronounce every word clearly.'
    }
  }
  $r = Invoke-Upstream 'POST' 'https://api.openai.com/v1/audio/speech' @{ Authorization = "Bearer $($cfg.OPENAI_API_KEY)" } (New-JsonContent $payload)
  if ($r.Status -ne 200) { Send-UpstreamError $ctx 'OpenAI TTS' $r; return }
  [IO.File]::WriteAllBytes($file, $r.Bytes)
  Send-Bytes $ctx $r.Bytes 'audio/mpeg'
}

function New-WavContent([byte[]]$bytes) {
  $c = New-Object System.Net.Http.ByteArrayContent -ArgumentList (, $bytes)
  [void]$c.Headers.TryAddWithoutValidation('Content-Type', 'audio/wav; codecs=audio/pcm; samplerate=16000')
  return $c
}

function Invoke-SttRoute($ctx, $cfg, [byte[]]$body) {
  $q = $ctx.Request.QueryString
  $provider = [string]$q['provider']
  if (-not $provider) {
    if ($cfg.OPENAI_API_KEY) { $provider = 'openai' } elseif ($cfg.AZURE_SPEECH_KEY) { $provider = 'azure' }
  }
  $lang = 'en-US'
  if ([string]$q['lang'] -eq 'en-GB') { $lang = 'en-GB' }
  if ($body.Length -lt 2000) { Send-Error $ctx 'No audio received (recording too short)'; return }
  if ($body.Length -gt 24MB) { Send-Error $ctx 'Recording too long (max ~12 minutes)'; return }

  if ($provider -eq 'openai' -and $cfg.OPENAI_API_KEY) {
    $mp = New-Object System.Net.Http.MultipartFormDataContent
    $fc = New-Object System.Net.Http.ByteArrayContent -ArgumentList (, $body)
    $fc.Headers.ContentType = [System.Net.Http.Headers.MediaTypeHeaderValue]::Parse('audio/wav')
    $mp.Add($fc, 'file', 'speech.wav')
    $mp.Add((New-Object System.Net.Http.StringContent -ArgumentList $cfg.OPENAI_STT_MODEL), 'model')
    $mp.Add((New-Object System.Net.Http.StringContent -ArgumentList 'en'), 'language')
    $mp.Add((New-Object System.Net.Http.StringContent -ArgumentList 'json'), 'response_format')
    $prompt = 'Verbatim transcript of a Vietnamese learner speaking English about sales and distribution. Keep every grammar mistake exactly as spoken. Do not correct, complete or improve the sentences.'
    $mp.Add((New-Object System.Net.Http.StringContent -ArgumentList $prompt), 'prompt')
    $r = Invoke-Upstream 'POST' 'https://api.openai.com/v1/audio/transcriptions' @{ Authorization = "Bearer $($cfg.OPENAI_API_KEY)" } $mp
    if ($r.Status -ne 200) { Send-UpstreamError $ctx 'OpenAI STT' $r; return }
    $j = $r.Text | ConvertFrom-Json
    Send-Json $ctx ([ordered]@{ text = [string]$j.text; provider = 'openai'; model = $cfg.OPENAI_STT_MODEL })
    return
  }
  if ($provider -eq 'azure' -and $cfg.AZURE_SPEECH_KEY -and $cfg.AZURE_SPEECH_REGION) {
    $url = "https://$($cfg.AZURE_SPEECH_REGION).stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=$lang&format=detailed"
    $r = Invoke-Upstream 'POST' $url @{ 'Ocp-Apim-Subscription-Key' = $cfg.AZURE_SPEECH_KEY; Accept = 'application/json' } (New-WavContent $body)
    if ($r.Status -ne 200) { Send-UpstreamError $ctx 'Azure STT' $r; return }
    $j = $r.Text | ConvertFrom-Json
    $text = ''
    if ($j.RecognitionStatus -eq 'Success') { $text = [string]$j.DisplayText }
    Send-Json $ctx ([ordered]@{ text = $text; provider = 'azure'; status = [string]$j.RecognitionStatus })
    return
  }
  Send-Error $ctx 'No server-side STT configured (OPENAI_API_KEY or AZURE_SPEECH_KEY)' 503
}

function Invoke-PronunciationRoute($ctx, $cfg, [byte[]]$body) {
  if (-not ($cfg.AZURE_SPEECH_KEY -and $cfg.AZURE_SPEECH_REGION)) { Send-Error $ctx 'AZURE_SPEECH_KEY / AZURE_SPEECH_REGION not configured' 503; return }
  if ($body.Length -lt 2000) { Send-Error $ctx 'No audio received (recording too short)'; return }
  if ($body.Length -gt 1100KB) { Send-Error $ctx 'Pronunciation assessment accepts up to ~30 seconds of audio'; return }
  $lang = 'en-US'
  if ([string]$ctx.Request.QueryString['lang'] -eq 'en-GB') { $lang = 'en-GB' }
  $ref = ''
  $refB64 = $ctx.Request.Headers['X-Reference-Text']
  if ($refB64) { $ref = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($refB64)) }

  $pa = [ordered]@{
    ReferenceText           = $ref
    GradingSystem           = 'HundredMark'
    Granularity             = 'Phoneme'
    Dimension               = 'Comprehensive'
    EnableMiscue            = $(if ($ref) { 'True' } else { 'False' })
    EnableProsodyAssessment = 'True'
  }
  if ($lang -eq 'en-US') { $pa.PhonemeAlphabet = 'IPA' }
  $paJson = ConvertTo-Json -InputObject $pa -Compress
  $paB64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($paJson))

  $url = "https://$($cfg.AZURE_SPEECH_REGION).stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=$lang&format=detailed"
  $headers = @{
    'Ocp-Apim-Subscription-Key' = $cfg.AZURE_SPEECH_KEY
    'Pronunciation-Assessment'  = $paB64
    Accept                      = 'application/json'
  }
  $r = Invoke-Upstream 'POST' $url $headers (New-WavContent $body)
  if ($r.Status -ne 200) { Send-UpstreamError $ctx 'Azure Pronunciation Assessment' $r; return }
  Send-Bytes $ctx $r.Bytes 'application/json; charset=utf-8'
}

function Invoke-LlmRoute($ctx, $cfg, [byte[]]$body) {
  $provider = Get-LlmProvider $cfg
  if ($provider -eq 'none') { Send-Error $ctx 'No LLM configured (ANTHROPIC_API_KEY, OPENAI_API_KEY or GEMINI_API_KEY)' 503; return }
  $in = [Text.Encoding]::UTF8.GetString($body) | ConvertFrom-Json
  $max = [int]$in.maxTokens
  if ($max -le 0 -or $max -gt 16000) { $max = 4000 }
  $system = [string]$in.system

  # normalise messages: roles user/assistant, alternate, start with user
  $msgs = New-Object System.Collections.ArrayList
  foreach ($m in @($in.messages)) {
    if ($null -eq $m) { continue }
    $role = 'user'
    if ([string]$m.role -eq 'assistant') { $role = 'assistant' }
    $content = [string]$m.content
    if ($content.Trim() -eq '') { $content = '(no answer)' }
    if ($msgs.Count -gt 0 -and $msgs[$msgs.Count - 1].role -eq $role) {
      $msgs[$msgs.Count - 1].content = $msgs[$msgs.Count - 1].content + "`n" + $content
    } else {
      [void]$msgs.Add([ordered]@{ role = $role; content = $content })
    }
  }
  if ($msgs.Count -eq 0) { Send-Error $ctx 'messages is empty'; return }
  if ($msgs[0].role -ne 'user') { $msgs.Insert(0, [ordered]@{ role = 'user'; content = '(start)' }) }
  if ($msgs[$msgs.Count - 1].role -ne 'user') { [void]$msgs.Add([ordered]@{ role = 'user'; content = '(continue)' }) }

  if ($provider -eq 'anthropic') {
    $effort = [string]$in.effort
    if (@('low', 'medium', 'high') -notcontains $effort) { $effort = $cfg.ANTHROPIC_EFFORT }
    $payload = [ordered]@{
      model         = $cfg.ANTHROPIC_MODEL
      max_tokens    = $max
      system        = $system
      messages      = $msgs.ToArray()
      output_config = @{ effort = $effort }
    }
    $headers = @{ 'x-api-key' = $cfg.ANTHROPIC_API_KEY; 'anthropic-version' = '2023-06-01' }
    if ($cfg.ANTHROPIC_FALLBACKS -and $cfg.ANTHROPIC_FALLBACKS -ne 'none') {
      $payload.fallbacks = $cfg.ANTHROPIC_FALLBACKS
      $headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'
    }
    $r = Invoke-Upstream 'POST' 'https://api.anthropic.com/v1/messages' $headers (New-JsonContent $payload)
    if ($r.Status -ne 200) { Send-UpstreamError $ctx 'Claude API' $r; return }
    $j = $r.Text | ConvertFrom-Json
    if ($j.stop_reason -eq 'refusal') { Send-Error $ctx 'The model declined this request.' 422; return }
    $text = (@($j.content) | Where-Object { $_.type -eq 'text' } | ForEach-Object { [string]$_.text }) -join ''
    Send-Json $ctx ([ordered]@{ text = $text; provider = 'anthropic'; model = [string]$j.model; stop = [string]$j.stop_reason })
    return
  }

  if ($provider -eq 'gemini') {
    $contents = New-Object System.Collections.ArrayList
    foreach ($m in $msgs) {
      $gRole = 'user'
      if ($m.role -eq 'assistant') { $gRole = 'model' }
      [void]$contents.Add([ordered]@{ role = $gRole; parts = @(@{ text = $m.content }) })
    }
    $gen = [ordered]@{ maxOutputTokens = $max }
    if ($in.json) { $gen.responseMimeType = 'application/json' }
    $payload = [ordered]@{ contents = $contents.ToArray(); generationConfig = $gen }
    if ($system) { $payload.systemInstruction = @{ parts = @(@{ text = $system }) } }
    # free tier is often overloaded (503/429/timeout): try the main model, then fallbacks
    $models = @($cfg.GEMINI_MODEL) + @(([string]$cfg.GEMINI_FALLBACK_MODELS).Split(',') | ForEach-Object { $_.Trim() } | Where-Object { $_ -and $_ -ne $cfg.GEMINI_MODEL })
    $r = $null; $usedModel = ''
    foreach ($gm in $models) {
      $url = "https://generativelanguage.googleapis.com/v1beta/models/${gm}:generateContent"
      try { $r = Invoke-Upstream 'POST' $url @{ 'x-goog-api-key' = $cfg.GEMINI_API_KEY } (New-JsonContent $payload) 12 }
      catch { $r = [pscustomobject]@{ Status = 504; Text = "timeout: $($_.Exception.Message)" } }
      $usedModel = $gm
      if ($r.Status -eq 200) { break }
      Write-Host ("  [Gemini] {0} -> HTTP {1}, trying next model" -f $gm, $r.Status) -ForegroundColor Yellow
      if (@(429, 500, 503, 504, 404) -notcontains $r.Status) { break }
    }
    if ($r.Status -ne 200) { Send-UpstreamError $ctx 'Gemini API' $r; return }
    $j = $r.Text | ConvertFrom-Json
    $cand = @($j.candidates)[0]
    if ($null -eq $cand) { Send-Error $ctx 'Gemini returned no answer (blocked or empty).' 422; return }
    $text = (@($cand.content.parts) | Where-Object { $_.text -and -not $_.thought } | ForEach-Object { [string]$_.text }) -join ''
    Send-Json $ctx ([ordered]@{ text = $text; provider = 'gemini'; model = $usedModel })
    return
  }

  # OpenAI
  $oMsgs = New-Object System.Collections.ArrayList
  if ($system) { [void]$oMsgs.Add([ordered]@{ role = 'system'; content = $system }) }
  foreach ($m in $msgs) { [void]$oMsgs.Add($m) }
  $payload = [ordered]@{ model = $cfg.OPENAI_LLM_MODEL; messages = $oMsgs.ToArray(); max_completion_tokens = $max }
  if ($in.json) { $payload.response_format = @{ type = 'json_object' } }
  $r = Invoke-Upstream 'POST' 'https://api.openai.com/v1/chat/completions' @{ Authorization = "Bearer $($cfg.OPENAI_API_KEY)" } (New-JsonContent $payload)
  if ($r.Status -ne 200) { Send-UpstreamError $ctx 'OpenAI LLM' $r; return }
  $j = $r.Text | ConvertFrom-Json
  Send-Json $ctx ([ordered]@{ text = [string]$j.choices[0].message.content; provider = 'openai'; model = [string]$j.model })
}

function Get-UserFile([string]$user) {
  if (-not $user) { $user = 'default' }
  $safe = ($user.ToLower() -replace '[^a-z0-9_-]', '')
  if ($safe.Length -lt 1 -or $safe.Length -gt 40) { $safe = 'default' }
  return Join-Path $UserDir "$safe.json"
}

function Invoke-ProgressRoute($ctx, [byte[]]$body) {
  $file = Get-UserFile ([string]$ctx.Request.QueryString['user'])
  if ($ctx.Request.HttpMethod -eq 'GET') {
    if (Test-Path $file) { Send-Bytes $ctx ([IO.File]::ReadAllBytes($file)) 'application/json; charset=utf-8' }
    else { Send-Json $ctx '{}' }
    return
  }
  if ($body.Length -gt 8MB) { Send-Error $ctx 'progress too large' 413; return }
  $text = [Text.Encoding]::UTF8.GetString($body).Trim()
  if (-not $text.StartsWith('{')) { Send-Error $ctx 'progress must be a JSON object'; return }
  $tmp = "$file.tmp"
  [IO.File]::WriteAllBytes($tmp, $body)
  if (Test-Path $file) { Remove-Item $file -Force }
  Move-Item $tmp $file
  Send-Json $ctx @{ ok = $true }
}

$Mime = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'application/javascript; charset=utf-8'
  '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
  '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.ico' = 'image/x-icon'
  '.webmanifest' = 'application/manifest+json'; '.mp3' = 'audio/mpeg'; '.md' = 'text/plain; charset=utf-8'
}

function Invoke-StaticRoute($ctx) {
  $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
  if ($rel -eq '') { $rel = 'index.html' }
  $full = [IO.Path]::GetFullPath((Join-Path $Public $rel))
  if (-not $full.StartsWith($Public, [StringComparison]::OrdinalIgnoreCase)) { Send-Error $ctx 'forbidden' 403; return }
  if (-not (Test-Path $full -PathType Leaf)) { Send-Error $ctx 'not found' 404; return }
  $ext = [IO.Path]::GetExtension($full).ToLower()
  $type = $Mime[$ext]
  if (-not $type) { $type = 'application/octet-stream' }
  Send-Bytes $ctx ([IO.File]::ReadAllBytes($full)) $type
}

function Invoke-Route($ctx) {
  $req = $ctx.Request
  $path = $req.Url.AbsolutePath
  $method = $req.HttpMethod
  if (-not $path.StartsWith('/api/')) { Invoke-StaticRoute $ctx; return }

  # Only this app (same origin) may use the API proxy - protects your API keys from other websites.
  $origin = $req.Headers['Origin']
  if ($origin -and $origin -ne "http://localhost:$Port" -and $origin -ne "http://127.0.0.1:$Port") { Send-Error $ctx 'origin not allowed' 403; return }
  $hostHdr = [string]$req.Headers['Host']
  if ($hostHdr -ne "localhost:$Port" -and $hostHdr -ne "127.0.0.1:$Port") { Send-Error $ctx 'host not allowed' 403; return }

  $cfg = Read-EnvFile
  $body = [byte[]]@()
  if ($method -eq 'POST') { $body = Read-Body $req }

  if ($path -eq '/api/status' -and $method -eq 'GET') { Invoke-StatusRoute $ctx $cfg; return }
  if ($path -eq '/api/tts' -and $method -eq 'POST') { Invoke-TtsRoute $ctx $cfg $body; return }
  if ($path -eq '/api/stt' -and $method -eq 'POST') { Invoke-SttRoute $ctx $cfg $body; return }
  if ($path -eq '/api/pronunciation' -and $method -eq 'POST') { Invoke-PronunciationRoute $ctx $cfg $body; return }
  if ($path -eq '/api/llm' -and $method -eq 'POST') { Invoke-LlmRoute $ctx $cfg $body; return }
  if ($path -eq '/api/progress' -and ($method -eq 'GET' -or $method -eq 'POST')) { Invoke-ProgressRoute $ctx $body; return }
  Send-Error $ctx 'unknown endpoint' 404
}

# ---------------------------------------------------------------- main
$cfg0 = Read-EnvFile
if ($Port -eq 0) { $Port = [int]$cfg0.PORT }
$prefix = "http://localhost:${Port}/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
try { $listener.Start() }
catch {
  Write-Host "Cannot open port ${Port}: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host "Try another port: powershell -ExecutionPolicy Bypass -File server.ps1 -Port 8790"
  exit 1
}

function Show-Flag([string]$name, [bool]$ok) {
  if ($ok) { Write-Host ("  [OK]   {0}" -f $name) -ForegroundColor Green }
  else { Write-Host ("  [--]   {0}  (not configured)" -f $name) -ForegroundColor DarkYellow }
}
Write-Host ''
Write-Host '  RTM ENGLISH ACADEMY  -  Listen. Speak. Practice. Improve.' -ForegroundColor Cyan
Write-Host "  App: $prefix" -ForegroundColor Cyan
Show-Flag 'OpenAI (TTS + STT)' ([bool]$cfg0.OPENAI_API_KEY)
Show-Flag 'Azure Speech (Pronunciation Assessment)' ([bool]($cfg0.AZURE_SPEECH_KEY -and $cfg0.AZURE_SPEECH_REGION))
Show-Flag ("LLM: " + (Get-LlmProvider $cfg0)) ((Get-LlmProvider $cfg0) -ne 'none')
Write-Host '  Keys are read from .env (never sent to the browser). Ctrl+C to stop.'
Write-Host ''
if (-not $NoBrowser) { Start-Process $prefix }

try {
  while ($listener.IsListening) {
    $task = $listener.GetContextAsync()
    while (-not $task.AsyncWaitHandle.WaitOne(300)) { }
    $ctx = $task.GetAwaiter().GetResult()
    $t0 = Get-Date
    try {
      Invoke-Route $ctx
    } catch {
      Write-Host ("  ERROR {0}: {1}" -f $ctx.Request.Url.AbsolutePath, $_.Exception.Message) -ForegroundColor Red
      try { Send-Error $ctx $_.Exception.Message 500 } catch { }
    }
    if ($ctx.Request.Url.AbsolutePath.StartsWith('/api/') -and $ctx.Request.Url.AbsolutePath -ne '/api/progress') {
      Write-Host ("  {0} {1}  {2} ms" -f $ctx.Request.HttpMethod, $ctx.Request.Url.AbsolutePath, [int]((Get-Date) - $t0).TotalMilliseconds) -ForegroundColor DarkGray
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
