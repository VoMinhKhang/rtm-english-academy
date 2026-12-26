// RTM ENGLISH ACADEMY - app shell & router
import { app, loadStatus, loadProgress, onActivity, Speaker, caps, toast, today, HOSTED } from './core.js';
import {
  Dashboard, Path, Modules, ModuleDetail, ListeningLab, SpeakingCoach, Pronunciation, ConversationView, RoleplayView,
  VocabularyView, GrammarView, ProgressView, SettingsView, DailyPractice, closeModal,
} from './views.js';

const NAV = [
  ['Mỗi ngày', [['dashboard', 'Hôm nay'], ['daily', 'Bài luyện hôm nay'], ['path', 'Lộ trình 90 ngày'], ['progress', 'Tiến độ học']]],
  ['Luyện kỹ năng', [['speaking', 'AI Speaking Coach'], ['conversation', 'AI Conversation'], ['roleplay', 'Business Roleplay'], ['listening', 'AI Listening Lab'], ['pronunciation', 'Pronunciation'], ['grammar', 'Grammar Correction']]],
  ['Kho bài học', [['modules', '10 Module'], ['vocabulary', 'RTM Vocabulary']]],
  ['Ứng dụng', [['settings', 'Cài đặt']]],
];
const TABS = [['dashboard', 'Hôm nay'], ['daily', 'Bài luyện'], ['speaking', 'Luyện nói'], ['vocabulary', 'Từ vựng']];
const ICONS = {
  dashboard: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  daily: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  path: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>',
  progress: '<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>',
  speaking: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  conversation: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>',
  roleplay: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 19a5.5 5.5 0 0 1 11 0M15 14.5a4.5 4.5 0 0 1 6.5 4"/>',
  listening: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  pronunciation: '<path d="M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4"/>',
  grammar: '<path d="M4 20l1-4L16 5l3 3L8 19zM13 20h7"/>',
  modules: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',
  vocabulary: '<rect x="4" y="7" width="13" height="13" rx="2"/><path d="M8 4h12v12"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
const icon = k => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;
const link = ([k, label]) => `<a href="#/${k}" data-k="${k}">${icon(k)}<span>${label}</span></a>`;

const ROUTES = {
  dashboard: Dashboard, path: Path, daily: DailyPractice, modules: Modules, module: ModuleDetail, listening: ListeningLab,
  speaking: SpeakingCoach, pronunciation: Pronunciation, conversation: ConversationView, roleplay: RoleplayView,
  vocabulary: VocabularyView, grammar: GrammarView, progress: ProgressView, settings: SettingsView,
};

let cleanup = null;

function renderNav() {
  document.getElementById('nav').innerHTML = NAV.map(([group, items]) => `<h6>${group}</h6>${items.map(link).join('')}`).join('');
  document.getElementById('tabs').innerHTML = TABS.map(link).join('') + `<button id="menu" type="button">${icon('more')}<span>Thêm</span></button>`;
}

function renderBadges() {
  const s = app.status;
  const b = (ok, label, title) => `<span class="badge ${ok === true ? 'on' : ok === 'partial' ? 'part' : 'off'}" title="${title}">${label}</span>`;
  const tts = caps.tts(), stt = caps.stt();
  document.getElementById('badges').innerHTML =
    b(tts === 'openai' ? true : tts === 'browser' ? 'partial' : false, 'TTS', tts === 'openai' ? 'OpenAI TTS' : 'Giọng trình duyệt') +
    b(stt === 'openai' || stt === 'azure' ? true : stt === 'browser' ? 'partial' : false, 'STT', stt) +
    b(caps.llm(), 'LLM', caps.llm() ? `${s.llm} ${s.llmModel}` : 'Chưa cấu hình LLM') +
    b(caps.pron(), 'Pronunciation', caps.pron() ? 'Azure Pronunciation Assessment' : 'Chưa cấu hình Azure');
}

function route() {
  closeModal();
  Speaker.stop();
  if (cleanup) { try { cleanup(); } catch { } cleanup = null; }
  const [, name = 'dashboard', param] = (location.hash || '#/dashboard').split('/');
  const view = ROUTES[name] || Dashboard;
  const key = name === 'module' ? 'modules' : name;
  document.querySelectorAll('#nav a, #tabs a').forEach(a => a.classList.toggle('on', a.dataset.k === key));
  document.body.classList.remove('nav-open');
  const root = document.getElementById('view');
  root.innerHTML = '';
  root.scrollTop = 0; window.scrollTo(0, 0);
  try { cleanup = view(root, param ? decodeURIComponent(param) : undefined) || null; }
  catch (e) { console.error(e); root.innerHTML = `<div class="card warn">Lỗi hiển thị màn hình: ${e.message}</div>`; }
}

async function init() {
  renderNav();
  const act = document.getElementById('activity');
  const labels = { loading: '⏳ Loading', recording: '🔴 Recording', processing: '⚙️ Processing', speaking: '🔊 Speaking' };
  onActivity((state, label) => {
    act.className = `activity ${state}`;
    act.textContent = state === 'idle' ? '' : `${labels[state] || ''} ${label ? '· ' + label : ''}`;
  });
  const closeNav = () => document.body.classList.remove('nav-open');
  document.getElementById('menu').onclick = () => document.body.classList.toggle('nav-open');
  document.getElementById('scrim').onclick = closeNav;
  document.getElementById('nav').addEventListener('click', closeNav);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });
  // App để mở qua đêm: sang ngày mới thì cập nhật lại số ngày học
  let shownOn = today();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || shownOn === today()) return;
    shownOn = today();
    if (/^(#\/(dashboard|path|progress))?$/.test(location.hash)) route();
  });
  await loadStatus();
  if (HOSTED) { if (!caps.llm()) toast('Bản online: vào Cài đặt dán Gemini API key (miễn phí) để bật AI sửa lỗi & hội thoại.', 'info', 7000); }
  else if (!app.status.server) toast('Không kết nối được server – hãy chạy start.bat và mở http://localhost:8787. Tiến độ tạm lưu trong trình duyệt.', 'error', 9000);
  await loadProgress();
  renderBadges();
  document.addEventListener('status-changed', renderBadges);
  window.addEventListener('hashchange', route);
  route();
}

init();
