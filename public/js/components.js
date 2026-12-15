// RTM ENGLISH ACADEMY - UI components: SentenceCard, SpeakingLoop (vòng lặp cốt lõi), Conversation
import {
  app, caps, esc, toast, Speaker, Recorder, IS_MOBILE, setActivity, createBrowserRecognizer, transcribe, assessPronunciation,
  pronIssues, analyzeText, applyRules, llm, recordAttempt, recordScore, saveProgress, learnerProfileText, LABEL, ERROR_TYPES,
} from './core.js';
import { WORD_IPA } from './content.js';

export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];
const ERR_CLASS = { 'Grammar Mistake': 'grammar', 'Wrong Vocabulary': 'vocab', 'Incorrect Sentence Structure': 'structure', 'Pronunciation Issue': 'pron', 'Unnatural Expression': 'natural' };
const ERR_VI = { 'Grammar Mistake': 'Lỗi ngữ pháp', 'Wrong Vocabulary': 'Dùng sai từ', 'Incorrect Sentence Structure': 'Sai cấu trúc câu', 'Pronunciation Issue': 'Lỗi phát âm', 'Unnatural Expression': 'Diễn đạt chưa tự nhiên' };

// ------------------------------------------------------------------ Play button helper
export function playBtn(text, label = '▶ Nghe', cls = 'btn', rate) {
  const b = h(`<button class="${cls}" type="button">${esc(label)}</button>`);
  b.addEventListener('click', e => { e.stopPropagation(); Speaker.speak(text, { rate }); });
  return b;
}

// ------------------------------------------------------------------ Sentence card
// item: {en, ipa, vi, note}
export function SentenceCard(item, { compact = false, showIPA = app.settings.showIPA, showVI = app.settings.showVI, big = false } = {}) {
  const words = item.en.split(/\s+/);
  let rate = app.settings.speed || 1;
  const el = h(`
    <div class="sentence-card ${big ? 'big' : ''}">
      <div class="sc-en">${words.map((w, i) => `<span class="w" data-i="${i}" title="Bấm để nghe từ này">${esc(w)}</span>`).join(' ')}</div>
      <div class="sc-ipa ${showIPA ? '' : 'hidden'}">${item.ipa ? `/${esc(item.ipa)}/` : '<span class="muted">IPA: chưa có cho câu này</span>'}</div>
      <div class="sc-vi ${showVI ? '' : 'hidden'}">${esc(item.vi || '')}</div>
      ${item.note && !compact ? `<div class="sc-note">💡 ${esc(item.note)}</div>` : ''}
      <div class="sc-actions">
        <button class="btn primary play-all" type="button">▶ Nghe câu</button>
        <button class="btn play-slow" type="button">🐢 Chậm 0.75x</button>
        <div class="speed-chips">${SPEEDS.map(s => `<button type="button" class="chip ${s === rate ? 'on' : ''}" data-rate="${s}">${s}x</button>`).join('')}</div>
        <button class="btn ghost stop" type="button" title="Tạm dừng">⏹</button>
        <button class="btn ghost tog-ipa" type="button">IPA</button>
        <button class="btn ghost tog-vi" type="button">Dịch</button>
      </div>
    </div>`);
  const spans = [...el.querySelectorAll('.w')];
  const onWord = i => spans.forEach((s, k) => s.classList.toggle('reading', k === i));
  el.querySelector('.play-all').onclick = () => Speaker.speak(item.en, { rate, onWord });
  el.querySelector('.play-slow').onclick = () => Speaker.speak(item.en, { rate: 0.75, onWord });
  el.querySelector('.stop').onclick = () => Speaker.stop();
  el.querySelectorAll('[data-rate]').forEach(b => b.onclick = () => {
    rate = +b.dataset.rate; el.querySelectorAll('[data-rate]').forEach(x => x.classList.toggle('on', x === b));
    Speaker.speak(item.en, { rate, onWord });
  });
  spans.forEach(s => s.onclick = () => {
    const w = s.textContent.replace(/[^A-Za-z0-9'-]/g, '');
    Speaker.speak(w, { rate: 0.8 });
    const ipa = WORD_IPA[w.toLowerCase()];
    if (ipa) toast(`${w}  /${ipa}/`, 'info', 2500);
  });
  el.querySelector('.tog-ipa').onclick = () => el.querySelector('.sc-ipa').classList.toggle('hidden');
  el.querySelector('.tog-vi').onclick = () => el.querySelector('.sc-vi').classList.toggle('hidden');
  return el;
}

// ------------------------------------------------------------------ Big mic button with level meter
function MicButton() {
  const el = h(`
    <div class="mic-wrap">
      <button class="mic" type="button" aria-label="Microphone"><span class="mic-ico">🎤</span><span class="mic-ring"></span></button>
      <div class="mic-label">Start Recording</div>
      <div class="mic-time"></div>
    </div>`);
  const btn = el.querySelector('.mic');
  return {
    el, btn,
    set(state, label) {
      btn.dataset.state = state;
      el.querySelector('.mic-label').textContent = label;
      btn.disabled = state === 'busy';
    },
    level(v) { btn.style.setProperty('--lvl', v.toFixed(2)); },
    time(s) { el.querySelector('.mic-time').textContent = s == null ? '' : `${s.toFixed(1)} s`; },
  };
}

/** Ghi âm 1 lượt: trả về {blob,url,seconds,peak,browserText} */
class RecognitionOnly {
  async start() { this.t0 = performance.now(); setActivity('recording', 'Đang nghe…'); }
  async stop() { setActivity('idle'); return { blob: null, url: null, seconds: (performance.now() - this.t0) / 1000, peak: 1 }; }
  cancel() { setActivity('idle'); }
}

export function useRecording(mic, { maxSeconds = 30, onInterim, onAutoStop } = {}) {
  let rec = null, recog = null, timer = null, t0 = 0, starting = false;
  return {
    get active() { return !!rec && !starting; },
    get starting() { return starting; },
    async start() {
      Speaker.stop();
      starting = true;
      // Điện thoại: micro thường chỉ cho 1 ứng dụng dùng cùng lúc → chỉ chạy nhận diện của trình duyệt, không thu file ghi âm
      const r = IS_MOBILE && caps.stt() === 'browser' ? new RecognitionOnly() : new Recorder();
      try { await r.start({ onLevel: v => mic.level(v) }); }
      finally { starting = false; }
      rec = r;
      if (caps.stt() === 'browser') { recog = createBrowserRecognizer(onInterim); recog && recog.start(); }
      t0 = performance.now();
      mic.set('recording', 'Stop Recording');
      timer = setInterval(() => {
        const s = (performance.now() - t0) / 1000; mic.time(s);
        if (s >= maxSeconds) { clearInterval(timer); toast(`Tự dừng sau ${maxSeconds} giây.`, 'info'); onAutoStop && onAutoStop(); }
      }, 100);
    },
    async stop() {
      clearInterval(timer);
      const r = rec; rec = null; mic.level(0); mic.time(null);
      const out = await r.stop();
      out.browserText = recog ? await recog.stop() : '';
      recog = null;
      return out;
    },
    cancel() { clearInterval(timer); if (rec) rec.cancel(); rec = null; mic.level(0); mic.time(null); },
  };
}

// ------------------------------------------------------------------ Diff rendering
function renderDiff(diff) {
  if (!diff) return '';
  return diff.ops.map(o => o.op === 'eq' ? `<span class="d-eq">${esc(o.a)}</span>` : o.op === 'del' ? `<span class="d-del" title="Thiếu so với câu mẫu">${esc(o.a)}</span>` : `<span class="d-ins" title="Khác/thừa so với câu mẫu">${esc(o.b)}</span>`).join(' ');
}

function scoreCls(v) { return v == null ? '' : v >= 80 ? 'good' : v >= 60 ? 'mid' : 'bad'; }

function sourceLabel(src) {
  if (src === 'llm') return `AI (LLM: ${esc(app.status.llm)} · ${esc(app.status.llmModel || '')})`;
  return caps.llm() ? 'Bộ quy tắc ngoại tuyến (AI tạm thời quá tải/lỗi – thử lại sau)' : 'Bộ quy tắc ngoại tuyến (giới hạn – chưa cấu hình LLM)';
}

export function renderAnalysis(a, pron, { onPlayCorrect } = {}) {
  const issues = pronIssues(pron);
  const gErr = a.errors;
  const pronCell = pron?.ok
    ? (issues.length ? issues.map(i => `<b>${esc(i.word)}</b>${i.ipa ? ` /${esc(i.ipa)}/` : ''} (${Math.round(i.accuracy ?? 0)})`).join(', ') : 'Không phát hiện từ phát âm yếu.')
    : pron && !pron.ok ? `Azure không nhận diện được giọng nói (${esc(pron.status)}). Hãy nói to, rõ hơn.`
      : '<span class="muted">Chưa có đánh giá phát âm (cần Azure Speech). Văn bản nhận diện KHÔNG được dùng để chấm phát âm.</span>';
  const el = h(`
    <div class="analysis">
      <table class="cmp">
        <tr><th>Câu mẫu</th><td>${a.target ? esc(a.target) : '<span class="muted">— (nói tự do)</span>'}</td></tr>
        <tr><th>Câu nhận diện</th><td>${a.target ? renderDiff(a.diff) : esc(a.said)}${a.diff ? ` <span class="pill ${scoreCls(a.diff.match)}">khớp ${a.diff.match}%</span>` : ''}</td></tr>
        <tr><th>Lỗi ngữ pháp / cấu trúc / từ vựng</th><td>${gErr.length ? gErr.map(e => `<span class="e-wrong">${esc(e.wrong || '∅')}</span> → <span class="e-right">${esc(e.right)}</span>`).join('<br>') : '<span class="ok">Không có lỗi</span>'}</td></tr>
        <tr><th>Lỗi phát âm</th><td>${pronCell}</td></tr>
        <tr><th>Câu đúng</th><td class="correct"><b>${esc(a.corrected)}</b> <button class="btn sm primary play-correct" type="button">🔊 Nghe câu đúng</button></td></tr>
      </table>
      ${gErr.length ? `<div class="err-list">${gErr.map(e => `
        <div class="err-card ${ERR_CLASS[e.type] || ''}">
          <div class="err-type">${esc(e.type)} · ${esc(ERR_VI[e.type] || '')}</div>
          <div><span class="e-wrong">${esc(e.wrong || '∅')}</span> → <span class="e-right">${esc(e.right)}</span></div>
          <div class="err-ex">${esc(e.explanation)}</div>
        </div>`).join('')}</div>` : ''}
      ${pron?.ok ? `
        <div class="pron-panel">
          <div class="pron-title">Đánh giá phát âm từ âm thanh (Azure Pronunciation Assessment)</div>
          <div class="score-row">
            ${scoreBox('Pronunciation', pron.accuracy)}${scoreBox('Fluency', pron.fluency)}${scoreBox('Completeness', pron.completeness)}
            ${scoreBox('Prosody', pron.prosody, 'ngữ điệu · trọng âm · nhịp')}${scoreBox('Tổng', pron.pron)}
          </div>
          <div class="word-chips">${pron.words.map(w => `<button type="button" class="wchip ${scoreCls(w.accuracy)}" data-w="${esc(w.word)}" title="${esc(w.errorType)}">${esc(w.word)} <small>${w.accuracy != null ? Math.round(w.accuracy) : '–'}</small></button>`).join('')}</div>
          ${issues.length ? `<div class="pron-issues">${issues.map(i => `
            <div class="err-card pron">
              <div class="err-type">Pronunciation Issue · ${esc(i.type)}</div>
              <div><b>${esc(i.word)}</b> ${i.ipa ? `<span class="ipa">/${esc(i.ipa)}/</span>` : ''} ${i.weakPhonemes.length ? `· âm cần chú ý: <span class="ipa">${esc(i.weakPhonemes.join(' '))}</span>` : ''}</div>
              <div class="err-ex">${esc(i.explanation)}</div>
              <button type="button" class="btn sm say-word" data-w="${esc(i.word)}">🔊 Nghe mẫu từ này</button>
            </div>`).join('')}</div>` : ''}
          <div class="muted small">Prosody là điểm tổng hợp của Azure cho ngữ điệu, trọng âm và nhịp điệu; Azure không tách riêng từng tiêu chí này.</div>
        </div>` : ''}
      ${a.versions?.simple ? `
        <div class="versions">
          <div><span class="tag">Đơn giản</span> ${esc(a.versions.simple)} <button class="btn sm ghost vplay" data-t="${esc(a.versions.simple)}">🔊</button></div>
          <div><span class="tag">Tự nhiên</span> ${esc(a.versions.natural)} <button class="btn sm ghost vplay" data-t="${esc(a.versions.natural)}">🔊</button></div>
          <div><span class="tag">Chuyên nghiệp</span> ${esc(a.versions.professional)} <button class="btn sm ghost vplay" data-t="${esc(a.versions.professional)}">🔊</button></div>
        </div>` : ''}
      ${a.feedback ? `<div class="feedback">🧑‍🏫 ${esc(a.feedback)}</div>` : ''}
      <div class="muted small">Phân tích bởi: ${sourceLabel(a.source)}</div>
    </div>`);
  el.querySelector('.play-correct').onclick = () => (onPlayCorrect ? onPlayCorrect() : Speaker.speak(a.corrected));
  el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => Speaker.speak(b.dataset.w, { rate: 0.75 }));
  el.querySelectorAll('.vplay').forEach(b => b.onclick = () => Speaker.speak(b.dataset.t));
  return el;
}

function scoreBox(label, v, sub = '') {
  return `<div class="score-box ${scoreCls(v)}"><div class="sv">${v == null ? '–' : Math.round(v)}</div><div class="sl">${esc(label)}</div>${sub ? `<div class="ss">${esc(sub)}</div>` : ''}</div>`;
}

// ------------------------------------------------------------------ SPEAKING LOOP (core)
// AI READ → USER LISTENS → USER SPEAKS → AI LISTENS → AI CORRECTS → AI READS AGAIN → USER REPEATS
const STEPS = ['AI đọc mẫu', 'Bạn nghe', 'Bạn nói', 'AI nghe & phân tích', 'AI sửa lỗi', 'AI đọc câu đúng', 'Bạn nói lại'];

export function SpeakingLoop({ target = null, kind = 'repeat', context = '', allowTyping = true, onAttempt } = {}) {
  const free = !target;
  const el = h(`
    <div class="loop">
      <ol class="steps">${STEPS.map((s, i) => `<li data-s="${i + 1}"><span>${i + 1}</span>${s}</li>`).join('')}</ol>
      <div class="loop-target"></div>
      <div class="loop-main">
        <div class="loop-buttons">
          <button class="btn big listen-ai" type="button">🔊 Listen to AI</button>
          <button class="btn play-mine" type="button" disabled>▶ Play My Recording</button>
          <button class="btn try-again" type="button" disabled>↻ Try Again</button>
          <button class="btn show-corr" type="button" disabled>✓ Show Correction</button>
        </div>
        <div class="loop-mic"></div>
        <div class="interim muted"></div>
        ${allowTyping ? `<details class="typing"><summary>Không dùng được micro? Gõ câu bạn nói</summary>
          <div class="row"><input class="type-in" placeholder="${free ? 'Ví dụ: I have 500 outlet in my territory' : 'Gõ lại câu bạn đã nói'}"><button class="btn send-typed" type="button">Phân tích</button></div>
          <div class="muted small">Chế độ gõ chỉ kiểm tra ngữ pháp, không có dữ liệu âm thanh nên không chấm phát âm.</div></details>` : ''}
      </div>
      <div class="loop-status"></div>
      <div class="loop-result"></div>
      <div class="attempts"></div>
    </div>`);
  const mic = MicButton();
  el.querySelector('.loop-mic').appendChild(mic.el);
  const tgtBox = el.querySelector('.loop-target');
  if (target) tgtBox.appendChild(SentenceCard(target, { big: true }));
  else tgtBox.appendChild(h(`<div class="free-hint">🎙️ Nói một câu tiếng Anh bất kỳ về công việc của bạn. AI sẽ nhận diện, sửa lỗi, đọc lại câu đúng để bạn nói lại.</div>`));

  const status = el.querySelector('.loop-status');
  const result = el.querySelector('.loop-result');
  const attemptsBox = el.querySelector('.attempts');
  const attempts = [];
  let lastRec = null, lastAnalysis = null, myAudio = null;

  const setStep = n => el.querySelectorAll('.steps li').forEach(li => {
    const s = +li.dataset.s; li.classList.toggle('done', s < n); li.classList.toggle('active', s === n);
  });
  const say = (msg, cls = '') => { status.className = `loop-status ${cls}`; status.innerHTML = msg; };
  setStep(1);
  say(free ? 'Nhấn micro và nói.' : 'Bước 1: nhấn <b>Listen to AI</b> để AI đọc câu mẫu.');
  mic.set('idle', 'Start Recording');

  const sttMode = caps.stt();
  if (sttMode === 'none') say('⚠️ Chưa có Speech-to-Text: cấu hình OPENAI_API_KEY hoặc AZURE_SPEECH_KEY, hoặc dùng Chrome/Edge. Bạn vẫn có thể gõ câu.', 'warn');

  const listenAI = async () => {
    const text = lastAnalysis ? lastAnalysis.corrected : target?.en;
    if (!text) { toast('Hãy nói trước, AI sẽ đọc lại câu đúng.', 'info'); return; }
    setStep(lastAnalysis ? 6 : 1);
    await Speaker.speak(text);
    setStep(lastAnalysis ? 7 : 3);
    say(lastAnalysis ? 'Bước 7: nhấn micro và <b>nói lại</b> câu đúng.' : 'Bước 3: nhấn micro và <b>nói lại</b> câu bạn vừa nghe.');
  };
  el.querySelector('.listen-ai').onclick = listenAI;
  el.querySelector('.play-mine').onclick = () => { if (!lastRec?.url) { toast('Trên điện thoại, app chỉ nhận diện giọng nói, không lưu file ghi âm để nghe lại.', 'info'); return; } Speaker.stop(); myAudio?.pause(); myAudio = new Audio(lastRec.url); myAudio.play(); };
  el.querySelector('.try-again').onclick = () => { setStep(7); say('Nhấn micro và nói lại. 💪'); mic.btn.focus(); };
  el.querySelector('.show-corr').onclick = () => result.classList.toggle('hidden');

  const rec = useRecording(mic, {
    maxSeconds: 30,
    onInterim: t => (el.querySelector('.interim').textContent = t ? `Đang nghe: “${t}”` : ''),
    onAutoStop: () => { if (rec.active) mic.btn.click(); },
  });

  mic.btn.onclick = async () => {
    if (rec.starting) return;
    if (!rec.active) {
      try {
        setStep(attempts.length ? 7 : 3);
        say('Đang mở microphone… (nếu trình duyệt hỏi, hãy chọn <b>Cho phép</b>)', 'busy');
        await rec.start();
        say('🔴 Đang ghi âm… nói xong nhấn lại nút micro để dừng.', 'rec');
      } catch (e) {
        rec.cancel(); mic.set('idle', 'Start Recording');
        say(`Không mở được microphone: ${esc(e.message)}. Hãy cho phép quyền micro trên trình duyệt.`, 'error');
      }
      return;
    }
    mic.set('busy', 'Processing…');
    try {
      const r = await rec.stop();
      lastRec = r;
      el.querySelector('.play-mine').disabled = !r.url;
      el.querySelector('.interim').textContent = '';
      if (r.seconds < 0.4 || r.peak < 0.015) { say('Không nghe thấy giọng nói. Kiểm tra micro và nói to hơn.', 'warn'); return; }
      setStep(4);
      say('AI đang nghe và phân tích…', 'busy');
      const reference = target?.en || '';
      const [stt, pron] = await Promise.all([
        transcribe(r.blob, r.browserText),
        caps.pron() ? assessPronunciation(r.blob, reference || null).catch(e => { toast(`Azure lỗi: ${e.message}`, 'warn'); return null; }) : Promise.resolve(null),
      ]);
      let said = stt.text;
      if (!said && pron?.ok) said = pron.recognized;
      if (!said) { say('Không nhận diện được câu nói. Hãy nói rõ hơn hoặc gõ câu.', 'warn'); return; }
      // Nói tự do: đánh giá phát âm cần câu tham chiếu → dùng chính transcript
      let pronRes = pron;
      if (free && caps.pron() && !pron) pronRes = await assessPronunciation(r.blob, said).catch(() => null);
      await finish(said, pronRes, stt.source);
    } catch (e) {
      say(`Lỗi: ${esc(e.message)}`, 'error');
    } finally {
      mic.set('idle', attempts.length ? 'Nói lại (Try Again)' : 'Start Recording');
    }
  };

  const typed = el.querySelector('.send-typed');
  if (typed) typed.onclick = async () => {
    const v = el.querySelector('.type-in').value.trim();
    if (!v) return;
    typed.disabled = true;
    try { setStep(4); await finish(v, null, 'typed'); } finally { typed.disabled = false; }
  };

  async function finish(said, pron, source) {
    say('AI đang phân tích lỗi…', 'busy');
    const a = await analyzeText({ target: target?.en || null, said, context });
    lastAnalysis = a;
    setStep(5);
    result.innerHTML = '';
    result.classList.remove('hidden');
    result.appendChild(renderAnalysis(a, pron));
    el.querySelector('.show-corr').disabled = false;
    el.querySelector('.try-again').disabled = false;
    const match = a.diff?.match ?? null;
    attempts.push({ said, match, pron: pron?.ok ? Math.round(pron.pron) : null, errors: a.errors.length, source });
    renderAttempts();
    recordAttempt({ kind, target: target?.en, said, analysis: a, pron });
    onAttempt && onAttempt({ analysis: a, pron, attempts });
    const okMsg = a.isCorrect ? '✅ Chính xác! ' : '';
    const summary = `Bạn nói: “<b>${esc(said)}</b>”${match != null ? ` · khớp ${match}%` : ''} · ${a.errors.length ? `<b>${a.errors.length} lỗi</b> – xem bảng sửa lỗi bên dưới ↓` : 'không có lỗi'}`;
    say(`${okMsg}${summary}<br><span class="small">Nhận diện qua: ${esc(source === 'typed' ? 'gõ tay' : LABEL.stt[source] || source)}.</span>`, a.isCorrect ? 'ok' : 'result');
    status.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (app.settings.autoReadCorrection) {
      setStep(6);
      await Speaker.speak(a.corrected);
    }
    setStep(7);
    say(`${okMsg}${summary}<br>Bước 7: nghe lại câu đúng nếu cần, rồi nhấn micro (cuộn lên) để <b>nói lại</b>.`, a.isCorrect ? 'ok' : 'result');
  }

  function renderAttempts() {
    if (!attempts.length) return;
    const first = attempts[0];
    const last = attempts[attempts.length - 1];
    let progress = '';
    if (attempts.length > 1) {
      const parts = [];
      if (first.match != null && last.match != null) parts.push(`khớp câu mẫu ${first.match}% → ${last.match}% (${last.match - first.match >= 0 ? '+' : ''}${last.match - first.match})`);
      if (first.pron != null && last.pron != null) parts.push(`điểm phát âm ${first.pron} → ${last.pron} (${last.pron - first.pron >= 0 ? '+' : ''}${last.pron - first.pron})`);
      parts.push(`số lỗi ${first.errors} → ${last.errors}`);
      progress = `<div class="progress-note">📈 Tiến bộ: ${parts.join(' · ')}</div>`;
    }
    attemptsBox.innerHTML = `<div class="att-title">Các lần nói</div>` + attempts.map((t, i) => `
      <div class="att"><b>Lần ${i + 1}</b> “${esc(t.said)}” ${t.match != null ? `<span class="pill ${scoreCls(t.match)}">khớp ${t.match}%</span>` : ''} ${t.pron != null ? `<span class="pill ${scoreCls(t.pron)}">phát âm ${t.pron}</span>` : ''} <span class="pill">${t.errors} lỗi</span></div>`).join('') + progress;
  }

  el.destroy = () => { rec.cancel(); Speaker.stop(); };
  return el;
}

// ------------------------------------------------------------------ CONVERSATION / ROLEPLAY engine
const MODE_RULES = {
  beginner: 'BEGINNER mode: speak slowly and simply. Max 12 words per sentence, very common words, one short question at a time.',
  normal: 'NORMAL mode: natural workplace English at normal speed, 1-3 sentences, one question at a time.',
  professional: 'PROFESSIONAL mode: act as a demanding manager or business partner. Ask challenging follow-up questions, ask the learner to explain reasons, give opinions and data.',
};

function conversationSystem({ mode, topic, scenario }) {
  const lines = [
    'You are the AI conversation partner in "RTM English Academy", an English tutor app for Vietnamese professionals in Route to Market (RTM), sales and distribution.',
    MODE_RULES[mode] || MODE_RULES.normal,
  ];
  if (scenario) {
    lines.push(`ROLEPLAY. Context (Vietnamese): ${scenario.context}`, `You play: ${scenario.aiRole}. The learner plays: ${scenario.userRole}.`,
      `Conversation goal (Vietnamese): ${scenario.goal}`, `Guide questions to cover naturally, in order, adapting to the answers: ${scenario.questions.join(' | ')}`);
  } else if (topic) {
    lines.push(`Topic: ${topic.title}. Possible questions: ${topic.questions.join(' | ')}`);
  }
  lines.push(
    'Rules:',
    '- Stay in role. "reply" is your next spoken turn in English: react briefly to what the learner said, then ask ONE follow-up question.',
    '- Do NOT correct the learner inside "reply" (do not interrupt the conversation). Put corrections in "feedback" only.',
    '- "feedback" analyses ONLY the learner\'s latest message (text from speech recognition). Never judge pronunciation. Error types: "Grammar Mistake", "Wrong Vocabulary", "Incorrect Sentence Structure", "Unnatural Expression". Explanations in Vietnamese.',
    '- If the learner says they do not know, answers in Vietnamese, or gives a very short answer: ask a simpler question, and fill hint_vi and sample_answer generously.',
    '- Adapt difficulty to the learner\'s answers.',
    '- Do not invent company figures as facts; if numbers are needed, ask the learner.',
    '- After about 6-8 learner turns, or when the goal is reached, close politely and set "done": true.',
    `- Learner profile: ${learnerProfileText() || 'unknown'}`,
    'Return ONLY a JSON object:',
    '{"reply": string, "reply_vi": string (Vietnamese translation of reply), "feedback": {"corrected": string, "errors": [{"type": string, "wrong": string, "right": string, "explanation_vi": string}], "better": string (a more natural/professional way to say the learner\'s message)}, "hint_vi": string (Vietnamese hint for answering your new question), "sample_answer": string (short English sample answer), "done": boolean}',
  );
  return lines.join('\n');
}

const EVAL_SYSTEM = `You evaluate an English speaking practice session of a Vietnamese RTM/sales professional.
You only see TEXT from speech recognition: do not score pronunciation.
Return ONLY JSON: {"overall": 0-100, "scores": {"grammar": 0-100, "vocabulary": 0-100, "task": 0-100, "fluency_text": 0-100}, "summary_vi": string, "key_errors": [{"wrong": string, "right": string, "explanation_vi": string}], "sentences_to_relearn": [string], "vocab_to_review": [string], "next_practice_vi": string}
"fluency_text" = how complete and connected the answers are as text (not audio). Explanations in Vietnamese.`;

export function Conversation({ mode = 'normal', topic = null, scenario = null, kind = 'conversation', rate } = {}) {
  const questions = scenario ? scenario.questions : topic.questions;
  rate = rate || (mode === 'beginner' ? 0.8 : 1);
  const el = h(`
    <div class="convo">
      ${scenario ? `<div class="scenario">
        <div><b>Bối cảnh:</b> ${esc(scenario.context)}</div>
        <div><b>AI đóng vai:</b> ${esc(scenario.aiRole)} · <b>Bạn:</b> ${esc(scenario.userRole)}</div>
        <div><b>Mục tiêu:</b> ${esc(scenario.goal)}</div>
        <div class="phrases"><b>Mẫu câu hữu ích:</b> ${scenario.phrases.map(p => `<button type="button" class="chip say" data-t="${esc(p)}">🔊 ${esc(p)}</button>`).join(' ')}</div>
      </div>` : ''}
      <div class="chat"></div>
      <div class="convo-controls">
        <div class="convo-mic"></div>
        <div class="convo-side">
          <button class="btn hint" type="button">💡 Gợi ý (tiếng Việt)</button>
          <button class="btn replay" type="button">🔊 Nghe lại câu hỏi</button>
          <button class="btn primary end" type="button">🏁 Kết thúc & đánh giá</button>
          <div class="row"><input class="type-in" placeholder="Hoặc gõ câu trả lời…"><button class="btn send" type="button">Gửi</button></div>
        </div>
      </div>
      <div class="interim muted"></div>
      <div class="convo-status muted small"></div>
      <div class="convo-eval"></div>
    </div>`);
  el.querySelectorAll('.say').forEach(b => b.onclick = () => Speaker.speak(b.dataset.t, { rate }));
  const chat = el.querySelector('.chat');
  const statusEl = el.querySelector('.convo-status');
  const mic = MicButton();
  el.querySelector('.convo-mic').appendChild(mic.el);
  mic.set('idle', 'Trả lời bằng giọng nói');

  const history = []; // {role, text, vi, feedback, hint, sample, pron}
  let qi = 0; let done = false; let busy = false;
  const useLLM = caps.llm();
  statusEl.textContent = useLLM ? `Hội thoại bởi AI (${app.status.llm} · ${app.status.llmModel}). Lỗi được tổng hợp sau mỗi lượt, không ngắt lời bạn.` : '⚠️ Chưa cấu hình LLM: AI dùng kịch bản câu hỏi có sẵn, sửa lỗi bằng bộ quy tắc ngoại tuyến (giới hạn).';

  function addAI(text, vi, hint, sample) {
    history.push({ role: 'assistant', text, vi, hint, sample });
    const b = h(`<div class="msg ai"><div class="who">AI</div><div class="bubble"><div class="t">${esc(text)}</div>
      <div class="vi hidden">${esc(vi || '')}</div>
      <div class="msg-actions"><button class="btn sm ghost p">🔊</button><button class="btn sm ghost s">🐢</button>${vi ? '<button class="btn sm ghost v">Dịch</button>' : ''}</div></div></div>`);
    b.querySelector('.p').onclick = () => Speaker.speak(text, { rate });
    b.querySelector('.s').onclick = () => Speaker.speak(text, { rate: 0.7 });
    b.querySelector('.v')?.addEventListener('click', () => b.querySelector('.vi').classList.toggle('hidden'));
    chat.appendChild(b); chat.scrollTop = chat.scrollHeight;
    return Speaker.speak(text, { rate });
  }

  function addPending(text) {
    const b = h(`<div class="msg me pending"><div class="who">Bạn</div><div class="bubble"><div class="t">${esc(text)}</div><div class="muted small">AI đang nghe…</div></div></div>`);
    chat.appendChild(b); chat.scrollTop = chat.scrollHeight;
    return b;
  }

  function addUser(text, feedback, pron, replaceEl) {
    const msg = { role: 'user', text, feedback, pron };
    history.push(msg);
    const n = feedback?.errors?.length || 0;
    const b = h(`<div class="msg me"><div class="who">Bạn</div><div class="bubble"><div class="t">${esc(text)}</div>
      <div class="fb-toggle">${n ? `<button class="btn sm warn fb">📝 ${n} góp ý – xem</button>` : feedback ? '<span class="ok small">✓ Không phát hiện lỗi</span>' : ''}
      ${pron?.ok ? `<span class="pill ${pron.pron >= 80 ? 'good' : pron.pron >= 60 ? 'mid' : 'bad'}">phát âm ${Math.round(pron.pron)}</span>` : ''}</div>
      <div class="fb-box hidden"></div></div></div>`);
    if (n || feedback?.better) {
      const box = b.querySelector('.fb-box');
      box.innerHTML = `${(feedback.errors || []).map(e => `<div class="err-card ${ERR_CLASS[e.type] || ''}"><div class="err-type">${esc(e.type)}</div><div><span class="e-wrong">${esc(e.wrong || '∅')}</span> → <span class="e-right">${esc(e.right)}</span></div><div class="err-ex">${esc(e.explanation)}</div></div>`).join('')}
        ${feedback.corrected ? `<div>✔ <b>${esc(feedback.corrected)}</b> <button class="btn sm ghost pc">🔊</button></div>` : ''}
        ${feedback.better && feedback.better !== feedback.corrected ? `<div>✨ Cách nói hay hơn: ${esc(feedback.better)} <button class="btn sm ghost pb">🔊</button></div>` : ''}`;
      box.querySelector('.pc')?.addEventListener('click', () => Speaker.speak(feedback.corrected));
      box.querySelector('.pb')?.addEventListener('click', () => Speaker.speak(feedback.better));
      b.querySelector('button.fb')?.addEventListener('click', () => box.classList.toggle('hidden'));
    }
    if (replaceEl) replaceEl.replaceWith(b); else chat.appendChild(b);
    chat.scrollTop = chat.scrollHeight;
  }

  async function aiTurn(userText, pron, pendingEl) {
    busy = true;
    try {
      if (useLLM) {
        const msgs = [{ role: 'user', content: '(The learner has opened the session. You already asked the first question.)' }];
        for (const m of history) msgs.push({ role: m.role, content: m.role === 'assistant' ? JSON.stringify({ reply: m.text }) : m.text });
        msgs.push({ role: 'user', content: userText });
        try {
          const j = await llm(conversationSystem({ mode, topic, scenario }), msgs, { maxTokens: 2500 });
          const fb = j.feedback || {};
          const feedback = { corrected: fb.corrected || '', better: fb.better || '', errors: (fb.errors || []).filter(e => e && e.type !== 'Pronunciation Issue').map(e => ({ type: ERROR_TYPES.includes(e.type) ? e.type : 'Grammar Mistake', wrong: e.wrong || '', right: e.right || '', explanation: e.explanation_vi || '' })) };
          addUser(userText, feedback, pron, pendingEl);
          logTurn(userText, feedback, pron);
          done = !!j.done;
          addAI(j.reply || 'Thank you.', j.reply_vi, j.hint_vi, j.sample_answer);
          if (done) statusEl.textContent = 'AI đã kết thúc hội thoại. Nhấn “Kết thúc & đánh giá” để xem kết quả.';
          return;
        } catch (e) { toast(`AI (LLM) lỗi: ${e.message}. Chuyển sang kịch bản ngoại tuyến.`, 'warn'); }
      }
      // offline
      const rules = applyRules(userText);
      const feedback = { corrected: rules.errors.length ? rules.corrected : '', better: '', errors: rules.errors };
      addUser(userText, feedback, pron, pendingEl);
      logTurn(userText, feedback, pron);
      qi++;
      const acks = ['Thank you.', 'I see.', 'Great, thanks for sharing.', 'Okay, good.'];
      if (qi < questions.length) addAI(`${acks[qi % acks.length]} ${questions[qi]}`, '', '', '');
      else { done = true; addAI('Thank you. That is the end of our conversation. Well done!', 'Cảm ơn bạn. Cuộc hội thoại kết thúc. Bạn làm tốt lắm!', '', ''); }
    } finally { busy = false; }
  }

  function logTurn(text, feedback, pron) {
    recordAttempt({ kind, target: '', said: text, analysis: { corrected: feedback.corrected || text, errors: feedback.errors || [], isCorrect: !(feedback.errors || []).length }, pron });
  }

  async function submit(text, pron = null) {
    if (!text || busy || done) return;
    const pending = addPending(text);
    await aiTurn(text, pron, pending);
  }

  const rec = useRecording(mic, {
    maxSeconds: 60,
    onInterim: t => (el.querySelector('.interim').textContent = t ? `Đang nghe: “${t}”` : ''),
    onAutoStop: () => { if (rec.active) mic.btn.click(); },
  });
  mic.btn.onclick = async () => {
    if (busy || done || rec.starting) return;
    if (!rec.active) {
      try { await rec.start(); }
      catch (e) { rec.cancel(); mic.set('idle', 'Trả lời bằng giọng nói'); toast(`Không mở được microphone: ${e.message}`, 'error'); }
      return;
    }
    mic.set('busy', 'Processing…');
    try {
      const r = await rec.stop();
      el.querySelector('.interim').textContent = '';
      if (r.seconds < 0.4 || r.peak < 0.015) { toast('Không nghe thấy giọng nói, hãy thử lại.', 'warn'); return; }
      const stt = await transcribe(r.blob, r.browserText);
      if (!stt.text) { toast('Không nhận diện được câu trả lời. Hãy nói rõ hơn hoặc gõ.', 'warn'); return; }
      const pron = caps.pron() && r.seconds <= 30 ? await assessPronunciation(r.blob, stt.text).catch(() => null) : null;
      await submit(stt.text, pron);
    } catch (e) { toast(`Lỗi: ${e.message}`, 'error'); }
    finally { mic.set('idle', 'Trả lời bằng giọng nói'); }
  };
  const sendTyped = () => { const i = el.querySelector('.type-in'); const v = i.value.trim(); i.value = ''; submit(v); };
  el.querySelector('.send').onclick = sendTyped;
  el.querySelector('.type-in').addEventListener('keydown', e => { if (e.key === 'Enter') sendTyped(); });

  el.querySelector('.replay').onclick = () => { const last = [...history].reverse().find(m => m.role === 'assistant'); if (last) Speaker.speak(last.text, { rate }); };
  el.querySelector('.hint').onclick = () => {
    const last = [...history].reverse().find(m => m.role === 'assistant');
    const hint = last?.hint || (scenario ? `Gợi ý: trả lời 1–2 câu. Có thể bắt đầu bằng: “${scenario.phrases[Math.min(qi, scenario.phrases.length - 1)]}”` : 'Gợi ý: trả lời bằng 1–2 câu ngắn, dùng từ vựng bạn đã học.');
    const sample = last?.sample || '';
    const box = h(`<div class="hint-box">💡 ${esc(hint)} ${sample ? `<div>Ví dụ: <b>${esc(sample)}</b> <button class="btn sm ghost">🔊</button></div>` : ''}</div>`);
    box.querySelector('button')?.addEventListener('click', () => Speaker.speak(sample, { rate }));
    chat.appendChild(box); chat.scrollTop = chat.scrollHeight;
  };
  el.querySelector('.end').onclick = () => evaluate();

  async function evaluate() {
    const turns = history.filter(m => m.role === 'user');
    const evalBox = el.querySelector('.convo-eval');
    if (!turns.length) { toast('Bạn chưa trả lời lượt nào.', 'info'); return; }
    done = true; rec.cancel(); Speaker.stop();
    evalBox.innerHTML = '<div class="muted">Đang đánh giá…</div>';
    const prons = turns.map(t => t.pron).filter(p => p?.ok);
    const pronAvg = prons.length ? Math.round(prons.reduce((s, p) => s + p.pron, 0) / prons.length) : null;
    let ev = null, src = 'rules';
    if (useLLM) {
      try {
        const transcript = history.map(m => `${m.role === 'assistant' ? 'AI' : 'LEARNER'}: ${m.text}`).join('\n');
        ev = await llm(EVAL_SYSTEM, [{ role: 'user', content: `Mode: ${mode}. ${scenario ? `Roleplay goal: ${scenario.goal}` : `Topic: ${topic.title}`}\n\nTranscript:\n${transcript}` }], { effort: 'medium', maxTokens: 3000 });
        src = 'llm';
      } catch (e) { toast(`Đánh giá bằng AI lỗi: ${e.message}`, 'warn'); }
    }
    if (!ev) {
      const errs = turns.flatMap(t => t.feedback?.errors || []);
      const words = turns.map(t => t.text.split(/\s+/).length);
      const avgLen = words.reduce((a, b) => a + b, 0) / turns.length;
      const grammar = Math.max(0, Math.round(100 - (errs.length / turns.length) * 25));
      ev = {
        overall: null, scores: { grammar, vocabulary: null, task: null, fluency_text: Math.min(100, Math.round(avgLen * 8)) },
        summary_vi: `Ước lượng theo quy tắc (không phải AI): ${turns.length} lượt trả lời, trung bình ${avgLen.toFixed(1)} từ/lượt, ${errs.length} lỗi được bộ quy tắc phát hiện.`,
        key_errors: errs.slice(0, 6).map(e => ({ wrong: e.wrong, right: e.right, explanation_vi: e.explanation })),
        sentences_to_relearn: errs.slice(0, 4).map(e => e.right), vocab_to_review: [], next_practice_vi: 'Cấu hình LLM để nhận đánh giá chi tiết và bài luyện tiếp theo được cá nhân hóa.',
      };
    }
    const sc = ev.scores || {};
    evalBox.innerHTML = `
      <div class="eval card">
        <h3>Đánh giá sau phiên ${src === 'llm' ? '' : '<span class="tag">ước lượng theo quy tắc</span>'}</h3>
        <div class="score-row">
          ${scoreBox('Tổng (văn bản)', ev.overall)}${scoreBox('Grammar', sc.grammar)}${scoreBox('Vocabulary', sc.vocabulary)}${scoreBox('Task', sc.task, 'hoàn thành mục tiêu')}${scoreBox('Fluency (văn bản)', sc.fluency_text)}
          ${scoreBox('Pronunciation', pronAvg, pronAvg == null ? 'chưa có dữ liệu âm thanh' : 'Azure, trung bình')}
        </div>
        <p>${esc(ev.summary_vi || '')}</p>
        ${(ev.key_errors || []).length ? `<h4>Những lỗi quan trọng</h4><ul>${ev.key_errors.map(e => `<li><span class="e-wrong">${esc(e.wrong)}</span> → <span class="e-right">${esc(e.right)}</span> — ${esc(e.explanation_vi || '')}</li>`).join('')}</ul>` : ''}
        ${(ev.sentences_to_relearn || []).length ? `<h4>Các câu nên học lại</h4><ul>${ev.sentences_to_relearn.map(s => `<li>${esc(s)} <button class="btn sm ghost say" data-t="${esc(s)}">🔊</button></li>`).join('')}</ul>` : ''}
        ${(ev.vocab_to_review || []).length ? `<h4>Từ vựng cần ôn</h4><div>${ev.vocab_to_review.map(v => `<button class="chip say" data-t="${esc(v)}">🔊 ${esc(v)}</button>`).join(' ')}</div>` : ''}
        <h4>Phát âm cần cải thiện</h4>
        <div>${prons.length ? [...new Set(prons.flatMap(p => pronIssues(p).map(i => i.word)))].slice(0, 12).map(w => `<button class="chip say" data-t="${esc(w)}">🔊 ${esc(w)}</button>`).join(' ') || 'Không có từ yếu.' : '<span class="muted">Chưa có dữ liệu đánh giá phát âm (cần Azure Speech).</span>'}</div>
        <h4>Bài luyện tập tiếp theo</h4><p>${esc(ev.next_practice_vi || '')}</p>
        <div class="muted small">Điểm Grammar/Vocabulary/Task/Fluency dựa trên văn bản nhận diện; điểm Pronunciation chỉ lấy từ dữ liệu âm thanh (Azure).</div>
      </div>`;
    evalBox.querySelectorAll('.say').forEach(b => b.onclick = () => Speaker.speak(b.dataset.t));
    app.progress.sessions.push({ at: new Date().toISOString(), kind, title: scenario?.title || topic?.title, mode, turns: turns.length, overall: ev.overall, scores: sc, pron: pronAvg, source: src });
    if (app.progress.sessions.length > 300) app.progress.sessions.shift();
    recordScore({ kind: kind + '-session', grammar: sc.grammar, vocabulary: sc.vocabulary, overall: ev.overall, pronunciation: pronAvg, speaking: sc.fluency_text });
    for (const v of ev.vocab_to_review || []) { app.progress.vocab[v.toLowerCase()] = { ...(app.progress.vocab[v.toLowerCase()] || {}), status: 'learning', due: true }; }
    saveProgress();
    evalBox.scrollIntoView({ behavior: 'smooth' });
  }

  // opener
  setTimeout(() => addAI(questions[0], '', scenario ? `Gợi ý: trả lời câu hỏi bằng 1–2 câu. Bắt đầu bằng: “${scenario.phrases[0]}”` : '', ''), 300);
  el.destroy = () => { rec.cancel(); Speaker.stop(); };
  return el;
}

// ------------------------------------------------------------------ simple MCQ quiz
export function Quiz(items, { onDone, title = '' } = {}) {
  // items: [{q, opts, a, audio?}]
  let score = 0, answered = 0;
  const el = h(`<div class="quiz">${title ? `<h4>${esc(title)}</h4>` : ''}${items.map((it, i) => `
    <div class="q" data-i="${i}">
      <div class="qq">${i + 1}. ${it.audio ? `<button class="btn sm primary qa">🔊 Nghe</button> ` : ''}${esc(it.q)}</div>
      <div class="opts">${it.opts.map((o, k) => `<button type="button" class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>
    </div>`).join('')}<div class="quiz-score"></div></div>`);
  el.querySelectorAll('.q').forEach(qEl => {
    const it = items[+qEl.dataset.i];
    qEl.querySelector('.qa')?.addEventListener('click', () => Speaker.speak(it.audio));
    qEl.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (qEl.dataset.done) return;
      qEl.dataset.done = 1; answered++;
      const k = +b.dataset.k;
      if (k === it.a) { score++; b.classList.add('right'); } else { b.classList.add('wrong'); qEl.querySelector(`.opt[data-k="${it.a}"]`).classList.add('right'); }
      if (answered === items.length) {
        const pct = Math.round((score / items.length) * 100);
        el.querySelector('.quiz-score').innerHTML = `<div class="pill ${pct >= 80 ? 'good' : pct >= 60 ? 'mid' : 'bad'}">Kết quả: ${score}/${items.length} (${pct}%)</div>`;
        onDone && onDone(pct, score);
      }
    });
  });
  return el;
}
