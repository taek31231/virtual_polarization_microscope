// 경고·안내 문구 모음. 선생님이 문구를 고치거나 새 항목을 더할 때는 이 파일만 바꾸면 된다.
//  level: danger(장비 파손) · warn(절차 오류) · tip(관찰 도움) · ok(잘함)
//  text : 일어난 일          fix: 돌아보기 화면에 함께 보여 줄 해결 방법
//  {rock} 자리에는 박편 이름이 들어간다.
export const MESSAGES = {
  // --- 실험대: 준비 ---
  coverPower:   { level: 'warn', text: '먼지 덮개를 씌운 채 전원을 켜려고 했어요. 덮개 안에 열이 갇힐 수 있어요.', fix: '덮개를 먼저 벗기고 전원을 켜세요.' },
  noPlug:       { level: 'tip',  text: '스위치를 눌렀는데 불이 들어오지 않아요. 전원선이 콘센트에 꽂혀 있나요?' },
  brightOn:     { level: 'warn', text: '밝기 다이얼을 높인 채 전원을 켰어요. 전구가 상하고 눈이 부실 수 있어요.', fix: '다이얼을 가장 낮게 돌린 뒤 켜고, 천천히 밝게 하세요.' },
  brightOff:    { level: 'warn', text: '밝기를 줄이지 않고 전원을 껐어요.', fix: '끄기 전에 밝기 다이얼을 가장 낮게 돌려 두세요.' },
  unplugOn:     { level: 'warn', text: '전원이 켜진 채 플러그를 뽑으려고 했어요.', fix: '밝기를 줄이고 스위치를 끈 다음 플러그를 뽑으세요.' },
  fingerprint:  { level: 'warn', text: '박편 가운데를 손가락으로 집어서 덮개 유리에 지문이 묻었어요. 현미경으로 보면 얼룩이 보여요.', fix: '박편은 양쪽 가장자리를 잡고, 묻었다면 렌즈 닦는 종이로 닦으세요.' },
  smudgeOnStage:{ level: 'warn', text: '지문이 묻은 채 박편을 올렸어요. 관찰 화면에 얼룩이 보일 거예요.', fix: '렌즈 닦는 종이로 닦은 뒤 올리세요.' },
  smudgeStored: { level: 'warn', text: '{rock} 박편을 지문이 묻은 채로 보관함에 넣었어요.', fix: '다음 사람을 위해 닦아서 넣으세요.' },
  stageBusy:    { level: 'tip',  text: '재물대에 이미 박편이 있어요. 먼저 그 박편을 내려놓으세요.' },
  coverFirst:   { level: 'tip',  text: '먼지 덮개부터 벗기세요.' },
  needSlide:    { level: 'tip',  text: '재물대에 올릴 박편을 먼저 보관함에서 꺼내세요.' },
  lensPaperTip: { level: 'tip',  text: '렌즈 닦는 종이는 렌즈나 박편을 닦을 때 써요. 휴지는 흠집을 낼 수 있어요.' },
  loupeTip:     { level: 'tip',  text: '박편을 들고 돋보기를 누르면 맨눈 관찰을 할 수 있어요.' },
  loupeLook:    { level: 'tip',  text: '돋보기로 본 {rock} 박편: {about}' },
  sheetTip:     { level: 'tip',  text: '관찰 기록지: 개방니콜과 직교니콜에서 본 모습을 나란히 그려요. (준비 중)' },
  tooBright:    { level: 'tip',  text: '너무 밝으면 눈이 부셔요. 관찰할 때는 알맞게 조절하세요.' },

  // --- 현미경 조작 ---
  coarseHigh:   { level: 'warn', text: '고배율(40×)에서 조동나사를 돌렸어요. 조금만 움직여도 대물렌즈가 박편에 닿을 수 있어요.', fix: '고배율에서는 미동나사만 쓰세요.' },
  crash:        { level: 'danger', text: '재물대를 너무 올려서 대물렌즈가 박편을 눌렀어요. 덮개 유리에 금이 갔어요.', fix: '옆에서 간격을 보며 재물대를 올리고, 접안렌즈를 볼 때는 재물대를 내리는 쪽으로만 초점을 맞추세요.' },
  crashSwitch:  { level: 'danger', text: '재물대가 높은 채로 대물렌즈를 바꿔서, 긴 렌즈가 박편에 부딪혔어요. 덮개 유리에 금이 갔어요.', fix: '배율을 바꾸기 전에 간격을 확인하세요. 저배율에서 초점을 맞췄다면 그대로 돌려도 안전해요.' },
  zoomUnfocused:{ level: 'warn', text: '초점을 맞추지 않은 채 배율을 높였어요. 고배율에서는 상을 찾기 어려워요.', fix: '저배율에서 초점을 맞추고, 보고 싶은 곳을 가운데에 둔 뒤 배율을 높이세요.' },
  brokenView:   { level: 'tip',  text: '깨진 박편으로는 관찰할 수 없어요. 실험대로 돌아가 박편을 보관함에 넣고 새로 받으세요.' },
  xplFirst:     { level: 'tip',  text: '분석기를 넣었어요(직교니콜). 회전대를 돌려 보세요. 90°마다 어두워지는 알갱이가 있나요?' },
  pplRotate:    { level: 'tip',  text: '개방니콜에서 회전대를 돌리면 색이 바뀌는 광물이 있어요. 흑운모·각섬석을 찾아보세요 (다색성).' },
  tooDark:      { level: 'tip',  text: '시야가 어두워요. 밝기 다이얼을 올려 보세요.' },
  noLight:      { level: 'tip',  text: '빛이 들어오지 않아요. 전원이 켜져 있나요?' },
  noSlide:      { level: 'tip',  text: '재물대에 박편이 없어요. 실험대로 돌아가 박편을 올리세요.' },
  smudgeView:   { level: 'tip',  text: '시야에 갈색 얼룩이 보이나요? 박편에 묻은 지문이에요.' },
  stageMin:     { level: 'tip',  text: '재물대가 가장 낮은 위치예요.' },
  observeDone:  { level: 'ok',   text: '관찰 과제를 모두 했어요! 실험대로 돌아가 정리해 보세요.' },

  // --- 정리 ---
  removeHigh:   { level: 'warn', text: '대물렌즈를 저배율로 돌리지 않고(또는 재물대를 내리지 않고) 박편을 뺐어요. 렌즈에 박편이 걸릴 수 있어요.', fix: '4× 대물렌즈로 돌리고 재물대를 내린 다음 박편을 빼세요.' },
  coverOnPower: { level: 'warn', text: '전원이 켜진 채 덮개를 씌우려고 했어요.', fix: '전원을 끄고 플러그를 뽑은 다음 덮개를 씌우세요.' },
  brokenReturn: { level: 'tip',  text: '깨진 박편은 선생님께 알리고 새 박편으로 받았어요.' },
  allDone:      { level: 'ok',   text: '정리까지 모두 끝났어요. 돌아보기에서 과정을 확인해 보세요.' },
};
