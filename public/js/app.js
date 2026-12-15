// RTM ENGLISH ACADEMY - app shell & router
import { app, loadStatus, loadProgress, onActivity, Speaker, caps, toast, HOSTED } from './core.js';
import {
  Dashboard, Path, Modules, ModuleDetail, ListeningLab, SpeakingCoach, Pronunciation, ConversationView, RoleplayView,
  VocabularyView, GrammarView, ProgressView, SettingsView, DailyPractice, closeModal,
} from './views.js';

const NAV = [
  ['dashboard', '🏠', 'Dashboard'],
  ['path', '🗺️', 'Learning Path'],
  ['daily', '⏱️', 'Daily Practice'],
  ['modules', '📘', '10 Module'],
  ['listening', '🎧', 'AI Listening Lab'],
  ['speaking', '🎤', 'AI Speaking Coach'],
  ['pronunciation', '🔤', 'Pronunciation'],
  ['conversation', '💬', 'AI Conversation'],
  ['roleplay', '🤝', 'Business Roleplay'],
  ['vocabulary', '📚', 'RTM Vocabulary'],
  ['grammar', '✍️', 'Grammar Correction'],
  ['progress', '📈', 'Learning Progress'],
  ['settings', '⚙️', 'Settings'],
];

const ROUTES = {
  dashboard: Dashboard, path: Path, daily: DailyPractice, modules: Modules, module: ModuleDetail, listening: ListeningLab,
  speaking: SpeakingCoach, pronunciation: Pronunciation, conversation: ConversationView, roleplay: RoleplayView,
  vocabulary: VocabularyView, grammar: GrammarView, progress: ProgressView, settings: SettingsView,
};

let cleanup = null;

function renderNav() {
  const nav = document.getElementById('nav');
  nav.innerHTML = NAV.map(([k, ico, label]) => `<a href="#/${k}" data-k="${k}"><span class="ico">${ico}</span><span>${label}</span></a>`).join('');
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
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.k === key));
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
  document.getElementById('menu').onclick = () => document.body.classList.toggle('nav-open');
  await loadStatus();
  if (HOSTED) { if (!caps.llm()) toast('Bản online: vào Settings dán Gemini API key (miễn phí) để bật AI sửa lỗi & hội thoại.', 'info', 7000); }
  else if (!app.status.server) toast('Không kết nối được server – hãy chạy start.bat và mở http://localhost:8787. Tiến độ tạm lưu trong trình duyệt.', 'error', 9000);
  await loadProgress();
  renderBadges();
  document.addEventListener('status-changed', renderBadges);
  window.addEventListener('hashchange', route);
  route();
}

init();
