// 관찰 기록지: 현미경 시야 사진을 붙이고, 사진마다 관찰 내용을 적는다.
// 기록은 이 브라우저(localStorage)에 남아서 새로고침하거나 「처음부터」를 눌러도 지워지지 않는다.
import { toast } from './feedback.js';

const KEY = 'vpm-notebook-v1';
export const MAX_SHOTS = 12;
const $ = id => document.getElementById(id);

const book = load();
function load() {
  try {
    const b = JSON.parse(localStorage.getItem(KEY));
    if (b && Array.isArray(b.shots)) return b;
  } catch { /* 처음이거나 깨진 기록 */ }
  return { name: '', klass: '', summary: '', shots: [] };
}
let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(book)); }
    catch { toast('warn', '기록지를 브라우저에 저장하지 못했어요. 사진을 몇 장 지워 보세요.'); }
  }, 300);
}

export const shotCount = () => book.shots.length;

// shot: { img(dataURL), rock, mag, nicol, rot, focus, time }
export function addShot(shot) {
  if (book.shots.length >= MAX_SHOTS) {
    toast('tip', `기록지에는 사진을 ${MAX_SHOTS}장까지 붙일 수 있어요. 「기록지」에서 필요 없는 사진을 지워 주세요.`);
    return false;
  }
  book.shots.push({ ...shot, note: '' });
  save();
  if ($('notebook').open) renderBook();
  return true;
}

const taskTags = s => (s.tasks || []).map(t => ` <span class="nbTask">🎯 ${esc(t)}</span>`).join('');
const caption = s => `${s.rock} · ${s.mag}배 · ${s.nicol} · 회전대 ${s.rot}°`;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function renderBook() {
  $('nbName').value = book.name;
  $('nbClass').value = book.klass;
  $('nbSummary').value = book.summary;
  $('nbCount').textContent = `사진 ${book.shots.length} / ${MAX_SHOTS}장`;
  const list = $('nbShots');
  list.innerHTML = '';
  if (!book.shots.length) {
    list.innerHTML = '<p class="nbEmpty">아직 붙인 사진이 없어요. 현미경 화면에서 <b>📷 사진 찍기</b>를 눌러 시야를 찍어 보세요.<br>같은 자리를 개방니콜·직교니콜로 한 장씩 찍으면 비교하기 좋아요.</p>';
    return;
  }
  book.shots.forEach((s, i) => {
    const card = document.createElement('div');
    card.className = 'nbCard';
    card.innerHTML = `
      <figure><img src="${s.img}" alt="${esc(caption(s))}">
        <figcaption><b>${i + 1}.</b> ${esc(caption(s))}${s.focus ? '' : ' <span class="nbWarn">초점 흐림</span>'}${taskTags(s)}</figcaption></figure>
      <div class="nbText">
        <textarea rows="5" placeholder="무엇이 보이나요? 광물 이름, 색, 모양, 벽개·쌍정, 회전대를 돌릴 때의 변화(다색성·소광)를 적어 보세요."></textarea>
        <div class="nbRow">
          <a class="nbLink" download="관찰사진-${i + 1}.jpg" href="${s.img}">사진 내려받기</a>
          <button class="nbDel">이 사진 지우기</button>
        </div>
      </div>`;
    const ta = card.querySelector('textarea');
    ta.value = s.note;
    ta.addEventListener('input', () => { s.note = ta.value; save(); });
    card.querySelector('.nbDel').onclick = () => {
      if (!confirm(`${i + 1}번 사진과 적은 내용을 지울까요?`)) return;
      book.shots.splice(i, 1); save(); renderBook();
    };
    list.appendChild(card);
  });
}

export function openNotebook() {
  renderBook();
  $('notebook').showModal();
}

// 인쇄용 새 창 (브라우저 인쇄 창에서 'PDF로 저장'을 고르면 파일이 된다)
function printBook() {
  const w = window.open('', '_blank');
  if (!w) { toast('warn', '새 창이 막혀 있어요. 팝업을 허용한 뒤 다시 눌러 주세요.'); return; }
  const today = new Date().toLocaleDateString('ko-KR');
  const shots = book.shots.map((s, i) => `
    <section class="shot">
      <img src="${s.img}">
      <div><h3>${i + 1}. ${esc(caption(s))}</h3>${(s.tasks || []).map(t => `<div class="task">🎯 과제 해결: ${esc(t)}</div>`).join('')}<p>${esc(s.note || '(내용 없음)').replace(/\n/g, '<br>')}</p></div>
    </section>`).join('');
  w.document.write(`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>편광현미경 관찰 기록지</title>
<style>
  body { font-family:'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif; color:#1f2933; margin:24px; }
  h1 { font-size:22px; margin:0 0 6px; } .meta { color:#4b5563; margin-bottom:16px; }
  .shot { display:flex; gap:16px; align-items:flex-start; border-top:1px solid #d5d9df; padding:12px 0; break-inside:avoid; }
  .shot img { width:220px; height:220px; border-radius:50%; flex:none; }
  h3 { font-size:15px; margin:4px 0 8px; } .task { color:#1d6b3a; font-weight:700; font-size:13px; margin:0 0 6px; } p { margin:0; line-height:1.6; }
  .sum { border-top:2px solid #1f2933; padding-top:12px; margin-top:8px; break-inside:avoid; }
  @media print { body { margin:10mm; } }
</style></head><body>
<h1>편광현미경 관찰 기록지</h1>
<div class="meta">이름: ${esc(book.name || '            ')} &nbsp; 학반·번호: ${esc(book.klass || '        ')} &nbsp; 날짜: ${today}</div>
${shots || '<p>붙인 사진이 없어요.</p>'}
<div class="sum"><h3>종합 정리</h3><p>${esc(book.summary || '(내용 없음)').replace(/\n/g, '<br>')}</p></div>
<script>window.onload = () => setTimeout(() => window.print(), 300);<\/script>
</body></html>`);
  w.document.close();
}

export function initNotebook() {
  $('nbName').addEventListener('input', e => { book.name = e.target.value; save(); });
  $('nbClass').addEventListener('input', e => { book.klass = e.target.value; save(); });
  $('nbSummary').addEventListener('input', e => { book.summary = e.target.value; save(); });
  $('nbPrint').onclick = printBook;
  $('nbClose').onclick = () => $('notebook').close();
  $('nbClear').onclick = () => {
    if (!confirm('기록지의 사진과 적은 내용을 모두 지울까요? 되돌릴 수 없어요.')) return;
    book.shots = []; book.summary = ''; save(); renderBook();
  };
}
