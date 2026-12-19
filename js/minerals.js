// 광물 광학 성질 (고등학교 수준으로 단순화).
//  dn        : 최대 복굴절 (n_e - n_o 의 절댓값)
//  iso       : 등방성 (직교니콜에서 항상 검다)
//  opaque    : 불투명 (개방·직교 모두 검다)
//  pplA/pplB : 개방니콜 색. A 는 광물의 길이(벽개) 방향이 편광기와 나란할 때, B 는 수직일 때.
//              둘이 다르면 회전대를 돌릴 때 색이 바뀐다 (다색성).
//  relief    : 0~1, 굴절률 차이로 생기는 윤곽·표면 거칠기 (돋음)
//  twin      : 'poly' 집편쌍정(줄무늬), 'simple' 단순쌍정(두 쪽), null
//  cleavage  : 벽개 선이 보임
//  fracture  : 불규칙한 깨짐 선이 보임
//  turbid    : 풍화로 뿌옇게 보임 (정장석)
//  twinkle   : 회전할 때 돋음이 바뀜 (방해석의 반짝임)
export const MINERALS = {
  quartz:      { name: '석영',     dn: 0.009, pplA: '#f6f5f1', pplB: '#f6f5f1', relief: 0.05 },
  plagioclase: { name: '사장석',   dn: 0.009, pplA: '#f3f2ee', pplB: '#f3f2ee', relief: 0.06, twin: 'poly' },
  kfeldspar:   { name: '정장석',   dn: 0.007, pplA: '#e9e3d9', pplB: '#e9e3d9', relief: 0.06, twin: 'simple', turbid: true },
  biotite:     { name: '흑운모',   dn: 0.045, pplA: '#4a2a12', pplB: '#d9c27e', relief: 0.30, cleavage: true },
  muscovite:   { name: '백운모',   dn: 0.038, pplA: '#f4f3ee', pplB: '#f4f3ee', relief: 0.25, cleavage: true },
  hornblende:  { name: '각섬석',   dn: 0.022, pplA: '#3c5e2f', pplB: '#bfc27c', relief: 0.40, cleavage: true },
  augite:      { name: '휘석',     dn: 0.024, pplA: '#d8ccb0', pplB: '#cfd2b4', relief: 0.55, cleavage: true },
  olivine:     { name: '감람석',   dn: 0.036, pplA: '#eef2e0', pplB: '#eef2e0', relief: 0.60, fracture: true },
  calcite:     { name: '방해석',   dn: 0.172, pplA: '#f4f1ea', pplB: '#f4f1ea', relief: 0.10, twin: 'poly', twinkle: true, cleavage: true },
  garnet:      { name: '석류석',   iso: true, pplA: '#ecc9c2', pplB: '#ecc9c2', relief: 0.75, fracture: true },
  glass:       { name: '화산 유리', iso: true, pplA: '#b49a74', pplB: '#b49a74', relief: 0.05 },
  magnetite:   { name: '자철석',   opaque: true, pplA: '#0b0b0b', pplB: '#0b0b0b', relief: 0 },
};
