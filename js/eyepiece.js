// 접안 시야 렌더러: 박편 위 각 점의 광물·결정 방향을 받아 개방니콜/직교니콜 색을 계산한다.
// 색은 optics.js 에서 파장별로 적분해 둔 표(광물 × sin²θ)에 cos²φ, sin²2φ 를 곱해 얻는다.
import { MINERALS, MINERAL_KEYS } from './minerals.js';
import { WORLD } from './thin-sections.js';
import { buildTable, linToSpectrum, hexToLin, lampKelvin, GAMMA, GAMMA_SCALE, S_N, S_MAX, STRIDE } from './optics.js';
import { noise, cellVor, idRand } from './noise.js';

const FIELD_NUMBER = 18; // mm. 시야 지름 = 18 / 대물 배율
const MLIST = MINERAL_KEYS.map(k => {
  const m = MINERALS[k];
  return { ...m, specA: linToSpectrum(hexToLin(m.pplA)), specB: linToSpectrum(hexToLin(m.pplB)) };
});
const N1 = Float32Array.from(MLIST, m => m.n || 1.54);
const N2 = Float32Array.from(MLIST, m => m.n2 || m.n || 1.54);
const OPAQUE = Uint8Array.from(MLIST, m => m.opaque ? 1 : 0);
const RESIN = 1.54; // 봉입 수지(에폭시) 굴절률
const tables = new Map();
function tableFor(level) {
  const K = Math.round(lampKelvin(level));
  if (!tables.has(K)) tables.set(K, buildTable(MLIST, K));
  return tables.get(K);
}
const SK = S_N / S_MAX;
const WEDGE = 0.005; // mm

function segDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
  const dx = px - ax - t * vx, dy = py - ay - t * vy;
  return Math.sqrt(dx * dx + dy * dy);
}

// 박편이 깨졌을 때의 금 (박편 좌표, mm)
const CRACKS = [
  [[4.0, 4.0], [4.6, 3.1], [5.3, 2.7], [6.4, 1.6]],
  [[4.0, 4.0], [3.3, 4.6], [2.9, 5.8], [2.1, 6.9]],
  [[4.0, 4.0], [4.9, 4.5], [5.6, 5.6]],
  [[4.6, 3.1], [3.9, 2.4], [3.6, 1.2]],
];
const SMUDGE = { x: 4.25, y: 3.85, R: 1.1 };
const BROWN = [0.32, 0.22, 0.12];

export class Eyepiece {
  constructor(canvas, size = 420) {
    this.canvas = canvas;
    canvas.width = canvas.height = size;
    this.N = size;
    this.ctx = canvas.getContext('2d');
    this.img = this.ctx.createImageData(size, size);
    this.px = {};
    this.dust = {};
  }

  fovMM(obj) { return FIELD_NUMBER / obj; }

  // 십자선 가운데 화소의 정보 (광물 이름 알려주기·관찰 과제 판정용)
  probe(st) {
    if (!st.section) return null;
    const px = {};
    st.section.sample(st.pan.x, st.pan.y, px, this.fovMM(st.obj) / this.N);
    px.key = MINERAL_KEYS[px.m];
    return px;
  }

  // st: { section, obj, rotDeg, analyzer, light(0~1, 0=꺼짐), pan:{x,y}, smudge, broken }
  // step=2 이면 2×2 화소를 한 번에 계산 (돌리거나 움직이는 동안 빠르게)
  render(st, step = 1) {
    const { N, img } = this;
    const data = img.data;
    data.fill(0);
    const R = N / 2;
    if (st.light <= 0) { this.ctx.putImageData(img, 0, 0); return; }
    const xpl = st.analyzer;
    const L = st.light;
    const T = tableFor(L);
    const ts = st.section;
    const rot = st.rotDeg * Math.PI / 180;
    const mmpp = this.fovMM(st.obj) / N;
    const cr = Math.cos(-rot), sr = Math.sin(-rot);
    const px = this.px;
    const texK = 1 / 0.006;
    // 암석이 없는 부분(유리판+수지) 색
    const gi = MINERAL_KEYS.indexOf('epoxy') * (S_N + 1) * STRIDE;
    const eR = xpl ? 0 : T[gi], eG = xpl ? 0 : T[gi + 1], eB = xpl ? 0 : T[gi + 2];

    const hs = step / 2;
    for (let j = 0; j < N; j += step) {
      const sy = (j + hs - R);
      for (let i = 0; i < N; i += step) {
        const sx = (i + hs - R);
        const rr2 = (sx * sx + sy * sy) / (R * R);
        if (rr2 > 1) continue;
        let r, g, b;
        const x = st.pan.x + (sx * cr - sy * sr) * mmpp;
        const y = st.pan.y + (sx * sr + sy * cr) * mmpp;
        if (!ts || x < 0 || y < 0 || x > WORLD || y > WORLD) {
          r = eR; g = eG; b = eB; // 암석이 없는 유리 부분
        } else {
          ts.sample(x, y, px, mmpp);
          const mi = px.m;
          // 알갱이 경계면은 비스듬해서 가장자리로 갈수록 얇다 → 간섭색이 한두 단계 낮아진 띠
          if (px.wedge && px.edge < WEDGE) px.s *= px.edge / WEDGE;
          let bi = (px.s * SK + 0.5) | 0; if (bi > S_N) bi = S_N; else if (bi < 0) bi = 0;
          const o = (mi * (S_N + 1) + bi) * STRIDE;
          const a = px.phi + rot;
          const c = Math.cos(a), c2 = c * c;
          const edgePx = px.edge / mmpp;
          if (!xpl) {
            const s2 = 1 - c2;
            r = T[o] * c2 + T[o + 3] * s2; g = T[o + 1] * c2 + T[o + 4] * s2; b = T[o + 2] * c2 + T[o + 5] * s2;
            // 돋음: 봉입 수지와 굴절률 차이가 클수록 표면이 거칠고 테두리가 진하다
            const sc = px.s > 1 ? 1 : px.s;
            const n = N1[mi] * c2 + (N1[mi] + (N2[mi] - N1[mi]) * sc) * s2;
            let rel = Math.abs(n - RESIN) / 0.25; if (rel > 1) rel = 1;
            let t = px.tone * px.lineP * px.darkP;
            if (!OPAQUE[mi]) t *= 1 + (noise(x * texK, y * texK) - 0.5) * rel * 0.5;
            if (px.turbid) {
              const d = 0.84 + 0.18 * noise(x * 40, y * 40);
              r *= t * d; g *= t * d * 0.97; b *= t * d * 0.9;
            } else { r *= t; g *= t; b *= t; }
            const w = 1.1 + rel * 0.007 / mmpp;
            if (edgePx < w) { const d = 1 - (0.1 + 0.62 * rel) * (1 - edgePx / w); r *= d; g *= d; b *= d; }
          } else {
            const k = 4 * c2 * (1 - c2); // sin²2φ
            const t = px.tone * px.lineX * k;
            // 편광판이 완벽하지 않아 아주 조금 새는 빛
            r = T[o + 6] * t + T[o] * 0.0015; g = T[o + 7] * t + T[o + 1] * 0.0015; b = T[o + 8] * t + T[o + 2] * 0.0015;
            if (edgePx < 1.2) { const d = 1 - 0.3 * (1 - edgePx / 1.2); r *= d; g *= d; b *= d; }
          }
        }
        // 덮개 유리 위 먼지 (흐릿한 작은 점)
        if (ts) {
          const c = cellVor(x, y, 0.3, 4242, this.dust);
          if (idRand(c.id, 1) < 0.3) {
            const rad = 0.003 + 0.01 * idRand(c.id, 2);
            if (c.f1 < rad) { const d = 0.5 + 0.45 * (c.f1 / rad) ** 2; r *= d; g *= d; b *= d; }
          }
        }
        // 지문 얼룩
        if (st.smudge) {
          const dx = x - SMUDGE.x, dy = (y - SMUDGE.y) * 1.3;
          const d2 = dx * dx + dy * dy;
          if (d2 < SMUDGE.R * SMUDGE.R * 4) {
            const f = Math.exp(-d2 / (SMUDGE.R * SMUDGE.R)) * (0.55 + 0.45 * Math.sin(Math.sqrt(d2) * 2 * Math.PI / 0.07));
            const a = f * (xpl ? 0.25 : 0.45);
            r = r * (1 - a) + BROWN[0] * a; g = g * (1 - a) + BROWN[1] * a; b = b * (1 - a) + BROWN[2] * a;
            if (xpl) { r += 0.05 * f; g += 0.045 * f; b += 0.04 * f; }
          }
        }
        // 깨진 박편
        if (st.broken) {
          let dmin = 1;
          for (const c of CRACKS) for (let q = 0; q + 1 < c.length; q++) dmin = Math.min(dmin, segDist(x, y, c[q][0], c[q][1], c[q + 1][0], c[q + 1][1]));
          const w = Math.max(0.012, mmpp * 1.5);
          if (dmin < w) { r = g = b = xpl ? 0.12 : 0.08; }
          else if (dmin < w * 4) { const d = 0.7 + 0.3 * dmin / (w * 4); r *= d; g *= d; b *= d; }
        }
        const vig = L * (1 - 0.28 * rr2 * rr2);
        const R8 = GAMMA[Math.min(GAMMA_SCALE, Math.max(0, (r * vig * GAMMA_SCALE) | 0))];
        const G8 = GAMMA[Math.min(GAMMA_SCALE, Math.max(0, (g * vig * GAMMA_SCALE) | 0))];
        const B8 = GAMMA[Math.min(GAMMA_SCALE, Math.max(0, (b * vig * GAMMA_SCALE) | 0))];
        for (let jj = j; jj < j + step && jj < N; jj++) {
          for (let ii = i; ii < i + step && ii < N; ii++) {
            const p = (jj * N + ii) * 4;
            data[p] = R8; data[p + 1] = G8; data[p + 2] = B8; data[p + 3] = 255;
          }
        }
      }
    }
    this.ctx.putImageData(img, 0, 0);
  }
}
