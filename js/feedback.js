// 알림창(토스트), 상태 배너, 실수 기록, 돌아보기 화면.
import { MESSAGES } from './messages.js';

const ICON = { danger: '⛔', warn: '⚠️', tip: '💡', ok: '✅' };
const log = new Map();      // id → { count, text, fix, level }
const shown = new Set();    // once() 로 이미 보여 준 안내

function fill(text, vars = {}) { return text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? ''); }

// 알림이 화면 조작을 막지 않도록:
//  · 한 번에 2개까지만 (새 알림이 위, 이전 알림은 한 줄로 작게 접힘)
//  · 알림 자체는 클릭이 통과한다 (✕ 버튼만 누를 수 있음) → 뒤에 있는 현미경 부품을 그대로 조작
//  · 학생이 다시 조작을 시작하면 이미 읽었을 안내(💡·✅)는 곧 사라진다. 경고(⚠️·⛔)는 조금 더 남는다
//  · 같은 문구가 또 오면 이전 것을 지우고 새로 띄운다
const MAX_TOASTS = 2;
const LIFE = { danger: 9000, warn: 7000, tip: 6000, ok: 3500 };
const remove = el => {
  if (!el.isConnected || el.classList.contains('bye')) return;
  el.classList.add('bye');
  setTimeout(() => el.remove(), 180);
};
const isSoft = c => c.classList.contains('tip') || c.classList.contains('ok');
function restack(box) {
  let live = [...box.children].filter(c => !c.classList.contains('bye'));
  // 넘치면 가장 새 알림은 두고, 오래된 안내(💡·✅)부터 지운다 → 경고는 끝까지 남는다
  while (live.length > MAX_TOASTS) {
    const rest = live.slice(1);
    const victim = [...rest].reverse().find(isSoft) || rest[rest.length - 1];
    remove(victim);
    live = live.filter(c => c !== victim);
  }
  live.forEach((c, i) => c.classList.toggle('old', i > 0));
}

export function toast(level, text) {
  const box = document.getElementById('toasts');
  for (const c of box.children) if (c.dataset.text === text) c.remove();
  const el = document.createElement('div');
  el.className = 'toast ' + level;
  el.dataset.text = text;
  el.dataset.born = performance.now();
  el.setAttribute('role', level === 'danger' || level === 'warn' ? 'alert' : 'status');
  el.innerHTML = `<b aria-hidden="true">${ICON[level]}</b><span></span><button aria-label="닫기">✕</button>`;
  el.querySelector('span').textContent = text;
  el.querySelector('button').onclick = () => { remove(el); restack(box); };
  box.prepend(el);
  restack(box);
  setTimeout(() => { remove(el); restack(box); }, LIFE[level] || 6000);
}

// 화면을 다시 만지기 시작하면: 1.5초 넘게 떠 있던 안내는 치우고, 경고는 3초 넘었으면 치운다
document.addEventListener('pointerdown', e => {
  if (e.target.closest('dialog, .toast')) return;
  const box = document.getElementById('toasts');
  if (!box) return;
  const now = performance.now();
  for (const c of [...box.children]) {
    const age = now - c.dataset.born;
    if (age > (isSoft(c) ? 1500 : 3000)) remove(c);
  }
  restack(box);
}, true);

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
