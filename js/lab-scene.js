// 실험대 장면: 덮개, 전원선, 밝기·전원, 박편 보관함, 박편 옮기기, 정리.
import { LAB_SVG } from './lab-svg.js';
import { S, update, LIGHT } from './state.js';
import { ROCKS } from './thin-sections.js';
import { say, okToast } from './feedback.js';
import { openNotebook } from './notebook.js';

const CORD_START = { x: 1084, y: 452 };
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
  // 상자 안: 세워 꽂힌 박편들 (어느 칸이 비었는지 보인다)
  const slotEls = ROCKS.map((r, i) => {
    const x = 507 + i * 14.7;
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `
      <rect x="${x}" y="396" width="11" height="42" rx="1.5" fill="#e3f4f8" fill-opacity=".95" stroke="#7aa4b0" stroke-width="1"/>
      <rect x="${x}" y="396" width="11" height="9" fill="#fbf3e3" stroke="#7aa4b0" stroke-width=".8"/>
      <rect x="${x + 2.5}" y="412" width="6" height="18" rx="3" fill="${r.fill}"/>`;
    $('slots').appendChild(g);
    return g;
  });
  $('boxCount').textContent = `박편 ${ROCKS.length}종`;

  // 쟁반: 암석 종류별로 한 줄씩
  const GROUPS = [...new Set(ROCKS.map(r => r.group))];
  const TX = 360, TY = 92, TW = 500, TH = 64 + GROUPS.length * 84;
  const tray = $('tray');
  let trayOpen = false;
  tray.innerHTML = `
    <rect x="${TX - 6}" y="${TY - 6}" width="${TW + 12}" height="${TH + 12}" rx="16" fill="#000" opacity=".25"/>
    <rect x="${TX}" y="${TY}" width="${TW}" height="${TH}" rx="12" fill="url(#wood)" stroke="#5f3c1e" stroke-width="3"/>
    <rect x="${TX + 10}" y="${TY + 40}" width="${TW - 20}" height="${TH - 50}" rx="8" fill="#6e4424" opacity=".55"/>
    <text x="${TX + 18}" y="${TY + 27}" style="font-size:16px;font-weight:700" fill="#fff6e6">박편 보관함 — 관찰할 박편을 고르세요</text>
    <g id="trayClose" class="hot"><rect x="${TX + TW - 74}" y="${TY + 9}" width="62" height="26" rx="13" fill="#fff6e6" stroke="#5f3c1e"/>
      <text x="${TX + TW - 43}" y="${TY + 27}" text-anchor="middle" style="font-size:13px;font-weight:700" fill="#5f3c1e">닫기 ✕</text></g>`;
  const trayEls = [];
  GROUPS.forEach((grp, gi) => {
    const y = TY + 52 + gi * 84;
    const lab = document.createElementNS(NS, 'g');
    lab.innerHTML = `<rect x="${TX + 18}" y="${y + 14}" width="60" height="26" rx="13" fill="#fff6e6" opacity=".92"/>
      <text x="${TX + 48}" y="${y + 32}" text-anchor="middle" style="font-size:13px;font-weight:700" fill="#5f3c1e">${grp}</text>`;
    tray.appendChild(lab);
    ROCKS.forEach((r, i) => {
      if (r.group !== grp) return;
      const k = ROCKS.slice(0, i).filter(o => o.group === grp).length;
      const x = TX + 90 + k * 66;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'hot');
      g.innerHTML = `
        <rect x="${x}" y="${y + 6}" width="58" height="26" rx="2" fill="#e3f4f8" fill-opacity=".95" stroke="#7aa4b0" stroke-width="1.5"/>
        <rect x="${x}" y="${y + 6}" width="15" height="26" fill="#fbf3e3" stroke="#7aa4b0" stroke-width="1"/>
        <ellipse cx="${x + 37}" cy="${y + 19}" rx="15" ry="9" fill="${r.fill}"/>
        <text x="${x + 29}" y="${y + 52}" text-anchor="middle" style="font-size:13px;font-weight:700" fill="#fff6e6">${r.name}</text>
        <rect class="hl" x="${x - 4}" y="${y}" width="66" height="60" rx="4" style="stroke-width:3"/>`;
      g.addEventListener('click', ev => { ev.stopPropagation(); pickSlide(i); });
      tray.appendChild(g);
      trayEls[i] = g;
    });
  });
  tray.addEventListener('click', e => e.stopPropagation());
  $('trayClose').addEventListener('click', e => { e.stopPropagation(); trayOpen = false; update(); });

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
    if (!S.boxOpen) trayOpen = false;
    tray.style.display = trayOpen ? '' : 'none';
    trayEls.forEach((g, i) => { g.style.opacity = (S.held === i || S.onStage === i) ? 0.25 : 1; });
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
    if (!S.boxOpen) { S.boxOpen = true; trayOpen = true; }
    else trayOpen = !trayOpen;
    update();
  });

  let pending = null;
  const grip = document.getElementById('grip');
  function pickSlide(i) {
    if (S.held !== null) { returnSlide(); return; }
    if (S.onStage !== null) { say('stageBusy'); return; }
    trayOpen = false;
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
  $('sheet').addEventListener('click', () => { if (S.held !== null) { say('sheetTip'); return; } openNotebook(); });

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
