// 실험대 장면: 덮개, 전원선, 밝기·전원, 박편 보관함, 박편 옮기기, 정리.
import { LAB_SVG } from './lab-svg.js';
import { S, update, LIGHT } from './state.js';
import { ROCKS } from './thin-sections.js';
import { say, okToast } from './feedback.js';

const CORD_START = { x: 1060, y: 466 };
const PLUG_HOME = { x: 812, y: 462 };
const OUTLET = { x: 791, y: 401 };
const NS = 'http://www.w3.org/2000/svg';

export function initLab(root, { goScope }) {
  root.insertAdjacentHTML('afterbegin', LAB_SVG);
  const svg = root.querySelector('#labSvg');
  const $ = id => svg.querySelector('#' + id);
  let plugPos = { ...PLUG_HOME }, dragging = false;

  function svgPoint(evt) {
    const p = svg.createSVGPoint(); p.x = evt.clientX; p.y = evt.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }

  /* ---------- 박편 칸 ---------- */
  const slotEls = ROCKS.map((r, i) => {
    const x = 512 + i * 42;
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'hot');
    g.innerHTML = `
      <rect x="${x}" y="398" width="32" height="40" rx="2" fill="#e3f4f8" fill-opacity=".95" stroke="#7aa4b0" stroke-width="1.5"/>
      <rect x="${x}" y="398" width="32" height="10" fill="#fbf3e3" stroke="#7aa4b0" stroke-width="1"/>
      <ellipse cx="${x + 16}" cy="422" rx="9" ry="10" fill="${r.fill}"/>
      <text x="${x + 16}" y="392" text-anchor="middle" style="font-size:11px;font-weight:700" fill="#fbe9d2">${r.name}</text>
      <rect class="hl" x="${x - 3}" y="380" width="38" height="62" rx="3" style="stroke-width:3"/>`;
    g.addEventListener('click', ev => { ev.stopPropagation(); pickSlide(i); });
    $('slots').appendChild(g);
    return g;
  });

  /* ---------- 그리기 ---------- */
  function drawCord() {
    const a = CORD_START, b = plugPos;
    const midY = Math.max(a.y, b.y) + 8;
    $('cord').setAttribute('d', `M${a.x} ${a.y} C${a.x + 30} ${midY + 10}, ${b.x + 60} ${midY + 14}, ${b.x + 8} ${b.y}`);
    $('plug').setAttribute('transform', `translate(${b.x} ${b.y}) rotate(${S.plugged ? 90 : 0})`);
  }

  function render() {
    // 덮개
    $('cover').style.display = S.cover ? '' : 'none';
    $('coverFolded').style.display = S.cover ? 'none' : '';
    $('coverFoldedLabel').style.display = S.cover ? 'none' : '';
    // 전원선
    if (!dragging) plugPos = S.plugged ? { x: OUTLET.x, y: OUTLET.y + 4 } : (plugPos.y < 440 ? { ...PLUG_HOME } : plugPos);
    drawCord();
    // 빛
    const lvl = S.plugged && S.power ? LIGHT[S.dim] : 0;
    $('lampSpot').setAttribute('opacity', lvl);
    $('lampHalo').setAttribute('opacity', lvl * 0.9);
    $('stageLight').setAttribute('opacity', lvl);
    $('beam').setAttribute('opacity', lvl * 0.35);
    $('powerLed').setAttribute('fill', lvl ? '#4cd964' : '#5a6068');
    $('rocker').setAttribute('y', S.power ? 447 : 440);
    $('rocker').setAttribute('fill', S.power ? '#3aa25a' : '#c53b3b');
    $('dimmerNeedle').setAttribute('transform', `rotate(${-120 + S.dim * 80} 1012 446)`);
    // 보관함
    $('lidClosed').style.opacity = S.boxOpen ? 0 : 1;
    $('lidClosed').style.pointerEvents = S.boxOpen ? 'none' : '';
    $('lidOpen').style.opacity = S.boxOpen ? 1 : 0;
    $('slots').style.opacity = S.boxOpen ? 1 : 0;
    $('slots').style.pointerEvents = S.boxOpen ? '' : 'none';
    $('boxHl').style.display = S.boxOpen ? 'none' : '';
    slotEls.forEach((g, i) => { g.style.visibility = (S.held === i || S.onStage === i) ? 'hidden' : 'visible'; });
    // 손에 든 박편
    $('held').setAttribute('opacity', S.held !== null ? 1 : 0);
    if (S.held !== null) $('heldRock').setAttribute('fill', ROCKS[S.held].fill);
    $('thumbPrint').setAttribute('opacity', S.smudge && S.held !== null ? 1 : 0);
    // 재물대 위 박편
    $('stageSlide').setAttribute('opacity', S.onStage !== null ? 1 : 0);
    if (S.onStage !== null) $('stageSlideRock').setAttribute('fill', S.broken ? '#6d625a' : ROCKS[S.onStage].fill);
  }

  /* ---------- 전원선 끌기 ---------- */
  const plug = $('plug');
  plug.addEventListener('pointerdown', e => {
    if (S.plugged) {
      if (S.power) { say('unplugOn'); return; }
      S.plugged = false; plugPos = { ...PLUG_HOME }; update(); return;
    }
    dragging = true; plug.classList.add('dragging'); $('outletRing').setAttribute('opacity', 1);
    plug.setPointerCapture(e.pointerId);
  });
  plug.addEventListener('pointermove', e => {
    if (!dragging) return;
    const p = svgPoint(e);
    plugPos = { x: Math.min(1240, Math.max(40, p.x)), y: Math.min(468, Math.max(300, p.y)) };
    drawCord();
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false; plug.classList.remove('dragging'); $('outletRing').setAttribute('opacity', 0);
    if (Math.hypot(plugPos.x - OUTLET.x, plugPos.y - OUTLET.y) < 46) { S.plugged = true; okToast('전원선을 콘센트에 꽂았어요.'); }
    else plugPos = { x: plugPos.x, y: 462 };
    update();
  };
  plug.addEventListener('pointerup', endDrag);
  plug.addEventListener('pointercancel', endDrag);

  /* ---------- 덮개 ---------- */
  $('cover').addEventListener('click', e => { e.stopPropagation(); S.cover = false; update(); });
  $('coverFolded').addEventListener('click', () => {
    if (S.power) { say('coverOnPower'); return; }
    S.cover = true; update();
  });

  /* ---------- 밝기 / 전원 ---------- */
  $('dimmer').addEventListener('click', e => {
    e.stopPropagation();
    S.dim = (S.dim + 1) % 4;
    if (S.power && S.plugged && S.dim === 3) say('tooBright');
    update();
  });
  $('powerSwitch').addEventListener('click', e => {
    e.stopPropagation();
    togglePower();
  });

  /* ---------- 보관함 / 박편 ---------- */
  $('slideBox').addEventListener('click', () => {
    if (S.held !== null) { returnSlide(); return; }
    if (!S.boxOpen) { S.boxOpen = true; update(); }
  });

  let pending = null;
  const grip = document.getElementById('grip');
  function pickSlide(i) {
    if (S.held !== null) { returnSlide(); return; }
    if (S.onStage !== null) { say('stageBusy'); return; }
    pending = i;
    document.getElementById('gripLabel').textContent = ROCKS[i].name;
    document.getElementById('gripRock').setAttribute('fill', ROCKS[i].fill);
    grip.showModal();
  }
  function take(center) {
    grip.close();
    S.held = pending; S.smudge = center; S.broken = false;
    if (center) say('fingerprint');
    else okToast(`${ROCKS[S.held].name} 박편을 가장자리로 잡았어요. 재물대를 눌러 올려 보세요.`);
    update();
  }
  document.getElementById('gripEdge').onclick = () => take(false);
  document.getElementById('gripCenter').onclick = () => take(true);

  function returnSlide() {
    const i = S.held;
    S.held = null;
    if (S.broken) { say('brokenReturn'); S.broken = false; }
    else if (S.smudge) say('smudgeStored', { rock: ROCKS[i].name });
    else okToast(`${ROCKS[i].name} 박편을 원래 칸에 다시 넣었어요.`);
    S.smudge = false;
    update();
  }

  svg.addEventListener('pointermove', e => {
    if (S.held === null) return;
    const p = svgPoint(e);
    $('held').setAttribute('transform', `translate(${p.x} ${p.y - 18})`);
  });

  $('lensPaper').addEventListener('click', () => {
    if (S.held !== null && S.smudge) {
      S.smudge = false; okToast('렌즈 닦는 종이로 덮개 유리를 한 방향으로 닦았어요.'); update();
    } else say('lensPaperTip');
  });
  $('loupe').addEventListener('click', () => {
    if (S.held !== null) say('loupeLook', { rock: ROCKS[S.held].name, about: ROCKS[S.held].about });
    else say('loupeTip');
  });
  $('sheet').addEventListener('click', () => say('sheetTip'));

  $('stageHot').addEventListener('click', e => {
    e.stopPropagation();
    if (S.cover) { say('coverFirst'); return; }
    if (S.held === null) {
      if (S.onStage === null) { say('needSlide'); return; }
      // 재물대의 박편을 다시 집는다
      if (S.obj !== 0 || S.h > 50) say('removeHigh');
      S.held = S.onStage; S.onStage = null;
      okToast(`클립을 풀고 ${ROCKS[S.held].name} 박편을 들었어요. 보관함을 누르면 원래 칸에 들어가요.`);
      update();
      return;
    }
    if (S.onStage !== null) { say('stageBusy'); return; }
    S.onStage = S.held; S.held = null;
    if (S.smudge) say('smudgeOnStage');
    else okToast('덮개 유리가 위로 오게 올리고 클립으로 고정했어요.');
    update();
  });

  $('scope').addEventListener('click', () => {
    if (S.cover) { say('coverFirst'); return; }
    goScope();
  });

  return { render };
}

// 전원 스위치 (실험대·현미경 화면이 함께 쓴다)
export function togglePower() {
  if (S.cover) { say('coverPower'); return; }
  if (!S.power) {
    S.power = true;
    if (!S.plugged) say('noPlug');
    else if (S.dim > 0) say('brightOn');
    else okToast('전원을 켰어요. 이제 밝기를 천천히 올려 보세요.');
  } else {
    S.power = false;
    if (S.dim > 0 && S.plugged) say('brightOff');
  }
  update();
}
