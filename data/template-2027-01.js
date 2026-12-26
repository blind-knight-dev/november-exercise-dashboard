/* =====================================================================
   새 달 데이터 틀 — 2027년 1월 (data/template-2027-01.js)
   쓰는 법: 이 파일을 data/2027-01.js 로 복사해 채운다. 그 파일이 GitHub에 올라가면 화면에 "2027년 1월" 탭이 저절로 생긴다.
   index.html은 고치지 않는다. 2월부터는 이 틀을 data/2027-02.js 로 복사하고 아래 "2027-01"만 "2027-02"로 바꾼다.
   · 이름 규칙(새 달): DAYS · DUR · ACT · ACT_LAST (12월 파일의 DAYS_12 · DUR12 · ACT_12 · ACT_LAST_12 와 같은 내용)
   · 글 칸 TEXT는 짧은 이름(today · headNote · miles …)을 쓴다. 12월처럼 m12Today 이름을 써도 된다.
   · 12월에서 이어지는 값(SLEEP_LOG · RECOVERY_14 · WEIGHT_LOG · GEAR · TEN_K)은 12월 파일 마지막 값을 옮겨 놓고 이어 붙인다.
   · 가민 숫자 칸(RECOVERY_14): ready·hrv·sleep 외에 acute·acuteSt·status·rhr·bb·vo2·recH·stress 를 숫자/글 칸에 따로 적는다.
   · 러닝·웨이트 칸 숫자: km · hr(평균 심박) · load(가민 운동 부하) — 본문 설명과 별도로 숫자로 적는다.
   · 운동 시간 DUR {날짜:{run 러닝 · w 웨이트 · b 자전거 · wk 걷기 운동}} (초). 스텝밀은 STAIR_LOG 한 줄 {d, min, fl, hr} — 슬롯·DUR s는 적지 않는다.
   · 글은 최종값만 적는다(잠정값 대비·정정 과정 금지). 잠정 기간 심박은 '잠정 기준 130 이내/초과'로 적는다.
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

  /* 하루 = {d:날짜, morning, lunch, evening}. 계획이 없는 칸은 none().
     예) {d:5, morning:runP(5,"야외 이지 5km · 약 40분",{short:"이지 5km"}), lunch:wgt("하체 A형","A"), evening:none()}
     실시하면 그 칸에 done:true, km(실제 거리), hr:평균 심박, load:가민 운동 부하 를 넣는다. 일요일 LSD는 key:true. */
  var DAYS=[
    {d:1, morning:none(), lunch:none(), evening:none()},
    {d:2, morning:none(), lunch:none(), evening:none()},
    {d:3, morning:none(), lunch:none(), evening:none()},
    {d:4, morning:none(), lunch:none(), evening:none()},
    {d:5, morning:none(), lunch:none(), evening:none()},
    {d:6, morning:none(), lunch:none(), evening:none()},
    {d:7, morning:none(), lunch:none(), evening:none()},
    {d:8, morning:none(), lunch:none(), evening:none()},
    {d:9, morning:none(), lunch:none(), evening:none()},
    {d:10, morning:none(), lunch:none(), evening:none()},
    {d:11, morning:none(), lunch:none(), evening:none()},
    {d:12, morning:none(), lunch:none(), evening:none()},
    {d:13, morning:none(), lunch:none(), evening:none()},
    {d:14, morning:none(), lunch:none(), evening:none()},
    {d:15, morning:none(), lunch:none(), evening:none()},
    {d:16, morning:none(), lunch:none(), evening:none()},
    {d:17, morning:none(), lunch:none(), evening:none()},
    {d:18, morning:none(), lunch:none(), evening:none()},
    {d:19, morning:none(), lunch:none(), evening:none()},
    {d:20, morning:none(), lunch:none(), evening:none()},
    {d:21, morning:none(), lunch:none(), evening:none()},
    {d:22, morning:none(), lunch:none(), evening:none()},
    {d:23, morning:none(), lunch:none(), evening:none()},
    {d:24, morning:none(), lunch:none(), evening:none()},
    {d:25, morning:none(), lunch:none(), evening:none()},
    {d:26, morning:none(), lunch:none(), evening:none()},
    {d:27, morning:none(), lunch:none(), evening:none()},
    {d:28, morning:none(), lunch:none(), evening:none()},
    {d:29, morning:none(), lunch:none(), evening:none()},
    {d:30, morning:none(), lunch:none(), evening:none()},
    {d:31, morning:none(), lunch:none(), evening:none()}
  ];

  var FORM_TEXT={
    "A":"데드리프트 100kg × 7회 × 3 → 힙쓰러스트 120kg × 12회 × 3 (세트 끝 10초 버티기) → 힙어브덕션 110kg × 12회 × 3 → 백 익스텐션 10kg × 15회 × 3 → 스텝업 좌상·우상·좌하·우하 × 20회 & 우상·좌상·우하·좌하 × 20회 (맨몸) → 데드버그 8회 × 2 & 버드독 8회 × 2. 총 18세트 210회 10,830kg — 12/2 실시 내용.",
    "B":"① 시티드 레그프레스 125kg × 12회 × 3 & 카프레이즈 125kg × 12회 × 3 → ② 레그 익스텐션 54kg × 12회 × 3 & 레그 컬 54kg × 12회 × 3 → 이너타이 124kg × 12회 × 3 → 플랭크 6분 (정면 40초 · 좌 40초 · 우 40초 × 3세트).",
    "UPPER_SS":"상체 슈퍼세트 (2026-11-23 확정) — ① 페이스풀 10×15×3 & 암풀다운 17.5×15×3 ② 체스트프레스머신 47×12×3 & 체스트 플라이 머신 30×12×3 ③ 어시스트 내로우 친업 (몸무게−43.75)×12×3 & 케이블 로우로우 50×12×3 ④ 숄더프레스머신 39×12×3 & 사이드 레터럴레이즈머신 20×20×3 · 총 24세트 330회."
  };
  var KEY_TEXT={ /* LSD 날 설명 — {날짜: "글"} */ };

  var STAIR_LOG=[ /* 스텝밀 하루 한 줄 — {d:5, min:30, fl:100, hr:125} (선택: hrMax · load · sec · at) · 여러 번이면 줄 추가 */ ];
  var DUR={}; /* 운동 시간(초) — {날짜:{run:초, w:초, b:초, s:스텝밀 초}} · s는 같은 날 kind:"stair" 슬롯의 sec 합과 같아야 한다 */
  var RUN_PLAN_KM=0; /* 1월 러닝 목표 km — 계획을 정하면 숫자로 고정 */
  var RUN_CANCELED_KM=0;
  var ACT={}; /* 걸음·층 — {날짜:{s:걸음, f:오른 층, dn:내려간 층, note:"최종"}} */
  var ACT_LAST=0;
  var DATA_DAY=0; /* 데이터 기준일 — 1월 N일 (1월 1일 첫 동기화 때 1) */

  var RECOVERY_14=[ /* 최근 14일 — 12월 파일 마지막 14줄을 옮겨 시작한다
     {d:"1/1",sleep:점수,hrv:ms,ready:준비 상태, status:"트레이닝 상태",acute:단기 부하,acuteSt:"최적",rhr:안정시 심박,bb:바디 배터리,vo2:43,recH:회복 시간(h),stress:스트레스} */
  ];
  var SLEEP_LOG=[ /* 최근 28일 — 12월 파일에서 이어 받는다 {d,score,min,need,bed,wake} */ ];
  var HEIGHT_M=1.74;
  var WEIGHT_LOG=[ /* 12월 파일 기록을 옮겨 놓고 이어 붙인다 {d:"1/3",kg:84.6} */ ];
  var ASSIST_OFFSET=43.75;
  var GEAR=[ /* 12월 파일 GEAR를 옮겨 시작 */ ];
  var MONTH_CMP=[ /* 최근 석 달 — 11월 · 12월(확정) · 1월(진행 중). 12월 파일 줄을 옮겨 tag만 "확정"으로 */ ];
  var TEN_K=[ /* 12월 파일 TEN_K를 옮겨 시작 */ ];
  var TARGET_WEIGHT=65;
  var TARGET_DATE="2027-06-30";
  var TARGET_FROM={d:"12/14",kg:85.0};
  var START_WEIGHT={d:"10/27",kg:90.5};

  /* 글 칸 — 짧은 이름. 비워 둔 칸은 화면에 빈칸으로 나온다.
     12월에만 있던 참고 글(주간 루틴 · 트레드밀 · 웨이트 · 모빌리티 · 출발점 · 달리기 기준)은 아래 ref… 칸을 채우면 보이고, 없으면 숨는다. */
  var TEXT={
    today:"",          /* 오늘 줄 (m12Today) */
    headNote:"",       /* 변경 내역 */
    headSub:"",        /* 머리말 아래 일정 원칙 (비우면 '1월 1일(금)~1월 31일(일) 31일'만) */
    kpiRunDaysFoot:"", kpiWeightFoot:"",
    runFoot:"", wFoot:"", bFoot:"",   /* 달성 게이지 아래 줄 (g12RunFoot 등) */
    timeNote:"", timeRunPlan:"",
    trendAsOf:"", gearNote:"",
    achieveList:"", achieveNote:"",
    miles:"", chartNote:"", bodyList:"", footer:"",
    cmpNote:"11월 확정 · 12월 확정 · 1월 진행 중",
    refPattern:"", refTread:"", refAb:"", refMob:"", refBase:"", refRule:""
  };

  return {DAYS:DAYS, FORM_TEXT:FORM_TEXT, KEY_TEXT:KEY_TEXT, DUR:DUR, RUN_PLAN_KM:RUN_PLAN_KM, RUN_CANCELED_KM:RUN_CANCELED_KM, ACT:ACT, ACT_LAST:ACT_LAST, DATA_DAY:DATA_DAY, RECOVERY_14:RECOVERY_14, SLEEP_LOG:SLEEP_LOG, HEIGHT_M:HEIGHT_M, WEIGHT_LOG:WEIGHT_LOG, ASSIST_OFFSET:ASSIST_OFFSET, GEAR:GEAR, MONTH_CMP:MONTH_CMP, TEN_K:TEN_K, TARGET_WEIGHT:TARGET_WEIGHT, TARGET_DATE:TARGET_DATE, TARGET_FROM:TARGET_FROM, START_WEIGHT:START_WEIGHT, STAIR_LOG:STAIR_LOG, TEXT:TEXT};
})();
