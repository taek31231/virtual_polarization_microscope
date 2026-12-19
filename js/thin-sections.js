// 박편(암석 얇은 조각) 생성기. 같은 시드면 늘 같은 박편이 나온다. 좌표 단위는 mm.
// 박편 위 한 점 (x, y) 를 물으면 그 점의 광물과 결정 방향을 알려준다 (sample).
//   px.m     광물 번호 (minerals.js 의 MINERAL_INDEX)
//   px.s     sin²θ  (광축이 박편 면과 이루는 정도. 0 이면 광축 방향으로 잘린 면 → 간섭색 없음)
//   px.phi   진동 방향 1 의 각(라디안, 박편 좌표). 회전대 각을 더하면 편광판과의 각이 된다.
//   px.edge  알갱이 경계까지 거리(mm)
//   px.lineP / px.lineX  벽개·깨짐 선 때문에 어두워지는 정도 (개방 / 직교)
//   px.darkP 개방니콜에서만 어두워지는 정도 (다색성 달무리)
//   px.turbid 풍화로 뿌연 장석
//
// 조직은 세 층으로 만든다.
//   1) 큰 결정(반정·자갈·변성 반상변정): 자형·둥근·모난 모양
//   2) 바탕 알갱이: 크기·방향이 다른 보로노이 칸 (조립질 암석, 사암의 모래 알갱이)
//   3) 바탕(기질): 유리·미정·점토·화산재처럼 아주 작은 알갱이를 절차적으로 그린 것
import { MINERALS, MINERAL_INDEX } from './minerals.js';
import { noise, fbm, hash, cellVor, idRand } from './noise.js';

export const WORLD = 8;
const D2R = Math.PI / 180;

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const weight = w => (typeof w === 'number' ? w : w.w);
function pickBy(x, mix) {
  const entries = Object.entries(mix);
  let total = 0; for (const [, w] of entries) total += weight(w);
  x *= total;
  for (const [k, w] of entries) { x -= weight(w); if (x <= 0) return k; }
  return entries[entries.length - 1][0];
}
const rr = (rnd, a, b) => a + (b - a) * rnd();
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

// 광물 하나가 아니라 여러 알갱이로 된 '암편' 같은 특별한 알갱이
const KINDS = {
  quartzite: { m: 'quartz', sub: { size: 0.2, mix: { quartz: 1 }, und: 0.2 } },
  chert: { m: 'quartz', sub: { size: 0.012, mix: { quartz: 1 } } },
  graniteClast: { m: 'quartz', sub: { size: 0.32, mix: { quartz: 4, orthoclase: 3, plagioclase: 3, biotite: 1 } } },
  volcClast: { m: 'glassGray', volc: true },
  pumice: { m: 'glassPale', pumice: true },
  spherulite: { m: 'orthoclase', radial: true },
};

/* ===================== 암석 목록 ===================== */
// group: 보관함에서 나뉘는 줄. fill: 맨눈으로 본 박편 색.
// fol: 엽리·흐름 방향 { angle(도), wave(도), period(mm) }
// ground: 바탕 알갱이 { spacing(mm), mix, aspect{광물:[min,max]}, spread(도), und{광물:도}, zone, halo, gap(쇄설 알갱이), band }
// big: 큰 결정 무리 [{ count, r:[min,max], mix, shape, zone, rim, idd, incl, embay, space }]
// matrix: 바탕 { type: 'glass'|'mud'|'ash'|'phyllo'|'cement', … }
export const ROCKS = [
  /* ---------- 화성암 ---------- */
  {
    id: 'granite', group: '화성암', name: '화강암', fill: '#ddcdb9', seed: 11,
    about: '굵은 알갱이가 고르게 맞물린 심성암(등립질 조직). 석영·정장석(퍼사이트)·미사장석·사장석·흑운모·백운모가 보여요.',
    ground: { spacing: 0.9, mix: { quartz: 30, orthoclase: 15, microcline: 12, plagioclase: 26, biotite: 10, muscovite: 5, magnetite: 1 },
      und: { quartz: 6 }, halo: { biotite: 0.7 } },
  },
  {
    id: 'diorite', group: '화성암', name: '섬록암', fill: '#a8a49c', seed: 61,
    about: '사장석과 짙은 녹색 각섬석이 반반쯤 섞인 심성암. 사장석에는 누대 구조와 쌍정이 잘 보여요.',
    ground: { spacing: 0.8, mix: { plagioclase: 56, hornblende: 26, biotite: 8, quartz: 5, augite: 2, magnetite: 3 },
      zone: { plagioclase: 18 }, halo: { biotite: 0.4 } },
  },
  {
    id: 'gabbro', group: '화성암', name: '반려암', fill: '#4f5350', seed: 71,
    about: '길쭉한 사장석과 휘석이 굵게 자란 염기성 심성암. 감람석도 조금 들어 있어요.',
    ground: { spacing: 0.85, mix: { plagioclase: 52, augite: 32, olivine: 8, opx: 4, magnetite: 4 },
      aspect: { plagioclase: [2.4, 4] } },
  },
  {
    id: 'rhyolite', group: '화성암', name: '유문암', fill: '#d8c2b0', seed: 81,
    about: '흐름 줄무늬가 있는 유리질 바탕에 석영·새니딘 반정과 둥근 구과(방사상 결정)가 박힌 화산암.',
    fol: { angle: 20, wave: 14, period: 3.2 },
    matrix: { type: 'glass', glass: 'glassPale', band: 0.12, crypto: true },
    big: [
      { count: 16, r: [0.25, 0.6], mix: { quartz: 50, sanidine: 35, plagioclase: 10, biotite: 5 }, shape: 'euh', embay: { quartz: 0.6 } },
      { count: 22, r: [0.12, 0.3], mix: { spherulite: 1 }, shape: 'round', space: true },
    ],
  },
  {
    id: 'andesite', group: '화성암', name: '안산암', fill: '#8f8a82', seed: 53,
    about: '사장석 미정이 흐르듯 배열한 회색 바탕에 사장석(누대 구조)·각섬석(검은 테두리)·휘석 반정이 흩어진 반상 조직.',
    fol: { angle: -10, wave: 18, period: 2.6 },
    matrix: { type: 'glass', glass: 'glassGray', band: 0.08,
      micro: { size: 0.05, density: 0.85, spread: 50, mix: { plagioclase: { w: 70, asp: 4, len: 1.0 }, opx: { w: 12, asp: 1.6, len: 0.45 }, magnetite: { w: 14, asp: 1, len: 0.28 } } } },
    big: [
      { count: 38, r: [0.2, 0.7], mix: { plagioclase: 55, hornblende: 20, augite: 13, opx: 12 }, shape: 'euh',
        zone: { plagioclase: 22 }, rim: { hornblende: 0.03 }, incl: { plagioclase: { size: 0.05, p: 0.15, mix: { glassGray: 1 } } } },
    ],
  },
  {
    id: 'basalt', group: '화성암', name: '현무암', fill: '#3f403f', seed: 23,
    about: '가는 사장석 막대 사이에 휘석 알갱이·자철석·갈색 유리가 채워진 바탕에 감람석(적갈색 테두리)·휘석 반정이 박힌 화산암.',
    matrix: { type: 'glass', glass: 'glassBrown', band: 0.05,
      micro: { size: 0.04, density: 1, spread: 180, mix: { plagioclase: { w: 52, asp: 4.5, len: 1.7 }, augite: { w: 36, asp: 1.4, len: 0.95 }, magnetite: { w: 12, asp: 1, len: 0.4 } } } },
    big: [
      { count: 30, r: [0.25, 0.65], mix: { olivine: 60, augite: 30, plagioclase: 10 }, shape: 'euh', idd: { olivine: 0.025 } },
    ],
  },
  /* ---------- 퇴적암 ---------- */
  {
    id: 'mudstone', group: '퇴적암', name: '이암', fill: '#6f6253', seed: 91,
    about: '눈에 안 보일 만큼 작은 점토 광물이 층을 이루며 쌓인 퇴적암. 실트 크기 석영과 유기물 점이 섞여 있어요.',
    fol: { angle: 4, wave: 3, period: 5 },
    matrix: { type: 'mud', silt: 0.22, lam: 0.22 },
  },
  {
    id: 'sandstone', group: '퇴적암', name: '사암', fill: '#c9a982', seed: 101,
    about: '모래 크기의 둥근 석영 알갱이가 대부분이고, 장석·암편이 조금 섞여 방해석·점토·산화철로 붙어 있는 퇴적암.',
    ground: { spacing: 0.3, mix: { quartz: 76, orthoclase: 8, plagioclase: 4, chert: 6, muscovite: 2, microcline: 3, magnetite: 1 },
      gap: 0.7, und: { quartz: 9 }, aspect: { quartz: [1, 1.5] } },
    matrix: { type: 'cement', hem: 0.006 },
  },
  {
    id: 'conglomerate', group: '퇴적암', name: '역암', fill: '#a48f78', seed: 111,
    about: '둥근 자갈(규암·처트·화강암·화산암 조각) 사이를 모래와 시멘트가 채운 퇴적암.',
    ground: { spacing: 0.22, mix: { quartz: 70, orthoclase: 10, plagioclase: 6, chert: 8, magnetite: 2, muscovite: 2 },
      gap: 0.7, und: { quartz: 10 } },
    matrix: { type: 'cement', hem: 0.004 },
    big: [
      { count: 11, r: [0.8, 1.6], mix: { quartzite: 35, chert: 25, graniteClast: 25, volcClast: 15 }, shape: 'round', space: true },
    ],
  },
  {
    id: 'tuff', group: '퇴적암', name: '응회암', fill: '#c9bfa6', seed: 121,
    about: '화산재가 쌓여 굳은 암석. 거품 벽이 깨진 Y자·초승달 모양 유리 조각과 깨진 결정 조각, 부석 조각이 보여요.',
    fol: { angle: 0, wave: 6, period: 4 },
    matrix: { type: 'ash' },
    big: [
      { count: 70, r: [0.06, 0.28], mix: { quartz: 34, plagioclase: 28, sanidine: 16, biotite: 9, hornblende: 4, magnetite: 3 }, shape: 'ang' },
      { count: 9, r: [0.3, 0.7], mix: { pumice: 70, volcClast: 30 }, shape: 'round', space: true },
    ],
  },
  {
    id: 'limestone', group: '퇴적암', name: '석회암', fill: '#e8e2d4', seed: 41,
    about: '방해석 알갱이가 모자이크처럼 맞물린 퇴적암(결정질 석회암). 돌리면 돋음이 바뀌며 반짝여요.',
    ground: { spacing: 0.3, mix: { calcite: 93, quartz: 5, magnetite: 2 } },
    big: [{ count: 14, r: [0.4, 0.7], mix: { calcite: 1 }, shape: 'round' }],
  },
  /* ---------- 변성암 ---------- */
  {
    id: 'phyllite', group: '변성암', name: '천매암', fill: '#6d716d', seed: 131,
    about: '아주 작은 견운모·녹니석이 한 방향으로 늘어서 비단처럼 빛나는 변성암. 엽리가 잔물결처럼 접혀 있어요.',
    fol: { angle: 12, wave: 14, period: 1.1 },
    matrix: { type: 'phyllo' },
    big: [{ count: 18, r: [0.03, 0.08], mix: { magnetite: 1 }, shape: 'cube' }],
  },
  {
    id: 'schist', group: '변성암', name: '편암', fill: '#8e8a7c', seed: 141,
    about: '백운모·흑운모가 한 방향으로 나란히 늘어선(편리) 변성암. 석영 띠와 석류석 반상변정이 보여요.',
    fol: { angle: 8, wave: 12, period: 2.4 },
    ground: { spacing: 0.24, mix: { quartz: 34, muscovite: 32, biotite: 18, chlorite: 8, plagioclase: 6, magnetite: 2 },
      aspect: { muscovite: [4, 8], biotite: [3.5, 6.5], chlorite: [3, 5], quartz: [1.3, 2] }, spread: 7, und: { quartz: 14 },
      band: { period: 1.2, thresh: 0.45, mix: { quartz: 72, plagioclase: 10, muscovite: 14, biotite: 4 } } },
    big: [{ count: 7, r: [0.45, 0.8], mix: { garnet: 1 }, shape: 'euh', incl: { garnet: { size: 0.06, p: 0.4, mix: { quartz: 5, magnetite: 1 } } } }],
  },
  {
    id: 'gneiss', group: '변성암', name: '편마암', fill: '#b8ada0', seed: 37,
    about: '어두운 띠(흑운모·각섬석)와 밝은 띠(석영·장석)가 번갈아 나타나는 변성암(편마 구조). 석류석이 박혀 있어요.',
    fol: { angle: 6, wave: 8, period: 5 },
    ground: { spacing: 0.48, mix: { quartz: 38, plagioclase: 28, orthoclase: 10, microcline: 10, biotite: 12, garnet: 2 },
      aspect: { biotite: [3, 5.5], hornblende: [2, 3.2], quartz: [1.2, 1.8] }, spread: 12, und: { quartz: 12 }, halo: { biotite: 0.3 },
      band: { period: 1.8, thresh: 0.3, mix: { biotite: 48, hornblende: 22, plagioclase: 22, quartz: 8 } } },
    big: [{ count: 6, r: [0.35, 0.55], mix: { garnet: 1 }, shape: 'euh' }],
  },
];

/* ===================== 알갱이 ===================== */
function makeGrain(rnd, x, y, r, key, opt, folAngle) {
  const kind = KINDS[key] || { m: key };
  const mKey = kind.m, m = MINERALS[mKey];
  const asp = (opt.aspect && opt.aspect[mKey]) || m.aspect || [1, 1.3];
  const aspect = rr(rnd, asp[0], asp[1]);
  const spread = opt.spread !== undefined ? opt.spread * D2R : null;
  const el = spread !== null ? folAngle + rr(rnd, -spread, spread) : rnd() * Math.PI;
  const extR = m.ext || [0, 0];
  // 광축 방향 (구면에서 고르게): sin²θ = 1 − cos²θ
  const ct = rnd();
  let s = 1 - ct * ct;
  // 벽개·쌍정이 뚜렷한 광물은 길쭉한 단면이 자주 보이도록
  if (m.cleave || m.twin === 'poly') s = rnd() < 0.82 ? rr(rnd, 0.6, 1) : rr(rnd, 0.02, 0.35);
  if (m.dn > 0.1) s = rnd() < 0.9 ? rr(rnd, 0.35, 1) : rr(rnd, 0.03, 0.35);
  const ext = rr(rnd, extR[0], extR[1]) * D2R * (0.55 + 0.45 * s);
  const ua = rnd() * Math.PI * 2;
  const gr = {
    x, y, r, key, m: mKey, mi: MINERAL_INDEX[mKey], el, ca: Math.cos(el), sa: Math.sin(el), aspect, s, ext,
    tone: rr(rnd, 0.96, 1.03),
    twin: m.twin && (m.twin !== 'poly' || rnd() < 0.75) ? m.twin : null,
    twinW: mKey === 'calcite' ? rr(rnd, 0.03, 0.07) : rr(rnd, 0.018, 0.05),
    carls: rnd() < 0.4,
    und: ((opt.und && opt.und[mKey]) || 0) * D2R * rr(rnd, 0.4, 1.2),
    ux: Math.cos(ua), uy: Math.sin(ua),
    zone: ((opt.zone && opt.zone[mKey]) || 0) * D2R * (rnd() < 0.5 ? -1 : 1),
    rim: (opt.rim && opt.rim[mKey]) || 0,
    idd: (opt.idd && opt.idd[mKey]) || 0,
    incl: (opt.incl && opt.incl[mKey]) || null,
    embay: opt.embay && opt.embay[mKey] && rnd() < opt.embay[mKey] ? { a: rnd() * Math.PI * 2, k: rr(rnd, 0.35, 0.55) } : null,
    sub: kind.sub || null, pumice: !!kind.pumice, radial: !!kind.radial, volc: !!kind.volc,
    seed: (rnd() * 1e6) | 0,
  };
  if (opt.halo && opt.halo[mKey] && rnd() < opt.halo[mKey]) {
    const a = rnd() * Math.PI * 2, d = rr(rnd, 0, 0.4) * r;
    gr.halo = [Math.cos(a) * d, Math.sin(a) * d];
  }
  return gr;
}

/* ===================== 박편 ===================== */
const BIGCELL = 1;
const BN = Math.ceil(WORLD / BIGCELL);
const MI = MINERAL_INDEX;

export class ThinSection {
  constructor(rock) {
    this.rock = rock;
    const rnd = mulberry32(rock.seed);
    const f = rock.fol || { angle: rnd() * 180, wave: 0, period: 1 };
    this.fa = f.angle * D2R; this.fw = (f.wave || 0) * D2R; this.fk = 2 * Math.PI / (f.period || 1);
    this.fca = Math.cos(this.fa); this.fsa = Math.sin(this.fa);
    // 습곡된 층: v' = v + A·sin(k·u). 기울기 최대값이 wave 각이 되도록 A 를 정한다.
    this.famp = Math.tan(this.fw) / this.fk;
    this.frame = { u: 0, v: 0, a: 0 };
    this.hasFol = !!rock.fol;
    this.grains = [];
    this.seed = rock.seed;
    this.tmp = { f1: 0, f2: 0, id: 0, px: 0, py: 0 };

    // 바탕 알갱이
    const g = rock.ground;
    this.n = 0;
    if (g) {
      this.cell = g.spacing;
      this.n = Math.ceil(WORLD / g.spacing);
      for (let j = 0; j < this.n; j++) {
        for (let i = 0; i < this.n; i++) {
          const x = (i + rr(rnd, 0.1, 0.9)) * g.spacing;
          const y = (j + rr(rnd, 0.1, 0.9)) * g.spacing;
          let mix = g.mix;
          if (g.band) {
            const v = this.folFrame(x, y).v;
            if (Math.sin(v * 2 * Math.PI / g.band.period + Math.sin(x * 0.9) * 0.9) > g.band.thresh) mix = g.band.mix;
          }
          this.grains.push(makeGrain(rnd, x, y, g.spacing * rr(rnd, 0.75, 1.25), pickBy(rnd(), mix), g, this.folAt(x, y)));
        }
      }
    }

    // 큰 결정
    this.bigGrid = Array.from({ length: BN * BN }, () => []);
    for (const grp of rock.big || []) {
      for (let k = 0; k < grp.count; k++) {
        let x, y, r, tries = 0;
        do {
          r = rr(rnd, grp.r[0], grp.r[1]);
          x = rr(rnd, 0.2, WORLD - 0.2); y = rr(rnd, 0.2, WORLD - 0.2);
          tries++;
        } while (grp.space && tries < 40 && this.grains.some(o => o.big && Math.hypot(o.x - x, o.y - y) < (o.r + r) * 1.05));
        const opt = { ...grp, spread: grp.spread ?? (this.hasFol && rock.ground ? 15 : undefined) };
        const gr = makeGrain(rnd, x, y, r, pickBy(rnd(), grp.mix), opt, this.folAt(x, y));
        gr.big = true;
        gr.shape = grp.shape || 'euh';
        if (gr.shape === 'cube') gr.aspect = 1;
        if (gr.shape === 'round' && gr.aspect > 1.35) gr.aspect = 1 + (gr.aspect - 1) * 0.4;
        if (gr.shape === 'ang') {
          gr.planes = [];
          const n = 5 + ((rnd() * 3) | 0);
          for (let q = 0; q < n; q++) {
            const a = (q + rr(rnd, -0.35, 0.35)) / n * Math.PI * 2;
            gr.planes.push([Math.cos(a), Math.sin(a), rr(rnd, 0.45, 1)]);
          }
        }
        const reach = r * Math.sqrt(gr.aspect) * 1.5 + 0.05;
        const i0 = Math.max(0, Math.floor((x - reach) / BIGCELL)), i1 = Math.min(BN - 1, Math.floor((x + reach) / BIGCELL));
        const j0 = Math.max(0, Math.floor((y - reach) / BIGCELL)), j1 = Math.min(BN - 1, Math.floor((y + reach) / BIGCELL));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.bigGrid[j * BN + i].push(this.grains.length);
        this.grains.push(gr);
      }
    }
  }

  // 엽리·흐름 좌표: u 는 층을 따라, v 는 층을 가로질러 (층이 잔물결처럼 접혀 있다)
  folFrame(x, y) {
    const u = x * this.fca + y * this.fsa, v0 = -x * this.fsa + y * this.fca;
    const ph = u * this.fk + 0.6 * Math.sin(v0 * 0.8);
    const f = this.frame;
    f.u = u;
    f.v = v0 - this.famp * Math.sin(ph) + 0.04 * (noise(x * 0.9, y * 0.9) - 0.5);
    f.a = this.fa + Math.atan(this.famp * this.fk * Math.cos(ph));
    return f;
  }
  folAt(x, y) { return this.fw ? this.folFrame(x, y).a : this.fa; }

  // 알갱이 모양별 거리 (1 = 가장자리)
  shapeDist(gr, x, y) {
    const dx = x - gr.x, dy = y - gr.y;
    const u = dx * gr.ca + dy * gr.sa, v = -dx * gr.sa + dy * gr.ca;
    switch (gr.shape) {
      case 'round': {
        const d = Math.sqrt(u * u / gr.aspect + v * v * gr.aspect) / gr.r;
        if (d > 1.4) return d;
        return d + 0.16 * (noise(x * 3 / gr.r + gr.seed % 97, y * 3 / gr.r) - 0.5) + 0.05 * (noise(x * 10 / gr.r, y * 10 / gr.r + 3) - 0.5);
      }
      case 'ang': {
        let d = 0;
        for (const p of gr.planes) { const t = (dx * p[0] + dy * p[1]) / (gr.r * p[2]); if (t > d) d = t; }
        return d;
      }
      case 'cube': return Math.max(Math.abs(u), Math.abs(v)) / gr.r;
      default: { // 자형: 팔각형에 가까운 결정
        const au = Math.abs(u) / (gr.r * Math.sqrt(gr.aspect)), av = Math.abs(v) / (gr.r / Math.sqrt(gr.aspect));
        let d = Math.max(au, av, (au + av) / 1.45);
        if (gr.embay) { // 녹아 들어간 만입 (화산암 석영)
          const ex = gr.x + Math.cos(gr.embay.a) * gr.r * 0.75, ey = gr.y + Math.sin(gr.embay.a) * gr.r * 0.75;
          const e = Math.hypot(x - ex, y - ey) / (gr.r * gr.embay.k);
          if (e < 1) d = Math.max(d, 1 + (1 - e));
        }
        return d;
      }
    }
  }

  // 두께가 박편 위치마다 조금씩 다르다 (쐐기 모양 ±3%)
  thick(x, y) { return 1 + 0.03 * (x - WORLD / 2) / (WORLD / 2) + 0.025 * (noise(x * 0.5, y * 0.5) - 0.5); }

  sample(x, y, px, mmpp) {
    px.lineP = 1; px.lineX = 1; px.darkP = 1; px.turbid = false; px.tone = 1; px.edge = 1; px.wedge = false;
    px.kind = ''; px.big = false; px.inside = x > 0.05 && y > 0.05 && x < WORLD - 0.05 && y < WORLD - 0.05;
    const th = this.thick(x, y);
    // 1) 큰 결정
    const bi = Math.min(BN - 1, Math.max(0, Math.floor(x / BIGCELL))), bj = Math.min(BN - 1, Math.max(0, Math.floor(y / BIGCELL)));
    const list = this.bigGrid[bj * BN + bi];
    let best = 1, bg = null, eBig = 1;
    for (let k = 0; k < list.length; k++) {
      const gr = this.grains[list[k]];
      const d = this.shapeDist(gr, x, y);
      if (d < best) { best = d; bg = gr; }
      else { const e = (d - 1) * gr.r * 0.7; if (e < eBig) eBig = e; }
    }
    if (bg) {
      this.fillGrain(bg, x, y, best, (1 - best) * bg.r * 0.7, px, mmpp);
      px.s *= th;
      return px;
    }
    // 2) 바탕 알갱이
    if (this.n) {
      const grains = this.grains;
      let b1 = 1e9, b2 = 1e9, g1 = -1, g2 = -1;
      const ci = Math.floor(x / this.cell), cj = Math.floor(y / this.cell);
      for (let j = cj - 2; j <= cj + 2; j++) {
        if (j < 0 || j >= this.n) continue;
        for (let i = ci - 2; i <= ci + 2; i++) {
          if (i < 0 || i >= this.n) continue;
          const k = j * this.n + i, gr = grains[k];
          const dx = x - gr.x, dy = y - gr.y;
          const u = dx * gr.ca + dy * gr.sa, v = -dx * gr.sa + dy * gr.ca;
          const d = Math.sqrt(u * u / gr.aspect + v * v * gr.aspect) / gr.r;
          if (d < b1) { b2 = b1; g2 = g1; b1 = d; g1 = k; } else if (d < b2) { b2 = d; g2 = k; }
        }
      }
      const gr = grains[g1];
      const r2 = g2 >= 0 ? grains[g2].r : gr.r;
      let edge = Math.min((b2 - b1) * Math.min(gr.r, r2) * 0.5, eBig);
      const gap = this.rock.ground.gap;
      if (gap) {
        const dd = b1 + 0.2 * (noise(x * 2.5 / gr.r + g1 % 101, y * 2.5 / gr.r) - 0.5);
        if (dd > gap) {
          this.matrixSample(x, y, px, mmpp, Math.min((dd - gap) * gr.r, eBig));
          px.s *= th;
          return px;
        }
        edge = Math.min(edge, (gap - dd) * gr.r * 0.8);
      }
      this.fillGrain(gr, x, y, b1, edge, px, mmpp);
      px.s *= th;
      return px;
    }
    // 3) 바탕
    this.matrixSample(x, y, px, mmpp, eBig);
    px.s *= th;
    return px;
  }

  /* ---------- 결정 하나 안쪽 ---------- */
  fillGrain(gr, x, y, d, edge, px, mmpp) {
    const dx = x - gr.x, dy = y - gr.y;
    const u = dx * gr.ca + dy * gr.sa, v = -dx * gr.sa + dy * gr.ca;
    px.edge = edge;
    px.tone = gr.tone;
    px.kind = gr.key; px.big = !!gr.big; // 관찰 과제 판정용

    // 여러 알갱이로 된 암편 (규암·처트·화강암 조각)
    if (gr.sub) {
      const c = cellVor(dx + gr.seed % 50, dy, gr.sub.size, gr.seed, this.tmp);
      const key = pickBy(idRand(c.id, 1), gr.sub.mix);
      px.m = MI[key];
      const ct = idRand(c.id, 2);
      px.s = 1 - ct * ct;
      px.phi = idRand(c.id, 3) * Math.PI + (gr.sub.und || 0) * (noise(x * 8, y * 8) - 0.5) * 2;
      px.edge = Math.min(edge, (c.f2 - c.f1) * 0.5);
      px.turbid = !!MINERALS[key].turbid;
      if (key === 'plagioclase' && idRand(c.id, 4) < 0.7) {
        const a = idRand(c.id, 5) * Math.PI, vv = -dx * Math.sin(a) + dy * Math.cos(a);
        px.phi += (Math.floor(vv / 0.03) & 1) ? 0.3 : -0.3;
      }
      return;
    }
    // 화산암 조각: 회색 유리 속 사장석 막대
    if (gr.volc) {
      const c = cellVor(u * 0.35 + gr.seed % 50, v * 1.4, 0.03, gr.seed, this.tmp);
      if (idRand(c.id, 1) < 0.4 && c.f1 < 0.006 + 0.008 * idRand(c.id, 5)) {
        px.m = MI.plagioclase; px.s = 0.6 + 0.4 * idRand(c.id, 2); px.phi = gr.el + (idRand(c.id, 3) - 0.5) * 0.6;
        px.edge = Math.min(edge, 0.006 - c.f1 * 0.5);
      } else if (idRand(c.id, 4) < 0.06 && c.f1 < 0.006) { px.m = MI.magnetite; px.edge = 0.006 - c.f1; }
      else { px.m = MI.glassGray; px.s = 0; px.phi = 0; px.tone = 0.9; }
      return;
    }
    // 부석: 늘어난 거품 구멍이 많은 유리
    if (gr.pumice) {
      const c = cellVor(u * 0.55 + gr.seed % 50, v * 1.4, 0.05, gr.seed, this.tmp);
      const hole = c.f1 < 0.032 * (0.6 + 0.6 * idRand(c.id, 1));
      px.m = hole ? MI.epoxy : MI.glassPale;
      px.s = 0; px.phi = 0;
      if (!hole) px.tone = 0.97 - 0.06 * noise(x * 40, y * 40);
      return;
    }
    // 구과: 중심에서 바깥으로 뻗은 섬유 → 회전해도 움직이지 않는 십자 소광
    if (gr.radial) {
      px.m = gr.mi; px.s = 0.75;
      px.phi = Math.atan2(dy, dx) + (noise(x * 60, y * 60) - 0.5) * 0.25;
      px.turbid = true;
      px.tone = 0.93 + 0.07 * noise(Math.hypot(dx, dy) * 120, 0);
      return;
    }

    const m = MINERALS[gr.m];
    px.m = gr.mi; px.s = gr.s;
    px.wedge = true; // 알갱이 가장자리는 비스듬히 얇아진다 → 가장자리 색 띠
    px.tone *= 1 + 0.07 * (noise(x * 12 + gr.seed % 29, y * 12) - 0.5);
    let phi = gr.el;
    let ext = gr.ext;

    // 쌍정
    if (gr.twin === 'poly') {
      // 줄 간격이 화소 3개보다 좁으면 눈에 안 보인다 (평균)
      const A = clamp01((2 * gr.twinW / mmpp - 2.5) / 2);
      const lam = (Math.floor(v / gr.twinW + 0.15 * noise(u * 4, 0)) & 1) ? -1 : 1;
      phi += lam * ext * A * (gr.carls && u > 0 ? 0.55 : 1);
      ext = 0;
    } else if (gr.twin === 'simple') {
      phi += v > 0 ? ext : -ext; ext = 0;
    } else if (gr.twin === 'tartan') {
      // 두 방향의 가는 쌍정판이 엇갈린 격자. 저배율에서는 얼룩덜룩한 회색으로만 보인다.
      const w = 0.012, wob = 0.35 * noise(x * 30, y * 30);
      const A = clamp01((2 * w / mmpp - 3) / 3);
      const a = Math.floor((u + v) * 0.7071 / w + wob) & 1, b = Math.floor((u - v) * 0.7071 / w + wob) & 1;
      const blur = (noise(x * 14 + gr.seed % 31, y * 14) - 0.5) * 0.6;
      phi += ext * (A * ((a ^ b) ? 1 : -1) + (1 - A) * blur);
      ext = 0;
    } else if (gr.twin === 'perthite') {
      // 가는 알바이트 줄 (퍼사이트)
      const A = clamp01((0.04 / mmpp - 5) / 4);
      const st = Math.sin(v / 0.0065 + 3 * noise(u * 14 + gr.seed % 13, v * 6));
      if (A > 0 && st > 0.75 && noise(u * 5, v * 5) > 0.3) { phi += 0.2 * A; px.tone *= 1 + 0.02 * A; } else px.turbid = true;
      if (v > 0 && gr.carls) phi += ext * 1.6;
    }
    phi += ext;
    if (m.turbid && gr.twin !== 'perthite') px.turbid = true;

    // 파동소광: 알갱이 안에서 결정 방향이 조금씩 휘어 있다
    if (gr.und) phi += gr.und * ((dx * gr.ux + dy * gr.uy) / gr.r + 0.5 * (noise(x * 5 + gr.seed % 17, y * 5) - 0.5));
    // 누대 구조: 가장자리로 갈수록 성분·소광각이 바뀐다 (진동 누대)
    if (gr.zone) {
      const z = Math.min(1, d);
      phi += gr.zone * (z * z + 0.12 * Math.sin(z * 38));
      px.tone *= 1 - 0.02 * Math.sin(z * 38) ** 2;
    }
    // 새눈 조직 (운모류)
    if (m.mottle) phi += (noise(x * 90, y * 90) - 0.5) * 0.14;
    px.phi = phi;

    // 각섬석의 검은 오파사이트 테두리
    if (gr.rim) {
      const rimMM = (1 - d) * gr.r;
      if (rimMM < gr.rim * (0.5 + 0.9 * noise(x * 50, y * 50))) { px.m = MI.magnetite; return; }
    }
    // 감람석의 적갈색 이딩사이트 테두리
    if (gr.idd) {
      const rimMM = (1 - d) * gr.r;
      if (rimMM < gr.idd * (0.4 + 1.1 * noise(x * 30, y * 30))) { px.m = MI.iddingsite; px.phi = gr.el; return; }
    }
    // 흑운모 속 저어콘과 다색성 달무리
    if (gr.halo) {
      const hd = Math.hypot(dx - gr.halo[0], dy - gr.halo[1]);
      if (hd < 0.005) { px.m = MI.zircon; px.s = 0.8; px.edge = 0.005 - hd; return; }
      if (hd < 0.026) px.darkP *= 0.45 + 0.55 * (hd / 0.026) ** 3;
    }
    // 포획 광물 (석류석의 체 조직, 사장석의 유리 포획물)
    if (gr.incl) {
      const c = cellVor(x, y, gr.incl.size, gr.seed + 7, this.tmp);
      const rad = gr.incl.size * 0.26 * (0.6 + 0.6 * idRand(c.id, 2));
      if (idRand(c.id, 1) < gr.incl.p && c.f1 < rad && d < 0.85) {
        const key = pickBy(idRand(c.id, 3), gr.incl.mix);
        px.m = MI[key]; px.s = 0.3 + 0.7 * idRand(c.id, 4); px.phi = idRand(c.id, 5) * Math.PI;
        px.edge = rad - c.f1; px.turbid = false;
        return;
      }
    }
    // 벽개
    const cl = m.cleave;
    if (cl && !(cl.sets === 1 && gr.s < 0.3)) {
      const A = clamp01((cl.sp / mmpp - 2) / 4);
      if (A > 0) {
        let hit = false;
        const wob = 0.15 * noise(x * 20, y * 20);
        if (cl.sets === 1 || (gr.s > 0.55 && gr.m !== 'calcite')) {
          const f = v / cl.sp + wob; hit = f - Math.floor(f) < 0.13;
        } else {
          // 길이 방향에 수직으로 잘린 단면: 두 벽개가 엇갈린다 (각섬석 124°, 휘석 87°)
          const h = cl.angle * D2R / 2;
          const p1 = -dx * Math.sin(gr.el + h) + dy * Math.cos(gr.el + h), p2 = -dx * Math.sin(gr.el - h) + dy * Math.cos(gr.el - h);
          const f1 = p1 / cl.sp + wob, f2 = p2 / cl.sp + wob;
          hit = f1 - Math.floor(f1) < 0.08 || f2 - Math.floor(f2) < 0.08;
        }
        if (hit && (cl.sets === 1 || noise(x * 9 + gr.seed % 23, y * 9) > 0.42)) { px.lineP *= 1 - A * (gr.m === 'biotite' ? 0.35 : 0.45); px.lineX *= 1 - A * 0.2; }
      }
    }
    // 불규칙한 깨짐
    if (m.fracture) {
      // 둥글게 휜 다각형 깨짐 그물 (일부 칸은 금이 없다)
      const wx = x + 0.03 * (noise(x * 12, y * 12) - 0.5), wy = y + 0.03 * (noise(x * 12 + 7, y * 12) - 0.5);
      const c = cellVor(wx, wy, 0.22, gr.seed + 3, this.tmp);
      const wall = c.f2 - c.f1, w = Math.max(0.0035, mmpp * 0.9);
      if (idRand(c.id, 1) < 0.6) {
        if (wall < w) { px.lineP *= 0.3; px.lineX *= 0.5; px.edge = Math.min(px.edge, wall * 0.5 + 0.0005); }
        else if (gr.idd && wall < w + 0.01 && idRand(c.id, 2) < 0.45) { px.m = MI.iddingsite; px.phi = gr.el; }
      }
    }
  }

  /* ---------- 바탕 ---------- */
  matrixSample(x, y, px, mmpp, edge) {
    const mx = this.rock.matrix || { type: 'glass', glass: 'glassPale', band: 0 };
    const t = this.tmp;
    const fr = this.folFrame(x, y);
    const fa = fr.a, uf = fr.u, vf = fr.v;
    px.edge = edge;
    px.kind = 'matrix'; px.fol = fa;
    switch (mx.type) {
      case 'glass': {
        // 미정(아주 작은 결정 막대)
        if (mx.micro && this.microlite(x, y, mx.micro, px)) return;
        // 미정질로 변한 부분 (탈유리화) — 아주 작은 석영·장석의 얼룩
        // 띠마다 알갱이 크기·밝기가 달라 흐름 줄무늬가 보인다. 아주 드물게 유리 띠가 남아 있다.
        const band = mx.crypto ? fbm(uf * 0.35, vf * 9) : 0;
        if (mx.crypto && band > 0.2) {
          const c = cellVor(x, y, 0.006 + 0.014 * band, this.seed, t);
          px.m = idRand(c.id, 1) < 0.5 ? MI.quartz : MI.sanidine;
          const ct = idRand(c.id, 2); px.s = (1 - ct * ct) * (0.35 + 0.6 * band); px.phi = idRand(c.id, 3) * Math.PI;
          px.edge = Math.min(edge, (c.f2 - c.f1) * 0.5);
          px.tone = (0.86 + 0.08 * noise(x * 20, y * 20)) * (0.95 + 0.1 * band);
          px.turbid = band > 0.55;
          return;
        }
        px.m = MI[mx.glass]; px.s = 0; px.phi = 0;
        px.tone = 1 + mx.band * (fbm(uf * 0.35, vf * 12) - 0.5) * 2;
        // 아주 작은 자철석 먼지
        if (noise(x * 160, y * 160) > 0.86) px.tone *= 0.75;
        return;
      }
      case 'mud': {
        // 실트 크기 석영·운모
        const c = cellVor(uf * 0.8, vf * 1.3, 0.04, this.seed, t);
        const rad = 0.014 * (0.4 + 0.9 * idRand(c.id, 2));
        // 모난 알갱이: 방향마다 반지름이 다르다
        const ang = Math.atan2(vf * 1.3 - c.py, uf * 0.8 - c.px) + idRand(c.id, 6) * 6;
        const rr2 = rad * (0.8 + 0.25 * Math.cos(ang * 3) + 0.12 * Math.cos(ang * 5 + 1));
        if (idRand(c.id, 1) < mx.silt && c.f1 < rr2) {
          const h = idRand(c.id, 3);
          px.m = h < 0.8 ? MI.quartz : h < 0.9 ? MI.muscovite : MI.magnetite;
          const ct = idRand(c.id, 4); px.s = 1 - ct * ct; px.phi = h < 0.8 ? idRand(c.id, 5) * Math.PI : fa;
          px.edge = Math.min(edge, rr2 - c.f1);
          return;
        }
        // 점토: 판이 층과 나란하게 쌓여, 층이 편광판과 나란하면 한꺼번에 어두워진다
        px.m = MI.clay;
        px.s = 0.2 + 0.45 * noise(x * 110, y * 110);
        px.phi = fa + (noise(x * 70, y * 70) - 0.5) * 0.9;
        const lam = Math.sin(vf * 2 * Math.PI / mx.lam + 2.2 * fbm(uf * 1.5, vf * 4));
        px.tone = (0.88 + 0.22 * noise(x * 45, y * 45)) * (1 - 0.2 * Math.max(0, lam) ** 3);
        if (noise(x * 230 + 5, y * 230) > 0.9) { px.m = MI.magnetite; px.edge = 0.003; } // 유기물·황철석 점
        return;
      }
      case 'ash': {
        // 거품 벽 유리 조각: 둥근 거품들 사이의 얇은 벽이 깨져 Y자·초승달 모양이 된다
        // 조각 하나 = 터진 거품 몇 개가 맞닿은 벽 일부 (원 안쪽만 남긴다)
        const sh = cellVor(x, y, 0.2, this.seed + 21, t);
        const shR = 0.05 + 0.04 * idRand(sh.id, 2);
        if (idRand(sh.id, 1) < 0.8 && sh.f1 < shR) {
          const c = cellVor(uf * 0.9 + sh.id % 7, vf * 1.4, 0.09, this.seed + 3, t);
          const wall = c.f2 - c.f1;
          const ww = 0.016 * (0.6 + 0.6 * idRand(c.id, 1)) * (1 - 0.5 * sh.f1 / shR);
          if (wall < ww) {
            px.m = MI.glassPale; px.s = 0; px.phi = 0;
            px.edge = Math.min(edge, (ww - wall) * 0.5, shR - sh.f1);
            px.tone = 0.99; px.kind = 'shard';
            return;
          }
        }
        // 고운 화산재: 유리 먼지 + 일부 미정질
        const dv = cellVor(x, y, 0.01, this.seed + 5, t);
        if (idRand(dv.id, 1) < 0.35) {
          px.m = idRand(dv.id, 2) < 0.6 ? MI.quartz : MI.sanidine;
          px.s = 0.6 * idRand(dv.id, 3); px.phi = idRand(dv.id, 4) * Math.PI;
        } else { px.m = MI.glassPale; px.s = 0; px.phi = 0; }
        px.tone = 0.74 + 0.12 * fbm(x * 25, y * 25) - 0.06 * noise(x * 200, y * 200);
        return;
      }
      case 'phyllo': {
        // 석영 실트 렌즈
        const c = cellVor(uf * 0.5, vf * 1.6, 0.045, this.seed, t);
        const rad = 0.02 * (0.5 + 0.8 * idRand(c.id, 2));
        if (idRand(c.id, 1) < 0.28 && c.f1 < rad) {
          px.m = MI.quartz; const ct = idRand(c.id, 4); px.s = 1 - ct * ct; px.phi = idRand(c.id, 5) * Math.PI;
          px.edge = Math.min(edge, (rad - c.f1) * 0.7);
          return;
        }
        // 견운모 + 녹니석: 거의 같은 방향 → 회전하면 시야 전체가 함께 밝아졌다 어두워진다
        // 아주 작은 판들이 겹쳐 있어 지연이 평균되므로 1차 회백색~연노랑으로 보인다
        const h = noise(uf * 1.5, vf * 45);
        px.m = h > 0.72 ? MI.chlorite : MI.sericite;
        px.s = 0.16 + 0.24 * noise(uf * 30, vf * 260);
        px.phi = fa + (noise(x * 90, y * 90) - 0.5) * 0.16;
        px.tone = (0.6 + 0.2 * noise(uf * 8, vf * 140)) * (0.88 + 0.12 * noise(x * 300, y * 300));
        if (noise(uf * 60 + 9, vf * 300) > 0.88) { px.m = MI.magnetite; px.edge = 0.002; } // 흑연 점
        return;
      }
      case 'cement': {
        // 알갱이 둘레의 얇은 산화철 피막
        if (mx.hem && edge < mx.hem * (0.3 + noise(x * 40, y * 40))) { px.m = MI.ironox; px.s = 0; px.phi = 0; return; }
        const n = fbm(x * 0.9 + 3, y * 0.9);
        if (n > 0.56) { // 커다란 방해석 시멘트 결정 (여러 알갱이를 한꺼번에 감싼다)
          const c = cellVor(x, y, 0.5, this.seed + 9, t);
          px.m = MI.calcite; px.s = 0.6 + 0.4 * idRand(c.id, 1); px.phi = idRand(c.id, 2) * Math.PI;
          px.edge = Math.min(edge, (c.f2 - c.f1) * 0.5);
          return;
        }
        if (n < 0.34 && noise(x * 4, y * 4) < 0.4) { px.m = MI.epoxy; px.s = 0; px.phi = 0; return; } // 빈 구멍
        // 점토 기질
        px.m = MI.clay; px.s = 0.2 + 0.5 * noise(x * 120, y * 120); px.phi = noise(x * 50, y * 50) * Math.PI * 2;
        px.tone = 1.05 + 0.2 * noise(x * 60, y * 60);
        return;
      }
    }
  }

  // 미정 막대·알갱이 (안산암·현무암 바탕). 칸마다 막대 하나를 미리 만들어 둔다.
  buildMicro(mc) {
    const sz = mc.size, n = Math.ceil(WORLD / sz) + 2;
    const seed = this.seed + 11;
    let maxHalf = 0; for (const e of Object.values(mc.mix)) maxHalf = Math.max(maxHalf, e.len * 1.3 / 2);
    const M = { n, sz, reach: 1 + Math.ceil(maxHalf), has: new Uint8Array(n * n), f: new Float32Array(n * n * 8) };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (hash(i, j, seed) > mc.density) continue;
      const k = j * n + i, o = k * 8;
      const key = pickBy(hash(i, j, seed + 1), mc.mix), e = mc.mix[key];
      const cx = (i + hash(i, j, seed + 2)) * sz, cy = (j + hash(i, j, seed + 3)) * sz;
      const a = this.folAt(cx, cy) + (hash(i, j, seed + 4) - 0.5) * mc.spread * D2R;
      const L = sz * e.len * (0.6 + 0.7 * hash(i, j, seed + 5)), W = L / e.asp;
      const ct = hash(i, j, seed + 6);
      const ex = (MINERALS[key].ext ? MINERALS[key].ext[1] : 0) * D2R * hash(i, j, seed + 7);
      M.f.set([cx, cy, Math.cos(a), Math.sin(a), L / 2, W / 2, key === 'plagioclase' ? 0.55 + 0.45 * (1 - ct * ct) : 1 - ct * ct, ex], o);
      M.has[k] = 1 + MI[key];
      M.f[o + 7] = key === 'plagioclase' ? ex : -ex;
    }
    return M;
  }

  microlite(x, y, mc, px) {
    const M = this.micro || (this.micro = this.buildMicro(mc));
    const { n, sz, has, f, reach } = M;
    const ci = Math.floor(x / sz), cj = Math.floor(y / sz);
    let found = false, bestE = 0;
    for (let j = cj - reach; j <= cj + reach; j++) {
      if (j < 0 || j >= n) continue;
      for (let i = ci - reach; i <= ci + reach; i++) {
        if (i < 0 || i >= n) continue;
        const k = j * n + i;
        if (!has[k]) continue;
        const o = k * 8;
        const dx = x - f[o], dy = y - f[o + 1];
        const u = dx * f[o + 2] + dy * f[o + 3], v = -dx * f[o + 3] + dy * f[o + 2];
        const eu = f[o + 4] - Math.abs(u), ev = f[o + 5] - Math.abs(v);
        if (eu > 0 && ev > 0) {
          const ed = eu < ev ? eu : ev;
          if (found && ed < bestE) continue;
          found = true; bestE = ed;
          px.m = has[k] - 1;
          px.s = f[o + 6];
          const a = Math.atan2(f[o + 3], f[o + 2]);
          // 사장석 미정은 칼스바드 쌍정으로 두 쪽의 소광이 다르다
          px.phi = a + (v > 0 ? f[o + 7] : -f[o + 7]);
          px.edge = ed;
          px.tone = 1; px.kind = 'micro';
        }
      }
    }
    return found;
  }
}
