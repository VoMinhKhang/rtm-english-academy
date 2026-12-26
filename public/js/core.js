// RTM ENGLISH ACADEMY - core services
// Tách bạch 4 chức năng AI:  TTS (AI đọc) · STT (AI nghe) · LLM (AI hiểu & sửa lỗi) · Speech Assessment (AI chấm phát âm)

import { WORD_IPA } from './content.js';

// ============================================================ settings & status
const LS_SETTINGS = 'rea.settings.v1';
export const DEFAULT_SETTINGS = {
  name: '', userId: 'default', level: 'beginner',
  accent: 'us', gender: 'female', speed: 1,
  ttsProvider: 'auto', sttProvider: 'auto', useLLM: true, usePron: true,
  autoReadCorrection: true, showIPA: true, showVI: true,
  geminiKey: '', // chỉ dùng cho bản online (không có server): lưu trên thiết bị này
};

/** Bản online (GitHub Pages, điện thoại): không có server PowerShell */
export const HOSTED = !['localhost', '127.0.0.1'].includes(location.hostname);
export const IS_MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const GEMINI_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest'];

export const app = {
  settings: { ...DEFAULT_SETTINGS, ...safeParse(localStorage.getItem(LS_SETTINGS), {}) },
  status: { server: false, openai: false, azure: false, llm: 'none' },
  progress: null,
};

export function saveSettings() { localStorage.setItem(LS_SETTINGS, JSON.stringify(app.settings)); }

export function safeParse(s, fallback) { try { return s ? JSON.parse(s) : fallback; } catch { return fallback; } }
export function today(d = new Date()) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
/** 'YYYY-MM-DD' hoặc ISO -> dd/mm/yyyy theo giờ máy */
export function fmtDate(v) {
  if (!v) return '';
  const [y, m, d] = (v.length > 10 ? today(new Date(v)) : v).split('-');
  return `${d}/${m}/${y}`;
}
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function loadStatus() {
  app.status = { server: false, openai: false, azure: false, llm: 'none' };
  if (!HOSTED) {
    try {
      const r = await fetch('/api/status', { cache: 'no-store' });
      app.status = { ...(await r.json()), server: true };
    } catch { /* server chưa chạy */ }
  }
  // không có server: dùng Gemini trực tiếp nếu người học đã dán key trên thiết bị này
  if (!app.status.server && app.settings.geminiKey) { app.status.llm = 'gemini'; app.status.llmModel = GEMINI_MODELS[0] + ' (trực tiếp)'; }
  return app.status;
}

export const caps = {
  tts() {
    const p = app.settings.ttsProvider;
    if (p === 'browser') return 'browser';
    if (app.status.openai && (p === 'auto' || p === 'openai')) return 'openai';
    return 'speechSynthesis' in window ? 'browser' : 'none';
  },
  stt() {
    const p = app.settings.sttProvider;
    const browser = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    if (p === 'openai' && app.status.openai) return 'openai';
    if (p === 'azure' && app.status.azure) return 'azure';
    if (p === 'browser') return browser ? 'browser' : 'none';
    if (p === 'auto') {
      if (app.status.openai) return 'openai';
      if (app.status.azure) return 'azure';
      if (browser) return 'browser';
    }
    return 'none';
  },
  llm() { return app.settings.useLLM && app.status.llm && app.status.llm !== 'none'; },
  pron() { return app.settings.usePron && app.status.azure; },
  mic() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); },
};

export const LABEL = {
  tts: { openai: 'OpenAI TTS', browser: 'Giọng trình duyệt (Web Speech)', none: 'Không có' },
  stt: { openai: 'OpenAI Speech-to-Text', azure: 'Azure Speech-to-Text', browser: 'Nhận diện của trình duyệt', none: 'Chưa có' },
};

// ============================================================ activity indicator (Loading / Recording / Processing / Speaking)
const activityListeners = new Set();
export function onActivity(fn) { activityListeners.add(fn); return () => activityListeners.delete(fn); }
export function setActivity(state, label = '') { activityListeners.forEach(fn => fn(state, label)); }

export function toast(msg, type = 'info', ms = 4200) {
  const host = document.getElementById('toasts');
  if (!host) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

async function apiError(r) {
  let msg = `HTTP ${r.status}`;
  try { const j = await r.json(); msg = j.error || msg; if (j.detail) console.warn(j.detail); } catch { }
  return new Error(msg);
}

// ============================================================ TTS – AI đọc
const OPENAI_VOICES = { us: { female: 'coral', male: 'ash' }, uk: { female: 'fable', male: 'onyx' } };
const ALT_VOICES = { female: 'sage', male: 'echo' };

function pickBrowserVoice(role) {
  const voices = speechSynthesis.getVoices();
  const lang = app.settings.accent === 'uk' ? 'en-GB' : 'en-US';
  let pool = voices.filter(v => v.lang.replace('_', '-').startsWith(lang));
  if (!pool.length) pool = voices.filter(v => v.lang.startsWith('en'));
  if (!pool.length) return null;
  const female = /female|zira|aria|jenny|samantha|susan|hazel|libby|sonia|michelle|ava|emma|karen|moira|tessa|google us english|google uk english female/i;
  const male = /male|david|guy|mark|ryan|george|daniel|alex|fred|christopher|eric|roger|thomas|google uk english male/i;
  let want = app.settings.gender;
  if (role === 'B') want = want === 'female' ? 'male' : 'female';
  const byGender = pool.filter(v => (want === 'female' ? female : male).test(v.name) && !(want === 'female' && /\bmale\b/i.test(v.name) && !/female/i.test(v.name)));
  const natural = byGender.find(v => /natural|online/i.test(v.name)) || byGender[0];
  return natural || pool[role === 'B' ? Math.min(1, pool.length - 1) : 0];
}
if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); }

function wordOffsets(text) {
  const out = []; const re = /\S+/g; let m;
  while ((m = re.exec(text))) out.push({ start: m.index, end: m.index + m[0].length, w: m[0] });
  return out;
}

export const Speaker = {
  audio: new Audio(),
  cache: new Map(),
  token: 0,
  playing: false,

  stop() {
    this.token++;
    try { this.audio.pause(); } catch { }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (this.playing) { this.playing = false; setActivity('idle'); }
  },

  /** Đọc một đoạn tiếng Anh. Trả về Promise khi đọc xong (hoặc bị dừng). */
  async speak(text, { rate, onWord, role = 'A' } = {}) {
    text = String(text || '').trim();
    if (!text) return;
    this.stop();
    const token = ++this.token;
    rate = rate || app.settings.speed || 1;
    const mode = caps.tts();
    if (mode === 'none') { toast('Trình duyệt không hỗ trợ đọc và chưa cấu hình OpenAI TTS.', 'error'); return; }
    this.playing = true;
    setActivity('loading', 'Đang tải giọng đọc…');
    try {
      if (mode === 'openai') {
        try { await this._speakOpenAI(text, rate, onWord, role, token); return; }
        catch (e) {
          if (token !== this.token) return;
          console.warn(e);
          toast(`OpenAI TTS lỗi (${e.message}). Chuyển sang giọng trình duyệt.`, 'warn');
        }
      }
      await this._speakBrowser(text, rate, onWord, role, token);
    } finally {
      if (token === this.token) { this.playing = false; setActivity('idle'); onWord && onWord(-1); }
    }
  },

  async _speakOpenAI(text, rate, onWord, role, token) {
    const g = app.settings.gender;
    const voice = role === 'B' ? ALT_VOICES[g === 'female' ? 'male' : 'female'] : OPENAI_VOICES[app.settings.accent][g];
    const key = `${voice}|${app.settings.accent}|${text}`;
    let url = this.cache.get(key);
    if (!url) {
      const r = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voice, accent: app.settings.accent }) });
      if (!r.ok) throw await apiError(r);
      url = URL.createObjectURL(await r.blob());
      this.cache.set(key, url);
    }
    if (token !== this.token) return;
    const a = this.audio;
    a.src = url;
    a.playbackRate = rate;
    a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true;
    const offs = wordOffsets(text);
    const total = text.length;
    await new Promise((resolve, reject) => {
      const done = () => { cleanup(); resolve(); };
      const fail = () => { cleanup(); reject(new Error('audio playback failed')); };
      const tick = () => {
        if (!onWord || !a.duration) return;
        // vị trí ước lượng theo độ dài ký tự (OpenAI TTS không trả mốc thời gian từng từ)
        const pos = (a.currentTime / a.duration) * total;
        const i = offs.findIndex(o => pos <= o.end + 1);
        onWord(i);
      };
      const watch = setInterval(() => { if (token !== this.token) done(); }, 150);
      const cleanup = () => { clearInterval(watch); a.removeEventListener('ended', done); a.removeEventListener('error', fail); a.removeEventListener('timeupdate', tick); };
      a.addEventListener('ended', done);
      a.addEventListener('error', fail);
      a.addEventListener('timeupdate', tick);
      setActivity('speaking', 'AI đang đọc…');
      a.play().catch(err => { cleanup(); reject(err); });
    });
  },

  _speakBrowser(text, rate, onWord, role, token) {
    return new Promise(resolve => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = app.settings.accent === 'uk' ? 'en-GB' : 'en-US';
      const v = pickBrowserVoice(role);
      if (v) u.voice = v;
      u.rate = Math.max(0.5, Math.min(1.6, rate * 0.95));
      const offs = wordOffsets(text);
      u.onboundary = e => { if (onWord && e.name !== 'sentence') onWord(offs.findIndex(o => e.charIndex >= o.start && e.charIndex < o.end)); };
      u.onstart = () => setActivity('speaking', 'AI đang đọc…');
      // an toàn: một số trình duyệt không phát sự kiện "end" → tự kết thúc sau thời lượng ước tính
      const maxMs = 4000 + (text.length * 110) / u.rate;
      const t0 = Date.now();
      const watch = setInterval(() => { if (token !== this.token || Date.now() - t0 > maxMs) { clearInterval(watch); resolve(); } }, 200);
      u.onend = u.onerror = () => { clearInterval(watch); resolve(); };
      speechSynthesis.speak(u);
    });
  },
};

// ============================================================ Recorder – thu âm thật bằng microphone (WAV 16 kHz mono)
export class Recorder {
  async start({ onLevel } = {}) {
    if (!caps.mic()) throw new Error('Trình duyệt không hỗ trợ microphone (cần Chrome/Edge và mở qua http://localhost).');
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    this.source = this.ctx.createMediaStreamSource(this.stream);
    this.proc = this.ctx.createScriptProcessor(4096, 1, 1);
    this.chunks = [];
    this.proc.onaudioprocess = e => {
      const d = e.inputBuffer.getChannelData(0);
      this.chunks.push(new Float32Array(d));
      if (onLevel) { let s = 0; for (let i = 0; i < d.length; i += 8) s += d[i] * d[i]; onLevel(Math.min(1, Math.sqrt(s / (d.length / 8)) * 4)); }
    };
    this.source.connect(this.proc);
    this.proc.connect(this.ctx.destination);
    this.t0 = performance.now();
    setActivity('recording', 'Đang ghi âm…');
  }

  async stop() {
    const rate = this.ctx.sampleRate;
    try { this.source.disconnect(); this.proc.disconnect(); } catch { }
    this.stream.getTracks().forEach(t => t.stop());
    await this.ctx.close();
    setActivity('idle');
    const len = this.chunks.reduce((n, c) => n + c.length, 0);
    const all = new Float32Array(len); let o = 0;
    for (const c of this.chunks) { all.set(c, o); o += c.length; }
    const pcm = downsample(all, rate, 16000);
    const blob = encodeWav(pcm, 16000);
    return { blob, url: URL.createObjectURL(blob), seconds: pcm.length / 16000, peak: peakOf(pcm) };
  }

  cancel() {
    try { this.source.disconnect(); this.proc.disconnect(); } catch { }
    try { this.stream.getTracks().forEach(t => t.stop()); this.ctx.close(); } catch { }
    setActivity('idle');
  }
}

function peakOf(a) { let p = 0; for (let i = 0; i < a.length; i += 4) p = Math.max(p, Math.abs(a[i])); return p; }

function downsample(buf, from, to) {
  if (from === to) return buf;
  const ratio = from / to; const n = Math.floor(buf.length / ratio); const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const s = Math.floor(i * ratio), e = Math.min(buf.length, Math.floor((i + 1) * ratio));
    let sum = 0; for (let j = s; j < e; j++) sum += buf[j];
    out[i] = sum / Math.max(1, e - s);
  }
  return out;
}

function encodeWav(samples, rate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2); const v = new DataView(buffer);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, samples.length * 2, true);
  let o = 44;
  for (let i = 0; i < samples.length; i++, o += 2) { const s = Math.max(-1, Math.min(1, samples[i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  return new Blob([v], { type: 'audio/wav' });
}

// ============================================================ STT – AI nghe
/** Nhận diện của trình duyệt chạy song song khi ghi âm (chỉ dùng khi chưa có STT phía server). */
export function createBrowserRecognizer(onInterim) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.lang = app.settings.accent === 'uk' ? 'en-GB' : 'en-US';
  r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
  let finalText = ''; let ended = false; let resolveEnd;
  const endP = new Promise(res => (resolveEnd = res));
  r.onresult = e => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) finalText += (finalText ? ' ' : '') + t.trim(); else interim += t;
    }
    onInterim && onInterim((finalText + ' ' + interim).trim());
  };
  r.onerror = e => { console.warn('SpeechRecognition', e.error); if (e.error === 'not-allowed') toast('Trình duyệt chặn nhận diện giọng nói.', 'error'); };
  r.onend = () => { ended = true; resolveEnd(); };
  return {
    start() { try { r.start(); } catch (e) { console.warn(e); } },
    async stop() { if (!ended) { try { r.stop(); } catch { } } await Promise.race([endP, new Promise(res => setTimeout(res, 2500))]); return finalText.trim(); },
  };
}

export async function transcribe(blob, browserText) {
  const mode = caps.stt();
  if (mode === 'openai' || mode === 'azure') {
    setActivity('processing', 'AI đang nghe & nhận diện…');
    try {
      const lang = app.settings.accent === 'uk' ? 'en-GB' : 'en-US';
      const r = await fetch(`/api/stt?provider=${mode}&lang=${lang}`, { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: blob });
      if (!r.ok) throw await apiError(r);
      const j = await r.json();
      return { text: (j.text || '').trim(), source: mode };
    } finally { setActivity('idle'); }
  }
  if (mode === 'browser') return { text: (browserText || '').trim(), source: 'browser' };
  throw new Error('Chưa có Speech-to-Text: cấu hình OPENAI_API_KEY / AZURE_SPEECH_KEY hoặc dùng Chrome/Edge.');
}

// ============================================================ Speech Assessment – AI chấm phát âm (Azure)
export async function assessPronunciation(blob, referenceText) {
  if (!caps.pron()) return null;
  setActivity('processing', 'Azure đang chấm phát âm…');
  try {
    const lang = app.settings.accent === 'uk' ? 'en-GB' : 'en-US';
    const ref = btoa(unescape(encodeURIComponent(referenceText || '')));
    const r = await fetch(`/api/pronunciation?lang=${lang}`, { method: 'POST', headers: { 'Content-Type': 'audio/wav', 'X-Reference-Text': ref }, body: blob });
    if (!r.ok) throw await apiError(r);
    return normalizeAzure(await r.json());
  } finally { setActivity('idle'); }
}

export function normalizeAzure(j) {
  if (!j || j.RecognitionStatus !== 'Success') return { ok: false, status: j?.RecognitionStatus || 'Unknown' };
  const nb = (j.NBest || [])[0];
  if (!nb) return { ok: false, status: 'NoResult' };
  const pa = nb.PronunciationAssessment || nb;
  const words = (nb.Words || []).map(w => {
    const wp = w.PronunciationAssessment || w;
    const pros = wp.Feedback?.Prosody;
    const prosodyErrors = [
      ...(pros?.Break?.ErrorTypes || []), ...(pros?.Intonation?.ErrorTypes || []),
    ].filter(e => e && e !== 'None');
    return {
      word: w.Word, accuracy: wp.AccuracyScore, errorType: wp.ErrorType || 'None', prosodyErrors,
      phonemes: (w.Phonemes || []).map(p => ({ ph: p.Phoneme, acc: (p.PronunciationAssessment || p).AccuracyScore })),
    };
  });
  return {
    ok: true, recognized: j.DisplayText || nb.Display || '',
    accuracy: pa.AccuracyScore, fluency: pa.FluencyScore, completeness: pa.CompletenessScore,
    prosody: pa.ProsodyScore, pron: pa.PronScore, words,
  };
}

const PRON_EXPLAIN = {
  Mispronunciation: 'Phát âm chưa chuẩn. Nghe mẫu từng từ, chú ý các âm có điểm thấp rồi đọc lại chậm.',
  Omission: 'Bị bỏ sót khi nói (công cụ không nghe thấy từ này).',
  Insertion: 'Có từ/âm thừa không có trong câu mẫu.',
  UnexpectedBreak: 'Ngắt nghỉ không đúng chỗ trước từ này – hãy nói liền mạch hơn.',
  MissingBreak: 'Thiếu ngắt nghỉ – hãy dừng nhẹ ở dấu phẩy / cuối cụm.',
  Monotone: 'Giọng đều đều – hãy lên/xuống giọng tự nhiên hơn.',
};

export function pronIssues(p) {
  if (!p || !p.ok) return [];
  return p.words
    .filter(w => (w.errorType && w.errorType !== 'None') || (typeof w.accuracy === 'number' && w.accuracy < 80) || w.prosodyErrors.length)
    .map(w => {
      const type = w.errorType !== 'None' ? w.errorType : (w.prosodyErrors[0] || 'Mispronunciation');
      const weak = w.phonemes.filter(ph => typeof ph.acc === 'number' && ph.acc < 70).map(ph => ph.ph);
      return {
        word: w.word, accuracy: w.accuracy, type,
        ipa: WORD_IPA[String(w.word).toLowerCase()] || '',
        weakPhonemes: weak,
        explanation: PRON_EXPLAIN[type] || PRON_EXPLAIN.Mispronunciation,
      };
    });
}

// ============================================================ LLM – AI hiểu & sửa lỗi
/** Gọi Gemini thẳng từ trình duyệt (bản online). Key chỉ gửi tới Google. */
async function geminiDirect(system, messages, { json, maxTokens }) {
  const contents = [];
  for (const m of messages) {
    const role = m.role === 'assistant' ? 'model' : 'user';
    const text = String(m.content || '').trim() || '(no answer)';
    if (contents.length && contents[contents.length - 1].role === role) contents[contents.length - 1].parts[0].text += '\n' + text;
    else contents.push({ role, parts: [{ text }] });
  }
  if (!contents.length || contents[0].role !== 'user') contents.unshift({ role: 'user', parts: [{ text: '(start)' }] });
  if (contents[contents.length - 1].role !== 'user') contents.push({ role: 'user', parts: [{ text: '(continue)' }] });
  const body = { contents, generationConfig: { maxOutputTokens: maxTokens, ...(json ? { responseMimeType: 'application/json' } : {}) } };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  let lastErr = 'Gemini error';
  for (const model of GEMINI_MODELS) {
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': app.settings.geminiKey },
        body: JSON.stringify(body), signal: ctrl.signal,
      });
      if (r.ok) {
        const j = await r.json();
        const parts = j.candidates?.[0]?.content?.parts || [];
        const text = parts.filter(p => p.text && !p.thought).map(p => p.text).join('');
        if (!text) throw new Error('Gemini không trả lời (bị chặn hoặc rỗng)');
        return text;
      }
      lastErr = `Gemini HTTP ${r.status}`;
      if (r.status === 400 || r.status === 403) throw new Error(`${lastErr}: API key không hợp lệ hoặc chưa được phép`);
      if (![404, 429, 500, 503].includes(r.status)) throw new Error(lastErr);
    } catch (e) {
      if (e.name !== 'AbortError') throw e;
      lastErr = 'Gemini quá thời gian chờ';
    } finally { clearTimeout(timer); }
  }
  throw new Error(`${lastErr} (gói miễn phí đang quá tải, thử lại sau)`);
}

export async function llm(system, messages, { json = true, maxTokens = 3000, effort } = {}) {
  setActivity('processing', 'AI đang phân tích…');
  try {
    let text;
    if (app.status.server) {
      const r = await fetch('/api/llm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ system, messages, json, maxTokens, effort }) });
      if (!r.ok) throw await apiError(r);
      text = (await r.json()).text;
    } else if (app.settings.geminiKey) {
      text = await geminiDirect(system, messages, { json, maxTokens });
    } else throw new Error('Chưa cấu hình LLM');
    if (!json) return text;
    const parsed = extractJson(text);
    if (!parsed) throw new Error('AI trả về dữ liệu không đúng định dạng JSON');
    return parsed;
  } finally { setActivity('idle'); }
}

export function extractJson(text) {
  if (!text) return null;
  const t = text.replace(/```json|```/g, '');
  const s = t.indexOf('{'), e = t.lastIndexOf('}');
  if (s < 0 || e <= s) return null;
  try { return JSON.parse(t.slice(s, e + 1)); } catch { return null; }
}

export const ERROR_TYPES = ['Grammar Mistake', 'Wrong Vocabulary', 'Incorrect Sentence Structure', 'Pronunciation Issue', 'Unnatural Expression'];

const ANALYZE_SYSTEM = `You are a patient English tutor for Vietnamese professionals working in Route to Market (RTM), sales and distribution.
You receive TEXT produced by speech recognition of what the learner said. You cannot hear audio.
Rules:
- Never report pronunciation problems. Pronunciation is assessed separately by an audio tool. Do not use the type "Pronunciation Issue".
- Error "type" must be exactly one of: "Grammar Mistake", "Wrong Vocabulary", "Incorrect Sentence Structure", "Unnatural Expression".
- Explanations in Vietnamese, short and clear for a beginner (1-2 sentences each). Keep RTM terms in English (outlet, distributor, SR, coverage...).
- If a TARGET sentence is given, the learner tried to repeat it: corrected = the target sentence (unless the learner said a correct alternative). Report each meaningful difference as an error.
- If there is no target, correct the learner's own sentence, keeping their meaning.
- If the sentence is already correct, return errors: [] and is_correct: true.
- "simple", "natural", "professional": three ways to say the learner's intended meaning (simple English / natural spoken English / professional business English).
Return ONLY a JSON object:
{"is_correct": boolean, "corrected": string, "errors": [{"type": string, "wrong": string, "right": string, "explanation_vi": string}], "simple": string, "natural": string, "professional": string, "feedback_vi": string}`;

export async function analyzeText({ target, said, context }) {
  const diff = target ? wordDiff(target, said) : null;
  const rules = applyRules(said);
  if (caps.llm()) {
    try {
      const user = [target ? `TARGET sentence: "${target}"` : 'No target sentence (free speaking).', `LEARNER said (speech recognition): "${said}"`, context ? `Context: ${context}` : ''].filter(Boolean).join('\n');
      const j = await llm(ANALYZE_SYSTEM, [{ role: 'user', content: user }], { maxTokens: 2500 });
      const errors = (j.errors || []).filter(e => e && e.type !== 'Pronunciation Issue').map(e => ({
        type: ERROR_TYPES.includes(e.type) ? e.type : 'Grammar Mistake', wrong: e.wrong || '', right: e.right || '', explanation: e.explanation_vi || e.explanation || '',
      }));
      return {
        source: 'llm', said, target, diff, isCorrect: !!j.is_correct && errors.length === 0,
        corrected: j.corrected || target || said, errors,
        versions: { simple: j.simple || '', natural: j.natural || '', professional: j.professional || '' },
        feedback: j.feedback_vi || '',
      };
    } catch (e) {
      toast(`AI (LLM) lỗi: ${e.message}. Dùng bộ quy tắc ngoại tuyến.`, 'warn');
    }
  }
  // ---- offline fallback: bộ quy tắc + so khớp văn bản
  let errors = rules.errors;
  let corrected = target || rules.corrected;
  if (target && diff && diff.match < 100) {
    const missing = diff.ops.filter(o => o.op === 'del').map(o => o.a);
    const covered = new Set(errors.map(e => e.right.toLowerCase()).join(' ').split(/\s+/));
    const uncovered = missing.filter(w => !covered.has(w.toLowerCase()));
    if (uncovered.length) errors = [...errors, { type: 'Incorrect Sentence Structure', wrong: '', right: uncovered.join(', '), explanation: `So với câu mẫu, hệ thống không nhận được các từ: ${uncovered.join(', ')}. (Có thể do thiếu từ hoặc do nhận diện giọng nói chưa nghe rõ.)` }];
  }
  const isCorrect = target ? diff.match === 100 : errors.length === 0;
  return {
    source: 'rules', said, target, diff, isCorrect, corrected, errors,
    versions: { simple: '', natural: '', professional: '' },
    feedback: isCorrect ? 'Tốt lắm! Câu của bạn khớp với câu mẫu.' : (caps.llm() ? 'AI đang quá tải nên tạm dùng bộ quy tắc ngoại tuyến (giới hạn). Thử lại sau ít phút để AI giải thích đầy đủ.' : 'Phân tích bằng bộ quy tắc ngoại tuyến (giới hạn). Cấu hình LLM để AI giải thích đầy đủ.'),
  };
}

// ============================================================ text diff (so khớp văn bản, KHÔNG phải chấm phát âm)
export function normWords(s) {
  return String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'%\s-]/g, ' ').split(/\s+/).filter(Boolean)
    .map(w => NUM_WORDS[w] ?? w);
}
const NUM_WORDS = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', 'five-hundred': '500' };

export function wordDiff(target, said) {
  const a = normWords(target).flatMap(w => w === '500' ? ['500'] : [w]);
  let b = normWords(said);
  // "five hundred" -> "500"
  b = b.join(' ').replace(/\b5 hundred\b/g, '500').split(' ').filter(Boolean);
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { ops.push({ op: 'eq', a: a[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ op: 'del', a: a[i] }); i++; }
    else { ops.push({ op: 'ins', b: b[j] }); j++; }
  }
  while (i < n) ops.push({ op: 'del', a: a[i++] });
  while (j < m) ops.push({ op: 'ins', b: b[j++] });
  const match = n ? Math.round((dp[0][0] / Math.max(n, m)) * 100) : 0;
  return { ops, match };
}

// ============================================================ offline grammar rules (giới hạn, có nhãn rõ)
const COUNTABLE = ['outlet', 'distributor', 'store', 'shop', 'customer', 'route', 'visit', 'order', 'product', 'district', 'sr', 'salesman', 'retailer', 'wholesaler', 'territory', 'warehouse', 'day', 'week', 'month', 'item', 'sku', 'area', 'team', 'meeting', 'report', 'case'];
const SINGULAR_SUBJ = ['performance', 'coverage', 'distribution', 'revenue', 'productivity', 'compliance', 'he', 'she', 'it', 'this', 'that', 'the distributor', 'my manager', 'the team', 'our team', 'the market'];

function plural(w) {
  if (/^sr$/i.test(w)) return w + 's';
  if (/(s|x|z|ch|sh)$/i.test(w)) return w + 'es';
  if (/[^aeiou]y$/i.test(w)) return w.slice(0, -1) + 'ies';
  return w + 's';
}
export function gerund(v) {
  const w = v.toLowerCase();
  if (w.endsWith('ing')) return w;
  if (w.endsWith('ie')) return w.slice(0, -2) + 'ying';
  if (/[^e]e$/.test(w) && w !== 'be' && w !== 'see') return w.slice(0, -1) + 'ing';
  if (['plan', 'stop', 'run', 'get', 'set', 'shop', 'put', 'cut', 'begin', 'swim'].includes(w)) return w + w.slice(-1) + 'ing';
  return w + 'ing';
}
const BASE_VERBS = ['manage', 'manag', 'manages', 'handle', 'cover', 'support', 'check', 'visit', 'plan', 'track', 'monitor', 'develop', 'improve', 'review', 'analyze', 'report', 'make', 'create', 'lead', 'coach', 'train', 'sell', 'open', 'build', 'run', 'control', 'design'];
const NUMBER_RE = /^(?:\d[\d,.]*|two|three|four|five|six|seven|eight|nine|ten|many|several|few|hundreds?|thousands?)$/i;

export function applyRules(sentence) {
  let words = String(sentence || '').trim().replace(/\s+/g, ' ').split(' ').filter(Boolean);
  const errors = [];
  const clean = w => w.toLowerCase().replace(/[^a-z0-9'-]/g, '');
  const punct = w => (w.match(/[.,!?;:]+$/) || [''])[0];

  // 1. thiếu động từ "be": I/we/they/he/she + responsible|interested|happy|ready|in charge
  for (let i = 0; i < words.length - 1; i++) {
    const s = clean(words[i]), n = clean(words[i + 1]);
    if (['i', 'we', 'they', 'he', 'she', 'you'].includes(s) && ['responsible', 'interested', 'happy', 'ready', 'busy', 'sure', 'able', 'new'].includes(n)) {
      const be = s === 'i' ? 'am' : ['he', 'she'].includes(s) ? 'is' : 'are';
      errors.push({ type: 'Grammar Mistake', wrong: `${words[i]} ${words[i + 1]}`, right: `${words[i]} ${be} ${words[i + 1]}`, explanation: `Thiếu động từ "${be}". Trước tính từ "${n}" cần động từ to be: ${words[i]} ${be} ${n}.` });
      words.splice(i + 1, 0, be);
    }
  }
  // 2. responsible + V / responsible for + V -> responsible for + V-ing
  for (let i = 0; i < words.length - 1; i++) {
    if (clean(words[i]) !== 'responsible') continue;
    const hasFor = clean(words[i + 1]) === 'for';
    const vi = hasFor ? i + 2 : i + 1;
    const vRaw = words[vi]; if (!vRaw) continue;
    const v = clean(vRaw);
    if (hasFor && v.endsWith('ing')) continue;
    if (!hasFor && ['to'].includes(v) && words[vi + 1]) {
      const v2 = clean(words[vi + 1]);
      const g = gerund(v2);
      errors.push({ type: 'Incorrect Sentence Structure', wrong: `responsible to ${v2}`, right: `responsible for ${g}`, explanation: `Cấu trúc đúng: "be responsible for + V-ing" (không dùng "responsible to + V").` });
      words.splice(vi, 2, 'for', g + punct(words[vi + 1]));
      continue;
    }
    let base = v === 'manag' ? 'manage' : v;
    if (!BASE_VERBS.includes(base) && base.endsWith('s') && BASE_VERBS.includes(base.slice(0, -1))) base = base.slice(0, -1);
    if (BASE_VERBS.includes(base)) {
      const g = gerund(base);
      errors.push({ type: 'Incorrect Sentence Structure', wrong: hasFor ? `responsible for ${v}` : `responsible ${v}`, right: `responsible for ${g}`, explanation: hasFor ? `Sau giới từ "for" dùng V-ing: "${g}".` : `Thiếu giới từ "for" và động từ phải ở dạng V-ing: "be responsible for + V-ing".` });
      words.splice(i + 1, hasFor ? 2 : 1, 'for', g + punct(vRaw));
    }
  }
  // 3. số lượng > 1 + danh từ đếm được số ít -> số nhiều
  for (let i = 0; i < words.length - 1; i++) {
    const num = clean(words[i]);
    if (!NUMBER_RE.test(num) || num === '1' || num === 'one') continue;
    let k = i + 1;
    if (['new', 'key', 'active', 'small', 'big', 'vacant', 'more'].includes(clean(words[k])) && words[k + 1]) k++;
    const nounRaw = words[k]; const noun = clean(nounRaw);
    if (COUNTABLE.includes(noun)) {
      const p = noun === 'sr' ? 'SRs' : plural(noun);
      errors.push({ type: 'Grammar Mistake', wrong: `${words[i]} ${nounRaw.replace(/[.,!?]$/, '')}`, right: `${words[i]} ${p}`, explanation: `"${noun}" là danh từ đếm được. Khi số lượng lớn hơn 1 cần dùng số nhiều: "${p}".` });
      words[k] = p + punct(nounRaw);
    }
  }
  // 4. chủ ngữ số ít + have/don't
  const joined = () => words.map(clean).join(' ');
  for (const subj of SINGULAR_SUBJ) {
    const re = new RegExp(`(^|\\s)${subj} (have|don't|do not|are|were)(\\s|$)`);
    const m = joined().match(re);
    if (!m) continue;
    const fix = { have: 'has', "don't": "doesn't", 'do not': 'does not', are: 'is', were: 'was' }[m[2]];
    const idx = words.findIndex((w, i) => clean(w) === m[2].split(' ')[0] && words.slice(0, i).map(clean).join(' ').endsWith(subj));
    if (idx >= 0) {
      errors.push({ type: 'Grammar Mistake', wrong: `${subj} ${m[2]}`, right: `${subj} ${fix}`, explanation: `"${subj}" là chủ ngữ số ít nên dùng "${fix}" thay cho "${m[2]}".` });
      if (m[2] === 'do not') words.splice(idx, 1, 'does'); else words[idx] = fix + punct(words[idx]);
    }
  }
  // 5. một số cách nói không tự nhiên thường gặp
  const phraseRules = [
    [/\bdiscuss about\b/i, 'discuss', 'Unnatural Expression', '"discuss" không đi với "about": discuss + vấn đề.'],
    [/\bmore better\b/i, 'better', 'Grammar Mistake', '"better" đã là so sánh hơn, không thêm "more".'],
    [/\bi am agree\b/i, 'I agree', 'Grammar Mistake', '"agree" là động từ: "I agree", không dùng "I am agree".'],
    [/\bhow to say\b/i, 'how do you say', 'Unnatural Expression', 'Câu hỏi tự nhiên: "How do you say...?"'],
    [/\bincrease (\d+) ?%/i, 'increase by $1%', 'Grammar Mistake', 'Tăng bao nhiêu phần trăm: "increase by + %".'],
  ];
  let text = words.join(' ');
  for (const [re, rep, type, ex] of phraseRules) {
    const m = text.match(re);
    if (m) { const right = m[0].replace(re, rep); errors.push({ type, wrong: m[0], right, explanation: ex }); text = text.replace(re, rep); }
  }
  text = text.charAt(0).toUpperCase() + text.slice(1);
  if (text && !/[.!?]$/.test(text)) text += '.';
  return { corrected: text, errors };
}

// ============================================================ progress & learning history
const LS_PROGRESS = () => `rea.progress.${app.settings.userId}`;
const EMPTY_PROGRESS = () => ({
  version: 1, minutes: {}, scores: [], utterances: [], errors: [], weakWords: {}, vocab: {},
  lessons: {}, days: {}, tests: {}, sessions: [],
  studyDays: null, // { 'YYYY-MM-DD': true } - chỉ những ngày có học thật
  pathDates: null, // như studyDays nhưng chỉ tính từ lần bắt đầu lộ trình gần nhất
  pathRuns: [], // các lượt lộ trình trước khi học lại từ ngày 1
  daily: null, // { date, done: [...] } - các phần đã làm trong bài luyện hôm nay
});

/** Dữ liệu cũ chưa có studyDays: dựng lại từ các ngày có hoạt động học, rồi đánh số lại lộ trình theo ngày học */
function migrateStudyDays(p) {
  if (p.studyDays) { p.pathDates ||= { ...p.studyDays }; return p; }
  const s = {};
  const add = d => { if (/^\d{4}-\d\d-\d\d$/.test(d || '')) s[d] = true; };
  p.scores.forEach(x => add(x.date));
  for (const k of ['days', 'lessons', 'tests']) Object.values(p[k]).forEach(x => add(x?.date));
  Object.values(p.vocab).forEach(x => add(x?.at));
  const order = Object.keys(s).sort(); const days = {};
  for (const v of Object.values(p.days)) { const n = order.indexOf(v?.date) + 1; if (n >= 1 && n <= 90) days[n] = v; }
  p.studyDays = s; p.pathDates = { ...s }; p.days = days;
  return p;
}

export async function loadProgress() {
  let local = safeParse(localStorage.getItem(LS_PROGRESS()), null);
  let remote = null;
  if (app.status.server) {
    try { const r = await fetch(`/api/progress?user=${encodeURIComponent(app.settings.userId)}`, { cache: 'no-store' }); remote = await r.json(); } catch { }
  }
  const pick = [remote, local].filter(p => p && p.version).sort((x, y) => (y.savedAt || 0) - (x.savedAt || 0))[0];
  app.progress = migrateStudyDays({ ...EMPTY_PROGRESS(), ...(pick || {}) });
  return app.progress;
}

let saveTimer = null;
export function saveProgress() {
  app.progress.savedAt = Date.now();
  localStorage.setItem(LS_PROGRESS(), JSON.stringify(app.progress));
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    if (!app.status.server) return;
    try { await fetch(`/api/progress?user=${encodeURIComponent(app.settings.userId)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(app.progress) }); }
    catch { console.warn('progress: server save failed (kept in browser)'); }
  }, 800);
}

const cap = (arr, n) => { if (arr.length > n) arr.splice(0, arr.length - n); };

/** Ghi lại một lượt nói + lỗi + từ phát âm yếu */
export function recordAttempt({ kind, target, said, analysis, pron }) {
  const p = app.progress; const now = new Date().toISOString();
  p.utterances.push({ at: now, kind, target: target || '', said, corrected: analysis?.corrected || '', errors: (analysis?.errors || []).length, match: analysis?.diff?.match ?? null, pron: pron?.ok ? Math.round(pron.pron) : null });
  cap(p.utterances, 600);
  // lỗi mới
  for (const e of analysis?.errors || []) p.errors.push({ at: now, type: e.type, wrong: e.wrong, right: e.right, explanation: e.explanation, sentence: said, target: analysis.corrected, fixed: false });
  // nếu lần này đúng -> đánh dấu các lỗi cũ của cùng câu là đã sửa
  if (analysis?.isCorrect && analysis.corrected) {
    for (const e of p.errors) if (!e.fixed && e.target && e.target.toLowerCase() === analysis.corrected.toLowerCase()) { e.fixed = true; e.fixedAt = now; }
  }
  cap(p.errors, 800);
  // từ phát âm yếu (chỉ từ dữ liệu đánh giá âm thanh)
  if (pron?.ok) {
    for (const w of pron.words) {
      if (!w.word || typeof w.accuracy !== 'number') continue;
      const k = w.word.toLowerCase();
      const cur = p.weakWords[k] || { count: 0, last: null, best: 0 };
      if (w.accuracy < 80 || (w.errorType && w.errorType !== 'None')) cur.count++;
      cur.last = Math.round(w.accuracy); cur.best = Math.max(cur.best, cur.last);
      if (cur.count > 0 || cur.last < 80) p.weakWords[k] = cur;
    }
  }
  // điểm
  const sc = { at: now, date: today(), kind };
  if (analysis) sc.grammar = analysis.errors.length === 0 ? 100 : Math.max(0, 100 - analysis.errors.length * 20);
  if (analysis?.diff) sc.speaking = analysis.diff.match;
  if (pron?.ok) { sc.pronunciation = Math.round(pron.accuracy); sc.fluency = Math.round(pron.fluency); if (pron.prosody != null) sc.prosody = Math.round(pron.prosody); }
  p.scores.push(sc); cap(p.scores, 3000);
  markStudied();
  saveProgress();
}

export function recordScore(obj) {
  app.progress.scores.push({ at: new Date().toISOString(), date: today(), ...obj });
  markStudied();
  saveProgress();
}

export function addMinutes(n) {
  const d = today();
  app.progress.minutes[d] = Math.round(((app.progress.minutes[d] || 0) + n) * 100) / 100;
  saveProgress();
}

// ------------------------------------------------------------ ngày học: học ngày nào đếm ngày đó
/** Gọi khi có hoạt động học thật (nói 1 câu, làm bài, ôn thẻ). Chỉ mở app thì không tính. */
export function markStudied() { app.progress.studyDays[today()] = true; app.progress.pathDates[today()] = true; }
export function studiedDates() { return Object.keys(app.progress?.studyDays || {}).sort(); }
/** Các ngày học của lượt lộ trình hiện tại */
export function pathDates() { return Object.keys(app.progress?.pathDates || {}).sort(); }
export function studiedToday() { return !!app.progress?.studyDays?.[today()]; }

/** Ngày thứ mấy của lộ trình = số ngày đã học (trong lượt này) trước hôm nay + 1. Nghỉ thì đứng yên, không bị nhảy. */
export function currentDay() {
  const t = today();
  return Math.min(90, pathDates().filter(d => d < t).length + 1);
}

/** Học lại từ ngày 1: giữ từ vựng, lỗi, điểm và lịch ngày học; lượt cũ cất vào pathRuns */
export function restartPath() {
  const p = app.progress;
  p.pathRuns.push({ endedAt: new Date().toISOString(), dates: pathDates(), days: p.days });
  p.pathDates = {}; p.days = {}; p.daily = null;
  saveProgress();
}

/** Các phần của bài luyện hôm nay đã làm xong */
export function dailyDone() { const d = app.progress?.daily; return d && d.date === today() ? d.done : []; }
export function markDailyDone(k) {
  const done = dailyDone();
  app.progress.daily = { date: today(), done: done.includes(k) ? done : [...done, k] };
  saveProgress();
}

/** Tóm tắt lỗi gần đây để cá nhân hóa prompt của AI */
export function learnerProfileText() {
  const p = app.progress; if (!p) return '';
  const recent = p.errors.filter(e => !e.fixed).slice(-15);
  const counts = {};
  for (const e of recent) counts[e.type] = (counts[e.type] || 0) + 1;
  const weak = Object.entries(p.weakWords).sort((a, b) => b[1].count - a[1].count).slice(0, 8).map(([w]) => w);
  const parts = [];
  parts.push(`Learner level: ${app.settings.level}.`);
  if (recent.length) parts.push(`Frequent recent mistakes: ${recent.slice(-6).map(e => `"${e.wrong}" -> "${e.right}"`).join('; ')}.`);
  if (weak.length) parts.push(`Words with weak pronunciation (from audio assessment): ${weak.join(', ')}.`);
  return parts.join(' ');
}

// ============================================================ active-time tracking
let lastInteract = Date.now();
['click', 'keydown', 'pointerdown'].forEach(ev => window.addEventListener(ev, () => (lastInteract = Date.now()), { passive: true }));
setInterval(() => {
  if (!app.progress) return;
  if (document.visibilityState === 'visible' && (Date.now() - lastInteract < 120000 || Speaker.playing)) addMinutes(0.5);
}, 30000);
