// 실험대 장면 그림 (SVG). 동작은 lab-scene.js 에 있다.
export const LAB_SVG = `
<svg id="labSvg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="실험대">
  <defs>
    <pattern id="tiles" width="80" height="40" patternUnits="userSpaceOnUse">
      <rect width="80" height="40" fill="#f3f4f6"/>
      <path d="M0 0.5H80 M0 20.5H80 M40.5 0V20 M0.5 20V40" stroke="#dde1e6" stroke-width="1.5"/>
    </pattern>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#cfeef2"/><stop offset="1" stop-color="#a9dbe2"/>
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c9ced6"/><stop offset="1" stop-color="#9aa2ad"/>
    </linearGradient>
    <linearGradient id="benchTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a4350"/><stop offset="1" stop-color="#262d36"/>
    </linearGradient>
    <linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f1f3f5"/><stop offset="1" stop-color="#fbfcfd"/>
    </linearGradient>
    <linearGradient id="cab" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c3c8cf"/><stop offset="1" stop-color="#aab0b8"/>
    </linearGradient>
    <linearGradient id="cream" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f6f1e6"/><stop offset="1" stop-color="#ddd4c2"/>
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b9824f"/><stop offset="1" stop-color="#8e5d34"/>
    </linearGradient>
    <radialGradient id="lampGlow">
      <stop offset="0" stop-color="#fff7c2" stop-opacity="1"/>
      <stop offset=".5" stop-color="#ffe680" stop-opacity=".55"/>
      <stop offset="1" stop-color="#ffe680" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="coverGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#eaf4fb" stop-opacity=".92"/>
      <stop offset="1" stop-color="#c7dcec" stop-opacity=".92"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".25"/>
    </filter>
  </defs>

  <!-- ===== 지구과학실: 모둠 책상에 앉아 창문 쪽을 바라본 모습 ===== -->
  <!-- 벽 -->
  <rect width="1280" height="420" fill="#ecebe6"/>
  <!-- 나무틀 창문 3칸 (밖은 초록빛 건물) -->
  <g>
    <rect x="-10" y="-10" width="1020" height="280" fill="#a5672f"/>
    <g fill="#8fcbc2">
      <rect x="14" y="0" width="140" height="120"/><rect x="166" y="0" width="140" height="120"/>
      <rect x="350" y="0" width="140" height="120"/><rect x="502" y="0" width="140" height="120"/>
      <rect x="686" y="0" width="140" height="120"/><rect x="838" y="0" width="150" height="120"/>
    </g>
    <g fill="#7ab9b0">
      <rect x="14" y="134" width="140" height="122"/><rect x="166" y="134" width="140" height="122"/>
      <rect x="350" y="134" width="140" height="122"/><rect x="502" y="134" width="140" height="122"/>
      <rect x="686" y="134" width="140" height="122"/><rect x="838" y="134" width="150" height="122"/>
    </g>
    <!-- 창밖 건물 줄무늬 -->
    <g stroke="#a9d8d0" stroke-width="3" opacity=".7">
      <path d="M14 40H306 M14 80H306 M350 40H642 M350 80H642 M686 40H988 M686 80H988"/>
      <path d="M14 176H306 M14 216H306 M350 176H642 M350 216H642 M686 176H988 M686 216H988"/>
    </g>
    <g stroke="#fff" stroke-width="6" opacity=".35" stroke-linecap="round">
      <path d="M40 110 L100 20"/><path d="M380 110 L440 20"/><path d="M716 110 L776 20"/><path d="M60 246 L120 150"/><path d="M528 246 L588 150"/>
    </g>
    <!-- 기둥 -->
    <rect x="312" y="-10" width="32" height="280" fill="#dedcd3"/><rect x="648" y="-10" width="32" height="280" fill="#dedcd3"/>
  </g>
  <!-- 오른쪽 모서리: 앞쪽 벽의 흰 유리 수납장 -->
  <g>
    <polygon points="1000,0 1280,0 1280,420 1000,330" fill="#f2f4f5"/>
    <polygon points="1010,6 1280,-20 1280,190 1010,196" fill="#e3ecef" stroke="#c9d1d6" stroke-width="2"/>
    <g stroke="#c9d1d6" stroke-width="2"><path d="M1100 0 V193 M1190 -8 V191"/></g>
    <polygon points="1010,206 1280,202 1280,420 1010,326" fill="#fafbfb" stroke="#d9dce1" stroke-width="2"/>
    <g stroke="#d9dce1" stroke-width="2"><path d="M1100 205 V357 M1190 203 V390"/></g>
    <g fill="#aab1ba"><rect x="1050" y="250" width="6" height="18"/><rect x="1140" y="250" width="6" height="18"/><rect x="1232" y="250" width="6" height="18"/></g>
  </g>
  <!-- 창가 실험대 (흰 상판) -->
  <rect x="0" y="262" width="1004" height="16" fill="#fbfcfd"/>
  <rect x="0" y="278" width="1004" height="80" fill="#e6e9ed"/>
  <rect x="0" y="276" width="1004" height="3" fill="#d4d8de"/>
  <!-- 개수대 수도꼭지 -->
  <g transform="translate(560 262)"><rect x="-4" y="-34" width="8" height="34" fill="#b9c0c9"/><path d="M0 -34 Q0 -44 18 -44 L22 -40" stroke="#b9c0c9" stroke-width="7" fill="none" stroke-linecap="round"/></g>
  <!-- 안전 표지 (보안경 착용) -->
  <g transform="translate(623 22)">
    <rect width="82" height="82" rx="10" fill="#1a8a46" stroke="#0e5a2d" stroke-width="3"/>
    <rect x="8" y="8" width="66" height="66" rx="6" fill="none" stroke="#fff" stroke-width="2"/>
    <path d="M18 40 q0 -12 12 -12 h22 q12 0 12 12 v4 q0 10 -10 10 h-6 l-4 -6 h-6 l-4 6 h-6 q-10 0 -10 -10z" fill="#fff"/>
    <circle cx="31" cy="42" r="7" fill="#1a8a46"/><circle cx="51" cy="42" r="7" fill="#1a8a46"/>
  </g>
  <g class="label" transform="translate(623 110)"><rect width="82" height="26" rx="13"/><text x="41" y="18" text-anchor="middle" style="font-size:13px">보안경 착용</text></g>

  <!-- 실험 수칙 게시판 -->
  <g transform="translate(1046 32)" filter="url(#shadow)">
    <rect width="200" height="190" rx="6" fill="#c89a62" stroke="#8b6337" stroke-width="4"/>
    <rect x="14" y="14" width="172" height="162" fill="#fffdf6" transform="rotate(-1.5 100 95)"/>
    <circle cx="100" cy="18" r="6" fill="#d33"/>
    <text x="100" y="46" text-anchor="middle" style="font-size:15px;font-weight:700" fill="#1f2933">편광현미경 수칙</text>
    <g style="font-size:12px" fill="#3b4652">
      <text x="26" y="74">① 저배율부터 관찰</text>
      <text x="26" y="98">② 고배율에선 미동나사만</text>
      <text x="26" y="122">③ 박편은 가장자리를</text>
      <text x="26" y="146">④ 밝기 줄이고 전원 끄기</text>
    </g>
  </g>

  <!-- 빨간 암석·화석 표본 액자 (창가 실험대 위) -->
  <g>
    <rect x="40" y="150" width="140" height="114" rx="3" fill="#7a5a3a"/><rect x="46" y="156" width="128" height="102" fill="#b3242c"/>
    <rect x="54" y="164" width="13" height="12" rx="2" fill="#d8c3a5"/>
    <rect x="78" y="164" width="16" height="9" rx="2" fill="#a39486"/>
    <rect x="102" y="164" width="14" height="12" rx="2" fill="#6f665e"/>
    <rect x="126" y="164" width="15" height="13" rx="2" fill="#e5dccb"/>
    <rect x="150" y="164" width="16" height="8" rx="2" fill="#efe7d9"/>
    <rect x="54" y="188" width="16" height="8" rx="2" fill="#efe7d9"/>
    <rect x="78" y="188" width="18" height="11" rx="2" fill="#bfa98a"/>
    <rect x="102" y="188" width="14" height="12" rx="2" fill="#8c8279"/>
    <rect x="126" y="188" width="13" height="9" rx="2" fill="#d8c3a5"/>
    <rect x="150" y="188" width="17" height="11" rx="2" fill="#a39486"/>
    <rect x="54" y="212" width="16" height="14" rx="2" fill="#a39486"/>
    <rect x="78" y="212" width="16" height="11" rx="2" fill="#6f665e"/>
    <rect x="102" y="212" width="15" height="13" rx="2" fill="#e5dccb"/>
    <rect x="126" y="212" width="18" height="9" rx="2" fill="#efe7d9"/>
    <rect x="150" y="212" width="13" height="13" rx="2" fill="#bfa98a"/>
    <rect x="54" y="236" width="13" height="14" rx="2" fill="#bfa98a"/>
    <rect x="78" y="236" width="16" height="11" rx="2" fill="#8c8279"/>
    <rect x="102" y="236" width="17" height="8" rx="2" fill="#d8c3a5"/>
    <rect x="126" y="236" width="17" height="14" rx="2" fill="#a39486"/>
    <rect x="150" y="236" width="12" height="9" rx="2" fill="#6f665e"/>
    <rect x="190" y="150" width="140" height="114" rx="3" fill="#7a5a3a"/><rect x="196" y="156" width="128" height="102" fill="#b3242c"/>
    <rect x="204" y="164" width="18" height="12" rx="2" fill="#d8c3a5"/>
    <rect x="228" y="164" width="12" height="10" rx="2" fill="#a39486"/>
    <rect x="252" y="164" width="18" height="8" rx="2" fill="#6f665e"/>
    <rect x="276" y="164" width="18" height="14" rx="2" fill="#e5dccb"/>
    <rect x="300" y="164" width="14" height="11" rx="2" fill="#efe7d9"/>
    <rect x="204" y="188" width="16" height="13" rx="2" fill="#efe7d9"/>
    <rect x="228" y="188" width="15" height="13" rx="2" fill="#bfa98a"/>
    <rect x="252" y="188" width="18" height="11" rx="2" fill="#8c8279"/>
    <rect x="276" y="188" width="15" height="13" rx="2" fill="#d8c3a5"/>
    <rect x="300" y="188" width="18" height="12" rx="2" fill="#a39486"/>
    <rect x="204" y="212" width="15" height="9" rx="2" fill="#a39486"/>
    <rect x="228" y="212" width="14" height="8" rx="2" fill="#6f665e"/>
    <rect x="252" y="212" width="12" height="9" rx="2" fill="#e5dccb"/>
    <rect x="276" y="212" width="15" height="9" rx="2" fill="#efe7d9"/>
    <rect x="300" y="212" width="14" height="13" rx="2" fill="#bfa98a"/>
    <rect x="204" y="236" width="15" height="14" rx="2" fill="#bfa98a"/>
    <rect x="228" y="236" width="17" height="14" rx="2" fill="#8c8279"/>
    <rect x="252" y="236" width="14" height="11" rx="2" fill="#d8c3a5"/>
    <rect x="276" y="236" width="16" height="14" rx="2" fill="#a39486"/>
    <rect x="300" y="236" width="15" height="12" rx="2" fill="#6f665e"/>
  </g>
  <g class="label" transform="translate(135 272)"><rect width="100" height="24" rx="12"/><text x="50" y="17" text-anchor="middle" style="font-size:13px">암석 표본</text></g>

  <!-- 맞은편 의자 (빈자리, 남색) -->
  <g fill="#2b3a67">
    <g transform="translate(150 0)"><rect x="0" y="296" width="120" height="70" rx="12" fill="#22305a"/><rect x="-6" y="350" width="132" height="40" rx="8"/></g>
    <g transform="translate(560 0)"><rect x="0" y="296" width="120" height="70" rx="12" fill="#22305a"/><rect x="-6" y="350" width="132" height="40" rx="8"/></g>
  </g>

  <!-- ===== 모둠 책상 (흰 상판) ===== -->
  <rect x="0" y="388" width="1280" height="332" fill="url(#deskTop)"/>
  <rect x="0" y="384" width="1280" height="6" fill="#d6dade"/>
  <rect x="0" y="436" width="1280" height="2" fill="#dde1e5"/>
  <!-- 책상 위 콘센트 박스 -->
  <!-- 벽 콘센트 -->
  <g id="outlet" transform="translate(752 372)">
    <path d="M-6 58 L-6 66 L84 66 L84 58 Z" fill="#c9ced6"/>
    <rect width="78" height="58" rx="8" fill="#fbfbfb" stroke="#8d949e" stroke-width="2.5"/>
    <circle cx="39" cy="29" r="19" fill="#eef0f2" stroke="#a6adb6" stroke-width="2"/>
    <circle cx="32" cy="29" r="3.3" fill="#3a3f46"/><circle cx="46" cy="29" r="3.3" fill="#3a3f46"/>
    <circle id="outletRing" cx="39" cy="29" r="30" fill="none" stroke="#ffd34d" stroke-width="4" stroke-dasharray="7 5" opacity="0"/>
  </g>
  <g class="label" transform="translate(752 342)"><rect width="78" height="24" rx="12"/><text x="39" y="17" text-anchor="middle" style="font-size:13px">콘센트</text></g>

  <!-- 관찰 기록지 + 색연필 -->
  <g id="sheet" class="hot" transform="translate(70 446) rotate(-4)">
    <path d="M0 26 L176 22 L190 0 L18 4z" fill="#fffef8" stroke="#b9bcc2" stroke-width="1.5"/>
    <g stroke="#9aa3ae" stroke-width="1"><path d="M26 8 L178 5 M22 14 L176 11"/></g>
    <ellipse cx="70" cy="16" rx="16" ry="5" fill="none" stroke="#6d7783" stroke-width="1.5"/>
    <ellipse cx="124" cy="15" rx="16" ry="5" fill="none" stroke="#6d7783" stroke-width="1.5"/>
    <path class="hl" d="M-6 30 L182 26 L198 -4 L14 0z"/>
  </g>
  <g transform="translate(250 462)">
    <rect x="0" y="0" width="58" height="5" rx="2" fill="#d64545" transform="rotate(-8)"/>
    <rect x="4" y="5" width="58" height="5" rx="2" fill="#2f7bd6" transform="rotate(-3)"/>
    <rect x="2" y="10" width="58" height="5" rx="2" fill="#3aa25a"/>
  </g>
  <g class="label" transform="translate(90 477)"><rect width="104" height="26" rx="13"/><text x="52" y="18" text-anchor="middle">관찰 기록지</text></g>

  <!-- 렌즈 닦는 종이 -->
  <g id="lensPaper" class="hot" transform="translate(318 438)">
    <rect x="0" y="6" width="70" height="28" rx="3" fill="#f7f2fb" stroke="#a79bb8" stroke-width="2"/>
    <rect x="0" y="0" width="70" height="10" rx="3" fill="#c9b6e0" stroke="#a79bb8" stroke-width="2"/>
    <path d="M26 6 q9 -12 18 0" fill="#fff" stroke="#c3b8d0" stroke-width="1.5"/>
    <rect class="hl" x="-6" y="-8" width="82" height="48" rx="6"/>
  </g>
  <g class="label" transform="translate(300 477)"><rect width="110" height="26" rx="13"/><text x="55" y="18" text-anchor="middle">렌즈 닦는 종이</text></g>

  <!-- 돋보기 -->
  <g id="loupe" class="hot" transform="translate(418 438)">
    <rect x="34" y="22" width="44" height="10" rx="5" fill="#2e3440" transform="rotate(18 34 22)"/>
    <circle cx="22" cy="18" r="18" fill="#d8eef5" fill-opacity=".85" stroke="#2e3440" stroke-width="5"/>
    <path d="M12 12 q6 -6 14 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect class="hl" x="-8" y="-8" width="92" height="52" rx="6"/>
  </g>
  <g class="label" transform="translate(420 477)"><rect width="70" height="26" rx="13"/><text x="35" y="18" text-anchor="middle">돋보기</text></g>

  <!-- 박편 보관함 -->
  <g id="slideBox" class="hot">
    <!-- 열린 뚜껑 (뒤) -->
    <g id="lidOpen" opacity="0" class="fade">
      <rect x="500" y="364" width="220" height="62" rx="5" fill="url(#wood)" stroke="#5f3c1e" stroke-width="2.5"/>
      <rect x="512" y="374" width="196" height="44" rx="3" fill="#7c4d2a" opacity=".45"/>
      
    </g>
    <!-- 몸통 -->
    <rect x="500" y="424" width="220" height="50" rx="5" fill="url(#wood)" stroke="#5f3c1e" stroke-width="2.5"/>
    <!-- 박편 칸 (열렸을 때) -->
    <g id="slots" opacity="0" class="fade"></g>
    <!-- 닫힌 뚜껑 -->
    <g id="lidClosed" class="fade">
      <rect x="496" y="414" width="228" height="20" rx="5" fill="#a5703f" stroke="#5f3c1e" stroke-width="2.5"/>
      <rect x="595" y="430" width="30" height="10" rx="2" fill="#c9a34a" stroke="#7a5a1a" stroke-width="1.5"/>
      <rect x="553" y="444" width="114" height="20" rx="3" fill="#fbf3e3" stroke="#8c6a43"/>
      <text id="boxCount" x="610" y="459" text-anchor="middle" style="font-size:12px;font-weight:700" fill="#5f3c1e">박편</text>
    </g>
    <rect id="boxHl" class="hl" x="490" y="404" width="240" height="78" rx="8"/>
  </g>
  <g class="label" transform="translate(560 477)"><rect width="100" height="26" rx="13"/><text x="50" y="18" text-anchor="middle">박편 보관함</text></g>

  <!-- 전원선 -->
  <path id="cord" d="" fill="none" stroke="#2a2e34" stroke-width="5" stroke-linecap="round"/>
  <!-- 플러그 -->
  <g id="plug">
    <rect x="-22" y="-11" width="30" height="22" rx="6" fill="#30353c"/>
    <rect x="-28" y="-8" width="8" height="16" rx="2" fill="#30353c"/>
    <rect x="-38" y="-6" width="12" height="3" rx="1.5" fill="#c6ccd3"/>
    <rect x="-38" y="3" width="12" height="3" rx="1.5" fill="#c6ccd3"/>
    <circle r="30" class="hl" style="stroke-width:3"/>
  </g>

  <!-- ===== 편광현미경 (상자형 받침 · 뒤쪽 기둥 · 앞으로 나온 팔) ===== -->
  <g id="scope" class="hot">
    <path class="hl" d="M838 478 L838 118 L1092 118 L1092 478z" style="pointer-events:none"/>
    <ellipse cx="960" cy="474" rx="128" ry="8" fill="#000" opacity=".25"/>
    <!-- 램프 하우징 (뒤쪽) -->
    <rect x="1046" y="420" width="40" height="44" rx="6" fill="#d9d1c0" stroke="#8d8270" stroke-width="2.5"/>
    <g stroke="#a89c86" stroke-width="2"><path d="M1056 428v28 M1066 428v28 M1076 428v28"/></g>
    <!-- 받침 -->
    <rect x="846" y="430" width="212" height="42" rx="6" fill="url(#cream)" stroke="#8d8270" stroke-width="2.5"/>
    <rect x="852" y="458" width="200" height="6" fill="#3a3f46" opacity=".75"/>
    <ellipse cx="920" cy="431" rx="24" ry="5.5" fill="#4a4f57" stroke="#2b2f35" stroke-width="2"/>
    <ellipse id="lampSpot" cx="920" cy="431" rx="15" ry="3.5" fill="#fff6b0" opacity="0"/>
    <!-- 기둥 -->
    <rect x="992" y="196" width="40" height="236" rx="4" fill="url(#cream)" stroke="#8d8270" stroke-width="2.5"/>
    <!-- 밝기 다이얼 / 스위치 -->
    <g id="dimmer" class="hot">
      <ellipse cx="1012" cy="446" rx="11" ry="11" fill="#3a3f46" stroke="#1e2226" stroke-width="2"/>
      <line id="dimmerNeedle" x1="1012" y1="446" x2="1012" y2="437" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/>
      <circle class="hl" cx="1012" cy="446" r="18"/>
    </g>
    <g id="powerSwitch" class="hot">
      <rect x="1034" y="438" width="18" height="16" rx="3" fill="#2b2f35"/>
      <rect id="rocker" x="1037" y="440" width="12" height="7" rx="2" fill="#c53b3b"/>
      <circle id="powerLed" cx="1043" cy="426" r="3" fill="#5a6068"/>
      <rect class="hl" x="1028" y="414" width="30" height="46" rx="5"/>
    </g>
    <!-- 집광기 · 하부 편광판 -->
    <rect x="906" y="378" width="28" height="18" rx="3" fill="#3a3f46"/>
    <rect x="900" y="396" width="40" height="8" rx="3" fill="#6b7380"/>
    <rect x="902" y="404" width="36" height="8" rx="2" fill="#2b2f35"/>
    <rect x="938" y="392" width="56" height="10" fill="#9a9284"/>
    <!-- 재물대 받침 -->
    <rect x="950" y="352" width="44" height="22" fill="#cfc6b3" stroke="#8d8270" stroke-width="2"/>
    <!-- 조동 · 미동 나사 (기둥 옆, 재물대보다 아래) -->
    <circle cx="1012" cy="392" r="21" fill="#3a3f46" stroke="#1e2226" stroke-width="2"/>
    <g stroke="#5d646d" stroke-width="2"><path d="M1012 373V411 M993 392H1031 M999 379L1025 405 M1025 379L999 405"/></g>
    <circle cx="1012" cy="392" r="10" fill="#5a616b" stroke="#1e2226" stroke-width="2"/>
    <!-- 회전 재물대 -->
    <g id="stageHot" class="hot">
      <ellipse cx="920" cy="366" rx="86" ry="15" fill="#22262b"/>
      <ellipse cx="920" cy="360" rx="86" ry="15" fill="#3a3f46" stroke="#1e2226" stroke-width="2"/>
      <ellipse cx="920" cy="360" rx="78" ry="12" fill="none" stroke="#9aa2ad" stroke-width="1.5" stroke-dasharray="2 5"/>
      <ellipse cx="920" cy="360" rx="14" ry="3.5" fill="#141619"/>
      <ellipse id="stageLight" cx="920" cy="360" rx="14" ry="3.5" fill="#fff6b0" opacity="0"/>
      <path d="M860 356 l30 -3" stroke="#c6ccd3" stroke-width="3" stroke-linecap="round"/>
      <path d="M980 356 l-30 -3" stroke="#c6ccd3" stroke-width="3" stroke-linecap="round"/>
      <g id="stageSlide" opacity="0">
        <path d="M872 362 L964 362 L972 352 L880 352z" fill="#dff1f5" fill-opacity=".9" stroke="#8fb5bf" stroke-width="1.5"/>
        <ellipse id="stageSlideRock" cx="922" cy="357" rx="14" ry="3" fill="#c9b9a5"/>
      </g>
      <ellipse class="hl" cx="920" cy="360" rx="96" ry="24"/>
    </g>
    <!-- 대물렌즈 -->
    <rect x="912" y="296" width="20" height="40" rx="3" fill="#d9dde2" stroke="#6b7380" stroke-width="1.5"/>
    <rect x="912" y="318" width="20" height="5" fill="#d23c3c"/>
    <rect x="888" y="292" width="18" height="34" rx="3" fill="#d9dde2" stroke="#6b7380" stroke-width="1.5" transform="rotate(-24 897 292)"/>
    <rect x="889" y="312" width="16" height="5" fill="#e0b52a" transform="rotate(-24 897 292)"/>
    <rect x="936" y="290" width="16" height="30" rx="3" fill="#d9dde2" stroke="#6b7380" stroke-width="1.5" transform="rotate(30 944 290)"/>
    <rect x="937" y="308" width="14" height="5" fill="#2e6fd0" transform="rotate(30 944 290)"/>
    <!-- 회전판 (리볼버) -->
    <path d="M886 298 L958 298 L950 282 L894 282z" fill="#4a5059" stroke="#22262b" stroke-width="2"/>
    <!-- 중간 경통: 상부 편광판 · 검판 홈 -->
    <rect x="900" y="222" width="44" height="62" fill="url(#cream)" stroke="#8d8270" stroke-width="2.5"/>
    <rect x="884" y="238" width="18" height="12" rx="2" fill="#2b2f35"/>
    <rect x="878" y="240" width="8" height="8" rx="2" fill="#6b7380"/>
    <path d="M908 272 l22 -6" stroke="#2b2f35" stroke-width="4" stroke-linecap="round"/>
    <!-- 팔 -->
    <path d="M894 222 L894 196 Q894 186 904 186 L1032 186 L1032 222z" fill="url(#cream)" stroke="#8d8270" stroke-width="2.5"/>
    <!-- 머리 · 접안렌즈 (기울어진 쌍안) -->
    <path d="M900 186 L950 186 L944 164 L906 164z" fill="#e8e1d2" stroke="#8d8270" stroke-width="2.5"/>
    <g transform="rotate(-32 914 166)">
      <rect x="904" y="114" width="20" height="54" rx="3" fill="#3a3f46" stroke="#1e2226" stroke-width="2"/>
      <rect x="900" y="106" width="28" height="13" rx="4" fill="#22262b"/>
    </g>
    <g transform="rotate(-32 930 166)">
      <rect x="922" y="116" width="20" height="52" rx="3" fill="#4a5059" stroke="#1e2226" stroke-width="2"/>
      <rect x="918" y="108" width="28" height="13" rx="4" fill="#2b2f35"/>
    </g>
    <!-- 빛 -->
    <path id="beam" pointer-events="none" d="M908 360 L932 360 L924 300 L916 300z" fill="#fff3a6" opacity="0"/>
    <circle id="lampHalo" pointer-events="none" cx="920" cy="431" r="60" fill="url(#lampGlow)" opacity="0"/>
  </g>
  <g class="label" transform="translate(890 477)"><rect width="104" height="26" rx="13"/><text x="52" y="18" text-anchor="middle">편광현미경</text></g>

  <!-- 먼지 덮개 -->
  <g id="cover" class="hot fade">
    <path d="M838 474 C836 420 846 330 858 250 C866 190 872 140 896 118 C924 96 980 100 1010 140 C1036 176 1040 260 1046 330 C1052 400 1092 430 1092 474z"
          fill="url(#coverGrad)" stroke="#8fb0c8" stroke-width="2.5"/>
    <g stroke="#a8c4d8" stroke-width="2" fill="none" opacity=".8">
      <path d="M884 140 C896 220 880 320 868 460"/><path d="M990 130 C1010 220 1016 330 1024 460"/>
      <path d="M936 108 C940 220 934 360 944 466"/>
    </g>
    <g transform="translate(910 300)">
      <rect width="96" height="34" rx="6" fill="#fff" fill-opacity=".9" stroke="#8fb0c8"/>
      <text x="48" y="22" text-anchor="middle" style="font-size:14px;font-weight:700" fill="#2c5878">먼지 덮개</text>
    </g>
    <path class="hl" d="M828 480 C826 420 836 330 848 250 C856 180 862 130 890 108 C924 84 986 90 1018 134 C1046 176 1050 260 1056 330 C1062 400 1102 430 1102 480z"/>
  </g>

  <!-- 벗겨 둔 먼지 덮개 -->
  <g id="coverFolded" class="hot" style="display:none">
    <path d="M1110 472 C1112 456 1130 450 1160 451 C1192 452 1214 458 1216 472z" fill="url(#coverGrad)" stroke="#8fb0c8" stroke-width="2"/>
    <path d="M1124 462 C1150 456 1180 458 1206 466" stroke="#a8c4d8" stroke-width="2" fill="none"/>
    <rect class="hl" x="1102" y="440" width="122" height="40" rx="8"/>
  </g>
  <g id="coverFoldedLabel" class="label" style="display:none" transform="translate(1116 477)"><rect width="92" height="26" rx="13"/><text x="46" y="18" text-anchor="middle">먼지 덮개</text></g>

  <!-- 박편 보관함 쟁반 (열었을 때 위로 크게 보여준다) -->
  <g id="tray" style="display:none"></g>

  <!-- 손에 든 박편 (커서 따라다님) -->
  <g id="held" opacity="0" pointer-events="none">
    <rect x="-34" y="-11" width="68" height="22" rx="2" fill="#e3f4f8" fill-opacity=".95" stroke="#7aa4b0" stroke-width="1.5"/>
    <ellipse id="heldRock" cx="0" cy="0" rx="16" ry="8" fill="#c9b9a5"/>
    <rect x="-34" y="-11" width="14" height="22" fill="#fbf3e3" stroke="#7aa4b0" stroke-width="1"/>
    <g id="thumbPrint" opacity="0">
      <ellipse cx="2" cy="0" rx="9" ry="7" fill="none" stroke="#7d6a5a" stroke-width="1" stroke-dasharray="2 2"/>
      <ellipse cx="2" cy="0" rx="5" ry="4" fill="none" stroke="#7d6a5a" stroke-width="1" stroke-dasharray="2 2"/>
    </g>
  </g>
</svg>

`;
