// 앱 시작: 장면 두 개를 만들고, 상태가 바뀔 때마다 화면·할 일·단계를 맞춘다.
import { S, update, onUpdate, resetState } from './state.js';
import { initLab } from './lab-scene.js';
import { initScope } from './scope-scene.js';
import { phoneDock } from './phone.js';
import { PHASES, stepStates, nextStep } from './guide.js';
import { say, once, okToast, banner, openReview, resetFeedback } from './feedback.js';
import { initNotebook, openNotebook } from './notebook.js';

const $ = id => document.getElementById(id);

const lab = initLab($('labScene'), { goScope: () => go('scope') });
const scope = initScope($('scopeScene'));
// 휴대폰: 할 일·상태·과제·사진 버튼을 그림 아래로 (장면에 따라 CSS 가 보이고 숨긴다)
phoneDock(['#hud', '.viewTools', '#status', '#taskPanel']);

function go(scene) {
  S.scene = scene;
  $('labScene').hidden = scene !== 'lab';
  $('scopeScene').hidden = scene !== 'scope';
  $('tabLab').classList.toggle('on', scene === 'lab');
  $('tabScope').classList.toggle('on', scene === 'scope');
  if (scene === 'scope') scope.onEnter();
  update();
}

function renderGuide() {
  const ph = PHASES[S.phase];
  const steps = stepStates();
  const next = steps.find(s => !s.done);
  for (const el of [$('phaseBadge'), $('hudBadge')]) { el.textContent = ph.title; el.style.background = ph.badge; }
  $('nowText').textContent = S.phase === 'done' ? '모든 과정을 마쳤어요. 돌아보기를 확인하세요.'
    : next ? '지금 할 일: ' + next.label
    : S.phase === 'observe' ? '관찰 과제 완료! 더 둘러본 뒤 「관찰 끝내고 정리하기」를 누르세요.' : '';
  $('hudTitle').textContent = S.phase === 'done' ? '실험 완료' : S.phase === 'observe' ? '현미경으로 할 일' : '실험대에서 할 일';
  const ol = $('steps');
  ol.innerHTML = '';
  steps.forEach((s, i) => {
    const li = document.createElement('li');
    li.textContent = (s.done ? '✔ ' : `${i + 1}. `) + s.label;
    if (s.done) li.className = 'done';
    else if (s === next) li.className = 'now';
    ol.appendChild(li);
  });
  $('hudGo').hidden = !(S.phase === 'observe');
  $('btnCleanup').hidden = S.phase !== 'observe';
}

let busy = false;
function advance() {
  if (busy) return;
  const steps = stepStates();
  const all = steps.length > 0 && steps.every(s => s.done);
  if (S.phase === 'prepare' && all) {
    S.phase = 'observe';
    okToast('준비 끝! 현미경을 눌러 관찰을 시작하세요.');
  } else if (S.phase === 'observe' && all) {
    once('observeDone');
  } else if (S.phase === 'cleanup' && all) {
    S.phase = 'done';
    say('allDone');
    setTimeout(openReview, 900);
  } else return;
  busy = true; update(); busy = false;
}

onUpdate(() => {
  lab.render();
  scope.render();
  renderGuide();
  const broken = S.broken && (S.onStage !== null || S.held !== null);
  banner(broken ? '⛔ 박편이 깨져 관찰할 수 없어요. 실험대에서 깨진 박편을 보관함에 넣으면 새 박편으로 바꿔 줘요.' : null);
  $('stage').classList.toggle('has-banner', broken);
  advance();
});

$('tabLab').onclick = () => go('lab');
$('tabScope').onclick = () => {
  if (S.cover) { say('coverFirst'); return; }
  go('scope');
};
$('hudGo').onclick = () => $('tabScope').onclick();
$('btnCleanup').onclick = () => { S.phase = 'cleanup'; okToast('이제 정리할 차례예요. 할 일 목록을 따라 해 보세요.'); update(); };
$('btnReview').onclick = openReview;
$('btnBook').onclick = openNotebook;
initNotebook();
$('btnHelp').onclick = () => $('help').showModal();
$('helpClose').onclick = () => $('help').close();
$('reviewClose').onclick = () => $('review').close();
const restart = () => { $('review').close(); resetFeedback(); resetState(); go('lab'); };
$('btnRestart').onclick = () => { if (confirm('처음부터 다시 시작할까요? 조작 기록이 지워져요. (관찰 기록지는 그대로 남아요)')) restart(); };
$('reviewRestart').onclick = restart;

go('lab');
