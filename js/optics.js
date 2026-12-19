// 광학 계산 — 파장(380~780 nm)마다 빛의 세기를 계산하고 CIE 1931 색 함수로 적분해 색을 만든다.
//
// 광물 안에서 빛은 서로 수직인 두 방향(진동 방향 1, 2)으로만 진동한다.
//   T1(λ), T2(λ) : 두 방향으로 진동하는 빛의 투과율 (광물 고유의 색 → 다색성)
//   δ(λ) = 2π·R/λ,  R = Δn(λ)·t·sin²θ  (지연, nm. t = 박편 두께 30 µm, θ = 광축과 시선의 각)
//   φ : 진동 방향 1 과 하부 편광판(동-서)의 각
//
//   개방니콜(PPL):  I = T1·cos²φ + T2·sin²φ
//   직교니콜(XPL):  I = sin²φ·cos²φ · (T1 + T2 − 2·√(T1·T2)·cos δ)
//                     = sin²(2φ) · ¼(T1 + T2 − 2√(T1T2)·cos δ)
//   T1 = T2 = 1 이면 익숙한 식 sin²(2φ)·sin²(πR/λ) 가 된다 (Michel-Lévy 간섭색표).
//
// φ 와 관계없는 부분(¼(…), T1, T2 의 색)을 광물·방향·sin²θ 별로 미리 적분해 두면
// 화면의 점마다는 cos²φ, sin²2φ 만 곱하면 된다. 그래서 파동소광·누대 구조처럼
// 한 알갱이 안에서 방향이 조금씩 바뀌는 것도 빠르게 그릴 수 있다.
//
// 물리 모델은 fatimp/Light_Beam_with_Slices_Simulation (MIT) 의 방식을 참고했다.

export const THICKNESS_NM = 30000;

// ---------- CIE 1931 색 함수 (Wyman, Sloan & Shirley 2013 근사식) ----------
function g(x, mu, s1, s2) {
  const t = (x - mu) / (x < mu ? s1 : s2);
  return Math.exp(-0.5 * t * t);
}
function cie(l) {
  return [
    1.056 * g(l, 599.8, 37.9, 31.0) + 0.362 * g(l, 442.0, 16.0, 26.7) - 0.065 * g(l, 501.1, 20.4, 26.2),
    0.821 * g(l, 568.8, 46.9, 40.5) + 0.286 * g(l, 530.9, 16.3, 31.1),
    1.217 * g(l, 437.0, 11.8, 36.0) + 0.681 * g(l, 459.0, 26.0, 13.8),
  ];
}
function xyzToLin(X, Y, Z) {
  return [
    3.2406 * X - 1.5372 * Y - 0.4986 * Z,
    -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
    0.0557 * X - 0.2040 * Y + 1.0570 * Z,
  ];
}

export const WL = [];
for (let l = 380; l <= 780; l += 5) WL.push(l);
const NW = WL.length;
const CMF = WL.map(cie);

// ---------- 광원: 할로겐 램프 (흑체 복사) ----------
// 밝기 조절 손잡이를 낮추면 필라멘트 온도가 내려가 빛이 누렇게 변한다.
export function lampKelvin(level) { return 2700 + 500 * Math.max(0, Math.min(1, level)); }
function planck(l, T) {
  const lm = l * 1e-9;
  return 1 / (lm ** 5 * (Math.exp(1.4388e-2 / (lm * T)) - 1));
}
const T_REF = lampKelvin(1); // 가장 밝을 때를 흰색으로 맞춘다 (카메라 화이트밸런스처럼)

function integrator(T, clamp = true) {
  const Sref = WL.map(l => planck(l, T_REF));
  // 밝기(Y)는 같게 맞추고 색만 바뀌게 한다. 밝기는 렌더러에서 따로 곱한다.
  const lum = (sp) => sp.reduce((a, v, i) => a + v * CMF[i][1], 0);
  const S0 = WL.map(l => planck(l, T));
  const k = lum(Sref) / lum(S0);
  const S = S0.map(v => v * k);
  // 기준 광원의 흰빛이 (1,1,1)이 되도록 채널별 배율을 정한다. 광원 색이 바뀌면 그만큼 색이 틀어진다.
  let X = 0, Y = 0, Z = 0;
  for (let i = 0; i < NW; i++) { X += Sref[i] * CMF[i][0]; Y += Sref[i] * CMF[i][1]; Z += Sref[i] * CMF[i][2]; }
  const white = xyzToLin(X, Y, Z);
  const w = new Float64Array(NW * 3);
  for (let i = 0; i < NW; i++) for (let k = 0; k < 3; k++) w[i * 3 + k] = S[i] * CMF[i][k];
  return spec => {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < NW; i++) { const s = spec[i]; x += s * w[i * 3]; y += s * w[i * 3 + 1]; z += s * w[i * 3 + 2]; }
    const c = xyzToLin(x, y, z);
    const r = [c[0] / white[0], c[1] / white[1], c[2] / white[2]];
    return clamp ? r.map(v => Math.max(0, v)) : r;
  };
}

// ---------- 색(sRGB) → 투과 스펙트럼 ----------
// 광물 색은 교사가 고치기 쉽게 #rrggbb 로 적는다. 이를 매끄러운 세 개의 띠(파랑·초록·빨강)
// 무게합 스펙트럼으로 바꾼다. 세 띠의 합은 어디서나 1이라 흰색은 평탄한 스펙트럼(T=1)이 된다.
const sig = (x, w) => 1 / (1 + Math.exp(-x / w));
const BASIS = WL.map(l => {
  const b = 1 - sig(l - 490, 12), r = sig(l - 585, 12);
  return [r, 1 - b - r, b];
});
const toRGBref = integrator(T_REF, false); // 기저 계산은 음수도 그대로 (선형성 유지)
const BASIS_RGB = [0, 1, 2].map(k => toRGBref(BASIS.map(v => v[k])));
function inv3(m) {
  const [a, b, c] = m[0], [d, e, f] = m[1], [g2, h, i] = m[2];
  const A = e * i - f * h, B = -(d * i - f * g2), C = d * h - e * g2;
  const det = a * A + b * B + c * C;
  return [
    [A / det, -(b * i - c * h) / det, (b * f - c * e) / det],
    [B / det, (a * i - c * g2) / det, -(a * f - c * d) / det],
    [C / det, -(a * h - b * g2) / det, (a * e - b * d) / det],
  ];
}
// 열: 기저 k 의 RGB 응답 → 행렬 M (rgb = M·w)
const M = [0, 1, 2].map(r => [0, 1, 2].map(k => BASIS_RGB[k][r]));
const MINV = inv3(M);
export function linToSpectrum(rgb) {
  const w = MINV.map(row => row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2]);
  return BASIS.map(v => Math.min(1, Math.max(0.002, v[0] * w[0] + v[1] * w[1] + v[2] * w[2])));
}

// ---------- 광물 표 ----------
// 광물마다 sin²θ 를 S_N 단계로 나눠 C1, C2, CX (각 RGB) 를 미리 적분한다.
export const S_N = 128;           // sin²θ 단계 수
export const S_MAX = 1.1;         // 두께가 조금 두꺼운 곳(+10%)까지
export const STRIDE = 9;          // C1(3) C2(3) CX(3)
const SPREAD = [-0.06, -0.03, 0, 0.03, 0.06];
const SPREAD_W = [0.12, 0.22, 0.32, 0.22, 0.12];

// m: { dn, disp, iso, opaque, specA, specB }
//   dn   : 589 nm 에서의 최대 복굴절
//   disp : 복굴절 분산. Δn(λ) = dn + disp·((589/λ)² − 1). 녹니석처럼 Δn 이 0 을 지나면 이상 간섭색이 생긴다.
export function buildTable(minerals, kelvin) {
  const toRGB = integrator(kelvin);
  const table = new Float32Array(minerals.length * (S_N + 1) * STRIDE);
  const t1 = new Float64Array(NW), t2 = new Float64Array(NW), tx = new Float64Array(NW);
  minerals.forEach((m, mi) => {
    for (let b = 0; b <= S_N; b++) {
      const o = (mi * (S_N + 1) + b) * STRIDE;
      if (m.opaque) continue; // 모두 0
      const s = b / S_N * S_MAX;
      const sc = Math.min(1, s);
      for (let i = 0; i < NW; i++) {
        const A = m.specA[i], B = m.specB[i];
        // 광축 방향으로 잘린 면(s→0)은 다색성이 없다: 두 방향 모두 A 쪽 색
        const a = A, bb = A + (B - A) * sc;
        t1[i] = a; t2[i] = bb;
        if (m.iso) { tx[i] = 0; continue; }
        const dn = Math.abs(m.dn + (m.disp || 0) * ((589 / WL[i]) ** 2 - 1));
        const d = 2 * Math.PI * dn * s * THICKNESS_NM / WL[i];
        // 집광기에서 비스듬히 들어오는 빛과 두께의 작은 차이 때문에 지연이 조금씩(±6%) 퍼진다.
        // 그래서 고차 간섭색일수록 색이 옅어진다 (고차 백색).
        let cs = 0;
        for (let q = 0; q < SPREAD.length; q++) cs += Math.cos(d * (1 + SPREAD[q])) * SPREAD_W[q];
        tx[i] = 0.25 * (a + bb - 2 * Math.sqrt(a * bb) * cs);
      }
      const c1 = toRGB(t1), c2 = toRGB(t2), cx = toRGB(tx);
      table.set(c1, o); table.set(c2, o + 3); table.set(cx, o + 6);
    }
  });
  return table;
}

// 투명한 광물(T=1)의 간섭색 — 간섭색표 그리기용
export function michelLevy(R, kelvin = T_REF) {
  const toRGB = integrator(kelvin);
  return toRGB(WL.map(l => Math.sin(Math.PI * R / l) ** 2));
}

// ---------- sRGB <-> 선형 ----------
export function srgbToLin(v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
export function hexToLin(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => srgbToLin(v / 255));
}

// 선형 → 8비트 sRGB 감마 테이블 (렌더링 속도용)
const GAMMA_N = 4096;
export const GAMMA = new Uint8ClampedArray(GAMMA_N + 1);
for (let i = 0; i <= GAMMA_N; i++) {
  const v = i / GAMMA_N;
  GAMMA[i] = Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
}
export const GAMMA_SCALE = GAMMA_N;
