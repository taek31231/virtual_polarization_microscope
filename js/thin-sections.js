// 박편(암석 얇은 조각) 생성기.
// 알갱이는 크기·방향이 다른 보로노이 칸으로 만든다. 같은 시드면 늘 같은 박편이 나온다.
// 좌표 단위는 mm. 박편 암석 부분은 WORLD × WORLD mm 정사각형이다.
import { MINERALS } from './minerals.js';

export const WORLD = 8;

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pick(rnd, mix) {
  const entries = Object.entries(mix);
  let total = 0; for (const [, w] of entries) total += w;
  let x = rnd() * total;
  for (const [k, w] of entries) { x -= w; if (x <= 0) return k; }
  return entries[entries.length - 1][0];
}
const rr = (rnd, a, b) => a + (b - a) * rnd();

// 광물별 모양: [최소 길쭉함, 최대 길쭉함], 소광각(도)
const SHAPE = {
  quartz: [1, 1.3, 0], plagioclase: [1.6, 3, 12], kfeldspar: [1.2, 1.8, 5], biotite: [2, 3.5, 0],
  muscovite: [2, 3.5, 0], hornblende: [1.6, 2.6, 18], augite: [1.2, 1.8, 40], olivine: [1.1, 1.5, 0],
  calcite: [1, 1.4, 0], garnet: [1, 1.1, 0], glass: [1, 1.2, 0], magnetite: [1, 1.2, 0],
};

export const ROCKS = [
  {
    id: 'granite', name: '화강암', fill: '#d9c9b6', seed: 11,
    about: '큰 알갱이가 고르게 들어찬 심성암. 석영·장석·흑운모가 보여요.',
    ground: { spacing: 0.85, mix: { quartz: 32, kfeldspar: 27, plagioclase: 25, biotite: 10, hornblende: 2, muscovite: 3, magnetite: 1 } },
  },
  {
    id: 'basalt', name: '현무암', fill: '#6b6a68', seed: 23,
    about: '아주 작은 알갱이(석기) 사이에 감람석·휘석 반정이 박힌 화산암.',
    ground: { spacing: 0.15, mix: { plagioclase: 48, augite: 28, glass: 16, magnetite: 3, olivine: 5 } },
    pheno: { count: 26, rMin: 0.35, rMax: 0.75, mix: { olivine: 55, augite: 30, plagioclase: 15 } },
  },
  {
    id: 'gneiss', name: '편마암', fill: '#bdb3a5', seed: 37,
    about: '어두운 띠와 밝은 띠가 번갈아 나타나는 변성암. 흑운모가 한 방향으로 늘어서 있어요.',
    ground: { spacing: 0.5, mix: { quartz: 40, plagioclase: 30, kfeldspar: 15, biotite: 15 },
      band: { period: 1.7, mafic: { biotite: 55, hornblende: 15, plagioclase: 20, quartz: 10 } },
      align: { angle: 8, spread: 12 } },
    pheno: { count: 7, rMin: 0.35, rMax: 0.55, mix: { garnet: 1 } },
  },
  {
    id: 'limestone', name: '석회암', fill: '#e8e2d4', seed: 41,
    about: '방해석 알갱이가 모자이크처럼 맞물린 퇴적암(결정질 석회암).',
    ground: { spacing: 0.32, mix: { calcite: 93, quartz: 5, magnetite: 2 } },
    pheno: { count: 14, rMin: 0.4, rMax: 0.7, mix: { calcite: 1 } },
  },
  {
    id: 'andesite', name: '안산암', fill: '#9a948a', seed: 53,
    about: '고운 석기 속에 사장석·각섬석 반정이 흩어진 화산암 (반상 조직).',
    ground: { spacing: 0.1, mix: { plagioclase: 50, glass: 34, augite: 12, magnetite: 4 } },
    pheno: { count: 34, rMin: 0.3, rMax: 0.8, mix: { plagioclase: 60, hornblende: 25, augite: 15 } },
  },
];

function makeGrain(rnd, x, y, r, mineral, align) {
  const shape = SHAPE[mineral];
  const aspect = rr(rnd, shape[0], shape[1]);
  const el = align ? (align.angle + rr(rnd, -align.spread, align.spread)) * Math.PI / 180 : rnd() * Math.PI;
  const ext = shape[2] * Math.PI / 180 * rr(rnd, 0.6, 1);
  // c축이 박편 면과 이루는 기울기. 수직으로 잘린 알갱이(sin²θ≈0)는 복굴절이 거의 없다.
  const st = Math.sin(Math.acos(rnd()));
  return {
    x, y, r, mineral, el, ext, aspect,
    ca: Math.cos(el), sa: Math.sin(el),
    sin2t: (MINERALS[mineral].cleavage || mineral === 'plagioclase') ? Math.max(st * st, 0.35) : st * st,
    twinW: mineral === 'calcite' ? rr(rnd, 0.035, 0.08) : rr(rnd, 0.03, 0.07),
    tone: rr(rnd, 0.94, 1.04),
    hasTwin: MINERALS[mineral].twin ? rnd() < 0.65 : false,
  };
}

export class ThinSection {
  constructor(rock) {
    this.rock = rock;
    const rnd = mulberry32(rock.seed);
    const g = rock.ground;
    this.cell = g.spacing;
    this.n = Math.ceil(WORLD / g.spacing);
    this.grid = Array.from({ length: this.n * this.n }, () => []);
    this.grains = [];
    for (let j = 0; j < this.n; j++) {
      for (let i = 0; i < this.n; i++) {
        const x = (i + rr(rnd, 0.1, 0.9)) * g.spacing;
        const y = (j + rr(rnd, 0.1, 0.9)) * g.spacing;
        let mix = g.mix;
        if (g.band && Math.sin(y * 2 * Math.PI / g.band.period + Math.sin(x * 0.7) * 0.8) > 0.35) mix = g.band.mafic;
        const m = pick(rnd, mix);
        const grain = makeGrain(rnd, x, y, g.spacing * rr(rnd, 0.75, 1.25), m, g.align);
        this.grid[j * this.n + i].push(this.grains.length);
        this.grains.push(grain);
      }
    }
    this.big = [];
    if (rock.pheno) {
      const p = rock.pheno;
      for (let k = 0; k < p.count; k++) {
        const grain = makeGrain(rnd, rr(rnd, 0.3, WORLD - 0.3), rr(rnd, 0.3, WORLD - 0.3), rr(rnd, p.rMin, p.rMax), pick(rnd, p.mix), g.align);
        grain.big = true;
        this.big.push(this.grains.length);
        this.grains.push(grain);
      }
    }
  }

  // 크기로 나눈 거리 (길쭉한 알갱이는 길이 방향으로 늘린다)
  dist(gr, x, y) {
    const dx = x - gr.x, dy = y - gr.y;
    const u = dx * gr.ca + dy * gr.sa, v = -dx * gr.sa + dy * gr.ca;
    return Math.sqrt(u * u / gr.aspect + v * v * gr.aspect) / gr.r;
  }

  // 팔각형에 가까운 자형 결정 모양 (1 = 결정 가장자리)
  polyDist(gr, x, y) {
    const dx = x - gr.x, dy = y - gr.y;
    const u = Math.abs(dx * gr.ca + dy * gr.sa) / (gr.r * Math.sqrt(gr.aspect));
    const v = Math.abs(-dx * gr.sa + dy * gr.ca) / (gr.r / Math.sqrt(gr.aspect));
    return Math.max(u, v, (u + v) / 1.45);
  }

  // (x,y) 에 있는 알갱이 번호와, 경계까지의 대략적인 거리(mm)를 out 에 넣는다.
  locate(x, y, out) {
    let b1 = 1e9, b2 = 1e9, g1 = -1, g2 = -1;
    const grains = this.grains;
    const ci = Math.floor(x / this.cell), cj = Math.floor(y / this.cell);
    for (let j = cj - 2; j <= cj + 2; j++) {
      if (j < 0 || j >= this.n) continue;
      for (let i = ci - 2; i <= ci + 2; i++) {
        if (i < 0 || i >= this.n) continue;
        const list = this.grid[j * this.n + i];
        for (let k = 0; k < list.length; k++) {
          const d = this.dist(grains[list[k]], x, y);
          if (d < b1) { b2 = b1; g2 = g1; b1 = d; g1 = list[k]; } else if (d < b2) { b2 = d; g2 = list[k]; }
        }
      }
    }
    out.g = g1;
    const r1 = grains[g1].r, r2 = g2 >= 0 ? grains[g2].r : r1;
    out.edge = (b2 - b1) * Math.min(r1, r2) * 0.5;
    // 반정(큰 결정)은 각진 자형 결정으로, 석기보다 우선한다.
    let bestBig = 1;
    for (let k = 0; k < this.big.length; k++) {
      const gr = grains[this.big[k]];
      const d = this.polyDist(gr, x, y);
      const e = Math.abs(1 - d) * gr.r * 0.6;
      if (d < bestBig) { bestBig = d; out.g = this.big[k]; out.edge = e; }
      else if (bestBig >= 1 && e < out.edge) out.edge = e;
    }
    return out;
  }
}
