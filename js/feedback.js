// 알림창(토스트), 상태 배너, 실수 기록, 돌아보기 화면.
import { MESSAGES } from './messages.js';

const ICON = { danger: '⛔', warn: '⚠️', tip: '💡', ok: '✅' };
const log = new Map();      // id → { count, text, fix, level }
const shown = new Set();    // once() 로 이미 보여 준 안내

function fill(text, vars = {}) { return text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? ''); }

export function toast(level, text) {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + level;
  el.setAttribute('role', level === 'danger' || level === 'warn' ? 'alert' : 'status');
  el.innerHTML = `<b aria-hidden="true">${ICON[level]}</b><span></span><button aria-label="닫기">✕</button>`;
  el.querySelector('span').textContent = text;
  el.querySelector('button').onclick = () => el.remove();
  box.prepend(el);
  while (box.children.length > 3) box.lastChild.remove();
  setTimeout(() => el.remove(), level === 'danger' ? 9000 : 6000);
}

// 메시지 id 로 알림. 경고(danger·warn)는 돌아보기 기록에 남는다.
export function say(id, vars) {
  const m = MESSAGES[id];
  if (!m) { console.warn('알 수 없는 메시지', id); return; }
  const text = fill(m.text, vars);
  toast(m.level, text);
  if (m.level === 'danger' || m.level === 'warn') {
    const prev = log.get(id);
    log.set(id, { level: m.level, text, fix: m.fix && fill(m.fix, vars), count: (prev?.count || 0) + 1 });
    document.dispatchEvent(new CustomEvent('mistake'));
  }
}
export function once(id, vars) { if (!shown.has(id)) { shown.add(id); say(id, vars); } }
export function okToast(text) { toast('ok', text); }

export function banner(text) {
  const el = document.getElementById('banner');
  el.hidden = !text;
  el.textContent = text || '';
}

export function mistakeCount() { let n = 0; for (const v of log.values()) n += 1; return n; }

export function resetFeedback() {
  log.clear(); shown.clear();
  document.getElementById('toasts').innerHTML = '';
  banner(null);
}

export function openReview() {
  const list = document.getElementById('reviewList');
  const items = [...log.values()].sort((a, b) => (a.level === 'danger' ? -1 : 0) - (b.level === 'danger' ? -1 : 0));
  document.getElementById('reviewCount').textContent = items.length ? `잘 안 된 것 ${items.length}가지` : '실수 없이 잘 해냈어요!';
  list.innerHTML = '';
  for (const it of items) {
    const li = document.createElement('li');
    li.className = it.level;
    li.innerHTML = `<p><span class="lv"></span><span class="t"></span>${it.count > 1 ? `<b class="cnt">×${it.count}</b>` : ''}</p>${it.fix ? '<p class="fix"></p>' : ''}`;
    li.querySelector('.lv').textContent = ICON[it.level];
    li.querySelector('.t').textContent = it.text;
    if (it.fix) li.querySelector('.fix').textContent = '→ ' + it.fix;
    list.appendChild(li);
  }
  document.getElementById('review').showModal();
}
