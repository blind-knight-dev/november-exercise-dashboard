/* =====================================================================
   2027년 1월 데이터 — 운동 대시보드 (2026-12-22 미리 준비 · 화면의 "2027년 1월" 탭이 이 파일만 읽는다)
   · 신경과 외래 전이라 data/health.js HOLD(심박 130 이하) 기준의 잠정 걷기 슬롯으로 채웠다.
     외래에서 재개 기준이 나오면 DAYS를 다시 짠다.
   · 12월에서 이어지는 값(SLEEP_LOG · RECOVERY_14 · WEIGHT_LOG · GEAR · TEN_K · TARGET_* · START_WEIGHT)은
     12월 파일(window.DASH_DATA["2026-12"])을 그대로 읽어 잇는다 — 12월 파일을 12/31까지 고치면 1월 탭에도 바로 반영된다.
     1월 기록은 아래 *_JAN 배열에만 더한다.
   · 이름 규칙: DAYS · DUR · ACT · ACT_LAST (12월의 DAYS_12 · DUR12 · ACT_12 · ACT_LAST_12와 같은 내용)
   · 스텝밀: STAIR_LOG에 한 번 할 때마다 한 줄 {d, min, fl, hr} — 슬롯·DUR의 s는 적지 않는다. 걷기 운동 시간은 DUR의 wk(초).
   · 글은 최종값만 적는다(잠정값 대비·정정 과정 금지). 잠정 기간 심박은 '잠정 기준 130 이내/초과'로 적는다. 실시 기록에는 평균 심박 hr(숫자)을 꼭 넣는다(130 초과 표시 · 점검).
   · 고친 뒤 확인: node tools/check.js
   ===================================================================== */
window.DASH_DATA = window.DASH_DATA || {};
window.DASH_DATA["2027-01"] = (function(){
  "use strict";

  function slot(kind,label,opts){var s={kind:kind,label:label};if(opts){for(var k in opts){s[k]=opts[k];}}return s;}
  function none(){return slot("none","—");}

  function mob(label,opts){var o={short:"모빌리티"};if(opts){for(var k in opts){o[k]=opts[k];}}return slot("mobility",label,o);}
  function restD(label,opts){var o={short:"휴식"};if(opts){for(var k in opts){o[k]=opts[k];}}return slot("rest",label,o);}
  function runP(km,label,opts){
    var o={km:km,short:(opts&&opts.short)||("러닝 "+km+"km")};
    if(opts){for(var k in opts){o[k]=opts[k];}}
    return slot("run",label,o);
  }
  function wgt(label,form,short){
    return slot("weight",label,{form:form,short:short||label});
  }
  /* 스텝밀(천국의계단 · 계단 오르기) 전용 슬롯 — kind:"stair" · DUR의 그날 s(초)와 함께 쓴다 (2026-12-22) */
  function stair(label,opts){var o={short:"스텝밀"};if(opts){for(var k in opts){o[k]=opts[k];}}return slot("stair",label,o);}

  /* 잠정 걷기 슬롯 — data/health.js HOLD 기준(대화 가능한 유산소 · 심박 130 이하)과 같다 (12월 파일의 walk 계열과 같은 모양) */
  var WALK_RULE="운동 전 간식 · 운동 후 바로 식사와 따뜻한 음료 · 따뜻한 복장 · 대화 가능한 속도 · 심박 130 이하";
  function walk(min,label,opts){var o={walk:true,short:"걷기 "+min+"분",timeDetail:WALK_RULE};if(opts){for(var k in opts){o[k]=opts[k];}}return slot("rest",label,o);}
  function stepIn(){return slot("rest","식후 제자리걷기 10~20분",{walk:true,light:true,short:"제자리걷기",timeDetail:"저녁 식후 · 가볍게 · 운동 1회에 세지 않는 생활 걷기"});}
  function gymWalk(where){return walk(30,(where||"헬스장")+" 트레드밀 평지 걷기 30분",{timeDetail:"경사 0% · "+WALK_RULE});}
  function outWalk(min){return walk(min,"낮 평지 걷기 "+min+"분 (야외)",{timeDetail:"낮 시간 · 평지 · "+WALK_RULE});}

  /* 12월 파일에서 이어 받는 값 (12월 파일이 먼저 읽힌다) */
  var DEC=(typeof window!=="undefined"&&window.DASH_DATA&&window.DASH_DATA["2026-12"])||{};
  function arr(x){return Array.isArray(x)?x.slice():[];}

  /* 하루 = {d:날짜, morning, lunch, evening}. 계획이 없는 칸은 none().
     예) {d:5, morning:runP(5,"야외 이지 5km · 약 40분",{short:"이지 5km"}), lunch:wgt("하체 A형","A"), evening:none()}
     실시하면 그 칸에 done:true, km(실제 거리), hr:평균 심박, load:가민 운동 부하 를 넣는다. 일요일 LSD는 key:true. */
  /* 하루 = {d:날짜, morning, lunch, evening, status}. 잠정 걷기 계획 — 주중 점심 헬스장 트레드밀 30분 · 주말과 1/1 낮 야외 30~40분 · 매일 저녁 식후 제자리걷기.
     실시하면 그 칸에 done:true, hr:평균 심박(숫자), load:가민 운동 부하 를 넣고, 못 했으면 missed:true. 지난 날은 status를 done/partial/missed로 바꾼다. */
  var DAYS=[
    {d:1, morning:slot("weight","상체 웨이트 29세트 · 13,930kg · 48:20 (계획 외)",{noPlan:true,done:true,short:"상체 웨이트 29세트",timeDetail:"09:07 시작 · 29세트 469회 13,930kg · 48:20 (운동 48:20 · 휴식 0:00) · 평균 심박 114 / 최대 153 · 321kcal (활동 249 + 휴식 72) · 운동 부하 24 · 중고강도 45분(표준 39분 + 고 3분) · 바디 배터리 −7",detail:"잠정 걷기 계획에 없던 상체 웨이트(계획 집계 제외) · 평균 114bpm — 잠정 기준 130 이내 · 유산소 1.6(약간의 효과) · 무산소 0.5(효과 없음) · 페이스 풀 10kg×25×3 · 풀다운(암풀다운) 20kg×15×3 · 벤치 프레스(덤벨) 50kg×12×3 · 플라이 30kg×12×3 · 랫 풀다운 45kg×12×3 · 케이블 로우 45kg×12×3 · 숄더 프레스 40kg×15×3 · 래터럴 레이즈 16kg×20×3 · 트라이셉스 익스텐션(케이블 오버헤드) 40kg×20×2 · 바이셉스 컬(이지바) 20kg×15×2 · 시티드 카프 레이즈 40kg×30×1 · 가민 활동 25572498717"}), lunch:outWalk(30), evening:runP(1.48,"트레드밀 러닝 1.48km · 10:01 (계획 외)",{when:"오전",planKm:0,done:true,hr:145,load:31,short:"트레드밀 러닝 1.48km",timeDetail:"10:05 시작 · 트레드밀 · 10:01 (이동 9:59.9) · 평균 6′46″/km (이동 6′45″ · 최고 3′43″) · 평균 심박 145 / 최대 152 · 케이던스 181 (최고 188) · 보폭 0.81m · 수직진동 7.2cm · 수직비율 8.9% · 지면접촉 259ms · 평균 파워 281W · 123kcal (활동 108 + 휴식 15) · 26.3°C · Novablast 6",detail:"계획에 없던 러닝(계획 합계 제외 · planKm 0) · 평균 145bpm — 잠정 기준 130 초과 · 최대 152 · 유산소 2.1(운동 능력 유지) · 무산소 0.0(효과 없음) · 기본 효과 회복(저강도 유산소) · 운동 부하 31 · 바디 배터리 −3 · 가민 활동 25572580573"}), status:"partial",
      note:"신정 — 아침 상체 웨이트(계획 외) 29세트 469회 13,930kg · 48:20 실시(평균 심박 114 — 잠정 기준 130 이내) → 이어 트레드밀 러닝 1.48km · 10:01(계획 외 · 평균 심박 145 — 잠정 기준 130 초과 · Novablast 6) · 낮 야외 평지 걷기 30분은 예정 · 걸음 5,670보(15:38 기준 · 목표 11,550 달성 49% · 4.6km · 1,691kcal) · 오른 0층 / 내려간 1층 · 수면 78점(7시간 23분 · 00:29~08:03) · HRV 69ms · 준비 상태 58(중간 · 회복 시간 14h) · 단기 부하 416(최적) · 바디 배터리 92(아침) → 53. 1월 계획은 신경과 외래 후 재개 기준이 나오면 다시 짠다(그 전까지 잠정 걷기)."},
    {d:2, morning:none(), lunch:outWalk(40), evening:stepIn(), status:"planned"},
    {d:3, morning:none(), lunch:outWalk(40), evening:stepIn(), status:"planned"},
    {d:4, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:5, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:6, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:7, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:8, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:9, morning:none(), lunch:outWalk(40), evening:stepIn(), status:"planned"},
    {d:10, morning:none(), lunch:outWalk(40), evening:stepIn(), status:"planned"},
    {d:11, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:12, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:13, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:14, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:15, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:16, morning:none(), lunch:outWalk(40), evening:stepIn(), status:"planned"},
    {d:17, morning:none(), lunch:outWalk(40), evening:stepIn(), status:"planned"},
    {d:18, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:19, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:20, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:21, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:22, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:23, morning:none(), lunch:outWalk(40), evening:stepIn(), status:"planned"},
    {d:24, morning:none(), lunch:outWalk(40), evening:stepIn(), status:"planned"},
    {d:25, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:26, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:27, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:28, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:29, morning:none(), lunch:gymWalk(), evening:stepIn(), status:"planned"},
    {d:30, morning:none(), lunch:outWalk(40), evening:stepIn(), status:"planned"},
    {d:31, morning:none(), lunch:outWalk(40), evening:stepIn(), status:"planned"}
  ];


  var FORM_TEXT={
    "A":"데드리프트 100kg × 7회 × 3 → 힙쓰러스트 120kg × 12회 × 3 (세트 끝 10초 버티기) → 힙어브덕션 110kg × 12회 × 3 → 백 익스텐션 10kg × 15회 × 3 → 스텝업 좌상·우상·좌하·우하 × 20회 & 우상·좌상·우하·좌하 × 20회 (맨몸) → 데드버그 8회 × 2 & 버드독 8회 × 2. 총 18세트 210회 10,830kg — 12/2 실시 내용.",
    "B":"① 시티드 레그프레스 125kg × 12회 × 3 & 카프레이즈 125kg × 12회 × 3 → ② 레그 익스텐션 54kg × 12회 × 3 & 레그 컬 54kg × 12회 × 3 → 이너타이 124kg × 12회 × 3 → 플랭크 6분 (정면 40초 · 좌 40초 · 우 40초 × 3세트).",
    "UPPER_SS":"상체 슈퍼세트 (2026-11-23 확정) — ① 페이스풀 10×15×3 & 암풀다운 17.5×15×3 ② 체스트프레스머신 47×12×3 & 체스트 플라이 머신 30×12×3 ③ 어시스트 내로우 친업 (몸무게−43.75)×12×3 & 케이블 로우로우 50×12×3 ④ 숄더프레스머신 39×12×3 & 사이드 레터럴레이즈머신 20×20×3 · 총 24세트 330회."
  };
  var KEY_TEXT={ /* LSD 날 설명 — {날짜: "글"} */ };

  var STAIR_LOG=[ /* 스텝밀 하루 한 줄 — {d:5, min:30, fl:100, hr:125} (선택: hrMax · load · sec · at) · 여러 번이면 줄 추가 */ ];
  var DUR={1:{w:2900,run:601}}; /* 1/1 상체 웨이트 48:20 (2900, 25572498717) · 트레드밀 러닝 10:01 (601, 25572580573) */ /* 운동 시간(초) — {날짜:{run:초, w:초, b:초, s:스텝밀 초}} · s는 같은 날 kind:"stair" 슬롯의 sec 합과 같아야 한다 */
  var RUN_PLAN_KM=0; /* 1월 러닝 목표 km — 계획을 정하면 숫자로 고정 */
  var RUN_CANCELED_KM=0;
  var ACT={1:{s:5670,f:0,dn:1,note:"15:38 기준"}}; /* 걸음·층 — {날짜:{s:걸음, f:오른 층, dn:내려간 층, note:"최종"}} */
  var ACT_LAST=1;
  var DATA_DAY=1; /* 데이터 기준일 — 1월 N일 (1월 1일 첫 동기화 때 1) */

  var RECOVERY_JAN=[ /* 1월 줄만 더한다 {d:"1/1",sleep:점수,hrv:ms,ready:준비 상태, status:"트레이닝 상태",acute:단기 부하,acuteSt:"낮음",rhr:안정시 심박,bb:바디 배터리,vo2:44,recH:회복 시간(h),stress:스트레스} */
    {d:"1/1",sleep:78,hrv:69,ready:58,status:"생산적",acute:416,acuteSt:"최적",vo2:44,rhr:51,bb:92,recH:14}
  ];
  var RECOVERY_14=arr(DEC.RECOVERY_14).concat(RECOVERY_JAN).slice(-14); /* 12월 끝 + 1월 → 최근 14줄 */
  var SLEEP_JAN=[ /* 1월 줄만 더한다 {d:"1/1",score,min,need,bed,wake} */
    {d:"1/1",score:78,min:443,need:490,bed:"00:29",wake:"8:03"}
  ];
  var SLEEP_LOG=arr(DEC.SLEEP_LOG).concat(SLEEP_JAN).slice(-28); /* 최근 28일 */
  var HEIGHT_M=DEC.HEIGHT_M||1.74;
  var WEIGHT_JAN=[ /* 1월 체중만 더한다 {d:"1/3",kg:84.6} */ ];
  var WEIGHT_LOG=arr(DEC.WEIGHT_LOG).concat(WEIGHT_JAN);
  var ASSIST_OFFSET=DEC.ASSIST_OFFSET||43.75;
  var GEAR_JAN=[ /* 1/1 15:40 가민 장비 페이지 조회 */
    {name:"KS900",km:92.2,life:500,act:22,last:"12/21",memo:"LSD·일요일 기본"},
    {name:"EVO SL",km:26.0,life:600,act:7,last:"12/25",memo:"가벼운 날·짧은 러닝"},
    {name:"Novablast 6",km:29.9,life:650,act:6,last:"1/1",memo:"트레드밀 기본"},
    {name:"ONEMIX O-Suspension",km:8.2,life:600,act:2,last:"12/1",memo:"발 안쪽 쓸림 — 힐 락·두꺼운 양말"}
  ];
  var GEAR=GEAR_JAN||arr(DEC.GEAR);
  /* 최근 석 달 — 11월 · 12월 · 1월(진행 중). 11·12월 줄은 12월 파일 MONTH_CMP에서 가져온다(12월 줄 tag가 '진행 중'이면 '12월 파일 기준'). 1월 줄은 1월 동기화 때 고친다 */
  var CMP_JAN={m:"1월",tag:"진행 중",km:"1.48",cnt:1,pace:"6′46″",hr:145,w:1,wkg:"13,930",steps:"5,670",sn:"1일"};
  var MONTH_CMP=arr(DEC.MONTH_CMP).filter(function(c){return c.m==="11월"||c.m==="12월";}).map(function(c){var o={};for(var k in c){o[k]=c[k];} if(o.m==="12월"&&/진행/.test(o.tag)){o.tag="12월 파일 기준";} return o;}).concat([CMP_JAN]);
  var ACUTE_JAN=[ /* 1월 단기 부하만 더한다 {d:"1/3", load:400, st:"최적", lo:350, hi:700, note:""} */
    {d:"1/1", load:416, st:"최적", lo:312.8, hi:586.5, note:"가민 4주 트레이닝 상태 보고서(acuteLoadData) 1/1 15:40 조회 · 만성 391 · ACWR 42% · 최적 범위 312.8~586.5"}
  ];
  var ACUTE_LOG=arr(DEC.ACUTE_LOG).concat(ACUTE_JAN); /* 4주 타임라인이 12월 값과 이어진다 */
  var TEN_K_JAN=[ /* 1월 새 10km 이상 기록 */ ];
  var TEN_K=arr(DEC.TEN_K).concat(TEN_K_JAN);
  var TARGET_WEIGHT=(typeof DEC.TARGET_WEIGHT==="number")?DEC.TARGET_WEIGHT:65;
  var TARGET_DATE=DEC.TARGET_DATE||"2027-10-31"; /* 중간 목표는 data/health.js WEIGHT_PLAN */
  var TARGET_FROM=DEC.TARGET_FROM||{d:"12/14",kg:85.0};
  var START_WEIGHT=DEC.START_WEIGHT||{d:"10/27",kg:90.5};

  /* 글 칸 — 짧은 이름. 비워 둔 칸은 화면에 빈칸으로 나온다.
     12월에만 있던 참고 글(주간 루틴 · 트레드밀 · 웨이트 · 모빌리티 · 출발점 · 달리기 기준)은 아래 ref… 칸을 채우면 보이고, 없으면 숨는다. */
  var TEXT={
    today:"<b>1월 1일(금) · 신정 · 아침 상체 웨이트(계획 외) 29세트 · 13,930kg · 48:20 + 트레드밀 러닝 1.48km · 10:01(계획 외)</b> — 수면 <b>78점</b>(보통 · 7시간 23분 · 00:29~08:03 · 권장 8시간 10분) · HRV 69ms(균형 잡힘) · 준비 상태 <b>58</b>(중간 · 할 수 있습니다 · 회복 시간 14h · 10:15 갱신 · 활동 후) · 안정시 심박 51bpm(7일 평균 54bpm) · 단기 부하 416(최적) · 트레이닝 상태 생산적 · VO₂ Max 44 · 바디 배터리 92(아침 최고) → 53(현재 · 충전 +52 / 소모 −42) · 걸음 5,670보(목표 11,550 달성 49% · 4.6km · 1,691kcal · 오른 0층 / 내려간 1층 · 15:38 기준) · 낮 야외 평지 걷기 30분은 예정 · 체중 측정 없음(최신 12/25 84.7kg) · <span class=\"muted\">가민 기준 1월 1일 15:40</span>",          /* 오늘 줄 (m12Today) */
    headNote:"",       /* 변경 내역 */
    headSub:"신경과 외래 전 잠정 계획 — 대화 가능한 유산소 · 심박 130 이하 · 주중 점심 헬스장 트레드밀 걷기 · 주말 낮 야외 걷기 · 매일 저녁 식후 제자리걷기",
    kpiRunDaysFoot:"계획 외 러닝 1회 — 1월 러닝 계획 없음(잠정 걷기)", kpiWeightFoot:"1월 웨이트 계획 없음 · 계획 외 1회 실시(1/1 상체 웨이트 29세트)",
    runFoot:"1월은 러닝 계획 없음(잠정 걷기) · 계획 외 러닝 1회 1.48km는 실적에만 집계", wFoot:"1월은 근력 계획 없음(잠정 걷기) · 계획 외 상체 웨이트 1회 실시(1/1 · 29세트 13,930kg)", bFoot:"",   /* 달성 게이지 아래 줄 (g12RunFoot 등) */
    timeNote:"", timeRunPlan:"",
    trendAsOf:"1/1 15:40 조회", gearNote:"가민 장비 페이지 실측 누적 · 설정 수명 기준 (1/1 15:40 조회 · <b>Novablast 6 29.9/650km · 6활동 · 1/1</b> · EVO SL 26.0/600km · 7활동 · KS900 92.2/500km · 22활동 · ONEMIX 8.2)",
    achieveList:"<li><span class=\"check\" aria-hidden=\"true\">✓</span><span><span class=\"who\">1/1(금) 신정 — 아침 계획 외 상체 웨이트 29세트 실시</span> — 09:07 시작 · 29세트 469회 13,930kg · 48:20 (운동 48:20 · 휴식 0:00) · 평균 심박 114 / 최대 153 · 321kcal · 운동 부하 24 · 가민 활동 25572498717 · 이어 10:05 트레드밀 러닝 1.48km · 10:01 (계획 외 · 평균 6′46″/km · 평균 심박 145 — 잠정 기준 130 초과 · 최대 152 · 123kcal · 운동 부하 31 · Novablast 6 · 가민 활동 25572580573) · 잠정 걷기 계획에 없던 활동이라 계획 집계 제외(planKm 0) · 낮 야외 평지 걷기 30분은 예정 · 걸음 5,670보(15:38 기준 · 목표 11,550 달성 49% · 4.6km · 1,691kcal) · 오른 층 0층 / 내려간 층 1층 · 수면 78점(7시간 23분 · 00:29~08:03 · 권장 8시간 10분) · HRV 69ms(균형 잡힘) · 준비 상태 58(중간 · 회복 시간 14h · 10:15 갱신 · 활동 후) · 안정시 심박 51bpm · 단기 부하 416(최적) · 바디 배터리 92(아침) → 53</span></li>\\n<li><span class=\"check\" aria-hidden=\"true\">○</span><span><span class=\"who\">걷기 계획 (1/1~, 신경과 외래 확인 전까지)</span> — 1/1·주말 낮 야외 평지 걷기 30~40분 · 주중 점심 헬스장 트레드밀 평지 걷기 30분 · 매일 저녁 식후 제자리걷기 10~20분 · 하루 운동 1회</span></li>\\n<li><span class=\"check\" aria-hidden=\"true\">○</span><span><span class=\"who\">강도</span> — 대화 가능한 속도 · 평균 심박 130 이하 · 갑자기 올리지 않기 · 운동 전 간식, 운동 후 바로 식사와 따뜻한 음료</span></li>\\n<li><span class=\"check\" aria-hidden=\"true\">○</span><span><span class=\"who\">러닝·근력</span> — 계획에 넣지 않는다 — 실시하면 계획 외로 기록하고 평균 심박이 130을 넘으면 표시한다</span></li>", achieveNote:"",
    miles:"", chartNote:"1월은 신경과 외래 전 잠정 걷기 계획이라 러닝 계획이 없다. 외래에서 재개 기준이 나오면 계획을 다시 짠다.", bodyList:"<li>체중 — 10/27 90.5kg → 11/20 86.8kg → 11/26 86.6kg → 11/30 86.2kg → 12/7 87.0kg → 12/8 86.5kg → 12/16 85.0kg → 12/21 85.1kg → 12/23 85.0kg → 12/24 84.8kg → <b>12/25 84.7kg (최신 · 07:49 · BMI 28.0)</b> · 감량 중 (12/8 대비 −1.8kg · 12/25 84.7kg이 12월 최저)</li>\\n<li>VO₂ Max 44 (좋음 · 12/19 44로 올라감 · 12/13 43.5) · 젖산 역치 171bpm / 5:46/km</li>\\n<li>존2 — 130~143bpm (만 38세 · 안정심박 53bpm 기준)</li>\\n<li>레이스 예상 (11/19) — 5K 26:44 · 10K 58:08 · 하프 2:18:13</li>\\n<li>러닝화 (1/1 15:40 가민 장비 페이지) — KS900 92.2/500km (22활동 · 12/21) · EVO SL 26.0/600km (7활동 · 12/25) · <b>Novablast 6 29.9/650km (6활동 · 1/1)</b> · ONEMIX O-Suspension 8.2/600km (2활동 · 12/1)</li>", footer:"2027년 1월은 신경과 외래 전 잠정 걷기 계획이다. 외래에서 재개 기준이 나오면 계획을 다시 짠다. 12월에서 이어지는 체중·수면·회복·러닝화·10km 기록은 12월 파일을 그대로 읽는다.",
    cmpNote:"11월 확정 · 12월 확정 · 1월 진행 중",
    refPattern:"", refTread:"", refAb:"", refMob:"", refBase:"", refRule:""
  };

  return {DAYS:DAYS, FORM_TEXT:FORM_TEXT, KEY_TEXT:KEY_TEXT, DUR:DUR, RUN_PLAN_KM:RUN_PLAN_KM, RUN_CANCELED_KM:RUN_CANCELED_KM, ACT:ACT, ACT_LAST:ACT_LAST, DATA_DAY:DATA_DAY, RECOVERY_14:RECOVERY_14, SLEEP_LOG:SLEEP_LOG, HEIGHT_M:HEIGHT_M, WEIGHT_LOG:WEIGHT_LOG, ASSIST_OFFSET:ASSIST_OFFSET, GEAR:GEAR, MONTH_CMP:MONTH_CMP, TEN_K:TEN_K, TARGET_WEIGHT:TARGET_WEIGHT, TARGET_DATE:TARGET_DATE, TARGET_FROM:TARGET_FROM, START_WEIGHT:START_WEIGHT, ACUTE_LOG:ACUTE_LOG, STAIR_LOG:STAIR_LOG, TEXT:TEXT};
})();
