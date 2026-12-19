// 광물 광학 성질. 교사가 고칠 수 있게 값과 설명을 한곳에 모았다.
//  n        : 평균 굴절률 → 돋음(봉입 수지 1.54 와의 차이). n2 가 있으면 회전할 때 굴절률이 n ↔ n2 로 바뀐다 (방해석 반짝임)
//  dn       : 최대 복굴절 (n_high − n_low)
//  disp     : 복굴절 분산 (녹니석의 이상 간섭색)
//  iso      : 등방성 — 직교니콜에서 언제나 검다
//  opaque   : 불투명 — 개방·직교 모두 검다
//  pplA/B   : 개방니콜 색 (박편 두께 30 µm). A 는 결정의 길이(벽개) 방향이 하부 편광판(동-서)과 나란할 때,
//             B 는 수직일 때의 색. 둘이 다르면 회전대를 돌릴 때 색이 바뀐다 (다색성).
//  ext      : 소광각 범위(도). [0,0] 이면 직소광(벽개·길이 방향과 나란할 때 어두워짐), 아니면 사소광.
//  aspect   : 결정 단면의 길쭉함 범위
//  twin     : 'poly' 집편쌍정, 'simple' 단순(칼스바드)쌍정, 'tartan' 격자쌍정(미사장석), 'perthite' 퍼사이트 줄무늬
//  cleave   : { sets: 1|2, angle: 두 벽개 사이 각(도), sp: 간격(mm) }
//  fracture : 불규칙한 깨짐 선, turbid: 풍화로 뿌옇다, mottle: 소광 위치 근처 얼룩(새눈 조직)
//  und      : 파동소광이 잘 생기는 광물
export const MINERALS = {
  quartz: {
    name: '석영', n: 1.548, dn: 0.009, pplA: '#f7f6f2', pplB: '#f7f6f2', ext: [0, 0], aspect: [1, 1.3], und: true,
    info: '무색 · 돋음 거의 없음 · 1차 회색~흰색 간섭색 · 쌍정·벽개 없음 · 파동소광이 흔함',
  },
  plagioclase: {
    name: '사장석', n: 1.553, dn: 0.008, pplA: '#f4f3ef', pplB: '#f4f3ef', ext: [6, 30], aspect: [1.8, 3.2], twin: 'poly',
    info: '무색 · 1차 회색 · 흑백 줄무늬(집편쌍정) · 줄무늬 양쪽이 대칭으로 소광',
  },
  orthoclase: {
    name: '정장석', n: 1.522, dn: 0.006, pplA: '#ebe5da', pplB: '#ebe5da', ext: [5, 12], aspect: [1.2, 1.8], twin: 'perthite', turbid: true,
    info: '풍화로 뿌연 갈색 · 약한 음의 돋음 · 1차 회색 · 가는 퍼사이트 줄무늬 · 단순쌍정',
  },
  microcline: {
    name: '미사장석', n: 1.525, dn: 0.007, pplA: '#f0ece5', pplB: '#f0ece5', ext: [14, 18], aspect: [1.2, 1.7], twin: 'tartan', turbid: true,
    info: '무색~약간 뿌옇다 · 1차 회색 · 격자(타탄) 쌍정이 특징',
  },
  sanidine: {
    name: '새니딘', n: 1.522, dn: 0.006, pplA: '#f7f6f3', pplB: '#f7f6f3', ext: [4, 8], aspect: [1.3, 1.9], twin: 'simple',
    info: '화산암의 맑은 칼리장석 · 1차 회색 · 두 쪽으로 나뉘는 단순쌍정',
  },
  biotite: {
    name: '흑운모', n: 1.62, dn: 0.050, pplA: '#4c2a12', pplB: '#d9c48c', ext: [0, 3], aspect: [2.2, 4], cleave: { sets: 1, sp: 0.014 }, mottle: true,
    info: '강한 다색성(짙은 갈색↔연한 황갈색) · 한 방향 벽개 · 직소광 · 간섭색이 갈색에 가려짐',
  },
  muscovite: {
    name: '백운모', n: 1.59, dn: 0.040, pplA: '#f6f5f0', pplB: '#f2f1ea', ext: [0, 3], aspect: [2.2, 4], cleave: { sets: 1, sp: 0.014 }, mottle: true,
    info: '무색 · 한 방향 벽개 · 직소광 · 2~3차의 화려한 간섭색 · 소광 근처 새눈 무늬',
  },
  chlorite: {
    name: '녹니석', n: 1.60, dn: 0.003, disp: -0.006, pplA: '#a9c98b', pplB: '#dde6c0', ext: [0, 2], aspect: [2, 3.5], cleave: { sets: 1, sp: 0.016 },
    info: '연두색 다색성 · 한 방향 벽개 · 짙은 청색·갈색의 이상 간섭색(분산이 커서)',
  },
  hornblende: {
    name: '각섬석', n: 1.66, dn: 0.022, pplA: '#3f5b2c', pplB: '#c6c07c', ext: [12, 25], aspect: [1.7, 2.8], cleave: { sets: 2, angle: 124, sp: 0.04 },
    info: '강한 다색성(짙은 녹색↔황갈색) · 사소광(약 15~25°) · 단면에서 약 124°로 만나는 두 벽개',
  },
  augite: {
    name: '보통휘석', n: 1.70, dn: 0.024, pplA: '#d8d1b3', pplB: '#cfd3b6', ext: [36, 45], aspect: [1.2, 1.8], cleave: { sets: 2, angle: 87, sp: 0.05 },
    info: '거의 무색~연한 갈녹색 · 높은 돋음 · 2차 간섭색 · 사소광(약 40°) · 거의 직각인 두 벽개',
  },
  opx: {
    name: '사방휘석', n: 1.68, dn: 0.011, pplA: '#cddcc3', pplB: '#e8c9c0', ext: [0, 0], aspect: [1.4, 2.4], cleave: { sets: 2, angle: 88, sp: 0.05 },
    info: '분홍↔연녹색 약한 다색성 · 높은 돋음 · 1차 회색~노랑 · 직소광',
  },
  olivine: {
    name: '감람석', n: 1.68, dn: 0.036, pplA: '#f1f3e4', pplB: '#f1f3e4', ext: [0, 0], aspect: [1.1, 1.6], fracture: true,
    info: '무색 · 높은 돋음 · 불규칙한 깨짐 · 2~3차의 화려한 간섭색 · 직소광',
  },
  garnet: {
    name: '석류석', n: 1.79, iso: true, pplA: '#efcfc6', pplB: '#efcfc6', aspect: [1, 1.08], fracture: true,
    info: '연분홍 · 매우 높은 돋음 · 등방성(직교니콜에서 늘 검다)',
  },
  calcite: {
    name: '방해석', n: 1.658, n2: 1.486, dn: 0.172, pplA: '#f6f3ec', pplB: '#f6f3ec', ext: [0, 0], aspect: [1, 1.4], twin: 'poly', cleave: { sets: 2, angle: 75, sp: 0.09 },
    info: '무색 · 돌리면 돋음이 바뀜(반짝임) · 마름모 벽개 · 고차 연분홍·연녹색(고차 백색) 간섭색',
  },
  magnetite: {
    name: '자철석', opaque: true, n: 2.4, pplA: '#000000', pplB: '#000000', aspect: [1, 1.2],
    info: '불투명 · 개방·직교니콜 모두 검다',
  },
  zircon: {
    name: '저어콘', n: 1.95, dn: 0.055, pplA: '#f3efe6', pplB: '#f3efe6', ext: [0, 0], aspect: [1.3, 2],
    info: '아주 작고 돋음이 매우 높다 · 흑운모 속에서 둘레에 어두운 다색성 달무리를 만든다',
  },
  iddingsite: {
    name: '이딩사이트(감람석 변질)', n: 1.75, dn: 0.04, pplA: '#7c3416', pplB: '#b9602b', ext: [0, 0], aspect: [1, 1],
    info: '감람석 가장자리·금을 따라 생긴 적갈색 변질 광물',
  },
  glassPale: {
    name: '화산 유리', n: 1.495, iso: true, pplA: '#eeebe3', pplB: '#eeebe3', aspect: [1, 1],
    info: '결정이 되지 못한 유리 · 등방성(직교니콜에서 검다) · 흐름 줄무늬',
  },
  glassGray: {
    name: '화산 유리', n: 1.52, iso: true, pplA: '#bdb3a1', pplB: '#bdb3a1', aspect: [1, 1],
    info: '미세한 자철석 먼지가 섞인 유리 · 등방성(직교니콜에서 검다)',
  },
  glassBrown: {
    name: '화산 유리', n: 1.58, iso: true, pplA: '#8f6a3e', pplB: '#8f6a3e', aspect: [1, 1],
    info: '철이 많은 현무암질 갈색 유리 · 등방성(직교니콜에서 검다)',
  },
  clay: {
    name: '점토 광물', n: 1.57, dn: 0.014, pplA: '#a8845c', pplB: '#cdb690', ext: [0, 0], aspect: [1, 1],
    info: '아주 작은 판상 알갱이의 집합 · 갈색 · 결이 나란하면 한꺼번에 소광',
  },
  sericite: {
    name: '견운모', n: 1.58, dn: 0.036, pplA: '#eeece2', pplB: '#f4f2ea', ext: [0, 0], aspect: [1, 1],
    info: '아주 작은 백운모 · 한 방향으로 배열하면 비단 광택(천매암)',
  },
  ironox: {
    name: '산화철', n: 2.0, iso: true, pplA: '#6e2c10', pplB: '#6e2c10', aspect: [1, 1],
    info: '알갱이를 붙인 적갈색 산화철 시멘트',
  },
  epoxy: {
    name: '빈 구멍(수지)', n: 1.54, iso: true, pplA: '#f8f8f6', pplB: '#f8f8f6', aspect: [1, 1],
    info: '기공에 들어간 봉입 수지 · 등방성',
  },
};

export const MINERAL_KEYS = Object.keys(MINERALS);
export const MINERAL_INDEX = Object.fromEntries(MINERAL_KEYS.map((k, i) => [k, i]));
