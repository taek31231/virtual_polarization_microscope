// 현미경 근접 장면: 대물렌즈, 재물대 높이(조동·미동), 회전대, 분석기, 밝기, 접안 시야.
import { S, update, OBJECTIVES, H_MIN, H_MAX, COARSE, FINE, LIGHT, lit, objective, focusError, inFocus, gapMM } from './state.js';
import { ROCKS, ThinSection, WORLD } from './thin-sections.js';
import { MINERALS } from './minerals.js';
import { Eyepiece } from './eyepiece.js';
import { say, once, okToast, toast } from './feedback.js';
import { addShot, shotCount, openNotebook, MAX_SHOTS } from './notebook.js';
import { togglePower } from './lab-scene.js';
import { tasksFor, check } from './tasks.js';

const stageY = h => 560 - h * 1.6;
const TUBE_X = 280;

const SVG = `
<svg id="scopeSvg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="편광현미경 근접 화면">
  <defs>
    <linearGradient id="scWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset="1" stop-color="#dde2e8"/></linearGradient>
    <linearGradient id="scCream" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6f1e6"/><stop offset="1" stop-color="#d9cfbb"/></linearGradient>
    <linearGradient id="scCreamV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f1e6"/><stop offset="1" stop-color="#ddd4c2"/></linearGradient>
    <radialGradient id="scGlow"><stop offset="0" stop-color="#fff7c2"/><stop offset=".5" stop-color="#ffe680" stop-opacity=".5"/><stop offset="1" stop-color="#ffe680" stop-opacity="0"/></radialGradient>
    <filter id="scShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000" flood-opacity=".25"/></filter>
  </defs>
  <rect width="1280" height="720" fill="#ecebe6"/>
  <!-- 뒤쪽 창문 (가까이 다가가 흐릿하게 보이는 지구과학실 창가) -->
  <g opacity=".55">
    <rect x="-10" y="-10" width="1300" height="330" fill="#a5672f"/>
    <g fill="#9fd3cb"><rect x="20" y="0" width="190" height="140"/><rect x="226" y="0" width="190" height="140"/><rect x="470" y="0" width="190" height="140"/><rect x="676" y="0" width="190" height="140"/><rect x="920" y="0" width="190" height="140"/><rect x="1126" y="0" width="170" height="140"/></g>
    <g fill="#8fcbc2"><rect x="20" y="156" width="190" height="150"/><rect x="226" y="156" width="190" height="150"/><rect x="470" y="156" width="190" height="150"/><rect x="676" y="156" width="190" height="150"/><rect x="920" y="156" width="190" height="150"/><rect x="1126" y="156" width="170" height="150"/></g>
    <rect x="424" y="-10" width="38" height="330" fill="#dedcd3"/><rect x="874" y="-10" width="38" height="330" fill="#dedcd3"/>
  </g>
  <rect y="320" width="1280" height="24" fill="#f4f5f6" opacity=".8"/>
  <!-- 모둠 책상 (흰 상판) -->
  <rect y="650" width="1280" height="70" fill="#f1f3f5"/><rect y="650" width="1280" height="4" fill="#d6dade"/>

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

  <!-- 램프 하우징 (뒤쪽) -->
  <rect x="530" y="596" width="78" height="50" rx="10" fill="#d9d1c0" stroke="#8d8270" stroke-width="3"/>
  <g stroke="#a89c86" stroke-width="3"><path d="M560 606v30 M576 606v30 M592 606v30"/></g>
  <!-- 받침 (상자형) -->
  <rect x="92" y="592" width="456" height="58" rx="10" fill="url(#scCreamV)" stroke="#8d8270" stroke-width="3"/>
  <rect x="98" y="634" width="444" height="7" fill="#3a3f46" opacity=".7"/>
  <ellipse cx="${TUBE_X}" cy="593" rx="40" ry="8" fill="#4a4f57" stroke="#2b2f35" stroke-width="2"/>
  <ellipse id="sc-lamp" cx="${TUBE_X}" cy="593" rx="26" ry="5" fill="#fff6b0" opacity="0"/>
  <circle id="sc-halo" cx="${TUBE_X}" cy="586" r="80" fill="url(#scGlow)" opacity="0" pointer-events="none"/>

  <!-- 밝기 · 전원 -->
  <g id="sc-dimDown" class="hot btn"><rect x="296" y="604" width="28" height="22" rx="5"/><text x="310" y="620" text-anchor="middle">−</text></g>
  <g id="sc-dimmer"><circle cx="350" cy="615" r="13" fill="#3a3f46" stroke="#1e2226" stroke-width="2"/>
    <line id="sc-dimNeedle" x1="350" y1="615" x2="350" y2="605" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/></g>
  <g id="sc-dimUp" class="hot btn"><rect x="376" y="604" width="28" height="22" rx="5"/><text x="390" y="620" text-anchor="middle">+</text></g>
  <text x="350" y="645" text-anchor="middle" class="sc-small sc-onbase">밝기 조절</text>
  <g id="sc-power" class="hot">
    <rect x="452" y="604" width="34" height="24" rx="4" fill="#2b2f35"/>
    <rect id="sc-rocker" x="457" y="607" width="24" height="9" rx="2" fill="#c53b3b"/>
    <circle id="sc-led" cx="500" cy="610" r="4" fill="#5a6068"/>
    <rect class="hl" x="446" y="598" width="62" height="36" rx="6"/>
  </g>
  <text x="469" y="645" text-anchor="middle" class="sc-small sc-onbase">전원</text>

  <!-- 기둥 (뒤쪽, 곧게) -->
  <rect x="420" y="150" width="72" height="444" rx="6" fill="url(#scCream)" stroke="#8d8270" stroke-width="3"/>
  <!-- 집광기 · 하부 편광판 (기둥에 고정) -->
  <rect x="${TUBE_X + 30}" y="552" width="112" height="12" fill="#9a9284" stroke="#7d7466" stroke-width="1.5"/>
  <rect x="${TUBE_X - 30}" y="538" width="60" height="22" rx="4" fill="#3a3f46"/>
  <rect x="${TUBE_X - 40}" y="560" width="80" height="12" rx="4" fill="#6b7380"/>
  <rect x="${TUBE_X - 38}" y="572" width="76" height="14" rx="3" fill="#2b2f35"/>
  <g stroke="#c6ccd3" stroke-width="1.5"><path d="M${TUBE_X - 30} 572v5 M${TUBE_X - 15} 572v4 M${TUBE_X} 572v6 M${TUBE_X + 15} 572v4 M${TUBE_X + 30} 572v5"/></g>
  <g class="label"><rect x="34" y="566" width="196" height="24" rx="12"/><text x="132" y="583" text-anchor="middle" style="font-size:13px">하부 편광판(편광기) ↔</text></g>

  <!-- 조동 · 미동 나사 (기둥 옆, 재물대보다 아래) -->
  <g id="sc-knobs">
    <g id="sc-coarseKnob" class="hot">
      <circle cx="456" cy="524" r="42" fill="#3a3f46" stroke="#1e2226" stroke-width="3"/>
      <g id="sc-coarseMarks" stroke="#5d646d" stroke-width="3"><path d="M456 484V564 M416 524H496 M428 496L484 552 M484 496L428 552"/></g>
      <circle class="hl" cx="456" cy="524" r="48"/>
    </g>
    <g id="sc-fineKnob" class="hot">
      <circle cx="456" cy="524" r="20" fill="#5a616b" stroke="#1e2226" stroke-width="2.5"/>
      <g id="sc-fineMarks" stroke="#8a929c" stroke-width="2"><path d="M456 506V542 M438 524H474"/></g>
      <circle cx="456" cy="524" r="5" fill="#9aa2ad"/>
    </g>
  </g>
  <text x="534" y="414" text-anchor="middle" class="sc-small" style="font-weight:700">조동나사</text>
  <g id="sc-coarseUp" class="hot btn"><rect x="508" y="420" width="52" height="34" rx="7"/><text x="534" y="443" text-anchor="middle">▲</text></g>
  <g id="sc-coarseDown" class="hot btn"><rect x="508" y="458" width="52" height="34" rx="7"/><text x="534" y="481" text-anchor="middle">▼</text></g>
  <text x="534" y="512" text-anchor="middle" class="sc-small" style="font-weight:700">미동나사</text>
  <g id="sc-fineUp" class="hot btn"><rect x="508" y="518" width="52" height="30" rx="7"/><text x="534" y="539" text-anchor="middle">▲</text></g>
  <g id="sc-fineDown" class="hot btn"><rect x="508" y="550" width="52" height="30" rx="7"/><text x="534" y="571" text-anchor="middle">▼</text></g>

  <!-- 재물대 (높이에 따라 움직임) -->
  <g id="sc-stage">
    <rect x="392" y="446" width="30" height="30" fill="#cfc6b3" stroke="#8d8270" stroke-width="2"/>
    <g id="sc-stageHot" class="hot">
      <ellipse cx="${TUBE_X}" cy="466" rx="140" ry="27" fill="#1e2226"/>
      <ellipse cx="${TUBE_X}" cy="452" rx="140" ry="27" fill="#3a3f46" stroke="#1e2226" stroke-width="2"/>
      <g id="sc-ticks"></g>
      <ellipse cx="${TUBE_X}" cy="452" rx="20" ry="5" fill="#141619"/>
      <ellipse id="sc-stageLight" cx="${TUBE_X}" cy="452" rx="20" ry="5" fill="#fff6b0" opacity="0"/>
      <g id="sc-slide" opacity="0">
        <path d="M168 458 L384 458 L398 440 L182 440z" fill="#dff1f5" fill-opacity=".85" stroke="#8fb5bf" stroke-width="2"/>
        <path d="M182 458 L212 458 L226 440 L196 440z" fill="#fbf3e3" stroke="#8fb5bf"/>
        <ellipse id="sc-slideRock" cx="${TUBE_X + 10}" cy="449" rx="44" ry="7" fill="#c9b9a5"/>
        <path id="sc-slideCrack" d="M270 449 l18 -6 l12 4 M290 448 l-10 8" stroke="#222" stroke-width="2" fill="none" opacity="0"/>
      </g>
      <path d="M156 448 l60 -6" stroke="#c6ccd3" stroke-width="5" stroke-linecap="round"/>
      <path d="M404 448 l-60 -6" stroke="#c6ccd3" stroke-width="5" stroke-linecap="round"/>
      <ellipse class="hl" cx="${TUBE_X}" cy="458" rx="152" ry="42"/>
    </g>
    <g class="name" transform="translate(${TUBE_X + 24} 490)"><line x1="40" y1="0" x2="30" y2="-12"/><rect width="104" height="22" rx="11"/><text x="52" y="16">회전 재물대</text></g>
  </g>

  <!-- 대물렌즈 · 회전판 -->
  <g id="sc-objectives"></g>
  <path d="M${TUBE_X - 62} 334 L${TUBE_X + 62} 334 L${TUBE_X + 48} 304 L${TUBE_X - 48} 304z" fill="#4a5059" stroke="#22262b" stroke-width="2.5"/>
  <!-- 중간 경통: 상부 편광판, 검판 홈 -->
  <rect x="${TUBE_X - 34}" y="226" width="68" height="80" fill="url(#scCream)" stroke="#8d8270" stroke-width="3"/>
  <path d="M${TUBE_X - 22} 294 l36 -10" stroke="#2b2f35" stroke-width="6" stroke-linecap="round"/>
  <g id="sc-analyzer" class="hot">
    <rect x="${TUBE_X - 40}" y="238" width="12" height="28" fill="#2b2f35"/>
    <g id="sc-anaSlider">
      <rect x="${TUBE_X - 110}" y="242" width="76" height="20" rx="3" fill="#30353c"/>
      <rect x="${TUBE_X - 124}" y="236" width="18" height="32" rx="4" fill="#6b7380"/>
      <text x="${TUBE_X - 74}" y="257" text-anchor="middle" style="font-size:13px;font-weight:700" fill="#fff">A</text>
    </g>
    <rect class="hl" x="${TUBE_X - 132}" y="228" width="106" height="48" rx="6"/>
  </g>
  <g class="label"><rect x="14" y="200" width="214" height="26" rx="13"/><text id="sc-anaLabel" x="121" y="218" text-anchor="middle" style="font-size:13px">상부 편광판(분석기): 빠짐</text></g>
  <!-- 팔 (기둥에서 앞으로) -->
  <path d="M${TUBE_X - 44} 228 L${TUBE_X - 44} 158 Q${TUBE_X - 44} 140 ${TUBE_X - 26} 140 L492 140 L492 228z" fill="url(#scCream)" stroke="#8d8270" stroke-width="3"/>
  <!-- 머리 · 접안렌즈 (30° 기울어진 쌍안) -->
  <path d="M${TUBE_X - 40} 142 L${TUBE_X + 52} 142 L${TUBE_X + 42} 102 L${TUBE_X - 30} 102z" fill="#e8e1d2" stroke="#8d8270" stroke-width="3"/>
  <g transform="rotate(-30 ${TUBE_X - 6} 108)">
    <rect x="${TUBE_X - 26}" y="10" width="34" height="100" rx="4" fill="#3a3f46" stroke="#1e2226" stroke-width="2.5"/>
    <rect x="${TUBE_X - 32}" y="-2" width="46" height="20" rx="5" fill="#22262b"/>
  </g>
  <g transform="rotate(-30 ${TUBE_X + 20} 108)">
    <rect x="${TUBE_X}" y="14" width="34" height="96" rx="4" fill="#4a5059" stroke="#1e2226" stroke-width="2.5"/>
    <rect x="${TUBE_X - 6}" y="2" width="46" height="20" rx="5" fill="#2b2f35"/>
  </g>
  <path id="sc-beam" d="M${TUBE_X - 14} 452 L${TUBE_X + 14} 452 L${TUBE_X + 8} 400 L${TUBE_X - 8} 400z" fill="#fff3a6" opacity="0" pointer-events="none"/>

  <!-- 부품 이름 -->
  <g id="sc-names">
    <g class="name" transform="translate(40 20)"><line x1="96" y1="11" x2="170" y2="30"/><rect width="96" height="22" rx="11"/><text x="48" y="16">접안렌즈</text></g>
    <g class="name" transform="translate(316 60)"><line x1="0" y1="11" x2="-10" y2="60"/><rect width="60" height="22" rx="11"/><text x="30" y="16">경통</text></g>
    <g class="name" transform="translate(350 306)"><line x1="0" y1="11" x2="-12" y2="8"/><rect width="64" height="22" rx="11"/><text x="32" y="16">회전판</text></g>
    <g class="name" transform="translate(326 366)"><line x1="0" y1="11" x2="-26" y2="0"/><rect width="76" height="22" rx="11"/><text x="38" y="16">대물렌즈</text></g>
    <g class="name" transform="translate(40 520)"><line x1="70" y1="11" x2="210" y2="28"/><rect width="70" height="22" rx="11"/><text x="35" y="16">집광기</text></g>
    <g class="name" transform="translate(150 600)"><line x1="56" y1="4" x2="92" y2="-4"/><rect width="56" height="22" rx="11"/><text x="28" y="16">광원</text></g>
  </g>
  <g id="sc-namesBtn" class="hot btn" transform="translate(28 438)"><rect width="104" height="30" rx="7"/><text x="52" y="20" text-anchor="middle" style="font-size:13px" id="sc-namesTxt">이름 숨기기</text></g>

  <!-- 회전대 조작 -->
  <g transform="translate(40 664)">
    <g id="sc-rotL" class="hot btn"><rect width="44" height="34" rx="7"/><text x="22" y="24" text-anchor="middle">⟲</text></g>
    <rect x="52" y="0" width="140" height="34" rx="7" fill="#fff" stroke="#c9ced6"/>
    <text id="sc-rotText" x="122" y="23" text-anchor="middle" style="font-size:15px;font-weight:700" fill="#1f2933">회전대 0°</text>
    <g id="sc-rotR" class="hot btn" transform="translate(200 0)"><rect width="44" height="34" rx="7"/><text x="22" y="24" text-anchor="middle">⟳</text></g>
  </g>
  <text x="300" y="686" class="sc-small" style="fill:#4b5563">재물대를 좌우로 끌어도 돌아가요 · 시야를 끌면 박편이 움직이고, 살짝 누르면 십자선 가운데 광물을 알려줘요</text>
</svg>`;

const VIEW_HTML = `
<div class="view" id="view" aria-label="접안 시야. 끌어서 박편을 움직여요.">
  <canvas id="viewCanvas"></canvas>
  <div class="cross"></div>
  <div class="viewTag" id="viewTag">개방니콜</div>
</div>
<div class="viewTools">
  <button id="snapBtn" title="지금 시야를 찍어 관찰 기록지에 붙여요 (C 키)"><span>📷</span>사진<br>찍기</button>
  <button id="taskBtn" title="이 박편의 관찰 과제 보기 (T 키)"><span>🎯</span>과제<i class="cnt ok" id="taskCount" hidden></i></button>
  <button id="bookBtn" title="관찰 기록지 열기"><span>📒</span>기록지<i class="cnt" id="bookCount" hidden></i></button>
</div>
<div class="taskPanel" id="taskPanel" hidden>
  <div class="tpHead"><b>🎯 관찰 과제</b> <span id="tpRock"></span><button id="tpClose" aria-label="과제 창 닫기">✕</button></div>
  <p class="tpHow">조건에 맞게 <b>십자선 가운데</b>에 대상을 놓고 초점을 맞춘 뒤 <b>📷 사진 찍기</b>를 누르면 자동으로 확인해요.</p>
  <ol id="tpList"></ol>
</div>
<div class="status" id="status">
  <div><span class="k">총배율</span> <b id="stMag">10 × 4 = 40배</b></div>
  <div><span class="k">니콜</span> <b id="stNicol">개방니콜 (PPL)</b></div>
  <div class="gauge"><span class="k">관찰 가능성</span><div class="bar"><i id="stBar"></i></div><b id="stScore">0</b><span id="stWhy" class="why"></span></div>
</div>`;

export function initScope(root) {
  root.insertAdjacentHTML('afterbegin', SVG + VIEW_HTML);
  const svg = root.querySelector('#scopeSvg');
  const $ = id => root.querySelector('#' + id) || document.getElementById(id);   // 휴대폰에선 일부가 그림 아래(#dock)로 옮겨짐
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
      const x = TUBE_X + Math.cos(a) * 130, y = 452 + s * 23;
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

  // 초점이 맞아도 렌즈 해상도 때문에 아주 살짝 부드럽다 (0.45 화소). 캔버스 화소 단위.
  const blurPx = (err = focusError()) => S.onStage === null ? 0 : 0.45 + Math.min(10, Math.max(0, err - 0.3) * 2.2);
  const viewState = light => ({
    section: S.onStage !== null ? section(S.onStage) : null,
    obj: objective().mag, rotDeg: S.rot, analyzer: S.analyzer, light,
    pan: { ...S.pan }, smudge: S.smudge, broken: S.broken,
  });

  let lastKey = '';
  let frame = 0, fullTimer = 0;
  function renderView() {
    const light = lit() ? LIGHT[S.dim] : 0;
    const key = [light, S.onStage, S.obj, S.rot.toFixed(2), S.analyzer, S.pan.x.toFixed(4), S.pan.y.toFixed(4), S.smudge, S.broken].join('|');
    const canvas = $('viewCanvas');
    const err = focusError();
    const blur = blurPx(err);
    canvas.style.filter = blur > 0.05 ? `blur(${(blur * canvas.clientWidth / 420).toFixed(2)}px)` : 'none';
    if (key === lastKey) return;
    lastKey = key;
    const st = viewState(light);
    // 돌리거나 움직이는 동안은 거칠게 빨리, 멈추면 선명하게 다시 그린다
    cancelAnimationFrame(frame);
    clearTimeout(fullTimer);
    frame = requestAnimationFrame(() => {
      eye.render(st, 2);
      fullTimer = setTimeout(() => eye.render(st, 1), 140);
    });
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
    const n = shotCount();
    $('bookCount').hidden = n === 0; $('bookCount').textContent = n;
    renderTasks();
    const lvl = lit() ? LIGHT[S.dim] : 0;
    $('sc-lamp').setAttribute('opacity', lvl);
    $('sc-halo').setAttribute('opacity', lvl * 0.9);
    $('sc-stageLight').setAttribute('opacity', lvl);
    $('sc-beam').setAttribute('opacity', lvl * 0.3);
    $('sc-led').setAttribute('fill', lvl ? '#4cd964' : '#5a6068');
    $('sc-rocker').setAttribute('y', S.power ? 616 : 607);
    $('sc-rocker').setAttribute('fill', S.power ? '#3aa25a' : '#c53b3b');
    $('sc-dimNeedle').setAttribute('transform', `rotate(${-120 + S.dim * 80} 350 615)`);

    const sy = stageY(S.h);
    $('sc-stage').setAttribute('transform', `translate(0 ${sy - 452})`);
    $('sc-coarseMarks').setAttribute('transform', `rotate(${S.h * 24} 456 524)`);
    $('sc-fineMarks').setAttribute('transform', `rotate(${S.h * 240} 456 524)`);
    $('sc-slide').setAttribute('opacity', S.onStage !== null ? 1 : 0);
    if (S.onStage !== null) $('sc-slideRock').setAttribute('fill', ROCKS[S.onStage].fill);
    $('sc-slideCrack').setAttribute('opacity', S.broken ? 1 : 0);
    drawTicks();
    drawObjectives();

    $('sc-anaSlider').setAttribute('transform', S.analyzer ? 'translate(62 0)' : '');
    $('sc-anaLabel').textContent = S.analyzer ? '상부 편광판(분석기): 넣음' : '상부 편광판(분석기): 빠짐';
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
  let names = true;
  $('sc-namesBtn').addEventListener('click', () => {
    names = !names;
    $('sc-names').style.display = names ? '' : 'none';
    svg.querySelectorAll('#sc-stage .name').forEach(n => { n.style.display = names ? '' : 'none'; });
    $('sc-namesTxt').textContent = names ? '이름 숨기기' : '부품 이름';
  });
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
  let press = null;
  view.addEventListener('pointerdown', e => {
    if (S.onStage === null) return;
    panDrag = { x: e.clientX, y: e.clientY }; press = { x: e.clientX, y: e.clientY, t: performance.now() };
    view.setPointerCapture(e.pointerId); view.classList.add('dragging');
  });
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
  // 끌지 않고 누르기만 하면 십자선 가운데 광물을 알려준다
  view.addEventListener('pointerup', e => {
    const p = press; press = null;
    endPan();
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 5 && performance.now() - p.t < 500) identify();
  });
  view.addEventListener('pointercancel', endPan);

  // 사진 찍기: 지금 시야(흐림 포함)에 축척 막대를 넣어 기록지에 붙인다
  const SCALE = { 4: [1, '1 mm'], 10: [0.5, '0.5 mm'], 40: [0.1, '100 µm'] };
  function snapshot() {
    if (S.onStage === null) { toast('tip', '재물대에 박편이 없어요. 박편을 올린 뒤 찍어 보세요.'); return; }
    if (!lit()) { toast('tip', '빛이 없어 찍을 수 없어요. 전원과 밝기를 확인하세요.'); return; }
    if (shotCount() >= MAX_SHOTS) { addShot(null); return; }
    // 거친 미리보기가 아니라 선명한 화면을 찍는다
    cancelAnimationFrame(frame); clearTimeout(fullTimer);
    eye.render(viewState(LIGHT[S.dim]), 1);
    const N = eye.N, c = document.createElement('canvas');
    c.width = c.height = N;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, N, N);
    ctx.save();
    ctx.beginPath(); ctx.arc(N / 2, N / 2, N / 2, 0, Math.PI * 2); ctx.clip();
    const b = blurPx();
    if (b > 0.05) ctx.filter = `blur(${b.toFixed(2)}px)`;
    ctx.drawImage(eye.canvas, 0, 0);
    ctx.restore();
    ctx.filter = 'none';
    // 축척 막대
    const mag = objective().mag, [mm, label] = SCALE[mag];
    const len = mm / eye.fovMM(mag) * N, x1 = N * 0.66, y1 = N * 0.84;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x1 - 8, y1 - 24, len + 16, 34);
    ctx.fillStyle = '#fff'; ctx.fillRect(x1, y1, len, 5);
    ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, x1 + len / 2, y1 - 7);
    ctx.textAlign = 'left'; ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(N * 0.16, N * 0.12, 44, 22);
    ctx.fillStyle = '#fff'; ctx.fillText(S.analyzer ? 'XPL' : 'PPL', N * 0.16 + 9, N * 0.12 + 16);
    const focus = inFocus();
    const solved = judgeTasks(focus);
    const ok = addShot({
      tasks: solved.map(t => t.text),
      img: c.toDataURL('image/jpeg', 0.88), rock: ROCKS[S.onStage].name, mag: mag * 10,
      nicol: S.analyzer ? '직교니콜' : '개방니콜', rot: Math.round(((S.rot % 360) + 360) % 360), focus, time: Date.now(),
    });
    lastKey = '';
    if (!ok) return;
    S.snaps++;
    const v = $('view'); v.classList.remove('flash'); void v.offsetWidth; v.classList.add('flash');
    okToast(`📷 기록지에 ${shotCount()}번 사진을 붙였어요. 「기록지」를 눌러 본 것을 적어 보세요.`);
    if (!focus) toast('tip', '초점이 맞지 않은 사진이에요. 초점을 맞추고 다시 찍으면 더 좋아요.');
    const rock = ROCKS[S.onStage], list = tasksFor(rock.id);
    for (const t of solved) {
      const fresh = !S.tasksDone[`${rock.id}:${t.id}`];
      S.tasksDone[`${rock.id}:${t.id}`] = true;
      if (fresh) okToast(`🎯 과제 해결! ${t.text}`);
    }
    if (!solved.length && focus && list.length) {
      const left = list.filter(t => !S.tasksDone[`${rock.id}:${t.id}`]);
      if (left.length) toast('tip', `이 사진으로 해결한 과제는 없어요. 십자선 가운데가 과제의 대상인지, 니콜·배율·회전 상태가 맞는지 확인해 보세요. (🎯 과제에서 도움말 보기)`);
    }
    if (list.length && list.every(t => S.tasksDone[`${rock.id}:${t.id}`]) && solved.length) {
      okToast(`🏅 ${rock.name}의 관찰 과제를 모두 해결했어요!`);
    }
    update();
  }
  $('snapBtn').addEventListener('click', snapshot);
  $('bookBtn').addEventListener('click', openNotebook);

  // 사진을 찍는 순간 십자선 가운데가 과제 조건을 만족하는지
  function judgeTasks(focus) {
    const rock = ROCKS[S.onStage];
    const px = eye.probe({ section: section(S.onStage), obj: objective().mag, pan: S.pan });
    if (!px || S.broken) return [];
    const ctx = {
      key: px.key, kind: px.kind, big: px.big, s: px.s, phi: px.phi, fol: px.fol || 0, inside: px.inside,
      rot: S.rot * Math.PI / 180, xpl: S.analyzer, mag: objective().mag, focus,
    };
    return tasksFor(rock.id).filter(t => check(t, ctx));
  }

  const NEED_TXT = {
    nicol: v => v === 'XPL' ? '직교니콜' : '개방니콜',
    minMag: v => `대물 ${v}× 이상`,
    state: v => ({ ext: '소광 위치', bright: '가장 밝은 위치', pleoDark: '가장 진한 색' }[v]),
  };
  let taskRock = null, hintOpen = {};
  const seenRocks = new Set();
  function renderTasks() {
    const rock = S.onStage !== null ? ROCKS[S.onStage] : null;
    const list = rock ? tasksFor(rock.id) : [];
    const done = list.filter(t => S.tasksDone[`${rock.id}:${t.id}`]).length;
    $('taskCount').hidden = !list.length; $('taskCount').textContent = `${done}/${list.length}`;
    $('taskBtn').disabled = !list.length;
    if (!list.length) { $('taskPanel').hidden = true; return; }
    // 박편을 처음 올려 시야에 들어왔을 때 한 번 펼쳐 준다
    if (S.scene === 'scope' && lit() && !seenRocks.has(rock.id)) { seenRocks.add(rock.id); $('taskPanel').hidden = false; }
    const key = rock.id + '|' + done + '|' + JSON.stringify(hintOpen);
    if (key === taskRock) return;
    taskRock = key;
    $('tpRock').textContent = `${rock.name} · ${done}/${list.length}`;
    $('tpList').innerHTML = list.map(t => {
      const ok = S.tasksDone[`${rock.id}:${t.id}`];
      const chips = Object.entries(t.need).filter(([k]) => NEED_TXT[k]).map(([k, v]) => `<i>${NEED_TXT[k](v)}</i>`).join('');
      return `<li class="${ok ? 'done' : ''}"><span class="box">${ok ? '✅' : '⬜'}</span><div>${t.text}<div class="chips">${chips}</div>
        ${ok ? '' : `<button class="tpHint" data-id="${rock.id + t.id}">${hintOpen[rock.id + t.id] ? '도움말 닫기' : '💡 도움말'}</button>${hintOpen[rock.id + t.id] ? `<p class="hint">${t.hint}</p>` : ''}`}</div></li>`;
    }).join('');
  }
  $('tpList').addEventListener('click', e => {
    const b = e.target.closest('.tpHint'); if (!b) return;
    hintOpen[b.dataset.id] = !hintOpen[b.dataset.id]; renderTasks();
  });
  const toggleTasks = () => { if (!$('taskBtn').disabled) $('taskPanel').hidden = !$('taskPanel').hidden; };
  $('taskBtn').addEventListener('click', toggleTasks);
  $('tpClose').addEventListener('click', () => { $('taskPanel').hidden = true; });
  // 현미경 부품을 만지면 접어 둔다 (과제 창이 부품을 가리지 않게)
  $('scopeSvg').addEventListener('pointerdown', () => { $('taskPanel').hidden = true; });

  function identify() {
    if (!lit() || S.onStage === null) return;
    if (!inFocus()) { toast('tip', '초점을 먼저 맞춰야 광물을 알아볼 수 있어요.'); return; }
    const px = eye.probe({ section: section(S.onStage), obj: objective().mag, pan: S.pan });
    if (!px) return;
    const m = MINERALS[px.key];
    const outside = S.pan.x < 0 || S.pan.y < 0 || S.pan.x > WORLD || S.pan.y > WORLD;
    if (outside) { toast('tip', '십자선 가운데에 암석이 없어요. 시야를 끌어 박편 안쪽을 보세요.'); return; }
    toast('tip', `십자선 가운데: ${m.name} — ${m.info}`);
  }

  // 키보드
  document.addEventListener('keydown', e => {
    if (S.scene !== 'scope' || e.target.closest('dialog, button, input, textarea') || document.querySelector('dialog[open]')) return;
    const k = e.key;
    if (k === 'ArrowLeft') rotate(e.shiftKey ? -1 : -5);
    else if (k === 'ArrowRight') rotate(e.shiftKey ? 1 : 5);
    else if (k === 'ArrowUp') moveStage(e.shiftKey ? FINE : COARSE, !e.shiftKey);
    else if (k === 'ArrowDown') moveStage(e.shiftKey ? -FINE : -COARSE, !e.shiftKey);
    else if (k === 'a' || k === 'A') toggleAnalyzer();
    else if (k === 'c' || k === 'C') snapshot();
    else if (k === 't' || k === 'T') toggleTasks();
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
