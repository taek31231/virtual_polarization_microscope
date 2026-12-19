// 현미경 근접 장면: 대물렌즈, 재물대 높이(조동·미동), 회전대, 분석기, 밝기, 접안 시야.
import { S, update, OBJECTIVES, H_MIN, H_MAX, COARSE, FINE, LIGHT, lit, objective, focusError, inFocus, gapMM } from './state.js';
import { ROCKS, ThinSection, WORLD } from './thin-sections.js';
import { Eyepiece } from './eyepiece.js';
import { say, once, okToast } from './feedback.js';
import { togglePower } from './lab-scene.js';

const stageY = h => 560 - h * 1.6;
const TUBE_X = 280;

const SVG = `
<svg id="scopeSvg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="편광현미경 근접 화면">
  <defs>
    <linearGradient id="scWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset="1" stop-color="#dde2e8"/></linearGradient>
    <linearGradient id="scCream" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6f1e6"/><stop offset="1" stop-color="#d9cfbb"/></linearGradient>
    <radialGradient id="scGlow"><stop offset="0" stop-color="#fff7c2"/><stop offset=".5" stop-color="#ffe680" stop-opacity=".5"/><stop offset="1" stop-color="#ffe680" stop-opacity="0"/></radialGradient>
    <filter id="scShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000" flood-opacity=".25"/></filter>
  </defs>
  <rect width="1280" height="720" fill="url(#scWall)"/>
  <rect y="650" width="1280" height="70" fill="#2f3640"/><rect y="650" width="1280" height="4" fill="#56606d"/>

  <!-- 접안 시야 테두리 -->
  <circle cx="935" cy="318" r="286" fill="#15181c" filter="url(#scShadow)"/>
  <circle cx="935" cy="318" r="270" fill="#050607"/>

  <!-- 옆에서 본 간격 -->
  <g id="sc-inset" transform="translate(28 252)">
    <rect width="168" height="176" rx="10" fill="#fff" stroke="#c9ced6" stroke-width="2"/>
    <text x="84" y="22" text-anchor="middle" class="sc-small" style="font-weight:700">옆에서 본 간격</text>
    <clipPath id="sc-insetClip"><rect x="8" y="30" width="152" height="112"/></clipPath>
    <g clip-path="url(#sc-insetClip)">
      <rect id="sc-insetObj" x="62" y="0" width="44" height="80" rx="4" fill="#d9dde2" stroke="#6b7380" stroke-width="2"/>
      <rect id="sc-insetBand" x="62" y="60" width="44" height="8" fill="#d23c3c"/>
      <rect x="72" y="78" width="24" height="6" rx="2" fill="#6b7380"/>
      <g id="sc-insetSlide">
        <rect x="14" y="0" width="140" height="8" fill="#cde9f0" stroke="#7aa4b0"/>
        <rect x="14" y="8" width="140" height="40" fill="#3a3f46"/>
      </g>
    </g>
    <text id="sc-gapText" x="84" y="162" text-anchor="middle" class="sc-small">간격</text>
  </g>

  <!-- 받침 -->
  <path d="M96 650 L112 606 Q118 596 132 596 L520 596 Q536 596 540 608 L552 650z" fill="url(#scCream)" stroke="#8d8270" stroke-width="3"/>
  <rect x="104" y="630" width="444" height="8" fill="#3a3f46" opacity=".75"/>
  <ellipse cx="${TUBE_X}" cy="597" rx="40" ry="8" fill="#4a4f57" stroke="#2b2f35" stroke-width="2"/>
  <ellipse id="sc-lamp" cx="${TUBE_X}" cy="597" rx="26" ry="5" fill="#fff6b0" opacity="0"/>
  <circle id="sc-halo" cx="${TUBE_X}" cy="590" r="80" fill="url(#scGlow)" opacity="0" pointer-events="none"/>

  <!-- 밝기 · 전원 -->
  <g id="sc-dimDown" class="hot btn"><rect x="296" y="606" width="28" height="22" rx="5"/><text x="310" y="622" text-anchor="middle">−</text></g>
  <g id="sc-dimmer"><circle cx="350" cy="617" r="13" fill="#3a3f46" stroke="#1e2226" stroke-width="2"/>
    <line id="sc-dimNeedle" x1="350" y1="617" x2="350" y2="607" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/></g>
  <g id="sc-dimUp" class="hot btn"><rect x="376" y="606" width="28" height="22" rx="5"/><text x="390" y="622" text-anchor="middle">+</text></g>
  <text x="350" y="646" text-anchor="middle" class="sc-small sc-onbase">밝기</text>
  <g id="sc-power" class="hot">
    <rect x="452" y="606" width="34" height="24" rx="4" fill="#2b2f35"/>
    <rect id="sc-rocker" x="457" y="609" width="24" height="9" rx="2" fill="#c53b3b"/>
    <circle id="sc-led" cx="500" cy="612" r="4" fill="#5a6068"/>
    <rect class="hl" x="446" y="600" width="62" height="36" rx="6"/>
  </g>
  <text x="469" y="646" text-anchor="middle" class="sc-small sc-onbase">전원</text>

  <!-- 집광기 · 편광기 -->
  <rect x="${TUBE_X - 30}" y="540" width="60" height="22" rx="4" fill="#3a3f46"/>
  <rect x="${TUBE_X - 40}" y="562" width="80" height="14" rx="4" fill="#6b7380"/>
  <rect x="${TUBE_X - 36}" y="576" width="72" height="14" rx="3" fill="#2b2f35"/>
  <g class="label"><rect x="${TUBE_X - 168}" y="562" width="108" height="24" rx="12"/><text x="${TUBE_X - 114}" y="579" text-anchor="middle" style="font-size:13px">편광기 P ↔</text></g>

  <!-- 기둥 -->
  <path d="M392 598 L410 470 Q420 330 384 210 L360 140 L318 152 L340 214 Q372 330 362 470 L350 598z" fill="url(#scCream)" stroke="#8d8270" stroke-width="3"/>

  <!-- 재물대 (높이에 따라 움직임) -->
  <g id="sc-stage">
    <rect x="340" y="452" width="50" height="34" fill="#cfc6b3" stroke="#8d8270" stroke-width="2"/>
    <g id="sc-stageHot" class="hot">
      <ellipse cx="${TUBE_X}" cy="466" rx="170" ry="30" fill="#1e2226"/>
      <ellipse cx="${TUBE_X}" cy="452" rx="170" ry="30" fill="#3a3f46" stroke="#1e2226" stroke-width="2"/>
      <g id="sc-ticks"></g>
      <ellipse cx="${TUBE_X}" cy="452" rx="20" ry="5" fill="#141619"/>
      <ellipse id="sc-stageLight" cx="${TUBE_X}" cy="452" rx="20" ry="5" fill="#fff6b0" opacity="0"/>
      <g id="sc-slide" opacity="0">
        <path d="M150 458 L400 458 L414 440 L164 440z" fill="#dff1f5" fill-opacity=".85" stroke="#8fb5bf" stroke-width="2"/>
        <path d="M164 458 L196 458 L210 440 L178 440z" fill="#fbf3e3" stroke="#8fb5bf"/>
        <ellipse id="sc-slideRock" cx="${TUBE_X + 10}" cy="449" rx="44" ry="7" fill="#c9b9a5"/>
        <path id="sc-slideCrack" d="M270 449 l18 -6 l12 4 M290 448 l-10 8" stroke="#222" stroke-width="2" fill="none" opacity="0"/>
      </g>
      <path d="M128 448 l70 -6" stroke="#c6ccd3" stroke-width="5" stroke-linecap="round"/>
      <path d="M432 448 l-70 -6" stroke="#c6ccd3" stroke-width="5" stroke-linecap="round"/>
      <ellipse class="hl" cx="${TUBE_X}" cy="458" rx="182" ry="44"/>
    </g>
  </g>

  <!-- 조동 · 미동 나사 -->
  <g id="sc-knobs">
    <g id="sc-coarseKnob" class="hot">
      <circle cx="430" cy="480" r="46" fill="#3a3f46" stroke="#1e2226" stroke-width="3"/>
      <g id="sc-coarseMarks" stroke="#5d646d" stroke-width="3"><path d="M430 436V524 M386 480H474 M399 449L461 511 M461 449L399 511"/></g>
      <circle class="hl" cx="430" cy="480" r="52"/>
    </g>
    <g id="sc-fineKnob" class="hot">
      <circle cx="430" cy="480" r="22" fill="#5a616b" stroke="#1e2226" stroke-width="2.5"/>
      <g id="sc-fineMarks" stroke="#8a929c" stroke-width="2"><path d="M430 460V500 M410 480H450"/></g>
      <circle cx="430" cy="480" r="5" fill="#9aa2ad"/>
    </g>
  </g>
  <text x="522" y="414" text-anchor="middle" class="sc-small" style="font-weight:700">조동</text>
  <g id="sc-coarseUp" class="hot btn"><rect x="496" y="420" width="52" height="34" rx="7"/><text x="522" y="443" text-anchor="middle">▲</text></g>
  <g id="sc-coarseDown" class="hot btn"><rect x="496" y="458" width="52" height="34" rx="7"/><text x="522" y="481" text-anchor="middle">▼</text></g>
  <text x="522" y="514" text-anchor="middle" class="sc-small" style="font-weight:700">미동</text>
  <g id="sc-fineUp" class="hot btn"><rect x="496" y="520" width="52" height="30" rx="7"/><text x="522" y="541" text-anchor="middle">▲</text></g>
  <g id="sc-fineDown" class="hot btn"><rect x="496" y="554" width="52" height="30" rx="7"/><text x="522" y="575" text-anchor="middle">▼</text></g>

  <!-- 경통 · 회전판 · 대물렌즈 -->
  <g id="sc-objectives"></g>
  <path d="M${TUBE_X - 62} 334 L${TUBE_X + 62} 334 L${TUBE_X + 48} 304 L${TUBE_X - 48} 304z" fill="#4a5059" stroke="#22262b" stroke-width="2.5"/>
  <rect x="${TUBE_X - 34}" y="150" width="68" height="156" fill="url(#scCream)" stroke="#8d8270" stroke-width="3"/>
  <!-- 검판 슬롯 -->
  <g id="sc-plateSlot" class="hot">
    <rect x="${TUBE_X + 34}" y="262" width="26" height="16" rx="3" fill="#2b2f35"/>
    <rect class="hl" x="${TUBE_X + 28}" y="254" width="38" height="32" rx="5"/>
  </g>
  <text x="${TUBE_X + 66}" y="296" class="sc-small">검판</text>
  <!-- 분석기 슬라이더 -->
  <g id="sc-analyzer" class="hot">
    <rect x="${TUBE_X - 40}" y="206" width="12" height="28" fill="#2b2f35"/>
    <g id="sc-anaSlider">
      <rect x="${TUBE_X - 110}" y="210" width="76" height="20" rx="3" fill="#30353c"/>
      <rect x="${TUBE_X - 124}" y="204" width="18" height="32" rx="4" fill="#6b7380"/>
      <text x="${TUBE_X - 74}" y="225" text-anchor="middle" style="font-size:13px;font-weight:700" fill="#fff">A</text>
    </g>
    <rect class="hl" x="${TUBE_X - 132}" y="196" width="106" height="48" rx="6"/>
  </g>
  <g class="label"><rect x="${TUBE_X - 196}" y="160" width="150" height="26" rx="13"/><text id="sc-anaLabel" x="${TUBE_X - 121}" y="178" text-anchor="middle" style="font-size:14px">분석기: 빠짐</text></g>
  <!-- 머리 · 접안렌즈 -->
  <path d="M${TUBE_X - 44} 156 L${TUBE_X + 44} 156 L${TUBE_X + 36} 112 L${TUBE_X - 36} 112z" fill="#e8e1d2" stroke="#8d8270" stroke-width="3"/>
  <g transform="rotate(-30 ${TUBE_X - 10} 118)">
    <rect x="${TUBE_X - 30}" y="18" width="34" height="100" rx="4" fill="#3a3f46" stroke="#1e2226" stroke-width="2.5"/>
    <rect x="${TUBE_X - 36}" y="6" width="46" height="20" rx="5" fill="#22262b"/>
  </g>
  <g transform="rotate(-30 ${TUBE_X + 14} 118)">
    <rect x="${TUBE_X - 4}" y="22" width="34" height="96" rx="4" fill="#4a5059" stroke="#1e2226" stroke-width="2.5"/>
    <rect x="${TUBE_X - 10}" y="10" width="46" height="20" rx="5" fill="#2b2f35"/>
  </g>
  <path id="sc-beam" d="M${TUBE_X - 14} 452 L${TUBE_X + 14} 452 L${TUBE_X + 8} 400 L${TUBE_X - 8} 400z" fill="#fff3a6" opacity="0" pointer-events="none"/>

  <!-- 회전대 조작 -->
  <g transform="translate(40 664)">
    <g id="sc-rotL" class="hot btn"><rect width="44" height="34" rx="7"/><text x="22" y="24" text-anchor="middle">⟲</text></g>
    <rect x="52" y="0" width="140" height="34" rx="7" fill="#fff" stroke="#c9ced6"/>
    <text id="sc-rotText" x="122" y="23" text-anchor="middle" style="font-size:15px;font-weight:700" fill="#1f2933">회전대 0°</text>
    <g id="sc-rotR" class="hot btn" transform="translate(200 0)"><rect width="44" height="34" rx="7"/><text x="22" y="24" text-anchor="middle">⟳</text></g>
  </g>
  <text x="300" y="686" class="sc-small" style="fill:#c9d1db">재물대를 좌우로 끌어도 돌아가요</text>
</svg>`;

const VIEW_HTML = `
<div class="view" id="view" aria-label="접안 시야. 끌어서 박편을 움직여요.">
  <canvas id="viewCanvas"></canvas>
  <div class="cross"></div>
  <div class="viewTag" id="viewTag">개방니콜</div>
</div>
<div class="status" id="status">
  <div><span class="k">총배율</span> <b id="stMag">10 × 4 = 40배</b></div>
  <div><span class="k">니콜</span> <b id="stNicol">개방니콜 (PPL)</b></div>
  <div class="gauge"><span class="k">관찰 가능성</span><div class="bar"><i id="stBar"></i></div><b id="stScore">0</b><span id="stWhy" class="why"></span></div>
</div>`;

export function initScope(root) {
  root.insertAdjacentHTML('afterbegin', SVG + VIEW_HTML);
  const svg = root.querySelector('#scopeSvg');
  const $ = id => root.querySelector('#' + id);
  const eye = new Eyepiece($('viewCanvas'), 420);
  const sections = new Map();
  const section = i => { if (!sections.has(i)) sections.set(i, new ThinSection(ROCKS[i])); return sections.get(i); };

  // 회전대 눈금
  const ticks = [];
  for (let d = 0; d < 360; d += 10) ticks.push(d);
  function drawTicks() {
    const g = $('sc-ticks');
    let html = '';
    for (const d of ticks) {
      const a = (d + S.rot) * Math.PI / 180;
      const s = Math.sin(a);
      if (s < 0) continue; // 앞쪽 절반만
      const x = TUBE_X + Math.cos(a) * 160, y = 452 + s * 26;
      const big = d % 90 === 0;
      html += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - (big ? 9 : 5)}" stroke="${d === 0 ? '#ffd34d' : '#c6ccd3'}" stroke-width="${big ? 3 : 1.5}"/>`;
      if (big && s > 0.3) html += `<text x="${x}" y="${y - 12}" text-anchor="middle" style="font-size:11px" fill="#e6e9ee">${d}</text>`;
    }
    g.innerHTML = html;
  }

  function drawObjectives() {
    const sy = stageY(0); // 기준
    let html = '';
    const order = [0, 1, 2].sort((a, b) => (a === S.obj) - (b === S.obj)); // 쓰는 렌즈를 맨 앞에
    order.forEach(k => {
      const o = OBJECTIVES[k];
      const tip = stageY(o.contact) - 6;
      const len = tip - 334;
      const off = ((k - S.obj + 3) % 3);
      const ang = off === 0 ? 0 : off === 1 ? 38 : -38;
      const L = off === 0 ? len : len * 0.8;
      html += `<g class="hot objective" data-k="${k}" transform="rotate(${ang} ${TUBE_X} 318)" opacity="${off === 0 ? 1 : 0.9}">
        <rect x="${TUBE_X - 20}" y="334" width="40" height="${L * 0.55}" rx="3" fill="#cfd4da" stroke="#6b7380" stroke-width="2"/>
        <rect x="${TUBE_X - 15}" y="${334 + L * 0.55}" width="30" height="${L * 0.45}" rx="4" fill="#e3e7eb" stroke="#6b7380" stroke-width="2"/>
        <rect x="${TUBE_X - 20}" y="${334 + L * 0.35}" width="40" height="8" fill="${o.color}"/>
        <text x="${TUBE_X}" y="${334 + L * 0.27}" text-anchor="middle" style="font-size:13px;font-weight:700" fill="#1f2933">${o.mag}×</text>
        <rect class="hl" x="${TUBE_X - 26}" y="330" width="52" height="${L + 8}" rx="6"/>
      </g>`;
    });
    $('sc-objectives').innerHTML = html;
    void sy;
  }

  let lastKey = '';
  let frame = 0;
  function renderView() {
    const light = lit() ? LIGHT[S.dim] : 0;
    const key = [light, S.onStage, S.obj, S.rot.toFixed(2), S.analyzer, S.pan.x.toFixed(4), S.pan.y.toFixed(4), S.smudge, S.broken].join('|');
    const canvas = $('viewCanvas');
    const err = focusError();
    const blur = S.onStage === null ? 0 : Math.min(10, Math.max(0, err - 0.3) * 2.2);
    canvas.style.filter = blur > 0.05 ? `blur(${(blur * canvas.clientWidth / 420).toFixed(2)}px)` : 'none';
    if (key === lastKey) return;
    lastKey = key;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => eye.render({
      section: S.onStage !== null ? section(S.onStage) : null,
      obj: objective().mag, rotDeg: S.rot, analyzer: S.analyzer, light,
      pan: S.pan, smudge: S.smudge, broken: S.broken,
    }));
  }

  function quality() {
    if (!lit()) return [0, '빛이 없어요'];
    if (S.onStage === null) return [0, '박편이 없어요'];
    const lightS = (S.analyzer ? [0.3, 0.65, 0.9, 1] : [0.45, 0.85, 1, 0.8])[S.dim];
    const focusS = Math.max(0, 1 - focusError() / 4);
    let score = 100 * lightS * focusS * (S.broken ? 0.15 : 1) * (S.smudge ? 0.75 : 1);
    let why = '잘 보여요';
    if (S.broken) why = '박편이 깨졌어요';
    else if (focusS < 0.85) why = '초점이 안 맞아요';
    else if (lightS < 0.6) why = '너무 어두워요';
    else if (S.smudge) why = '지문 얼룩이 있어요';
    else if (lightS < 0.9) why = S.dim === 3 ? '조금 눈부셔요' : '조금 어두워요';
    return [Math.round(score), why];
  }

  function render() {
    const lvl = lit() ? LIGHT[S.dim] : 0;
    $('sc-lamp').setAttribute('opacity', lvl);
    $('sc-halo').setAttribute('opacity', lvl * 0.9);
    $('sc-stageLight').setAttribute('opacity', lvl);
    $('sc-beam').setAttribute('opacity', lvl * 0.3);
    $('sc-led').setAttribute('fill', lvl ? '#4cd964' : '#5a6068');
    $('sc-rocker').setAttribute('y', S.power ? 618 : 609);
    $('sc-rocker').setAttribute('fill', S.power ? '#3aa25a' : '#c53b3b');
    $('sc-dimNeedle').setAttribute('transform', `rotate(${-120 + S.dim * 80} 350 617)`);

    const sy = stageY(S.h);
    $('sc-stage').setAttribute('transform', `translate(0 ${sy - 452})`);
    $('sc-coarseMarks').setAttribute('transform', `rotate(${S.h * 24} 430 480)`);
    $('sc-fineMarks').setAttribute('transform', `rotate(${S.h * 240} 430 480)`);
    $('sc-slide').setAttribute('opacity', S.onStage !== null ? 1 : 0);
    if (S.onStage !== null) $('sc-slideRock').setAttribute('fill', ROCKS[S.onStage].fill);
    $('sc-slideCrack').setAttribute('opacity', S.broken ? 1 : 0);
    drawTicks();
    drawObjectives();

    $('sc-anaSlider').setAttribute('transform', S.analyzer ? 'translate(62 0)' : '');
    $('sc-anaLabel').textContent = S.analyzer ? '분석기: 넣음 (직교)' : '분석기: 빠짐 (개방)';
    $('sc-rotText').textContent = `회전대 ${Math.round(((S.rot % 360) + 360) % 360)}°`;

    // 옆에서 본 간격
    const gap = gapMM();
    const o = objective();
    $('sc-insetBand').setAttribute('fill', o.color);
    $('sc-insetSlide').setAttribute('transform', `translate(0 ${84 + Math.min(54, gap * 9)})`);
    const t = $('sc-gapText');
    t.textContent = S.onStage === null ? `간격 ${gap.toFixed(1)} mm` : gap < 0.15 ? '렌즈가 박편에 닿아요!' : `간격 ${gap.toFixed(1)} mm`;
    t.setAttribute('fill', gap < 1 ? '#b3261e' : '#1f2933');

    // 상태 줄
    $('stMag').textContent = `10× × ${o.mag}× = ${o.mag * 10}배`;
    $('stNicol').textContent = S.analyzer ? '직교 (XPL)' : '개방 (PPL)';
    $('viewTag').textContent = S.analyzer ? '직교니콜' : '개방니콜';
    $('view').classList.toggle('xpl', S.analyzer);
    const [score, why] = quality();
    $('stBar').style.width = score + '%';
    $('stBar').style.background = score > 70 ? '#2e7d4f' : score > 35 ? '#c76a00' : '#b3261e';
    $('stScore').textContent = score;
    $('stWhy').textContent = why;
    renderView();
  }

  /* ---------- 조작 ---------- */
  let lastCoarseWarn = 0;
  function moveStage(dh, coarse) {
    if (coarse && objective().mag === 40 && Date.now() - lastCoarseWarn > 4000) { lastCoarseWarn = Date.now(); say('coarseHigh'); }
    let h = Math.min(H_MAX, Math.max(H_MIN, S.h + dh));
    const c = objective().contact;
    if (h >= c) {
      if (S.onStage !== null && !S.broken) { S.broken = true; say('crash'); }
      h = c - 0.2;
    }
    if (h === H_MIN && dh < 0) once('stageMin');
    S.h = h;
    update();
  }
  function setObjective(k) {
    if (k === S.obj) return;
    if (k > S.obj && lit() && S.onStage !== null && !S.broken && !inFocus()) say('zoomUnfocused');
    if (S.onStage !== null && !S.broken && S.h >= OBJECTIVES[k].contact) { S.broken = true; say('crashSwitch'); S.h = OBJECTIVES[k].contact - 0.2; }
    S.obj = k;
    update();
  }
  function rotate(d) {
    S.rot += d;
    if (lit() && S.onStage !== null && !S.broken) {
      if (S.analyzer) S.rotXPL += Math.abs(d);
      else { S.rotPPL += Math.abs(d); if (S.rotPPL > 20) once('pplRotate'); }
    }
    update();
  }
  function toggleAnalyzer() {
    S.analyzer = !S.analyzer;
    if (S.analyzer) once('xplFirst');
    update();
  }

  // 누르고 있으면 반복
  function hold(el, fn) {
    let t1, t2;
    const stop = () => { clearTimeout(t1); clearInterval(t2); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); fn(); t1 = setTimeout(() => { t2 = setInterval(fn, 90); }, 350); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => el.addEventListener(ev, stop));
  }
  hold($('sc-coarseUp'), () => moveStage(COARSE, true));
  hold($('sc-coarseDown'), () => moveStage(-COARSE, true));
  hold($('sc-fineUp'), () => moveStage(FINE, false));
  hold($('sc-fineDown'), () => moveStage(-FINE, false));
  hold($('sc-rotL'), () => rotate(-5));
  hold($('sc-rotR'), () => rotate(5));
  $('sc-coarseKnob').addEventListener('wheel', e => { e.preventDefault(); moveStage(e.deltaY < 0 ? COARSE : -COARSE, true); }, { passive: false });
  $('sc-fineKnob').addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); moveStage(e.deltaY < 0 ? FINE : -FINE, false); }, { passive: false });
  $('sc-coarseKnob').addEventListener('click', () => okToast('조동나사: 오른쪽 ▲▼ 버튼이나 마우스 휠로 돌려요.'));
  $('sc-fineKnob').addEventListener('click', e => { e.stopPropagation(); okToast('미동나사: 오른쪽 ▲▼ 버튼이나 마우스 휠로 아주 조금씩 돌려요.'); });

  $('sc-objectives').addEventListener('click', e => {
    const g = e.target.closest('.objective');
    if (g) setObjective(+g.dataset.k);
  });
  $('sc-analyzer').addEventListener('click', toggleAnalyzer);
  $('sc-plateSlot').addEventListener('click', () => okToast('검판(석고판)은 다음 버전에서 쓸 수 있어요.'));
  $('sc-dimUp').addEventListener('click', () => { if (S.dim < 3) S.dim++; if (lit() && S.dim === 3) say('tooBright'); update(); });
  $('sc-dimDown').addEventListener('click', () => { if (S.dim > 0) S.dim--; update(); });
  $('sc-power').addEventListener('click', () => togglePower());

  // 재물대를 좌우로 끌어 회전
  let rotDrag = null;
  const stageHot = $('sc-stageHot');
  stageHot.addEventListener('pointerdown', e => { rotDrag = e.clientX; stageHot.setPointerCapture(e.pointerId); });
  stageHot.addEventListener('pointermove', e => {
    if (rotDrag === null) return;
    const scale = 1280 / svg.getBoundingClientRect().width;
    const d = (e.clientX - rotDrag) * scale * 0.5;
    rotDrag = e.clientX;
    if (d) rotate(d);
  });
  const endRot = () => { rotDrag = null; };
  stageHot.addEventListener('pointerup', endRot);
  stageHot.addEventListener('pointercancel', endRot);

  // 접안 시야를 끌어 박편 옮기기
  const view = $('view');
  let panDrag = null;
  view.addEventListener('pointerdown', e => { if (S.onStage === null) return; panDrag = { x: e.clientX, y: e.clientY }; view.setPointerCapture(e.pointerId); view.classList.add('dragging'); });
  view.addEventListener('pointermove', e => {
    if (!panDrag) return;
    const mmPerPx = (18 / objective().mag) / view.clientWidth;
    const dx = (e.clientX - panDrag.x) * mmPerPx, dy = (e.clientY - panDrag.y) * mmPerPx;
    panDrag = { x: e.clientX, y: e.clientY };
    // 화면에서 끈 방향으로 박편이 따라오도록 (회전 고려)
    const a = -S.rot * Math.PI / 180;
    S.pan.x = Math.min(WORLD + 0.5, Math.max(-0.5, S.pan.x - (dx * Math.cos(a) - dy * Math.sin(a))));
    S.pan.y = Math.min(WORLD + 0.5, Math.max(-0.5, S.pan.y - (dx * Math.sin(a) + dy * Math.cos(a))));
    update();
  });
  const endPan = () => { panDrag = null; view.classList.remove('dragging'); };
  view.addEventListener('pointerup', endPan);
  view.addEventListener('pointercancel', endPan);

  // 키보드
  document.addEventListener('keydown', e => {
    if (S.scene !== 'scope' || e.target.closest('dialog, button, input')) return;
    const k = e.key;
    if (k === 'ArrowLeft') rotate(e.shiftKey ? -1 : -5);
    else if (k === 'ArrowRight') rotate(e.shiftKey ? 1 : 5);
    else if (k === 'ArrowUp') moveStage(e.shiftKey ? FINE : COARSE, !e.shiftKey);
    else if (k === 'ArrowDown') moveStage(e.shiftKey ? -FINE : -COARSE, !e.shiftKey);
    else if (k === 'a' || k === 'A') toggleAnalyzer();
    else if (k === '1' || k === '2' || k === '3') setObjective(+k - 1);
    else return;
    e.preventDefault();
  });

  function onEnter() {
    if (!lit()) once('noLight');
    else if (S.onStage === null) once('noSlide');
    else if (S.dim === 0) once('tooDark');
    if (S.broken) say('brokenView');
    else if (S.smudge && S.onStage !== null) once('smudgeView');
    lastKey = '';
  }

  return { render, onEnter };
}
