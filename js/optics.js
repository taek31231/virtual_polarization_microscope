// 광학 계산: 파장별 간섭 세기를 CIE 1931 색 함수로 적분해 RGB로 바꾼다.
// 물리 모델은 fatimp/Light_Beam_with_Slices_Simulation (MIT) 의 방식을 참고했다:
//   직교니콜에서 I(λ) = sin²(2φ) · sin²(πR/λ),  R = Δn · t (지연, nm)
// 여기서 φ 는 광물 진동 방향과 편광기 사이 각, t 는 박편 두께(30 µm).

export const THICKNESS_NM = 30000;

// Wyman, Sloan & Shirley (2013) 의 CIE 1931 색 함수 근사식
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
function xyzToLinRGB([X, Y, Z]) {
  return [
    3.2406 * X - 1.5372 * Y - 0.4986 * Z,
    -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
    0.0557 * X - 0.2040 * Y + 1.0570 * Z,
  ];
}

const WL = [];
for (let l = 380; l <= 780; l += 5) WL.push(l);
const CMF = WL.map(cie);

function spectrumToRGB(fn) {
  let X = 0, Y = 0, Z = 0;
  for (let i = 0; i < WL.length; i++) {
    const s = fn(WL[i]);
    X += s * CMF[i][0]; Y += s * CMF[i][1]; Z += s * CMF[i][2];
  }
  return xyzToLinRGB([X, Y, Z]);
}

// 흰빛(평탄 스펙트럼)이 (1,1,1)이 되도록 채널별로 맞춘다.
const WHITE = spectrumToRGB(() => 1);

// 지연 R(nm) → 직교니콜 간섭색 (선형 RGB). 0~8000 nm 를 4 nm 간격으로 미리 계산.
const LUT_STEP = 4, LUT_MAX = 8000;
const LUT = new Float32Array((LUT_MAX / LUT_STEP + 1) * 3);
for (let i = 0; i <= LUT_MAX / LUT_STEP; i++) {
  const R = i * LUT_STEP;
  const c = spectrumToRGB(l => { const s = Math.sin(Math.PI * R / l); return s * s; });
  for (let k = 0; k < 3; k++) LUT[i * 3 + k] = Math.max(0, c[k] / WHITE[k]);
}

export function interferenceColor(R, out = [0, 0, 0]) {
  const i = Math.min(LUT_MAX / LUT_STEP, Math.max(0, Math.round(R / LUT_STEP))) * 3;
  out[0] = LUT[i]; out[1] = LUT[i + 1]; out[2] = LUT[i + 2];
  return out;
}

// sRGB <-> 선형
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
