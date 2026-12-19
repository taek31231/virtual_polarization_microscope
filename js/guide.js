// 단계별 할 일 목록. 준비 → 관찰 → 정리 순서로 진행한다.
import { S, lit, inFocus, objective } from './state.js';

export const PHASES = {
  prepare: {
    title: '준비하기', badge: '#8a5a12',
    steps: [
      { k: 'cover', label: '먼지 덮개 벗기기', done: () => !S.cover },
      { k: 'plug', label: '전원선을 콘센트에 꽂기', done: () => S.plugged },
      { k: 'dimLow', label: '밝기 다이얼을 가장 낮게', done: () => S.dim === 0 && !S.power },
      { k: 'power', label: '전원 켜기', done: () => lit() },
      { k: 'box', label: '박편 보관함 열기', done: () => S.boxOpen },
      { k: 'slide', label: '박편을 재물대에 올리기', done: () => S.onStage !== null },
    ],
  },
  observe: {
    title: '관찰하기', badge: '#283b8f',
    steps: [
      { k: 'enter', label: '현미경을 눌러 들여다보기', done: () => S.scene === 'scope' },
      { k: 'focus4', label: '4×에서 초점 맞추기', done: () => S.obj === 0 && inFocus() && lit() && S.onStage !== null && !S.broken },
      { k: 'pleo', label: '개방니콜에서 회전대 돌려 보기', done: () => S.rotPPL >= 90 },
      { k: 'xpl', label: '분석기 넣기 (직교니콜)', done: () => S.analyzer },
      { k: 'ext', label: '직교니콜에서 돌려 소광 찾기', done: () => S.rotXPL >= 90 },
      { k: 'high', label: '40×에서 미동나사로 초점 맞추기', done: () => objective().mag === 40 && inFocus() && !S.broken },
      { k: 'snap', label: '관찰 과제를 하나 이상 해결하기 (🎯 과제)', done: () => Object.keys(S.tasksDone).length > 0 },
    ],
  },
  cleanup: {
    title: '정리하기', badge: '#2e6b4f', live: true,
    steps: [
      { k: 'low', label: '대물렌즈를 4×로 돌리기', done: () => S.obj === 0 },
      { k: 'lower', label: '재물대를 내리기', done: () => S.h <= 50 },
      { k: 'anaOut', label: '분석기 빼기', done: () => !S.analyzer },
      { k: 'stored', label: '박편을 보관함에 넣기', done: () => S.onStage === null && S.held === null },
      { k: 'dim', label: '밝기 다이얼을 가장 낮게', done: () => S.dim === 0 },
      { k: 'off', label: '전원 끄기', done: () => !S.power },
      { k: 'unplug', label: '플러그 뽑기', done: () => !S.plugged },
      { k: 'coverOn', label: '먼지 덮개 씌우기', done: () => S.cover },
    ],
  },
  done: { title: '완료', badge: '#2e6b4f', steps: [] },
};

// 준비·관찰 단계는 한 번 한 일은 계속 체크된 채로 둔다.
export function stepStates() {
  const ph = PHASES[S.phase];
  return ph.steps.map(st => {
    const key = S.phase + ':' + st.k;
    let d = st.done();
    if (!ph.live) { if (d) S.did[key] = true; d = !!S.did[key]; }
    return { ...st, done: d };
  });
}

export function nextStep() {
  return stepStates().find(s => !s.done) || null;
}
