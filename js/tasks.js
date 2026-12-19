// 암석별 관찰 과제. 선생님이 과제를 고치거나 더할 때는 이 파일의 TASKS 만 바꾸면 된다.
//
// 학생이 십자선 가운데에 대상을 놓고 「사진 찍기」를 누르면, 그 사진이 아래 조건을 모두 만족할 때 과제가 해결된다.
// (초점이 맞아야 하고, 십자선 가운데가 박편 안이어야 한다)
//
//  text   과제 문장
//  hint   막혔을 때 보여 줄 도움말
//  need   조건
//    mineral : 광물 (minerals.js 의 키, 여러 개면 배열)
//    kind    : 알갱이 종류. 'matrix'(바탕), 'micro'(바탕의 미정), 'shard'(유리 조각),
//              'spherulite'(구과), 'pumice'(부석), 'chert'(처트), 'quartzite'(규암 자갈), 'graniteClast'(화강암 자갈)
//    big     : true 면 큰 결정(반정·자갈·조각)이어야 함
//    nicol   : 'PPL'(개방니콜) | 'XPL'(직교니콜)
//    minMag  : 대물렌즈 최소 배율 (4, 10, 40)
//    state   : 'ext'      직교니콜에서 소광(어두워진) 순간
//              'bright'   직교니콜에서 가장 밝은 위치(소광에서 45° 근처)
//              'pleoDark' 개방니콜에서 다색성 색이 가장 진할 때
export const TASKS = {
  granite: [
    { id: 'bt', text: '흑운모가 가장 진한 갈색일 때 개방니콜로 찍기',
      hint: '갈색 판 모양 광물을 십자선에 두고 회전대를 돌려 보세요. 벽개 줄이 좌우(하부 편광판 방향)와 나란할 때 가장 진해요 — 다색성.',
      need: { mineral: 'biotite', nicol: 'PPL', state: 'pleoDark' } },
    { id: 'pl', text: '흑백 줄무늬 쌍정이 있는 사장석을 직교니콜로 찍기',
      hint: '직교니콜에서 얼룩말처럼 가는 줄무늬가 있는 회색 알갱이를 찾아요 (집편쌍정).',
      need: { mineral: 'plagioclase', nicol: 'XPL' } },
    { id: 'qz', text: '석영이 소광되는 순간을 직교니콜로 찍기',
      hint: '쌍정·벽개가 없는 맑은 회색 알갱이를 돌려 보세요. 한꺼번에 까매지지 않고 어두운 띠가 쓸고 지나가요 — 파동소광.',
      need: { mineral: 'quartz', nicol: 'XPL', state: 'ext' } },
    { id: 'mc', text: '격자(타탄) 쌍정이 보이는 미사장석을 10× 이상에서 찍기',
      hint: '4×에서는 얼룩덜룩한 회색으로만 보여요. 10×로 바꾸면 두 방향 줄무늬가 엇갈린 격자가 보여요.',
      need: { mineral: 'microcline', nicol: 'XPL', minMag: 10 } },
  ],
  diorite: [
    { id: 'hb', text: '각섬석이 가장 짙은 녹색일 때 개방니콜로 찍기',
      hint: '녹색 광물을 십자선에 두고 돌려 보세요. 짙은 녹색 ↔ 황갈색으로 바뀌어요 — 다색성.',
      need: { mineral: 'hornblende', nicol: 'PPL', state: 'pleoDark' } },
    { id: 'hbx', text: '각섬석이 소광되는 순간을 직교니콜로 찍기 (사소광)',
      hint: '소광될 때 각섬석의 길이·벽개 방향이 십자선과 나란하지 않고 비스듬해요. 이것이 사소광이에요. 그때 회전대 각을 기록지에 적어 두세요.',
      need: { mineral: 'hornblende', nicol: 'XPL', state: 'ext' } },
    { id: 'zn', text: '누대 구조가 보이는 사장석을 10× 이상 직교니콜로 찍기',
      hint: '사장석을 천천히 돌리면 가운데와 가장자리가 차례로 어두워지는 고리 모양 띠가 보여요.',
      need: { mineral: 'plagioclase', nicol: 'XPL', minMag: 10 } },
  ],
  gabbro: [
    { id: 'au', text: '보통휘석의 2차 간섭색이 가장 밝을 때 찍기',
      hint: '개방니콜에서 거의 무색이지만 돋음이 높은 알갱이예요. 직교니콜에서 파랑·노랑·주황의 2차 간섭색이 보여요.',
      need: { mineral: 'augite', nicol: 'XPL', state: 'bright' } },
    { id: 'pl', text: '길쭉한 사장석의 쌍정을 직교니콜로 찍기',
      hint: '반려암의 사장석은 길쭉한 막대 모양이고 줄무늬 쌍정이 뚜렷해요.',
      need: { mineral: 'plagioclase', nicol: 'XPL' } },
    { id: 'ol', text: '금이 많이 간 감람석을 개방니콜로 찍기',
      hint: '무색이고 돋음이 높으며 불규칙한 금(깨짐)이 많은 알갱이예요.',
      need: { mineral: 'olivine', nicol: 'PPL' } },
  ],
  rhyolite: [
    { id: 'sp', text: '구과(둥근 방사상 결정)의 검은 십자를 직교니콜로 찍기',
      hint: '작고 둥근 알갱이 안에 검은 십자가 있어요. 회전대를 돌려도 십자는 제자리에 있어요.',
      need: { kind: 'spherulite', nicol: 'XPL' } },
    { id: 'qz', text: '석영 반정을 직교니콜로 찍기',
      hint: '바탕보다 훨씬 큰 맑은 결정이에요. 가장자리가 녹아 들어간(만입) 것도 있어요.',
      need: { mineral: 'quartz', big: true, nicol: 'XPL' } },
    { id: 'fl', text: '흐름 줄무늬가 있는 바탕을 개방니콜로 찍기',
      hint: '큰 결정이 없는 곳에서 바탕의 줄무늬가 물결처럼 흐르는 모습을 찾아요.',
      need: { kind: 'matrix', nicol: 'PPL' } },
  ],
  andesite: [
    { id: 'pl', text: '누대 구조가 있는 사장석 반정을 직교니콜로 찍기',
      hint: '바탕 속 큰 사장석을 돌려 보면 안쪽부터 바깥쪽으로 고리 모양 띠가 차례로 어두워져요.',
      need: { mineral: 'plagioclase', big: true, nicol: 'XPL' } },
    { id: 'hb', text: '검은 테두리가 있는 각섬석 반정을 개방니콜로 찍기',
      hint: '녹갈색 결정 둘레가 까맣게 변해 있어요 (마그마가 올라오며 반응한 흔적).',
      need: { mineral: 'hornblende', big: true, nicol: 'PPL' } },
    { id: 'mi', text: '바탕의 작은 사장석 막대(미정)를 10× 이상 직교니콜로 찍기',
      hint: '반정 사이 바탕을 10×로 보면 같은 방향으로 흐르듯 늘어선 가는 막대가 보여요.',
      need: { mineral: 'plagioclase', kind: 'micro', nicol: 'XPL', minMag: 10 } },
  ],
  basalt: [
    { id: 'ol', text: '감람석 반정의 화려한 간섭색을 직교니콜로 찍기',
      hint: '금이 간 큰 결정이에요. 소광에서 45° 돌린 가장 밝을 때 2~3차의 화려한 색이 보여요.',
      need: { mineral: 'olivine', nicol: 'XPL', state: 'bright' } },
    { id: 'id', text: '감람석 가장자리·금을 따라 생긴 적갈색 변질(이딩사이트)을 개방니콜로 찍기',
      hint: '감람석 둘레의 적갈색 테두리를 십자선 가운데에 정확히 놓아요. 10×가 편해요.',
      need: { mineral: 'iddingsite', nicol: 'PPL' } },
    { id: 'mi', text: '바탕의 사장석 막대를 10× 이상 직교니콜로 찍기',
      hint: '반정 사이 바탕을 10×로 보면 회색 막대들이 얼기설기 엇갈려 있어요. 막대 하나에 십자선을 맞춰요.',
      need: { mineral: 'plagioclase', kind: 'micro', nicol: 'XPL', minMag: 10 } },
  ],
  mudstone: [
    { id: 'ex', text: '층이 편광판과 나란해 시야 전체가 어두워질 때 직교니콜로 찍기',
      hint: '점토 알갱이가 모두 같은 방향으로 누워 있어서, 회전대를 돌리면 시야 전체가 함께 밝아졌다 어두워져요.',
      need: { kind: 'matrix', nicol: 'XPL', state: 'ext' } },
    { id: 'si', text: '실트 크기 석영 알갱이를 40×에서 찍기',
      hint: '40×로 바꾸면 갈색 점토 사이에 작고 모난 무색 알갱이가 보여요. 40×에서는 미동나사로만 초점을 맞춰요.',
      need: { mineral: 'quartz', minMag: 40 } },
  ],
  sandstone: [
    { id: 'qz', text: '둥근 석영 모래 알갱이를 직교니콜로 찍기',
      hint: '대부분의 알갱이가 석영이에요. 1차 회색~흰색이고 쌍정이 없어요.',
      need: { mineral: 'quartz', kind: 'quartz', nicol: 'XPL' } },
    { id: 'cc', text: '알갱이 사이를 채운 방해석 시멘트를 직교니콜로 찍기',
      hint: '알갱이 사이 공간 중 연분홍·연두빛의 고차 백색이 보이는 곳이에요.',
      need: { mineral: 'calcite', nicol: 'XPL' } },
    { id: 'ch', text: '처트 암편을 10× 이상 직교니콜로 찍기',
      hint: '아주 작은 알갱이가 모인 점박이 모양 알갱이예요. 4×에서는 모래알처럼 보여요.',
      need: { kind: 'chert', nicol: 'XPL', minMag: 10 } },
  ],
  conglomerate: [
    { id: 'qt', text: '규암 자갈을 직교니콜로 찍기',
      hint: '큰 자갈 안이 석영 알갱이 여러 개로 이루어져 있어요.',
      need: { kind: 'quartzite', nicol: 'XPL' } },
    { id: 'gr', text: '화강암 자갈을 직교니콜로 찍기',
      hint: '큰 자갈 안에 석영·장석·흑운모가 섞여 있어요.',
      need: { kind: 'graniteClast', nicol: 'XPL' } },
    { id: 'ch', text: '처트(자갈이나 모래)를 10× 이상 직교니콜로 찍기',
      hint: '아주 작은 석영이 모인 점박이 모양이에요.',
      need: { kind: 'chert', nicol: 'XPL', minMag: 10 } },
  ],
  tuff: [
    { id: 'sh', text: '거품 벽 유리 조각(Y자·초승달 모양)을 10× 이상 개방니콜로 찍기',
      hint: '터진 화산 거품의 벽이 깨진 조각이에요. 맑고 가늘며 Y자나 초승달 모양이에요. 직교니콜에서는 검어요.',
      need: { kind: 'shard', nicol: 'PPL', minMag: 10 } },
    { id: 'qz', text: '모나게 깨진 석영 결정 조각을 직교니콜로 찍기',
      hint: '폭발하며 깨져서 각진 모양이에요.',
      need: { mineral: 'quartz', big: true, nicol: 'XPL' } },
    { id: 'pm', text: '구멍이 많은 부석 조각을 개방니콜로 찍기',
      hint: '둥근 조각 안에 길쭉한 구멍(거품)이 가득해요.',
      need: { kind: 'pumice', nicol: 'PPL' } },
  ],
  limestone: [
    { id: 'hw', text: '방해석의 고차 백색 간섭색을 직교니콜로 찍기',
      hint: '방해석은 복굴절이 매우 커서 연분홍·연두가 섞인 흰빛으로 보여요. 가장 밝을 때 찍어요.',
      need: { mineral: 'calcite', nicol: 'XPL', state: 'bright' } },
    { id: 'cl', text: '방해석의 마름모 벽개를 10× 이상 개방니콜로 찍기',
      hint: '비스듬히 엇갈린 두 방향의 벽개 선이 보여요. 회전대를 돌리면 돋음이 바뀌며 반짝여요.',
      need: { mineral: 'calcite', nicol: 'PPL', minMag: 10 } },
  ],
  phyllite: [
    { id: 'ex', text: '엽리가 편광판과 나란해 어두워질 때 직교니콜로 찍기',
      hint: '아주 작은 견운모가 모두 같은 방향이라 함께 소광해요. 회전대를 천천히 돌려 보세요.',
      need: { kind: 'matrix', nicol: 'XPL', state: 'ext' } },
    { id: 'br', text: '엽리가 45° 기울어 가장 밝을 때 직교니콜로 찍기',
      hint: '어두워진 위치에서 45° 더 돌리면 가장 밝아져요.',
      need: { kind: 'matrix', nicol: 'XPL', state: 'bright' } },
    { id: 'chl', text: '연두색 녹니석 띠를 10× 이상 개방니콜로 찍기',
      hint: '엽리를 따라 가늘게 이어지는 연두색 띠예요.',
      need: { mineral: 'chlorite', nicol: 'PPL', minMag: 10 } },
  ],
  schist: [
    { id: 'ms', text: '백운모의 화려한 간섭색을 직교니콜로 찍기',
      hint: '개방니콜에서 무색인 길쭉한 판이 직교니콜에서는 2~3차의 화려한 색이에요. 직소광도 확인해 보세요.',
      need: { mineral: 'muscovite', nicol: 'XPL', state: 'bright' } },
    { id: 'gt', text: '석류석이 직교니콜에서 검게 보이는 모습 찍기',
      hint: '개방니콜에서 연분홍이고 돋음이 매우 높은 큰 결정이에요. 등방성이라 직교니콜에서는 늘 검어요.',
      need: { mineral: 'garnet', nicol: 'XPL' } },
    { id: 'bt', text: '흑운모가 가장 진한 갈색일 때 개방니콜로 찍기',
      hint: '엽리 방향이 좌우와 나란할 때 흑운모가 가장 진해져요.',
      need: { mineral: 'biotite', nicol: 'PPL', state: 'pleoDark' } },
  ],
  gneiss: [
    { id: 'bt', text: '어두운 띠의 흑운모를 개방니콜로 찍기',
      hint: '갈색·녹색 광물이 모인 띠와 흰 띠가 번갈아 나타나요.',
      need: { mineral: 'biotite', nicol: 'PPL' } },
    { id: 'qz', text: '석영이 소광되는 순간을 직교니콜로 찍기 (파동소광)',
      hint: '변형을 받은 석영이라 돌리면 어두운 띠가 알갱이를 쓸고 지나가요.',
      need: { mineral: 'quartz', nicol: 'XPL', state: 'ext' } },
    { id: 'gt', text: '석류석을 개방니콜로 찍기',
      hint: '연분홍이고 돋음이 매우 높은 둥근 결정이에요.',
      need: { mineral: 'garnet', nicol: 'PPL' } },
  ],
};

export const tasksFor = rockId => TASKS[rockId] || [];

// ctx: { key(광물), kind, big, s(복굴절 정도 0~1), phi(진동 방향, 박편 좌표), fol(바탕의 결 방향), rot(라디안), xpl, mag, focus, inside }
export function check(task, ctx) {
  const n = task.need;
  if (!ctx.focus || !ctx.inside) return false;
  if (n.nicol && (n.nicol === 'XPL') !== ctx.xpl) return false;
  if (n.minMag && ctx.mag < n.minMag) return false;
  if (n.mineral && !(Array.isArray(n.mineral) ? n.mineral.includes(ctx.key) : n.mineral === ctx.key)) return false;
  if (n.kind && n.kind !== ctx.kind) return false;
  if (n.big && !ctx.big) return false;
  if (n.state) {
    // 바탕은 작은 알갱이들의 평균 방향(결)을 쓴다
    const a = (ctx.kind === 'matrix' ? ctx.fol : ctx.phi) + ctx.rot;
    const c2 = Math.cos(a) ** 2, k = 4 * c2 * (1 - c2); // sin²2φ
    if (n.state === 'ext' && k > 0.1) return false;
    // 가장 밝은 위치라도 광축에 가깝게 잘린 단면(간섭색이 낮은 회색)은 인정하지 않는다
    if (n.state === 'bright' && (k < 0.75 || ctx.s < 0.25)) return false;
    if (n.state === 'pleoDark' && c2 < 0.85) return false;
  }
  return true;
}
