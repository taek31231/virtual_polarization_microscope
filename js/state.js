// 앱 전체가 함께 쓰는 상태. 바꾼 뒤에는 update() 를 불러 화면을 다시 그린다.
import { WORLD } from './thin-sections.js';

// 대물렌즈: 배율, 띠 색, 초점이 맞는 재물대 높이, 렌즈와 박편이 닿는 높이, 초점 심도
export const OBJECTIVES = [
  { mag: 4, color: '#d23c3c', focus: 70.0, contact: 100, dof: 3.0 },
  { mag: 10, color: '#e0b52a', focus: 70.2, contact: 86, dof: 1.2 },
  { mag: 40, color: '#2e6fd0', focus: 70.4, contact: 72.4, dof: 0.35 },
];
export const H_MIN = 25, H_MAX = 95, H_START = 40;
export const COARSE = 2.5, FINE = 0.1;
export const LIGHT = [0.22, 0.55, 0.82, 1.0]; // 밝기 다이얼 단계별 빛 세기

export function freshState() {
  return {
    phase: 'prepare',        // prepare → observe → cleanup → done
    scene: 'lab',            // lab | scope
    cover: true, plugged: false, power: false, dim: 3,
    boxOpen: false, held: null, onStage: null, smudge: false, broken: false,
    slotsEmpty: [],          // 보관함에서 빠진 칸
    obj: 0, h: H_START, rot: 0, analyzer: false, pan: { x: WORLD / 2, y: WORLD / 2 },
    did: {},                 // 관찰 과제 달성 기록
    rotPPL: 0, rotXPL: 0,    // 개방/직교니콜에서 돌린 누적 각도
    snaps: 0,                // 이번 실습에서 찍은 사진 수
    tasksDone: {},           // 해결한 관찰 과제 { '암석id:과제id': true }
  };
}

export const S = freshState();
const listeners = [];
export function onUpdate(fn) { listeners.push(fn); }
export function update() { for (const fn of listeners) fn(S); }
export function resetState() { Object.assign(S, freshState()); update(); }

export const lit = () => S.plugged && S.power;
export const objective = () => OBJECTIVES[S.obj];
export const focusError = () => Math.abs(S.h - objective().focus) / objective().dof;
export const inFocus = () => focusError() < 0.5;
export const gapMM = () => Math.max(0, (objective().contact - S.h) * 0.25);
