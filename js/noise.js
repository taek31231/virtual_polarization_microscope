// 잡음 함수 모음 (박편 무늬·질감용). 같은 좌표면 늘 같은 값이 나온다.

// 정수 좌표 → [0,1)
export function hash(i, j, seed = 0) {
  let h = (i * 374761393 + j * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

// 부드러운 값 잡음 [0,1)
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const fx = x - i, fy = y - j;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

// 두 겹 잡음 (조금 더 자연스러운 얼룩)
export function fbm(x, y) {
  return noise(x, y) * 0.65 + noise(x * 2.7 + 13.1, y * 2.7 - 7.3) * 0.35;
}

// 셀 보로노이: 크기 size 의 격자마다 점 하나. 가장 가까운 점의 번호·거리(f1)·두 번째 거리(f2).
export function cellVor(x, y, size, seed, out) {
  const gx = x / size, gy = y / size;
  const ci = Math.floor(gx), cj = Math.floor(gy);
  let f1 = 1e9, f2 = 1e9, id = 0, px = 0, py = 0;
  for (let j = cj - 1; j <= cj + 1; j++) {
    for (let i = ci - 1; i <= ci + 1; i++) {
      const hx = i + hash(i, j, seed), hy = j + hash(i, j, seed + 101);
      const dx = gx - hx, dy = gy - hy;
      const d = dx * dx + dy * dy;
      if (d < f1) { f2 = f1; f1 = d; id = (i * 73856093) ^ (j * 19349663) ^ seed; px = hx; py = hy; }
      else if (d < f2) f2 = d;
    }
  }
  out.f1 = Math.sqrt(f1) * size; out.f2 = Math.sqrt(f2) * size;
  out.id = id; out.px = px * size; out.py = py * size;
  return out;
}

// 번호(id) 로 여러 개의 [0,1) 값 뽑기
export function idRand(id, k) { return hash(id, k, 977); }
