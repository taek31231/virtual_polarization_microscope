// 실제 편광현미경 수업용 관찰 기록지.
// 글은 localStorage, 사진은 IndexedDB(용량이 커서)에 이 기기 브라우저에만 저장한다.
// 제출은 「인쇄 / PDF 저장」으로 한다.
import { FORM, PHOTO_TIPS } from './real-form.js';

const KEY = 'vpm-real-v1';
const $ = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const newId = () => Math.random().toString(36).slice(2, 9);
const newSample = () => ({ id: newId(), kind: '', label: '', obs: {}, photos: {} });

/* ---------- 글 저장 ---------- */
let st = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.samples)) return s;
  } catch { /* 처음 */ }
  return { head: { date: today() }, checks: {}, samples: [newSample()], final: {} };
}
let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(st)); showSaved(); }
    catch { notice('저장 공간이 부족해 글을 저장하지 못했어요.'); }
  }, 250);
}
function showSaved() {
  const el = $('saved'); el.textContent = '✔ 이 기기에 저장됨'; el.classList.add('on');
  clearTimeout(showSaved.t); showSaved.t = setTimeout(() => el.classList.remove('on'), 1500);
}
function notice(text) {
  const el = $('notice'); el.textContent = text; el.hidden = false;
  clearTimeout(notice.t); notice.t = setTimeout(() => { el.hidden = true; }, 5000);
}

/* ---------- 사진 저장 (IndexedDB) ---------- */
const mem = new Map(); // IndexedDB 를 못 쓰는 브라우저(사생활 보호 모드 등)용
const dbp = new Promise(res => {
  try {
    const r = indexedDB.open('vpm-real', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos');
    r.onsuccess = () => res(r.result);
    r.onerror = () => res(null);
  } catch { res(null); }
});
async function idb(mode, fn) {
  const db = await dbp;
  if (!db) return fn(null);
  return new Promise((res, rej) => {
    const tx = db.transaction('photos', mode), req = fn(tx.objectStore('photos'));
    tx.oncomplete = () => res(req && req.result);
    tx.onerror = () => rej(tx.error);
  });
}
const putPhoto = (k, blob) => idb('readwrite', s => s ? s.put(blob, k) : mem.set(k, blob));
const getPhoto = k => idb('readonly', s => s ? s.get(k) : { result: mem.get(k) }).then(r => r?.result ?? r);
const delPhoto = k => idb('readwrite', s => s ? s.delete(k) : mem.delete(k));
const clearPhotos = () => idb('readwrite', s => s ? s.clear() : mem.clear());

// 큰 사진은 긴 변 1600 px 로 줄여 JPEG 로 저장한다 (회전도 여기서)
async function toJpeg(src, turn = 0) {
  let img;
  try { img = await createImageBitmap(src, { imageOrientation: 'from-image' }); }
  catch {
    img = await new Promise((res, rej) => {
      const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(src);
    });
  }
  const w0 = img.width, h0 = img.height, k = Math.min(1, 1600 / Math.max(w0, h0));
  const w = Math.round(w0 * k), h = Math.round(h0 * k);
  const c = document.createElement('canvas');
  const side = turn % 2 === 1;
  c.width = side ? h : w; c.height = side ? w : h;
  const ctx = c.getContext('2d');
  ctx.translate(c.width / 2, c.height / 2); ctx.rotate(turn * Math.PI / 2);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  return new Promise(res => c.toBlob(res, 'image/jpeg', 0.85));
}

const urls = new Map();
async function showPhoto(sid, slot) {
  const box = document.querySelector(`.photo[data-sid="${sid}"][data-slot="${slot}"]`);
  if (!box) return;
  const frame = box.querySelector('.frame');
  const old = urls.get(sid + slot); if (old) URL.revokeObjectURL(old);
  const blob = st.samples.find(s => s.id === sid)?.photos[slot]?.has ? await getPhoto(sid + ':' + slot) : null;
  if (blob) {
    const u = URL.createObjectURL(blob); urls.set(sid + slot, u);
    frame.innerHTML = `<img src="${u}" alt="${esc(box.dataset.label)} 사진">`;
  } else frame.innerHTML = `<span class="empty">사진 없음<br><small>${esc(box.dataset.hint)}</small></span>`;
  box.classList.toggle('has', !!blob);
}

/* ---------- 그리기 ---------- */
function fieldHTML(f, val, path) {
  const lab = `<span class="lab">${esc(f.label)}</span>`;
  switch (f.type) {
    case 'textarea':
      return `<label class="f wide">${lab}<textarea data-p="${path}" rows="2" placeholder="${esc(f.placeholder || '')}">${esc(val)}</textarea></label>`;
    case 'select':
      return `<label class="f wide">${lab}<select data-p="${path}"><option value="">— 고르기 —</option>${f.options.map(o => `<option${o === val ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    case 'chips': {
      const on = new Set(val || []);
      return `<div class="f wide">${lab}<div class="chips" data-p="${path}">${f.options.map(o => `<button type="button" class="chip${on.has(o) ? ' on' : ''}" aria-pressed="${on.has(o)}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
    }
    case 'date':
      return `<label class="f">${lab}<input type="date" data-p="${path}" value="${esc(val)}"></label>`;
    default:
      return `<label class="f">${lab}<input data-p="${path}" value="${esc(val)}" placeholder="${esc(f.placeholder || '')}"></label>`;
  }
}

function sampleHTML(s, i) {
  const F = FORM.sample;
  const photos = F.photos.map(p => {
    const ph = s.photos[p.id] || {};
    return `<div class="photo" data-sid="${s.id}" data-slot="${p.id}" data-label="${esc(p.label)}" data-hint="${esc(p.hint)}">
      <div class="phHead"><b>${esc(p.label)}</b>
        <select data-p="samples.${i}.photos.${p.id}.mag" aria-label="${esc(p.label)} 배율"><option value="">배율</option>${F.mags.map(m => `<option${m === ph.mag ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select></div>
      <div class="frame"></div>
      ${p.caption ? `<input class="cap" data-p="samples.${i}.photos.${p.id}.cap" value="${esc(ph.cap)}" placeholder="무엇을 찍었나요?">` : ''}
      <div class="phBtns noprint">
        <label class="btn primary">📷 찍기<input type="file" accept="image/*" capture="environment" data-act="file"></label>
        <label class="btn">🖼 불러오기<input type="file" accept="image/*" data-act="file"></label>
        <button type="button" class="btn icon" data-act="turn" title="오른쪽으로 90° 돌리기" aria-label="사진 돌리기">↻</button>
        <button type="button" class="btn icon" data-act="del" title="사진 지우기" aria-label="사진 지우기">🗑</button>
      </div>
    </div>`;
  }).join('');
  return `<section class="sample card" data-sid="${s.id}">
    <div class="sHead">
      <h3><span class="printonly">${esc(FORM.sample.title)} · </span>표본 ${i + 1}</h3>
      <label class="f"><span class="lab">표본</span><select data-p="samples.${i}.kind"><option value="">— 고르기 —</option>${F.kinds.map(k => `<option${k === s.kind ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
      <label class="f"><span class="lab">박편 번호·이름</span><input data-p="samples.${i}.label" value="${esc(s.label)}" placeholder="예: 3번 박편"></label>
      <button type="button" class="btn danger noprint" data-act="rmSample">표본 지우기</button>
    </div>
    <div class="photos">${photos}</div>
    <div class="grid">${F.fields.map(f => fieldHTML(f, s.obs[f.id], `samples.${i}.obs.${f.id}`)).join('')}</div>
  </section>`;
}

function render() {
  document.title = FORM.title;
  $('title').textContent = FORM.title;
  $('subtitle').textContent = FORM.subtitle;
  $('head').innerHTML = FORM.head.map(f => fieldHTML(f, st.head[f.id], `head.${f.id}`)).join('');
  const C = FORM.checklist;
  $('checkTitle').textContent = C.title; $('checkNote').textContent = C.note;
  $('checks').innerHTML = C.items.map((t, i) => `<li><label><input type="checkbox" data-p="checks.${i}"${st.checks[i] ? ' checked' : ''}> <span>${esc(t)}</span></label></li>`).join('');
  $('tips').innerHTML = PHOTO_TIPS.map(t => `<li>${esc(t)}</li>`).join('');
  $('sampleTitle').textContent = FORM.sample.title;
  renderSamples();
  $('finalTitle').textContent = FORM.final.title;
  $('final').innerHTML = FORM.final.fields.map(f => fieldHTML(f, st.final[f.id], `final.${f.id}`)).join('');
  growAll();
}
function renderSamples() {
  for (const u of urls.values()) URL.revokeObjectURL(u);
  urls.clear();
  $('samples').innerHTML = st.samples.map(sampleHTML).join('');
  for (const s of st.samples) for (const p of FORM.sample.photos) showPhoto(s.id, p.id);
  $('addSample').hidden = st.samples.length >= FORM.sample.max;
  $('addSample').textContent = `＋ 표본 추가 (${st.samples.length}/${FORM.sample.max})`;
  growAll();
}

// 여러 줄 글칸은 내용만큼 늘어난다 (인쇄할 때 잘리지 않게)
const grow = ta => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
const growAll = () => document.querySelectorAll('textarea').forEach(grow);

/* ---------- 입력 ---------- */
function setPath(path, v) {
  const ks = path.split('.');
  let o = st;
  for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]] ??= {};
  o[ks[ks.length - 1]] = v;
  save();
}
document.addEventListener('input', e => {
  const t = e.target;
  if (t.tagName === 'TEXTAREA') grow(t);
  if (t.dataset.p && t.type !== 'checkbox' && t.type !== 'file') setPath(t.dataset.p, t.value);
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.type === 'checkbox' && t.dataset.p) { setPath(t.dataset.p, t.checked); return; }
  if (t.tagName === 'SELECT' && t.dataset.p) { setPath(t.dataset.p, t.value); return; }
  if (t.dataset.act === 'file' && t.files[0]) {
    const box = t.closest('.photo'), { sid, slot } = box.dataset;
    box.classList.add('busy');
    try {
      const blob = await toJpeg(t.files[0]);
      await putPhoto(sid + ':' + slot, blob);
      const s = st.samples.find(x => x.id === sid);
      s.photos[slot] = { ...(s.photos[slot] || {}), has: true };
      save(); await showPhoto(sid, slot);
      if (!(await dbp)) notice('이 브라우저에서는 사진을 저장할 수 없어 새로고침하면 사라져요. 인쇄/PDF 저장을 먼저 하세요.');
    } catch { notice('사진을 불러오지 못했어요. 다른 사진으로 해 보세요.'); }
    box.classList.remove('busy');
    t.value = '';
  }
});
document.addEventListener('click', async e => {
  const chip = e.target.closest('.chip');
  if (chip) {
    const wrap = chip.parentElement, on = !chip.classList.contains('on');
    chip.classList.toggle('on', on); chip.setAttribute('aria-pressed', on);
    setPath(wrap.dataset.p, [...wrap.querySelectorAll('.chip.on')].map(c => c.dataset.v));
    return;
  }
  const b = e.target.closest('[data-act]');
  if (!b || b.dataset.act === 'file') return;
  const act = b.dataset.act;
  if (act === 'rmSample') {
    const sid = b.closest('.sample').dataset.sid;
    const i = st.samples.findIndex(s => s.id === sid);
    if (!confirm(`표본 ${i + 1}의 사진과 기록을 지울까요?`)) return;
    for (const p of FORM.sample.photos) await delPhoto(sid + ':' + p.id);
    st.samples.splice(i, 1);
    if (!st.samples.length) st.samples.push(newSample());
    save(); renderSamples();
    return;
  }
  const box = b.closest('.photo'); if (!box) return;
  const { sid, slot } = box.dataset, k = sid + ':' + slot;
  const s = st.samples.find(x => x.id === sid);
  if (!s.photos[slot]?.has) return;
  if (act === 'turn') {
    box.classList.add('busy');
    await putPhoto(k, await toJpeg(await getPhoto(k), 1));
    box.classList.remove('busy');
    showPhoto(sid, slot);
  } else if (act === 'del') {
    if (!confirm('이 사진을 지울까요?')) return;
    await delPhoto(k); s.photos[slot].has = false; save(); showPhoto(sid, slot);
  }
});

$('addSample').onclick = () => {
  st.samples.push(newSample()); save(); renderSamples();
  document.querySelector('.sample:last-of-type')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
$('print').onclick = () => {
  if (!st.head.name) notice('이름을 먼저 적어 주세요.');
  growAll(); window.print();
};
window.addEventListener('beforeprint', growAll);
$('clearAll').onclick = async () => {
  if (!confirm('기록지의 글과 사진을 모두 지우고 새로 시작할까요? 되돌릴 수 없어요.')) return;
  await clearPhotos();
  st = { head: { date: today() }, checks: {}, samples: [newSample()], final: {} };
  localStorage.setItem(KEY, JSON.stringify(st));
  render();
};

render();
