// RTM ENGLISH ACADEMY - screens
import {
  app, caps, esc, toast, Speaker, Recorder, createBrowserRecognizer, transcribe, llm, wordDiff, saveSettings, saveProgress,
  loadStatus, currentDay, studiedDates, pathDates, restartPath, studiedToday, markStudied, dailyDone, markDailyDone, fmtDate, recordScore, today, LABEL, DEFAULT_SETTINGS, loadProgress, HOSTED,
} from './core.js';
import {
  MODULES, LISTENING, ROLEPLAYS, ROLEPLAY_GROUPS, CONVERSATION_MODES, CONVERSATION_TOPICS, TEST_BANK, PHASES,
  dayPlan, ALL_VOCAB, CORE_DEMO, WORD_IPA,
} from './content.js';
import { h, SentenceCard, SpeakingLoop, Conversation, Quiz, playBtn } from './components.js';

const LEVEL_VI = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const modById = id => MODULES.find(m => m.id === id);
const lessonById = id => LISTENING.find(l => l.id === id);
const roleById = id => ROLEPLAYS.find(r => r.id === id);
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const avg = arr => { const v = arr.filter(x => typeof x === 'number' && !isNaN(x)); return v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : null; };

// ---------------------------------------------------------------- shared bits
let modalCleanup = null;
export function openModal(title, content) {
  closeModal();
  const m = h(`<div class="modal-back"><div class="modal"><div class="modal-head"><h3>${esc(title)}</h3><button class="btn ghost close" type="button">✕</button></div><div class="modal-body"></div></div></div>`);
  m.querySelector('.modal-body').appendChild(content);
  m.querySelector('.close').onclick = closeModal;
  m.addEventListener('click', e => { if (e.target === m) closeModal(); });
  document.body.appendChild(m);
  modalCleanup = () => { content.destroy && content.destroy(); m.remove(); };
}
export function closeModal() { if (modalCleanup) { const f = modalCleanup; modalCleanup = null; f(); } Speaker.stop(); }

function practice(item, title = 'Luyện nói') {
  const target = typeof item === 'string' ? { en: item, ipa: WORD_IPA[item.toLowerCase()] || '', vi: '', note: '' } : item;
  openModal(title, SpeakingLoop({ target, kind: 'repeat' }));
}

function aiStatusPanel() {
  const s = app.status;
  const row = (ok, name, real, fallback) => `<li class="${ok === true ? 'ok' : ok === 'partial' ? 'partial' : 'off'}"><b>${name}</b><span>${ok === true ? real : fallback}</span></li>`;
  const tts = caps.tts(), stt = caps.stt();
  return `<ul class="ai-status">
    ${row(tts === 'openai' ? true : tts === 'browser' ? 'partial' : false, 'TTS – AI đọc', 'OpenAI TTS (' + esc(s.ttsModel || '') + ')', tts === 'browser' ? 'Giọng đọc có sẵn của trình duyệt (âm thanh thật, chất lượng phụ thuộc máy). Cấu hình OPENAI_API_KEY để có giọng AI tự nhiên.' : 'Chưa có')}
    ${row(stt === 'openai' || stt === 'azure' ? true : stt === 'browser' ? 'partial' : false, 'STT – AI nghe', LABEL.stt[stt], stt === 'browser' ? 'Nhận diện của trình duyệt Chrome/Edge (âm thanh được trình duyệt gửi tới dịch vụ của Google/Microsoft).' : 'Chưa có – cần OPENAI_API_KEY / AZURE_SPEECH_KEY hoặc Chrome/Edge')}
    ${row(caps.llm() ? true : false, 'LLM – AI hiểu, hội thoại & sửa lỗi', `${esc(s.llm)} · ${esc(s.llmModel || '')}`, s.server ? 'CHƯA HOẠT ĐỘNG – đang dùng kịch bản + bộ quy tắc ngoại tuyến. Cần GEMINI_API_KEY (miễn phí) hoặc ANTHROPIC_API_KEY / OPENAI_API_KEY.' : 'CHƯA HOẠT ĐỘNG – vào Settings, dán Gemini API key (miễn phí) để bật AI sửa lỗi & hội thoại.')}
    ${row(caps.pron() ? true : false, 'Speech Assessment – AI chấm phát âm', 'Azure Pronunciation Assessment', 'CHƯA HOẠT ĐỘNG – không chấm điểm phát âm. Cần AZURE_SPEECH_KEY + AZURE_SPEECH_REGION.')}
    ${s.server ? '' : HOSTED ? '<li class="partial"><b>Bản online</b><span>Chạy không cần server: tiến độ học lưu trên thiết bị này; chưa có chấm điểm phát âm (Azure).</span></li>' : '<li class="off"><b>Server</b><span>Không kết nối được server. Hãy mở app bằng start.bat (http://localhost:8787).</span></li>'}
  </ul>`;
}

function listenDialogue(lesson, { onLine, rateMul = 1 } = {}) {
  let stopped = false;
  const run = (async () => {
    for (let i = 0; i < lesson.lines.length && !stopped; i++) {
      onLine && onLine(i);
      await Speaker.speak(lesson.lines[i].en, { rate: (lesson.rate || 1) * rateMul * (app.settings.speed || 1), role: lesson.lines[i].s });
      if (stopped) break;
      await new Promise(r => setTimeout(r, 350));
    }
    onLine && onLine(-1);
  })();
  return { stop() { stopped = true; Speaker.stop(); }, done: run };
}

/** ghi âm nhanh + nhận diện (dùng cho bài tóm tắt) */
async function quickRecord(btn, outInput) {
  if (btn._rec) {
    const { rec, recog } = btn._rec; btn._rec = null;
    btn.textContent = '⏳ Đang nhận diện…'; btn.disabled = true;
    try {
      const r = await rec.stop();
      const browserText = recog ? await recog.stop() : '';
      const t = await transcribe(r.blob, browserText);
      outInput.value = (outInput.value ? outInput.value + ' ' : '') + t.text;
    } catch (e) { toast(e.message, 'error'); }
    finally { btn.disabled = false; btn.textContent = '🎤 Nói'; }
    return;
  }
  try {
    Speaker.stop();
    const rec = new Recorder(); await rec.start();
    const recog = caps.stt() === 'browser' ? createBrowserRecognizer() : null; recog && recog.start();
    btn._rec = { rec, recog }; btn.textContent = '⏹ Dừng ghi âm';
  } catch (e) { toast(`Không mở được microphone: ${e.message}`, 'error'); }
}

// ================================================================ 1. DASHBOARD
const DAILY_SEGS = [
  { k: 'listen', min: 5, name: 'Nghe hội thoại' }, { k: 'repeat', min: 5, name: 'Nhắc lại theo AI' },
  { k: 'speak', min: 10, name: 'Trò chuyện với AI' }, { k: 'role', min: 5, name: 'Đóng vai' }, { k: 'vocab', min: 5, name: 'Ôn từ vựng' },
];

/** Lịch tháng: chỉ đóng dấu những ngày có học */
function StudyCalendar() {
  const now = new Date(); let y = now.getFullYear(), m = now.getMonth();
  const el = h(`<div class="cal"><div class="cal-head"><button class="btn ghost sm prev" type="button" aria-label="Tháng trước">‹</button><b class="cal-title"></b><button class="btn ghost sm nxt" type="button" aria-label="Tháng sau">›</button></div><div class="cal-grid"></div><div class="cal-foot"></div></div>`);
  const render = () => {
    const first = new Date(y, m, 1), total = new Date(y, m + 1, 0).getDate(), t = today();
    const cells = Array.from({ length: total }, (_, i) => {
      const d = today(new Date(y, m, i + 1)), on = !!app.progress.studyDays[d];
      return `<span class="cal-d ${on ? 'on' : ''} ${d === t ? 'now' : ''} ${d > t ? 'later' : ''}" ${on ? `title="Đã học ${fmtDate(d)}" aria-label="${i + 1}, đã học"` : ''}>${i + 1}</span>`;
    });
    const n = cells.filter(c => c.includes('cal-d on')).length;
    el.querySelector('.cal-title').textContent = `Tháng ${m + 1}/${y}`;
    el.querySelector('.cal-grid').innerHTML = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<span class="cal-w">${x}</span>`).join('') + '<span></span>'.repeat((first.getDay() + 6) % 7) + cells.join('');
    el.querySelector('.cal-foot').innerHTML = n ? `Tháng này học <b>${n}</b> ngày` : 'Tháng này chưa có ngày học';
    el.querySelector('.nxt').disabled = y === now.getFullYear() && m === now.getMonth();
  };
  const move = k => { const d = new Date(y, m + k, 1); y = d.getFullYear(); m = d.getMonth(); render(); };
  el.querySelector('.prev').onclick = () => move(-1);
  el.querySelector('.nxt').onclick = () => move(1);
  render();
  return el;
}

export function Dashboard(root) {
  const p = app.progress; const day = currentDay(); const plan = dayPlan(day);
  const total = studiedDates().length, done = dailyDone(), now = studiedToday();
  const minutes = Object.values(p.minutes).reduce((a, b) => a + b, 0);
  const lessons = Object.values(p.lessons).filter(l => l.done).length;
  const known = ALL_VOCAB.filter(v => p.vocab[v.t.toLowerCase()]?.status === 'known').length;
  const unfixed = p.errors.filter(e => !e.fixed && e.right).filter((e, i, a) => a.findLastIndex(x => x.wrong === e.wrong && x.right === e.right) === i).slice(-5).reverse();
  const weak = Object.entries(p.weakWords).sort((a, b) => b[1].count - a[1].count).slice(0, 8);
  const segInfo = { listen: lessonById(plan.listeningId).title, repeat: modById(plan.moduleId).title, speak: plan.daily.title, role: roleById(plan.roleplayId).title, vocab: '10 thẻ từ' };
  const topic = CONVERSATION_TOPICS.find(t => t.id === plan.topicId);
  const all = done.length === DAILY_SEGS.length;
  root.innerHTML = `
    <div class="home-top">
      <section class="today-box">
        <p class="hello">Chào ${esc(app.settings.name || 'bạn')}</p>
        <h1>Ngày học thứ ${day}<span>/90</span></h1>
        <p class="today-focus">${esc(plan.focus)}</p>
        <ol class="today-list">${DAILY_SEGS.map(s => `<li class="${done.includes(s.k) ? 'done' : ''}"><a href="#/daily/${s.k}"><i></i><span><b>${s.name}</b><small>${esc(segInfo[s.k])}</small></span><em>${s.min} phút</em></a></li>`).join('')}</ol>
        <a class="btn big cta" href="#/daily">${all ? 'Luyện lại bài hôm nay' : done.length ? `Học tiếp (${done.length}/${DAILY_SEGS.length} phần)` : 'Bắt đầu học hôm nay'}</a>
      </section>
      <section class="card cal-card">
        <div class="cal-sum"><b>${total}</b><span>ngày đã học<small>${now ? 'Hôm nay đã được tính' : 'Hôm nay chưa học'}</small></span></div>
      </section>
    </div>
    ${caps.llm() ? '' : '<a class="notice" href="#/settings"><b>AI sửa lỗi và hội thoại đang tắt.</b> App tạm dùng bộ quy tắc có sẵn. Thêm Gemini API key miễn phí trong Cài đặt để bật.</a>'}
    ${plan.test && !p.tests[plan.test] ? `<a class="notice" href="#/path"><b>Bài kiểm tra ${plan.test === 'placement' ? 'đầu vào' : 'đầu ra'}</b> dành cho ngày học này. Mở Lộ trình để làm.</a>` : ''}
    <dl class="facts">
      <div><dt>Phút đã học</dt><dd>${Math.round(minutes)}</dd></div>
      <div><dt>Câu đã nói</dt><dd>${p.utterances.length}</dd></div>
      <div><dt>Bài hoàn thành</dt><dd>${lessons}</dd></div>
      <div><dt>Từ đã thuộc</dt><dd>${known}<small>/${ALL_VOCAB.length}</small></dd></div>
    </dl>
    <div class="grid2">
      <section class="card">
        <h2>Cần luyện lại</h2>
        ${unfixed.length ? `<ul class="fix-list">${unfixed.map(e => `<li><span><span class="e-wrong">${esc(e.wrong || '∅')}</span> → <span class="e-right">${esc(e.right)}</span></span>${e.target ? `<button class="btn sm redo" data-t="${esc(e.target)}">Luyện lại</button>` : ''}</li>`).join('')}</ul>` : '<p class="muted">Chưa có lỗi nào. Khi AI sửa câu của bạn, lỗi sẽ được lưu ở đây để luyện lại.</p>'}
        ${weak.length ? `<h3>Từ phát âm chưa tốt</h3><div>${weak.map(([w, v]) => `<button class="chip pw" data-w="${esc(w)}">${esc(w)} <small>${v.last ?? ''}</small></button>`).join(' ')}</div>` : ''}
      </section>
      <section class="card">
        <h2>Học thêm cùng chủ đề</h2>
        <div class="more">
          <a href="#/module/${plan.moduleId}"><b>${esc(modById(plan.moduleId).title)}</b><small>Module · từ vựng và câu mẫu</small></a>
          <a href="#/conversation/${plan.topicId}"><b>${esc(topic.title)}</b><small>Hội thoại tự do với AI</small></a>
          <a href="#/speaking"><b>Nói một câu bất kỳ</b><small>AI nghe, sửa lỗi và đọc lại câu đúng</small></a>
        </div>
      </section>
    </div>`;
  root.querySelector('.cal-card').appendChild(StudyCalendar());
  root.querySelectorAll('.redo').forEach(b => b.onclick = () => practice({ en: b.dataset.t, ipa: '', vi: '', note: '' }, 'Luyện lại câu đúng'));
  root.querySelectorAll('.pw').forEach(b => b.onclick = () => practice(b.dataset.w, 'Luyện phát âm từ'));
}

// ================================================================ 2. LEARNING PATH
export function Path(root) {
  const day = currentDay(); const p = app.progress; const dates = pathDates();
  root.innerHTML = `
    <h1>Lộ trình 90 ngày học</h1>
    <p class="lead">Học ngày nào tính ngày đó. Nghỉ bao lâu, bạn vẫn học tiếp đúng chỗ đang dừng.</p>
    ${PHASES.map(ph => {
      const n = Math.max(0, Math.min(dates.length, ph.to) - ph.from + 1), len = ph.to - ph.from + 1;
      return `<section class="phase card">
        <div class="phase-head"><h2>${LEVEL_VI[ph.level]}</h2><span class="muted">Ngày ${ph.from}–${ph.to} · đã học ${n}/${len}</span></div>
        <div class="muted small">${ph.focus.join(' · ')}</div>
        <div class="days">${Array.from({ length: len }, (_, i) => ph.from + i).map(d => `<button type="button" class="day ${d === day ? 'today' : ''} ${d <= dates.length ? 'studied' : ''} ${p.days[d] ? 'done' : ''}" data-d="${d}" ${d <= dates.length ? `title="Đã học ${fmtDate(dates[d - 1])}"` : ''}>${d}</button>`).join('')}</div>
      </section>`;
    }).join('')}
    <div class="legend small muted"><span><i class="day studied"></i> Có học</span><span><i class="day studied done"></i> Xong đủ 5 phần</span><span><i class="day today"></i> Ngày học hiện tại</span></div>
    <div class="day-detail"></div>
    ${dates.length ? `<div class="card restart"><div><h2>Muốn học lại từ đầu?</h2><p>Lộ trình quay về ngày 1. Từ đã thuộc, lỗi đã lưu và lịch ngày học vẫn giữ nguyên.</p></div><button class="btn t-restart" type="button">Học lại từ ngày 1</button></div>` : ''}
    <div class="tests card">
      <h2>Kiểm tra đầu vào và đầu ra</h2>
      <p>Đầu vào: ${p.tests.placement ? `<b>${p.tests.placement.pct}%</b> (${fmtDate(p.tests.placement.date)}), cấp độ gợi ý <b>${LEVEL_VI[p.tests.placement.level] || ''}</b>` : 'chưa làm'} · Đầu ra: ${p.tests.exit ? `<b>${p.tests.exit.pct}%</b> (${fmtDate(p.tests.exit.date)})` : 'chưa làm'}
      ${p.tests.placement && p.tests.exit ? ` · Thay đổi: <b>${p.tests.exit.pct - p.tests.placement.pct >= 0 ? '+' : ''}${p.tests.exit.pct - p.tests.placement.pct}</b> điểm` : ''}</p>
      <div class="row"><button class="btn t-in">Làm bài đầu vào</button><button class="btn t-out">Làm bài đầu ra</button></div>
    </div>`;
  const detail = root.querySelector('.day-detail');
  const show = d => {
    const pl = dayPlan(d);
    root.querySelectorAll('.days .day').forEach(b => b.classList.toggle('sel', +b.dataset.d === d));
    detail.innerHTML = `<section class="card"><h2>Ngày ${d}: ${esc(pl.focus)}</h2>
      ${d <= dates.length ? `<p class="ok">✓ Đã học ${fmtDate(dates[d - 1])}${p.days[d] ? ', xong đủ 5 phần' : ''}</p>` : ''}
      <ul class="plan-list">
        ${pl.test ? `<li><span>Kiểm tra</span>Bài ${pl.test === 'placement' ? 'đầu vào' : 'đầu ra'} (cuối trang)</li>` : ''}
        <li><span>Nghe</span><a href="#/listening/${pl.listeningId}">${esc(lessonById(pl.listeningId).title)}</a></li>
        <li><span>Nhắc lại</span><a href="#/module/${pl.moduleId}">${esc(modById(pl.moduleId).title)}</a></li>
        <li><span>Trò chuyện</span><b>${esc(pl.daily.title)}</b></li>
        <li><span>Đóng vai</span><a href="#/roleplay/${pl.roleplayId}">${esc(roleById(pl.roleplayId).title)}</a></li>
        <li><span>Từ vựng</span>Ôn 10 thẻ</li>
      </ul>
      ${d === day ? '<a class="btn primary" href="#/daily">Học ngày này</a>' : ''}</section>`;
  };
  root.querySelectorAll('.days .day').forEach(b => b.onclick = () => { show(+b.dataset.d); detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
  show(day);
  const runTest = kind => {
    const bank = TEST_BANK.filter((_, i) => (kind === 'placement' ? i % 2 === 0 : i % 2 === 1));
    const listen = shuffle(MODULES.flatMap(m => m.sentences)).slice(0, 4).map(s => {
      const others = shuffle(MODULES.flatMap(m => m.sentences).filter(x => x !== s)).slice(0, 2);
      const opts = shuffle([s, ...others]);
      return { q: 'Nghe và chọn câu đúng', audio: s.en, opts: opts.map(o => o.en), a: opts.indexOf(s) };
    });
    const box = h('<div></div>');
    box.appendChild(h(`<p class="muted">${bank.length} câu ngữ pháp/từ vựng + ${listen.length} câu nghe. Phần nói được đánh giá trong các bài luyện nói.</p>`));
    box.appendChild(Quiz([...bank, ...listen], {
      onDone: pct => {
        const level = pct >= 80 ? 'advanced' : pct >= 50 ? 'intermediate' : 'beginner';
        p.tests[kind] = { pct, date: today(), level };
        recordScore({ kind: 'test-' + kind, listening: pct });
        if (kind === 'placement') { app.settings.level = level; saveSettings(); }
        saveProgress();
        box.appendChild(h(`<p class="ok">Đã lưu kết quả. ${kind === 'placement' ? `Cấp độ gợi ý: <b>${LEVEL_VI[level]}</b> (đã cập nhật trong Cài đặt).` : ''}</p>`));
      },
    }));
    openModal(kind === 'placement' ? 'Bài kiểm tra đầu vào' : 'Bài kiểm tra đầu ra', box);
  };
  root.querySelector('.t-restart')?.addEventListener('click', () => {
    if (!confirm('Đưa lộ trình về ngày 1 để học lại? Từ đã thuộc, lỗi đã lưu và lịch ngày học vẫn giữ nguyên.')) return;
    restartPath(); toast('Đã quay về ngày 1.', 'ok'); Path(root); window.scrollTo(0, 0);
  });
  root.querySelector('.t-in').onclick = () => runTest('placement');
  root.querySelector('.t-out').onclick = () => runTest('exit');
}

// ================================================================ MODULE detail (10 module)
export function Modules(root) {
  root.innerHTML = `<h1>RTM English Curriculum – 10 Module</h1>
    <div class="cards">${MODULES.map(m => `<a class="mcard" href="#/module/${m.id}"><div class="mno">${m.no}</div><div><b>${esc(m.title)}</b><div class="muted">${esc(m.vi)} · ${LEVEL_VI[m.level]}</div>
      ${app.progress.lessons[m.id]?.done ? '<span class="ok small">✓ đã hoàn thành</span>' : ''}</div></a>`).join('')}</div>`;
}

export function ModuleDetail(root, id) {
  const m = modById(id); if (!m) { root.textContent = 'Không tìm thấy module'; return; }
  root.innerHTML = `
    <a href="#/modules" class="small">← 10 Module</a>
    <h1>Module ${m.no}: ${esc(m.title)}</h1>
    <p>${esc(m.vi)} · <span class="tag">${LEVEL_VI[m.level]}</span> · ${esc(m.goal)}</p>
    <div class="tabs"><button data-t="lesson" class="on">Bài học & Audio</button><button data-t="vocab">Từ vựng</button><button data-t="speak">Luyện nói / phát âm</button><button data-t="listen">Bài tập nghe</button><button data-t="test">Kiểm tra cuối bài</button></div>
    <div class="tab-body"></div>`;
  const body = root.querySelector('.tab-body');
  let cleanup = null;
  const tabs = {
    lesson() {
      body.innerHTML = '<p class="muted">Bấm từng từ để nghe riêng từ đó. Chọn tốc độ 0.5x – 1.5x.</p>';
      m.sentences.forEach(s => body.appendChild(SentenceCard(s)));
      const dl = LISTENING.filter(l => l.level === m.level);
      body.appendChild(h(`<div class="card"><b>Hội thoại liên quan:</b> ${dl.map(l => `<a href="#/listening/${l.id}">${esc(l.title)}</a>`).join(' · ')}</div>`));
    },
    vocab() { body.innerHTML = ''; body.appendChild(vocabGrid(m.vocab.map(v => ({ ...v, moduleId: m.id })))); },
    speak() {
      body.innerHTML = '<p class="muted">Chọn câu để luyện theo vòng lặp: AI đọc → bạn nói → AI sửa → AI đọc lại → bạn nói lại.</p>';
      const sel = h(`<div class="row">${m.sentences.map((s, i) => `<button class="chip" data-i="${i}">${i + 1}. ${esc(s.en)}</button>`).join('')}</div>`);
      body.appendChild(sel);
      const holder = h('<div></div>'); body.appendChild(holder);
      const pick = i => { cleanup && cleanup(); holder.innerHTML = ''; const l = SpeakingLoop({ target: m.sentences[i], kind: 'repeat' }); holder.appendChild(l); cleanup = l.destroy; sel.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', +c.dataset.i === i)); };
      sel.querySelectorAll('.chip').forEach(c => c.onclick = () => pick(+c.dataset.i));
      pick(0);
    },
    listen() {
      body.innerHTML = '';
      const items = m.sentences.map(s => { const opts = shuffle([s, ...shuffle(m.sentences.filter(x => x !== s)).slice(0, 2)]); return { q: 'Listen and Choose – nghe và chọn câu đúng', audio: s.en, opts: opts.map(o => o.en), a: opts.indexOf(s) }; });
      body.appendChild(Quiz(items, { onDone: pct => recordScore({ kind: 'listening', listening: pct }) }));
    },
    test() {
      body.innerHTML = '';
      const vq = shuffle(m.vocab).slice(0, 4).map(v => { const opts = shuffle([v, ...shuffle(m.vocab.filter(x => x !== v)).slice(0, 2)]); return { q: `“${v.t}” nghĩa là gì?`, audio: v.t, opts: opts.map(o => o.vi), a: opts.indexOf(v) }; });
      const lq = shuffle(m.sentences).slice(0, 2).map(s => { const opts = shuffle([s, ...shuffle(m.sentences.filter(x => x !== s)).slice(0, 2)]); return { q: 'Nghe và chọn câu đúng', audio: s.en, opts: opts.map(o => o.en), a: opts.indexOf(s) }; });
      body.appendChild(Quiz([...vq, ...lq], {
        title: 'Kiểm tra cuối bài (phần nói: luyện ở tab “Luyện nói”)',
        onDone: pct => { app.progress.lessons[m.id] = { done: pct >= 60, score: pct, date: today() }; recordScore({ kind: 'module-test', listening: pct, vocabulary: pct }); saveProgress(); toast(pct >= 60 ? 'Đã hoàn thành module!' : 'Chưa đạt 60%, hãy ôn lại và làm lại.', pct >= 60 ? 'ok' : 'warn'); },
      }));
    },
  };
  root.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { cleanup && cleanup(); cleanup = null; Speaker.stop(); root.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); tabs[b.dataset.t](); });
  tabs.lesson();
  return () => cleanup && cleanup();
}

// ================================================================ 3. LISTENING LAB
export function ListeningLab(root, id) {
  if (id) return ListeningLesson(root, lessonById(id));
  root.innerHTML = `<h1>AI Listening Lab</h1><p class="muted">Mỗi bài gồm 6 lần nghe: không phụ đề → transcript → bản dịch → từng câu & câu hỏi → tóm tắt → AI kiểm tra.</p>
    ${['beginner', 'intermediate', 'advanced'].map(lv => `<h2>${LEVEL_VI[lv]}</h2><div class="cards">${LISTENING.filter(l => l.level === lv).map(l => `
      <a class="mcard" href="#/listening/${l.id}"><div class="mno">🎧</div><div><b>${esc(l.title)}</b><div class="muted">${esc(l.vi)}</div>${app.progress.lessons[l.id]?.done ? `<span class="ok small">✓ ${app.progress.lessons[l.id].score}%</span>` : ''}</div></a>`).join('')}</div>`).join('')}`;
}

function ListeningLesson(root, L) {
  if (!L) { root.textContent = 'Không tìm thấy bài nghe'; return; }
  let player = null; let loopCleanup = null;
  root.innerHTML = `
    <a href="#/listening" class="small">← AI Listening Lab</a>
    <h1>🎧 ${esc(L.title)}</h1><p>${esc(L.vi)} · <span class="tag">${LEVEL_VI[L.level]}</span> · ${Object.values(L.speakers).map(esc).join(' & ')}</p>
    <div class="tabs">${['Lần 1: Nghe', 'Lần 2: Transcript', 'Lần 3: Bản dịch', 'Lần 4: Từng câu & câu hỏi', 'Lần 5: Tóm tắt', 'Lần 6: AI kiểm tra'].map((t, i) => `<button data-s="${i + 1}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div>
    <div class="player card">
      <button class="btn primary big play">▶ Nghe toàn bộ</button>
      <button class="btn stop">⏹ Dừng</button>
      <label>Tốc độ <select class="rate">${[0.5, 0.75, 1, 1.25, 1.5].map(r => `<option value="${r}" ${r === 1 ? 'selected' : ''}>${r}x</option>`).join('')}</select></label>
    </div>
    <div class="step-body"></div>`;
  const body = root.querySelector('.step-body');
  const rateSel = root.querySelector('.rate');
  const highlight = i => body.querySelectorAll('.line').forEach((el, k) => el.classList.toggle('reading', k === i));
  root.querySelector('.play').onclick = () => { player && player.stop(); player = listenDialogue(L, { onLine: highlight, rateMul: +rateSel.value }); };
  root.querySelector('.stop').onclick = () => player && player.stop();
  const linesHtml = (vi, perLine) => `<div class="dialogue">${L.lines.map((l, i) => `<div class="line"><span class="spk">${esc(L.speakers[l.s])}</span><span class="en">${esc(l.en)}</span>${vi ? `<span class="vi">${esc(l.vi)}</span>` : ''}${perLine ? `<button class="btn sm pl" data-i="${i}">▶</button><button class="btn sm ghost sl" data-i="${i}">🐢</button><button class="btn sm ghost rp" data-i="${i}">🎤 Nói lại</button>` : ''}</div>`).join('')}</div>`;
  const bindLines = () => {
    body.querySelectorAll('.pl').forEach(b => b.onclick = () => Speaker.speak(L.lines[+b.dataset.i].en, { role: L.lines[+b.dataset.i].s, rate: +rateSel.value }));
    body.querySelectorAll('.sl').forEach(b => b.onclick = () => Speaker.speak(L.lines[+b.dataset.i].en, { role: L.lines[+b.dataset.i].s, rate: 0.7 }));
    body.querySelectorAll('.rp').forEach(b => b.onclick = () => { const l = L.lines[+b.dataset.i]; practice({ en: l.en, ipa: '', vi: l.vi, note: '' }, 'Listen and Repeat'); });
  };
  const steps = {
    1() { body.innerHTML = `<div class="card"><h3>Lần 1 – Nghe toàn bộ, không phụ đề</h3><p>Nhấn <b>Nghe toàn bộ</b>. Cố gắng hiểu ý chính: ai nói chuyện với ai, về việc gì?</p></div>`; },
    2() { body.innerHTML = `<h3>Lần 2 – Nghe và xem transcript tiếng Anh</h3>${linesHtml(false, false)}`; },
    3() { body.innerHTML = `<h3>Lần 3 – Transcript + bản dịch tiếng Việt</h3>${linesHtml(true, false)}`; },
    4() {
      body.innerHTML = `<h3>Lần 4 – Nghe từng câu và trả lời câu hỏi</h3>${linesHtml(false, true)}<h3>Multiple Choice</h3><div class="mcq"></div><h3>Fill in the Blank</h3><div class="blanks"></div>`;
      bindLines();
      body.querySelector('.mcq').appendChild(Quiz(L.mcq, { onDone: pct => recordScore({ kind: 'listening', listening: pct }) }));
      const bl = body.querySelector('.blanks');
      L.blanks.forEach(b => {
        const line = L.lines[b.line];
        const shown = line.en.replace(new RegExp(`\\b${b.word.replace('-', '\\-')}\\b`, 'i'), '_____');
        const row = h(`<div class="blank-row"><button class="btn sm">▶</button> ${esc(shown)} <input placeholder="từ còn thiếu"><button class="btn sm chk">Kiểm tra</button><span class="res"></span></div>`);
        row.querySelector('button').onclick = () => Speaker.speak(line.en, { role: line.s });
        row.querySelector('.chk').onclick = () => { const ok = row.querySelector('input').value.trim().toLowerCase() === b.word.toLowerCase(); row.querySelector('.res').innerHTML = ok ? '<span class="ok">✓ Đúng</span>' : `<span class="e-wrong">✗</span> Đáp án: <b>${esc(b.word)}</b>`; };
        bl.appendChild(row);
      });
    },
    5() {
      body.innerHTML = `<h3>Lần 5 – Nghe lại và tóm tắt bằng tiếng Anh</h3>
        <p class="muted">Nói hoặc gõ 2–3 câu tóm tắt nội dung. ${caps.llm() ? 'AI sẽ nhận xét.' : 'Chưa có LLM: hệ thống so sánh từ khóa với bản tóm tắt mẫu.'}</p>
        <textarea class="sum" rows="4" placeholder="The dialogue is about..."></textarea>
        <div class="row"><button class="btn rec">🎤 Nói</button><button class="btn primary check">Gửi tóm tắt</button></div><div class="sum-res"></div>`;
      const ta = body.querySelector('.sum');
      body.querySelector('.rec').onclick = e => quickRecord(e.currentTarget, ta);
      body.querySelector('.check').onclick = async () => {
        const text = ta.value.trim(); if (!text) return;
        const out = body.querySelector('.sum-res');
        out.innerHTML = '<span class="muted">Đang chấm…</span>';
        if (caps.llm()) {
          try {
            const j = await llm('You check a Vietnamese learner\'s English summary of a listening dialogue. Return ONLY JSON: {"score": 0-100, "covered_vi": string, "missing_vi": string, "corrected": string, "tip_vi": string}. Score content coverage and clarity, not pronunciation. Vietnamese for explanations.',
              [{ role: 'user', content: `Dialogue:\n${L.lines.map(l => `${L.speakers[l.s]}: ${l.en}`).join('\n')}\n\nLearner summary: ${text}` }]);
            out.innerHTML = `<div class="card"><div class="pill ${j.score >= 80 ? 'good' : j.score >= 60 ? 'mid' : 'bad'}">Điểm tóm tắt: ${j.score}</div><p>✓ ${esc(j.covered_vi)}</p><p>✗ ${esc(j.missing_vi)}</p><p>Câu chỉnh sửa: <b>${esc(j.corrected)}</b> <button class="btn sm pc">🔊</button></p><p>💡 ${esc(j.tip_vi)}</p></div>`;
            out.querySelector('.pc').onclick = () => Speaker.speak(j.corrected);
            recordScore({ kind: 'listening-summary', listening: j.score });
            return;
          } catch (e) { toast(`AI lỗi: ${e.message}`, 'warn'); }
        }
        const key = new Set(L.summary.toLowerCase().match(/[a-z-]{4,}/g));
        const got = new Set(text.toLowerCase().match(/[a-z-]{4,}/g) || []);
        const hit = [...key].filter(k => got.has(k)).length;
        const pct = Math.round((hit / key.size) * 100);
        out.innerHTML = `<div class="card"><div class="pill">Trùng từ khóa với bản mẫu: ${pct}% (ước lượng, không phải AI)</div><p>Bản tóm tắt mẫu: <b>${esc(L.summary)}</b> <button class="btn sm pc">🔊</button></p></div>`;
        out.querySelector('.pc').onclick = () => Speaker.speak(L.summary);
      };
    },
    6() {
      body.innerHTML = `<h3>Lần 6 – AI kiểm tra mức độ hiểu</h3><h4>Dictation – nghe và chép lại</h4><div class="dict"></div><h4>Listen and Choose</h4><div class="lc"></div><h4>Listen and Repeat</h4><div class="lr"></div>`;
      const line = L.lines[L.dictation];
      const d = h(`<div><button class="btn primary">▶ Nghe câu</button> <button class="btn ghost">🐢</button><textarea rows="2" placeholder="Gõ lại câu bạn nghe được"></textarea><button class="btn chk">Kiểm tra</button><div class="res"></div></div>`);
      const [b1, b2] = d.querySelectorAll('button');
      b1.onclick = () => Speaker.speak(line.en, { role: line.s }); b2.onclick = () => Speaker.speak(line.en, { role: line.s, rate: 0.65 });
      let dictScore = null, chooseScore = null;
      const finish = () => {
        if (dictScore == null || chooseScore == null) return;
        const score = Math.round((dictScore + chooseScore) / 2);
        app.progress.lessons[L.id] = { done: true, score, date: today() };
        recordScore({ kind: 'listening', listening: score }); saveProgress();
        body.appendChild(h(`<div class="card ok">✓ Hoàn thành bài nghe. Điểm hiểu bài: <b>${score}%</b></div>`));
      };
      d.querySelector('.chk').onclick = () => {
        const df = wordDiff(line.en, d.querySelector('textarea').value);
        dictScore = df.match;
        d.querySelector('.res').innerHTML = `<div class="pill ${df.match >= 80 ? 'good' : df.match >= 60 ? 'mid' : 'bad'}">Chính xác ${df.match}%</div> <div>${df.ops.map(o => o.op === 'eq' ? esc(o.a) : o.op === 'del' ? `<span class="d-del">${esc(o.a)}</span>` : `<span class="d-ins">${esc(o.b)}</span>`).join(' ')}</div><div>Câu đúng: <b>${esc(line.en)}</b></div>`;
        finish();
      };
      body.querySelector('.dict').appendChild(d);
      const items = shuffle(L.lines.map((l, i) => i)).slice(0, 3).map(i => { const opts = shuffle([i, ...shuffle(L.lines.map((_, k) => k).filter(k => k !== i)).slice(0, 2)]); return { q: 'Câu nào bạn vừa nghe?', audio: L.lines[i].en, opts: opts.map(k => L.lines[k].en), a: opts.indexOf(i) }; });
      body.querySelector('.lc').appendChild(Quiz(items, { onDone: pct => { chooseScore = pct; finish(); } }));
      const loop = SpeakingLoop({ target: { en: line.en, ipa: '', vi: line.vi, note: '' }, kind: 'listen-repeat' });
      loopCleanup = loop.destroy;
      body.querySelector('.lr').appendChild(loop);
    },
  };
  root.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
    loopCleanup && loopCleanup(); loopCleanup = null; player && player.stop();
    root.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    steps[b.dataset.s]();
  });
  steps[1]();
  return () => { player && player.stop(); loopCleanup && loopCleanup(); };
}

// ================================================================ 4. AI SPEAKING COACH
export function SpeakingCoach(root) {
  let cleanup = null;
  root.innerHTML = `
    <h1>AI Speaking Coach</h1>
    <p class="muted">Vòng lặp học cốt lõi: <b>AI đọc → Bạn nghe → Bạn nói → AI nghe → AI sửa → AI đọc lại → Bạn nói lại</b>.</p>
    <div class="tabs"><button data-t="core" class="on">Tình huống cốt lõi</button><button data-t="repeat">Repeat after AI</button><button data-t="free">Nói tự do</button></div>
    <div class="coach-body"></div>`;
  const body = root.querySelector('.coach-body');
  const mount = el => { cleanup && cleanup(); body.innerHTML = ''; body.appendChild(el); cleanup = el.destroy; };
  const tabs = {
    core() {
      const wrap = h(`<div><div class="card tip">Thử nói sai có chủ đích: <b>“I responsible manage 500 outlet.”</b> để xem AI phân tích, giải thích bằng tiếng Việt, đọc lại câu đúng và yêu cầu bạn nói lại.</div></div>`);
      const loop = SpeakingLoop({ target: CORE_DEMO, kind: 'repeat' });
      wrap.appendChild(loop); wrap.destroy = loop.destroy; mount(wrap);
    },
    repeat() {
      const wrap = h(`<div><div class="row"><select class="mod">${MODULES.map(m => `<option value="${m.id}">${m.no}. ${esc(m.title)}</option>`).join('')}</select><select class="sen"></select></div><div class="holder"></div></div>`);
      const modSel = wrap.querySelector('.mod'), senSel = wrap.querySelector('.sen'), holder = wrap.querySelector('.holder');
      let inner = null;
      const fillS = () => { senSel.innerHTML = modById(modSel.value).sentences.map((s, i) => `<option value="${i}">${esc(s.en)}</option>`).join(''); };
      const show = () => { inner && inner(); holder.innerHTML = ''; const l = SpeakingLoop({ target: modById(modSel.value).sentences[+senSel.value], kind: 'repeat' }); holder.appendChild(l); inner = l.destroy; };
      modSel.onchange = () => { fillS(); show(); }; senSel.onchange = show;
      fillS(); show(); wrap.destroy = () => inner && inner(); mount(wrap);
    },
    free() { mount(SpeakingLoop({ target: null, kind: 'free' })); },
  };
  root.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { root.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); tabs[b.dataset.t](); });
  tabs.core();
  return () => cleanup && cleanup();
}

// ================================================================ 5. PRONUNCIATION PRACTICE
export function Pronunciation(root) {
  let cleanup = null;
  const weak = Object.entries(app.progress.weakWords).sort((a, b) => b[1].count - a[1].count).slice(0, 20);
  root.innerHTML = `
    <h1>Pronunciation Practice</h1>
    ${caps.pron() ? '<div class="card ok">✓ Azure Pronunciation Assessment đang hoạt động: điểm phát âm dựa trên dữ liệu âm thanh của bạn (độ chính xác từng từ, âm vị, độ trôi chảy, prosody).</div>'
      : '<div class="card warn">⚠️ Chưa cấu hình Azure Speech → <b>không chấm điểm phát âm</b>. Bạn vẫn luyện được: nghe mẫu, ghi âm, nghe lại giọng mình và so khớp văn bản nhận diện (không phải điểm phát âm).</div>'}
    <div class="card">
      <h3>Lưu ý phát âm thường gặp với người Việt</h3>
      <ul>
        <li><b>Âm cuối</b>: không bỏ âm cuối /s/, /t/, /k/, /d/ – ví dụ <i>outlets</i> /ˈaʊtlets/, <i>increased</i> /ɪnˈkriːst/.</li>
        <li><b>Trọng âm</b>: <i>distributor</i> /dɪˈstrɪbjətər/ nhấn âm 2; <i>territory</i> /ˈterətɔːri/ nhấn âm 1.</li>
        <li><b>/θ/ và /ð/</b>: <i>three, month, this, the</i> – đặt đầu lưỡi giữa hai răng.</li>
        <li><b>Âm /ʃ/ và /tʃ/</b>: <i>shelf</i> vs <i>check</i>.</li>
      </ul>
    </div>
    <h3>Từ bạn phát âm chưa tốt</h3>
    <div class="row">${weak.length ? weak.map(([w, v]) => `<button class="chip pick" data-w="${esc(w)}">${esc(w)} <small>${v.last ?? ''}</small></button>`).join('') : '<span class="muted">Chưa có (cần dữ liệu đánh giá phát âm).</span>'}</div>
    <h3>Từ vựng RTM</h3>
    <div class="row"><select class="mod">${MODULES.map(m => `<option value="${m.id}">${m.no}. ${esc(m.title)}</option>`).join('')}</select></div>
    <div class="row words"></div>
    <div class="holder"></div>`;
  const holder = root.querySelector('.holder');
  const show = target => { cleanup && cleanup(); holder.innerHTML = ''; const l = SpeakingLoop({ target, kind: 'pronunciation', allowTyping: false }); holder.appendChild(l); cleanup = l.destroy; holder.scrollIntoView({ behavior: 'smooth' }); };
  const fill = () => {
    const m = modById(root.querySelector('.mod').value);
    const box = root.querySelector('.words');
    box.innerHTML = m.vocab.map((v, i) => `<button class="chip v" data-i="${i}">${esc(v.t)} <small>/${esc(v.ipa)}/</small></button>`).join('') + m.sentences.map((s, i) => `<button class="chip s" data-i="${i}">📄 ${esc(s.en)}</button>`).join('');
    box.querySelectorAll('.v').forEach(b => b.onclick = () => { const v = m.vocab[+b.dataset.i]; show({ en: v.t, ipa: v.ipa, vi: v.vi, note: v.ex }); });
    box.querySelectorAll('.s').forEach(b => b.onclick = () => show(m.sentences[+b.dataset.i]));
  };
  root.querySelector('.mod').onchange = fill; fill();
  root.querySelectorAll('.pick').forEach(b => b.onclick = () => show({ en: b.dataset.w, ipa: WORD_IPA[b.dataset.w] || '', vi: '', note: '' }));
  return () => cleanup && cleanup();
}

// ================================================================ 6. AI CONVERSATION
export function ConversationView(root, topicId) {
  let cleanup = null;
  const topic = CONVERSATION_TOPICS.find(t => t.id === topicId);
  if (topic) {
    root.innerHTML = `<a href="#/conversation" class="small">← AI Conversation</a><h1>💬 ${esc(topic.title)}</h1><p class="muted">${esc(topic.vi)} · ${CONVERSATION_MODES[topic.mode].label} – ${esc(CONVERSATION_MODES[topic.mode].vi)}</p>`;
    const c = Conversation({ mode: topic.mode, topic, kind: 'conversation', rate: CONVERSATION_MODES[topic.mode].rate });
    root.appendChild(c); return c.destroy;
  }
  root.innerHTML = `<h1>AI Conversation</h1><p class="muted">Hội thoại nhiều lượt bằng giọng nói với giáo viên AI. Lỗi được tổng hợp sau mỗi lượt, không ngắt lời bạn.</p>
    ${Object.entries(CONVERSATION_MODES).map(([k, mo]) => `<h2>${esc(mo.label)}</h2><p class="muted">${esc(mo.vi)}</p><div class="cards">${CONVERSATION_TOPICS.filter(t => t.mode === k).map(t => `<a class="mcard" href="#/conversation/${t.id}"><div class="mno">💬</div><div><b>${esc(t.title)}</b><div class="muted">${esc(t.vi)}</div></div></a>`).join('')}</div>`).join('')}`;
  return () => cleanup && cleanup();
}

// ================================================================ 7. BUSINESS ROLEPLAY
export function RoleplayView(root, id) {
  const r = id && roleById(id);
  if (r) {
    const mode = r.level === 'beginner' ? 'beginner' : r.level === 'intermediate' ? 'normal' : 'professional';
    root.innerHTML = `<a href="#/roleplay" class="small">← Business Roleplay</a><h1>🤝 ${esc(r.title)}</h1><p>${esc(r.vi)} · <span class="tag">${esc(ROLEPLAY_GROUPS[r.group])}</span> <span class="tag">${LEVEL_VI[r.level]}</span></p>`;
    const c = Conversation({ mode, scenario: r, kind: 'roleplay', rate: CONVERSATION_MODES[mode].rate });
    root.appendChild(c); return c.destroy;
  }
  root.innerHTML = `<h1>RTM Business Roleplay</h1><p class="muted">${ROLEPLAYS.length} tình huống thực tế. AI đóng vai ASM, SS, SR, NPP hoặc lãnh đạo.</p>
    ${Object.entries(ROLEPLAY_GROUPS).map(([g, name]) => `<h2>${esc(name)}</h2><div class="cards">${ROLEPLAYS.filter(x => x.group === g).map(x => `
      <a class="mcard" href="#/roleplay/${x.id}"><div class="mno">${x.id.slice(1)}</div><div><b>${esc(x.title)}</b><div class="muted">${esc(x.vi)} · AI: ${esc(x.aiRole.split(',')[0])}</div><span class="tag">${LEVEL_VI[x.level]}</span></div></a>`).join('')}</div>`).join('')}`;
}

// ================================================================ 8. RTM VOCABULARY
function vocabGrid(list) {
  const p = app.progress;
  const el = h(`<div class="vgrid">${list.map((v, i) => {
    const st = p.vocab[v.t.toLowerCase()]?.status || 'new';
    return `<div class="vcard" data-i="${i}">
      <div class="vt">${esc(v.t)} <span class="vs ${st}">${st === 'known' ? 'Đã thuộc' : st === 'learning' ? 'Đang học' : 'Mới'}</span></div>
      <div class="ipa">/${esc(v.ipa)}/</div>
      <div class="vvi">${esc(v.vi)}</div>
      <div class="vex">“${esc(v.ex)}”<div class="muted small">${esc(v.exVi)}</div></div>
      <div class="row"><button class="btn sm primary l">🔊 Listen</button><button class="btn sm le">▶ Ví dụ</button><button class="btn sm p">🎤 Practice</button><button class="btn sm ghost k">✓ Đã thuộc</button></div>
    </div>`;
  }).join('')}</div>`);
  el.querySelectorAll('.vcard').forEach(c => {
    const v = list[+c.dataset.i];
    c.querySelector('.l').onclick = () => Speaker.speak(v.t, { rate: 0.85 });
    c.querySelector('.le').onclick = () => Speaker.speak(v.ex);
    c.querySelector('.p').onclick = () => practice({ en: v.t, ipa: v.ipa, vi: v.vi, note: `Ví dụ: ${v.ex}` }, `Practice: ${v.t}`);
    c.querySelector('.k').onclick = () => { p.vocab[v.t.toLowerCase()] = { status: 'known', at: today() }; markStudied(); saveProgress(); c.querySelector('.vs').className = 'vs known'; c.querySelector('.vs').textContent = 'Đã thuộc'; };
  });
  return el;
}

function flashcards(list, { onDone } = {}) {
  let i = 0, known = 0;
  const el = h(`<div class="flash"><div class="fc"></div><div class="row"><button class="btn primary flip">Lật thẻ</button><button class="btn ok yes" disabled>✓ Nhớ</button><button class="btn warn no" disabled>✗ Chưa nhớ</button></div><div class="muted fc-count"></div></div>`);
  const fc = el.querySelector('.fc');
  const render = () => {
    if (i >= list.length) { fc.innerHTML = `<div class="fc-front">Hoàn thành! Nhớ ${known}/${list.length} từ.</div>`; el.querySelector('.row').classList.add('hidden'); onDone && onDone(known, list.length); return; }
    const v = list[i];
    fc.innerHTML = `<div class="fc-front">${esc(v.t)} <button class="btn sm ghost">🔊</button></div><div class="fc-back hidden"><div class="ipa">/${esc(v.ipa)}/</div><div>${esc(v.vi)}</div><div class="muted">${esc(v.ex)}</div></div>`;
    fc.querySelector('button').onclick = () => Speaker.speak(v.t, { rate: 0.85 });
    Speaker.speak(v.t, { rate: 0.85 });
    el.querySelector('.fc-count').textContent = `${i + 1}/${list.length}`;
    el.querySelector('.yes').disabled = el.querySelector('.no').disabled = true;
  };
  el.querySelector('.flip').onclick = () => { fc.querySelector('.fc-back')?.classList.remove('hidden'); el.querySelector('.yes').disabled = el.querySelector('.no').disabled = false; };
  const mark = ok => { const v = list[i]; app.progress.vocab[v.t.toLowerCase()] = { status: ok ? 'known' : 'learning', at: today(), due: !ok }; if (ok) known++; markStudied(); saveProgress(); i++; render(); };
  el.querySelector('.yes').onclick = () => mark(true);
  el.querySelector('.no').onclick = () => mark(false);
  render();
  return el;
}

function reviewList(n = 10, moduleId = null) {
  const p = app.progress;
  const pool = moduleId ? ALL_VOCAB.filter(v => v.moduleId === moduleId) : ALL_VOCAB;
  const due = pool.filter(v => p.vocab[v.t.toLowerCase()]?.status === 'learning');
  const fresh = pool.filter(v => !p.vocab[v.t.toLowerCase()]);
  return [...shuffle(due), ...fresh, ...shuffle(pool)].filter((v, i, a) => a.indexOf(v) === i).slice(0, n);
}

export function VocabularyView(root) {
  const p = app.progress;
  const known = ALL_VOCAB.filter(v => p.vocab[v.t.toLowerCase()]?.status === 'known').length;
  root.innerHTML = `<h1>RTM Vocabulary</h1>
    <p>Đã thuộc <b>${known}/${ALL_VOCAB.length}</b> thuật ngữ.</p>
    <div class="row"><select class="mod"><option value="">Tất cả module</option>${MODULES.map(m => `<option value="${m.id}">${m.no}. ${esc(m.title)}</option>`).join('')}</select>
      <input class="q" placeholder="Tìm từ…"><button class="btn primary review">🃏 Ôn tập thẻ (Flashcards)</button></div>
    <div class="vbox"></div>`;
  const box = root.querySelector('.vbox');
  const render = () => {
    const mid = root.querySelector('.mod').value; const q = root.querySelector('.q').value.trim().toLowerCase();
    const list = ALL_VOCAB.filter(v => (!mid || v.moduleId === mid) && (!q || v.t.toLowerCase().includes(q) || v.vi.toLowerCase().includes(q)));
    box.innerHTML = ''; box.appendChild(vocabGrid(list));
  };
  root.querySelector('.mod').onchange = render; root.querySelector('.q').oninput = render;
  root.querySelector('.review').onclick = () => openModal('Ôn tập từ vựng', flashcards(reviewList(10, root.querySelector('.mod').value || null), { onDone: (k, n) => recordScore({ kind: 'vocab-review', vocabulary: Math.round((k / n) * 100) }) }));
  render();
}

// ================================================================ 9. GRAMMAR CORRECTION
export function GrammarView(root) {
  let cleanup = null;
  const p = app.progress;
  const errs = p.errors.slice(-40).reverse();
  root.innerHTML = `<h1>Grammar Correction</h1>
    <p class="muted">Nói hoặc gõ một câu. AI phân loại lỗi (Grammar Mistake · Wrong Vocabulary · Incorrect Sentence Structure · Unnatural Expression), giải thích bằng tiếng Việt, đưa ra cách nói đơn giản / tự nhiên / chuyên nghiệp, đọc câu đúng và yêu cầu bạn nói lại.
    Lỗi phát âm (Pronunciation Issue) chỉ được báo khi có dữ liệu Azure.</p>
    <div class="row examples">${['I have 500 outlet in my territory.', 'Distributor performance have improved this month.', 'I responsible manage 500 outlet.', 'We need discuss about the target.'].map(s => `<button class="chip ex">${esc(s)}</button>`).join('')}</div>
    <div class="holder"></div>
    <h2>Lịch sử lỗi</h2>
    ${errs.length ? `<table class="tbl"><tr><th>Ngày</th><th>Loại</th><th>Sai</th><th>Đúng</th><th>Trạng thái</th><th></th></tr>${errs.map(e => `<tr><td>${fmtDate(e.at)}</td><td>${esc(e.type)}</td><td class="e-wrong">${esc(e.wrong)}</td><td class="e-right">${esc(e.right)}</td><td>${e.fixed ? '<span class="ok">Đã sửa</span>' : 'Chưa sửa'}</td><td>${e.target ? `<button class="btn sm redo" data-t="${esc(e.target)}">Luyện lại</button>` : ''}</td></tr>`).join('')}</table>` : '<p class="muted">Chưa có lỗi nào.</p>'}`;
  const loop = SpeakingLoop({ target: null, kind: 'grammar' });
  root.querySelector('.holder').appendChild(loop); cleanup = loop.destroy;
  root.querySelectorAll('.ex').forEach(b => b.onclick = () => { const d = loop.querySelector('details.typing'); d.open = true; d.querySelector('.type-in').value = b.textContent; d.querySelector('.send-typed').click(); });
  root.querySelectorAll('.redo').forEach(b => b.onclick = () => practice({ en: b.dataset.t, ipa: '', vi: '', note: '' }, 'Luyện lại câu đúng'));
  return () => cleanup && cleanup();
}

// ================================================================ 10. LEARNING PROGRESS
function weekKey(dateStr) { const d = new Date(dateStr + 'T00:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return today(d); }

function barChart(rows, { valueKey, label, max }) {
  const W = 420, H = 190, pad = 26;
  const mx = max || Math.max(1, ...rows.map(r => r[valueKey] || 0));
  const bw = (W - pad * 2) / Math.max(1, rows.length);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
    <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" class="axis"/>
    ${rows.map((r, i) => { const v = r[valueKey]; const bh = v == null ? 0 : ((H - pad * 2) * v) / mx; const x = pad + i * bw + bw * 0.15;
      return `<g><rect x="${x}" y="${H - pad - bh}" width="${bw * 0.7}" height="${bh}" rx="3" class="bar"><title>${esc(r.label)}: ${v ?? '–'}</title></rect>
      <text x="${x + bw * 0.35}" y="${H - pad + 14}" class="xl">${esc(r.short)}</text>${v != null ? `<text x="${x + bw * 0.35}" y="${H - pad - bh - 4}" class="vl">${Math.round(v)}</text>` : ''}</g>`; }).join('')}
  </svg>`;
}

export function ProgressView(root) {
  const p = app.progress;
  const recent = p.scores.filter(s => Date.now() - new Date(s.at).getTime() < 30 * 86400000);
  const metric = k => avg(recent.map(s => s[k]));
  const known = ALL_VOCAB.filter(v => p.vocab[v.t.toLowerCase()]?.status === 'known').length;
  const minutes = Object.values(p.minutes).reduce((a, b) => a + b, 0);
  const lessons = Object.values(p.lessons).filter(l => l.done).length;
  // weekly / monthly series
  const weeks = []; for (let i = 7; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i * 7); weeks.push(weekKey(today(d))); }
  const wk = weeks.map(w => {
    const mins = Object.entries(p.minutes).filter(([d]) => weekKey(d) === w).reduce((s, [, m]) => s + m, 0);
    const sc = p.scores.filter(s => weekKey(s.date) === w);
    return { label: `Tuần từ ${fmtDate(w)}`, short: fmtDate(w).slice(0, 5), minutes: Math.round(mins), speaking: avg(sc.map(s => s.speaking)), pron: avg(sc.map(s => s.pronunciation)), grammar: avg(sc.map(s => s.grammar)) };
  });
  const months = []; for (let i = 5; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push(today(d).slice(0, 7)); }
  const mo = months.map(m => ({ label: m, short: `T${+m.slice(5)}`, minutes: Math.round(Object.entries(p.minutes).filter(([d]) => d.startsWith(m)).reduce((s, [, v]) => s + v, 0)), grammar: avg(p.scores.filter(s => s.date.startsWith(m)).map(s => s.grammar)) }));
  const tile = (v, l, note = '') => `<div class="tile"><div class="tv">${v ?? '–'}</div><div class="tl">${l}</div>${note ? `<div class="muted small">${note}</div>` : ''}</div>`;
  const weak = Object.entries(p.weakWords).sort((a, b) => b[1].count - a[1].count).slice(0, 15);
  const unfixed = p.errors.filter(e => !e.fixed);
  const fixed = p.errors.filter(e => e.fixed);
  root.innerHTML = `<h1>Tiến độ học</h1>
    <p class="muted">Điểm trung bình 30 ngày gần nhất. Pronunciation & Fluency chỉ lấy từ Azure (dữ liệu âm thanh); Speaking = mức khớp câu mẫu theo văn bản nhận diện.</p>
    <section class="tiles">
      ${tile(metric('listening'), 'Listening Score')}${tile(metric('speaking'), 'Speaking Score', 'khớp câu / độ đầy đủ')}${tile(metric('pronunciation'), 'Pronunciation Score', caps.pron() ? 'Azure' : 'cần Azure')}
      ${tile(metric('fluency'), 'Fluency Score', caps.pron() ? 'Azure' : 'cần Azure')}${tile(metric('grammar'), 'Grammar Score')}${tile(`${known}/${ALL_VOCAB.length}`, 'Vocabulary Progress')}
      ${tile(Math.round(minutes), 'Phút đã học')}${tile(studiedDates().length, 'Ngày đã học')}${tile(lessons, 'Bài hoàn thành')}
    </section>
    <div class="grid2">
      <section class="card cal-slot"><h3>Ngày đã học</h3></section>
      <section class="card"><h3>Thời gian học theo tuần (phút)</h3>${barChart(wk, { valueKey: 'minutes', label: 'minutes per week' })}</section>
      <section class="card"><h3>Grammar Score theo tuần</h3>${barChart(wk, { valueKey: 'grammar', label: 'grammar per week', max: 100 })}</section>
      <section class="card"><h3>Pronunciation Score theo tuần</h3>${wk.some(w => w.pron != null) ? barChart(wk, { valueKey: 'pron', label: 'pronunciation per week', max: 100 }) : '<p class="muted">Chưa có dữ liệu đánh giá phát âm.</p>'}</section>
      <section class="card"><h3>Thời gian học theo tháng (phút)</h3>${barChart(mo, { valueKey: 'minutes', label: 'minutes per month' })}</section>
    </div>
    <div class="grid2">
      <section class="card"><h3>Những câu đã nói (gần nhất)</h3>${p.utterances.length ? `<ul class="list">${p.utterances.slice(-15).reverse().map(u => `<li>“${esc(u.said)}” ${u.corrected && u.corrected !== u.said ? `→ <span class="e-right">${esc(u.corrected)}</span>` : ''} <small class="muted">${esc(u.kind)} · ${fmtDate(u.at)}${u.pron != null ? ` · phát âm ${u.pron}` : ''}</small></li>`).join('')}</ul>` : '<p class="muted">Chưa có.</p>'}</section>
      <section class="card"><h3>Lỗi đã mắc / đã sửa</h3><p>Chưa sửa: <b>${unfixed.length}</b> · Đã sửa: <b>${fixed.length}</b></p>
        ${unfixed.length ? `<ul class="list">${unfixed.slice(-10).reverse().map(e => `<li><span class="e-wrong">${esc(e.wrong)}</span> → <span class="e-right">${esc(e.right)}</span> <small class="muted">${esc(e.type)}</small></li>`).join('')}</ul>` : ''}</section>
      <section class="card"><h3>Từ phát âm chưa tốt</h3>${weak.length ? weak.map(([w, v]) => `<span class="chip">${esc(w)} <small>lần yếu: ${v.count} · gần nhất ${v.last}</small></span>`).join(' ') : '<p class="muted">Chưa có dữ liệu (cần Azure).</p>'}</section>
      <section class="card"><h3>Nội dung cần luyện lại</h3><ul class="list">
        ${ALL_VOCAB.filter(v => p.vocab[v.t.toLowerCase()]?.status === 'learning').slice(0, 10).map(v => `<li>📚 ${esc(v.t)} – ${esc(v.vi)}</li>`).join('')}
        ${LISTENING.filter(l => p.lessons[l.id] && p.lessons[l.id].score < 70).map(l => `<li>🎧 <a href="#/listening/${l.id}">${esc(l.title)}</a> (${p.lessons[l.id].score}%)</li>`).join('')}
        ${unfixed.slice(-5).map(e => `<li>🗣️ ${esc(e.right)}</li>`).join('') || ''}</ul></section>
    </div>
    <section class="card"><h3>Phiên hội thoại / roleplay</h3>${p.sessions.length ? `<table class="tbl"><tr><th>Ngày</th><th>Loại</th><th>Chủ đề</th><th>Lượt</th><th>Tổng</th><th>Grammar</th><th>Phát âm</th></tr>${p.sessions.slice(-15).reverse().map(s => `<tr><td>${fmtDate(s.at)}</td><td>${esc(s.kind)}</td><td>${esc(s.title)}</td><td>${s.turns}</td><td>${s.overall ?? '–'}</td><td>${s.scores?.grammar ?? '–'}</td><td>${s.pron ?? '–'}</td></tr>`).join('')}</table>` : '<p class="muted">Chưa có.</p>'}</section>
    <section class="card"><h3>Dữ liệu</h3><div class="row"><button class="btn exp">⬇ Xuất dữ liệu (JSON)</button><button class="btn warn clr">🗑 Xóa lịch sử học tập</button></div>
      <p class="muted small">Bản ghi âm chỉ nằm trong bộ nhớ trình duyệt trong phiên và không được lưu xuống ổ đĩa; tải lại trang là xóa. Lịch sử học tập lưu tại data/users/${esc(app.settings.userId)}.json và trong trình duyệt.</p></section>`;
  root.querySelector('.cal-slot').appendChild(StudyCalendar());
  root.querySelector('.exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' })); a.download = `rtm-english-progress-${today()}.json`; a.click(); };
  root.querySelector('.clr').onclick = () => {
    if (!confirm('Xóa toàn bộ lịch sử học tập (câu đã nói, lỗi, điểm, thời gian, ngày đã học)? Lộ trình quay về ngày 1. Không thể hoàn tác.')) return;
    for (const k of ['scores', 'utterances', 'errors', 'sessions']) p[k] = [];
    for (const k of ['weakWords', 'minutes', 'lessons', 'days', 'vocab', 'tests', 'studyDays', 'pathDates']) p[k] = {};
    p.pathRuns = [];
    p.daily = null;
    saveProgress(); toast('Đã xóa lịch sử học tập.', 'ok'); ProgressView(root);
  };
}

// ================================================================ AI DAILY PRACTICE (30 phút)
export function DailyPractice(root, startSeg) {
  const day = currentDay(); const plan = dayPlan(day); const startedOn = today();
  const segs = DAILY_SEGS;
  let cur = 0, cleanup = null, timer = null, left = 0;
  root.innerHTML = `<h1>Bài luyện ngày học thứ ${day}</h1>
    <p class="lead">Chủ đề nói: <b>${esc(plan.daily.title)}</b> (${esc(plan.daily.vi)})</p>
    <ol class="dsteps">${segs.map((s, i) => `<li data-i="${i}"><button type="button">${s.name}<small>${s.min} phút</small></button></li>`).join('')}</ol>
    <div class="row"><span class="timer"></span><button class="btn primary next"></button></div>
    <div class="dbody"></div>`;
  const body = root.querySelector('.dbody');
  const mount = el => { cleanup && cleanup(); body.innerHTML = ''; body.appendChild(el); cleanup = el.destroy || null; };
  const tick = () => { left--; root.querySelector('.timer').textContent = left > 0 ? `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '⏱ Hết giờ – chuyển phần tiếp theo khi bạn sẵn sàng'; };
  const marks = () => root.querySelectorAll('.dsteps li').forEach((li, k) => { li.classList.toggle('active', k === cur); li.classList.toggle('done', dailyDone().includes(segs[k].k)); });
  /** Xong đủ 5 phần thì ngày học này được đánh dấu hoàn thành */
  const complete = k => {
    markDailyDone(k); marks();
    if (segs.every(s => dailyDone().includes(s.k)) && !app.progress.days[day]) { app.progress.days[day] = { done: true, date: startedOn }; saveProgress(); }
  };
  const run = i => {
    cur = i; clearInterval(timer); left = segs[i].min * 60 + 1; tick(); timer = setInterval(tick, 1000);
    marks();
    root.querySelector('.next').textContent = 'Xong phần này, học tiếp';
    root.querySelector('.next').classList.toggle('hidden', i === segs.length - 1);
    const s = segs[i];
    if (s.k === 'listen') {
      const L = lessonById(plan.listeningId);
      const el = h(`<div><h3>🎧 ${esc(L.title)}</h3><div class="row"><button class="btn primary big">▶ Nghe hội thoại</button><button class="btn">⏹</button><a href="#/listening/${L.id}" class="btn ghost">Mở bài đầy đủ (6 bước)</a></div></div>`);
      let pl = null; const [b1, b2] = el.querySelectorAll('button');
      b1.onclick = () => { pl && pl.stop(); pl = listenDialogue(L); }; b2.onclick = () => pl && pl.stop();
      el.appendChild(Quiz(L.mcq, { onDone: pct => recordScore({ kind: 'listening', listening: pct }) }));
      el.destroy = () => pl && pl.stop(); mount(el);
    } else if (s.k === 'repeat') {
      const sentences = modById(plan.moduleId).sentences; let k = 0;
      const el = h(`<div><div class="row"><span class="cnt"></span><button class="btn nx">Câu tiếp →</button></div><div class="holder"></div></div>`);
      let inner = null;
      const show = () => { inner && inner(); el.querySelector('.holder').innerHTML = ''; const l = SpeakingLoop({ target: sentences[k], kind: 'daily-repeat' }); el.querySelector('.holder').appendChild(l); inner = l.destroy; el.querySelector('.cnt').textContent = `Câu ${k + 1}/${sentences.length}`; };
      el.querySelector('.nx').onclick = () => { k = (k + 1) % sentences.length; show(); };
      show(); el.destroy = () => inner && inner(); mount(el);
    } else if (s.k === 'speak') {
      const mode = plan.phase.level === 'beginner' ? 'beginner' : plan.phase.level === 'intermediate' ? 'normal' : 'professional';
      mount(Conversation({ mode, topic: { id: 'daily', title: plan.daily.title, questions: plan.daily.questions }, kind: 'daily-speaking', rate: CONVERSATION_MODES[mode].rate }));
    } else if (s.k === 'role') {
      const r = roleById(plan.roleplayId);
      const mode = r.level === 'beginner' ? 'beginner' : r.level === 'intermediate' ? 'normal' : 'professional';
      const el = h(`<div><h3>🤝 ${esc(r.title)} – ${esc(r.vi)}</h3></div>`);
      const c = Conversation({ mode, scenario: r, kind: 'roleplay', rate: CONVERSATION_MODES[mode].rate });
      el.appendChild(c); el.destroy = c.destroy; mount(el);
    } else {
      mount(flashcards(reviewList(10, plan.moduleId), {
        onDone: (k, n) => {
          recordScore({ kind: 'vocab-review', vocabulary: Math.round((k / n) * 100) });
          complete('vocab');
          const rest = segs.filter(s => !dailyDone().includes(s.k));
          body.appendChild(h(rest.length ? `<div class="card tip">Đã xong ôn từ vựng. Hôm nay còn: <b>${rest.map(s => s.name).join(', ')}</b>.</div>` : `<div class="card ok">🎉 Xong đủ 5 phần của ngày học thứ ${day}. <a href="#/dashboard">Về trang chủ</a> để xem lịch học.</div>`));
        },
      }));
    }
  };
  root.querySelector('.next').onclick = () => { complete(segs[cur].k); run(cur + 1); };
  root.querySelectorAll('.dsteps li').forEach(li => li.onclick = () => run(+li.dataset.i));
  const want = segs.findIndex(s => s.k === startSeg), next = segs.findIndex(s => !dailyDone().includes(s.k));
  run(want >= 0 ? want : Math.max(0, next));
  return () => { clearInterval(timer); cleanup && cleanup(); };
}

// ================================================================ 11. SETTINGS
export function SettingsView(root) {
  const s = app.settings;
  const sel = (key, opts) => `<select data-k="${key}">${opts.map(([v, l]) => `<option value="${v}" ${String(s[key]) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const chk = (key, label) => `<label class="chk"><input type="checkbox" data-k="${key}" ${s[key] ? 'checked' : ''}> ${esc(label)}</label>`;
  root.innerHTML = `<h1>Cài đặt</h1>
    <div class="grid2">
      <section class="card form">
        <h3>Người học</h3>
        <label>Tên hiển thị <input data-k="name" value="${esc(s.name)}"></label>
        <label>Mã người học (lưu tiến độ riêng) <input data-k="userId" value="${esc(s.userId)}"></label>
        <label>Cấp độ ${sel('level', [['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']])}</label>
      </section>
      <section class="card form">
        <h3>Giọng đọc AI (TTS)</h3>
        <label>Giọng ${sel('accent', [['us', 'American English (mặc định)'], ['uk', 'British English']])}</label>
        <label>Giới tính giọng ${sel('gender', [['female', 'Nữ'], ['male', 'Nam']])}</label>
        <label>Tốc độ mặc định ${sel('speed', [[0.5, '0.5x'], [0.75, '0.75x'], [1, '1.0x'], [1.25, '1.25x'], [1.5, '1.5x']])}</label>
        <label>Nhà cung cấp TTS ${sel('ttsProvider', [['auto', 'Tự động (OpenAI nếu có)'], ['openai', 'OpenAI TTS'], ['browser', 'Giọng trình duyệt']])}</label>
        <button class="btn test-tts" type="button">🔊 Nghe thử</button>
      </section>
      <section class="card form">
        <h3>Nhận diện giọng nói (STT) & AI</h3>
        <label>Nhà cung cấp STT ${sel('sttProvider', [['auto', 'Tự động'], ['openai', 'OpenAI Speech-to-Text'], ['azure', 'Azure Speech-to-Text'], ['browser', 'Trình duyệt (Chrome/Edge)']])}</label>
        ${app.status.server ? '' : `<label>Gemini API key (bản online – chỉ lưu trên thiết bị này) <input type="password" autocomplete="off" data-k="geminiKey" value="${esc(s.geminiKey)}" placeholder="Dán key từ aistudio.google.com/apikey"></label>
        <div class="muted small">Key chỉ lưu trong trình duyệt của thiết bị này và chỉ gửi tới Google Gemini. Không dùng trên máy dùng chung.</div>`}
        ${chk('useLLM', 'Dùng LLM (Claude/OpenAI/Gemini) để hội thoại & sửa lỗi')}
        ${chk('usePron', 'Dùng Azure Pronunciation Assessment để chấm phát âm')}
        ${chk('autoReadCorrection', 'AI tự đọc lại câu đúng sau khi sửa')}
        ${chk('showIPA', 'Hiện IPA')}${chk('showVI', 'Hiện bản dịch')}
        <button class="btn test-mic" type="button">🎤 Kiểm tra microphone (3 giây)</button><span class="mic-res"></span>
      </section>
      <section class="card">
        <h3>Trạng thái dịch vụ AI</h3>
        ${aiStatusPanel()}
        <button class="btn reload" type="button">↻ Kiểm tra lại cấu hình server</button>
        <p class="small muted">API Key đặt trong file <code>.env</code> ở thư mục ứng dụng (server đọc lại mỗi lần gọi, không cần khởi động lại). Trình duyệt không bao giờ nhận API Key. Xem README.md.</p>
      </section>
    </div>
    <div class="row"><button class="btn warn reset" type="button">Khôi phục cài đặt mặc định</button></div>`;
  root.querySelectorAll('[data-k]').forEach(inp => inp.onchange = async () => {
    const k = inp.dataset.k;
    let v = inp.type === 'checkbox' ? inp.checked : inp.value;
    if (k === 'speed') v = +v;
    if (k === 'userId') { v = String(v).toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'default'; inp.value = v; }
    app.settings[k] = v; saveSettings();
    if (k === 'geminiKey') { app.settings.geminiKey = String(v).trim(); saveSettings(); await loadStatus(); document.dispatchEvent(new Event('status-changed')); toast(app.settings.geminiKey ? 'Đã lưu key Gemini trên thiết bị này.' : 'Đã xóa key Gemini.', 'ok'); SettingsView(root); return; }
    if (k === 'userId') { await loadProgress(); toast(`Đã chuyển sang hồ sơ “${v}”.`, 'ok'); }
    else toast('Đã lưu cài đặt.', 'ok', 1500);
  });
  root.querySelector('.test-tts').onclick = () => Speaker.speak('Today, we will review our sales performance.');
  root.querySelector('.reload').onclick = async () => { await loadStatus(); SettingsView(root); document.dispatchEvent(new Event('status-changed')); };
  root.querySelector('.reset').onclick = () => { if (!confirm('Khôi phục cài đặt mặc định?')) return; const keep = { name: s.name, userId: s.userId }; Object.assign(app.settings, DEFAULT_SETTINGS, keep); saveSettings(); SettingsView(root); };
  root.querySelector('.test-mic').onclick = async e => {
    const out = root.querySelector('.mic-res'); const b = e.currentTarget; b.disabled = true;
    try {
      const rec = new Recorder(); await rec.start(); out.textContent = ' 🔴 Hãy nói gì đó…';
      await new Promise(r => setTimeout(r, 3000));
      const r = await rec.stop();
      out.innerHTML = r.peak < 0.015 ? ' ⚠️ Không thu được âm thanh.' : ' ✓ Micro hoạt động. ';
      if (r.peak >= 0.015) { const a = h('<button class="btn sm">▶ Nghe lại</button>'); a.onclick = () => new Audio(r.url).play(); out.appendChild(a); }
    } catch (err) { out.textContent = ` ✗ ${err.message}`; }
    finally { b.disabled = false; }
  };
}
