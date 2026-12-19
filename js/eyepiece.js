// 접안 시야 렌더러: 박편 위 각 점에서 광물을 찾아 개방니콜/직교니콜 색을 계산한다.
import { MINERALS } from './minerals.js';
import { WORLD } from './thin-sections.js';
import { interferenceColor, hexToLin, GAMMA, GAMMA_SCALE, THICKNESS_NM } from './optics.js';

const FIELD_NUMBER = 18; // mm. 시야 지름 = 18 / 대물 배율
const MIN = {};
for (const [k, m] of Object.entries(MINERALS)) MIN[k] = { ...m, A: hexToLin(m.pplA), B: hexToLin(m.pplB) };

// 값 잡음 (텍스처·깨짐 선용)
function hash(i, j) {
  let h = (i * 374761393 + j * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const fx = x - i, fy = y - j;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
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
    this.loc = { g: 0, edge: 0 };
    this.pal = new Float32Array(0);
  }

  fovMM(obj) { return FIELD_NUMBER / obj; }

  // 알갱이마다 [쌍정 0, 쌍정 1] 두 가지 색을 미리 계산
  palette(ts, rot, xpl) {
    const n = ts.grains.length;
    if (this.pal.length !== n * 8) this.pal = new Float32Array(n * 8);
    const pal = this.pal, ic = [0, 0, 0];
    for (let k = 0; k < n; k++) {
      const gr = ts.grains[k], m = MIN[gr.mineral];
      const ae = gr.el + rot;
      const c2 = Math.cos(ae) ** 2, s = gr.sin2t;
      // 개방니콜 색 (다색성)
      const p = [0, 1, 2].map(i => {
        const mean = (m.A[i] + m.B[i]) / 2, pleo = m.A[i] * c2 + m.B[i] * (1 - c2);
        return (mean + (pleo - mean) * s) * gr.tone;
      });
      const relief = m.relief + (m.twinkle ? 0.55 * c2 : 0);
      for (let v = 0; v < 2; v++) {
        const o = k * 8 + v * 4;
        if (!xpl) { pal[o] = p[0]; pal[o + 1] = p[1]; pal[o + 2] = p[2]; }
        else if (m.iso || m.opaque) { pal[o] = pal[o + 1] = pal[o + 2] = 0; }
        else {
          const a = gr.el + (v ? -gr.ext : gr.ext) + rot;
          const k2 = Math.sin(2 * a) ** 2;
          interferenceColor(m.dn * s * THICKNESS_NM, ic);
          // 색이 짙은 광물은 간섭색에 자기 색이 섞인다
          pal[o] = ic[0] * k2 * Math.min(1, p[0] * 1.15);
          pal[o + 1] = ic[1] * k2 * Math.min(1, p[1] * 1.15);
          pal[o + 2] = ic[2] * k2 * Math.min(1, p[2] * 1.15);
        }
        pal[o + 3] = relief;
      }
    }
  }

  // st: { section, obj, rotDeg, analyzer, light(0~1, 0=꺼짐), pan:{x,y}, smudge, broken }
  render(st) {
    const { N, img } = this;
    const data = img.data;
    data.fill(0);
    const R = N / 2;
    if (st.light <= 0) { this.ctx.putImageData(img, 0, 0); return; }
    const xpl = st.analyzer;
    const L = st.light;
    const ts = st.section;
    const rot = st.rotDeg * Math.PI / 180;
    const mmpp = this.fovMM(st.obj) / N;
    const cr = Math.cos(-rot), sr = Math.sin(-rot);
    if (ts) this.palette(ts, rot, xpl);
    const pal = this.pal, loc = this.loc;
    const texK = 1 / 0.012, fracK = 1 / 0.16, sp = 0.05;
    const cleaveA = Math.max(0, Math.min(1, (sp / mmpp - 2.5) / 4)); // 저배율에선 벽개 선을 흐리게

    for (let j = 0; j < N; j++) {
      const sy = (j + 0.5 - R);
      for (let i = 0; i < N; i++) {
        const sx = (i + 0.5 - R);
        const rr2 = (sx * sx + sy * sy) / (R * R);
        if (rr2 > 1) continue;
        let r, g, b;
        const x = st.pan.x + (sx * cr - sy * sr) * mmpp;
        const y = st.pan.y + (sx * sr + sy * cr) * mmpp;
        if (!ts) {
          r = g = b = xpl ? 0.0 : 0.96;
        } else if (x < 0 || y < 0 || x > WORLD || y > WORLD) {
          r = g = b = xpl ? 0.0 : 0.97; // 암석이 없는 유리 부분
        } else {
          ts.locate(x, y, loc);
          const gr = ts.grains[loc.g], m = MIN[gr.mineral];
          let v = 0;
          if (gr.hasTwin) {
            const dx = x - gr.x, dy = y - gr.y;
            const perp = -dx * gr.sa + dy * gr.ca; // 길이 방향에 수직인 성분
            v = m.twin === 'poly' ? (Math.floor(perp / gr.twinW) & 1) : (perp > 0 ? 1 : 0);
          }
          const o = loc.g * 8 + v * 4;
          r = pal[o]; g = pal[o + 1]; b = pal[o + 2];
          const relief = pal[o + 3];
          // 표면 거칠기 (돋음이 클수록 뚜렷)
          if (!xpl && relief > 0.05) {
            const t = 1 + (noise(x * texK, y * texK) - 0.5) * relief * 0.35;
            r *= t; g *= t; b *= t;
          }
          if (m.turbid) {
            const t = 0.9 + 0.12 * noise(x * 30, y * 30);
            r *= t; g *= t * 0.98; b *= t * 0.94;
          }
          // 벽개 선
          if (m.cleavage && gr.sin2t > 0.3 && cleaveA > 0) {
            const perp = -(x - gr.x) * gr.sa + (y - gr.y) * gr.ca + noise(x * 8, y * 8) * 0.012;
            const f = perp / sp - Math.floor(perp / sp);
            if (f < 0.12) { const d = 1 - cleaveA * (xpl ? 0.2 : 0.45); r *= d; g *= d; b *= d; }
          }
          // 불규칙한 깨짐 선
          if (m.fracture) {
            const f = Math.abs(noise(x * fracK + gr.x * 7, y * fracK) - 0.5);
            const w = Math.max(0.018, mmpp * 1.4 * fracK * 0.25);
            if (f < w) { const d = xpl ? 0.6 : 0.35; r *= d; g *= d; b *= d; }
          }
          // 알갱이 경계와 돋음 테두리
          const edgePx = loc.edge / mmpp;
          if (edgePx < 1.3) {
            const d = 1 - (1 - edgePx / 1.3) * (xpl ? 0.35 : 0.3 + relief * 0.6);
            r *= d; g *= d; b *= d;
          }
          if (!xpl && relief > 0.15) {
            const rim = 0.004 + relief * 0.012;
            if (loc.edge < rim) { const d = 1 - relief * 0.55 * (1 - loc.edge / rim); r *= d; g *= d; b *= d; }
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
        const p = (j * N + i) * 4;
        data[p] = GAMMA[Math.min(GAMMA_SCALE, Math.max(0, (r * vig * GAMMA_SCALE) | 0))];
        data[p + 1] = GAMMA[Math.min(GAMMA_SCALE, Math.max(0, (g * vig * GAMMA_SCALE) | 0))];
        data[p + 2] = GAMMA[Math.min(GAMMA_SCALE, Math.max(0, (b * vig * GAMMA_SCALE) | 0))];
        data[p + 3] = 255;
      }
    }
    this.ctx.putImageData(img, 0, 0);
  }
}
