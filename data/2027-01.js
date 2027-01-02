/* =====================================================================
   2027년 1월 데이터 — 운동 대시보드 (2026-12-22 미리 준비 · 화면의 "2027년 1월" 탭이 이 파일만 읽는다)
   · 2027-01-01 Dean 확정 계획으로 DAYS를 채웠다 — 러닝 주 4회 아침(템포·노르웨지안 주 1회 · 나머지 이지런) · 점심 웨이트 상체·A형·B형 매주 3회.
     data/health.js HOLD(잠정 기준)는 그대로 두었다 — 기준을 넘은 실시 기록은 화면에 빨갛게 표시된다.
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

  /* 1월 계획 슬롯 (2027-01-01 Dean 확정) — 러닝 주 4회 아침(템포·노르웨지안은 주 1회 · 나머지 이지런) · 점심 웨이트 상체·A형·B형 매주 3회 */
  var EASY_RULE="대화 가능한 속도 · 7′30″~8′00″/km (트레드밀이면 7.5~8.0km/h)";
  function easy(km,min,opts){var o={short:"이지 "+km+"km",timeDetail:EASY_RULE};if(opts){for(var k in opts){o[k]=opts[k];}}return runP(km,"이지런 "+km+"km · 약 "+min,o);}
  function norw(speed){return runP(6,"노르웨지안 4x4 · 약 6km · 40분 (질주 "+speed+"km/h)",{short:"노르웨지안 4x4",timeDetail:"트레드밀 · 경사 1% · 웜업 10분 7.5~8.0km/h → [4분 질주 "+speed+"km/h + 3분 회복 7.0~7.5km/h] ×4 · 쿨다운 5분 · 마지막 회복 건너뛰기"});}
  function tempo(km,min,speed,tmin){return runP(km,"템포런 "+(km===6.25?"":"약 ")+km+"km · "+min+"분",{short:"템포런 "+km+"km",timeDetail:"트레드밀 · 경사 1% · 웜업 8.0km/h 10분 → 템포 "+speed+"km/h "+tmin+"분 → 쿨다운 7.5km/h 5분"});}
  function upper(){return wgt("상체 슈퍼세트 24세트","UPPER_SS","상체 24세트");}
  function lowA(){return wgt("하체 A형","A","하체 A형");}
  function lowB(){return wgt("하체 B형","B","하체 B형");}

  /* 12월 파일에서 이어 받는 값 (12월 파일이 먼저 읽힌다) */
  var DEC=(typeof window!=="undefined"&&window.DASH_DATA&&window.DASH_DATA["2026-12"])||{};
  function arr(x){return Array.isArray(x)?x.slice():[];}

  /* 하루 = {d:날짜, morning, lunch, evening}. 계획이 없는 칸은 none().
     예) {d:5, morning:runP(5,"야외 이지 5km · 약 40분",{short:"이지 5km"}), lunch:wgt("하체 A형","A"), evening:none()}
     실시하면 그 칸에 done:true, km(실제 거리), hr:평균 심박, load:가민 운동 부하 를 넣는다. 일요일 LSD는 key:true. */
  /* 하루 = {d:날짜, morning, lunch, evening, status}. 1월 확정 계획 — 러닝 아침(easy·norw·tempo) · 웨이트 점심(upper·lowA·lowB) · 일요일 길게(key:true).
     실시하면 그 칸에 done:true, hr:평균 심박(숫자), load:가민 운동 부하 를 넣고, 못 했으면 missed:true. 지난 날은 status를 done/partial/missed로 바꾼다. */
  var DAYS=[
    {d:1, morning:slot("weight","상체 웨이트 29세트 · 13,930kg · 48:20",{form:"UPPER_SS",done:true,short:"상체 웨이트 29세트",timeDetail:"09:07 시작 · 29세트 469회 13,930kg · 48:20 (운동 48:20 · 휴식 0:00) · 평균 심박 114 / 최대 153 · 321kcal (활동 249 + 휴식 72) · 운동 부하 24 · 중고강도 45분(표준 39분 + 고 3분) · 바디 배터리 −7",detail:"평균 114bpm — 잠정 기준 130 이내 · 유산소 1.6(약간의 효과) · 무산소 0.5(효과 없음) · 페이스 풀 10kg×25×3 · 풀다운(암풀다운) 20kg×15×3 · 벤치 프레스(덤벨) 50kg×12×3 · 플라이 30kg×12×3 · 랫 풀다운 45kg×12×3 · 케이블 로우 45kg×12×3 · 숄더 프레스 40kg×15×3 · 래터럴 레이즈 16kg×20×3 · 트라이셉스 익스텐션(케이블 오버헤드) 40kg×20×2 · 바이셉스 컬(이지바) 20kg×15×2 · 시티드 카프 레이즈 40kg×30×1 · 가민 활동 25572498717"}), lunch:none(), evening:runP(1.48,"트레드밀 이지런 1.48km · 10:01",{when:"오전",planKm:1.33,done:true,hr:145,load:31,short:"트레드밀 러닝 1.48km",timeDetail:"10:05 시작 · 트레드밀 · 10:01 (이동 9:59.9) · 평균 6′46″/km (이동 6′45″ · 최고 3′43″) · 평균 심박 145 / 최대 152 · 케이던스 181 (최고 188) · 보폭 0.81m · 수직진동 7.2cm · 수직비율 8.9% · 지면접촉 259ms · 평균 파워 281W · 123kcal (활동 108 + 휴식 15) · 26.3°C · Novablast 6",detail:"계획 이지런 8km/h 10분(planKm 1.33) · 평균 145bpm — 잠정 기준 130 초과 · 최대 152 · 유산소 2.1(운동 능력 유지) · 무산소 0.0(효과 없음) · 기본 효과 회복(저강도 유산소) · 운동 부하 31 · 바디 배터리 −3 · 가민 활동 25572580573"}), status:"done",
      note:"신정 — 아침 상체 웨이트 29세트 469회 13,930kg · 48:20 실시(평균 심박 114 — 잠정 기준 130 이내) → 이어 트레드밀 이지런 1.48km · 10:01(평균 심박 145 — 잠정 기준 130 초과 · Novablast 6) · 걸음 8,337보(최종 · 목표 11,550 달성 72% · 6.7km · 2,644kcal) · 오른 0층 / 내려간 1층 · 수면 78점(7시간 23분 · 00:29~08:03) · HRV 69ms · 준비 상태 58(중간 · 회복 시간 14h) · 단기 부하 416(최적) · 바디 배터리 92(아침 최고) → 28(저녁 최저)."},
    {d:2, morning:none(), lunch:none(), evening:none(), status:"planned", note:"휴식 — 가민 활동 0건 · 걸음 50보(19:00 기준 · 목표 10,910 달성 0% · 0.0km · 713kcal) · 오른 0층 / 내려간 0층 · 수면 91점(9시간 59분 · 21:44~07:44) · HRV 68ms · 준비 상태 83(높음 · 회복 시간 0h) · 단기 부하 344(최적) · 바디 배터리 99(아침 최고) → 98(08:00) · 워치 마지막 동기화 08:03."},
    {d:3, morning:easy(6,"45분"), lunch:none(), evening:none(), status:"planned"},
    {d:4, morning:easy(4,"30분"), lunch:none(), evening:none(), status:"planned", note:"점심 시무식 — 웨이트는 화 B형 · 목 A형 · 금 상체로"},
    {d:5, morning:none(), lunch:lowB(), evening:none(), status:"planned"},
    {d:6, morning:norw("10.0"), lunch:none(), evening:none(), status:"planned"},
    {d:7, morning:none(), lunch:lowA(), evening:none(), status:"planned"},
    {d:8, morning:easy(4,"30분"), lunch:upper(), evening:none(), status:"planned"},
    {d:9, morning:none(), lunch:none(), evening:none(), status:"planned", note:"휴식"},
    {d:10, morning:easy(7,"55분",{key:true}), lunch:none(), evening:none(), status:"planned", key:true},
    {d:11, morning:easy(5,"38분"), lunch:none(), evening:none(), status:"planned", note:"점심 휴가 — 웨이트는 화 B형 · 목 A형 · 금 상체로"},
    {d:12, morning:none(), lunch:lowB(), evening:none(), status:"planned"},
    {d:13, morning:tempo(5.5,35,"9.8",20), lunch:none(), evening:none(), status:"planned"},
    {d:14, morning:none(), lunch:lowA(), evening:none(), status:"planned"},
    {d:15, morning:easy(5,"38분"), lunch:upper(), evening:none(), status:"planned"},
    {d:16, morning:none(), lunch:none(), evening:none(), status:"planned", note:"휴식"},
    {d:17, morning:easy(8,"1시간",{key:true}), lunch:none(), evening:none(), status:"planned", key:true},
    {d:18, morning:none(), lunch:lowA(), evening:none(), status:"planned"},
    {d:19, morning:easy(5,"38분"), lunch:none(), evening:none(), status:"planned"},
    {d:20, morning:norw("10.5"), lunch:none(), evening:none(), status:"planned"},
    {d:21, morning:none(), lunch:upper(), evening:none(), status:"planned"},
    {d:22, morning:easy(5,"38분"), lunch:lowB(), evening:none(), status:"planned"},
    {d:23, morning:none(), lunch:none(), evening:none(), status:"planned", note:"휴식"},
    {d:24, morning:easy(10,"1시간 15분",{key:true}), lunch:none(), evening:none(), status:"planned", key:true},
    {d:25, morning:none(), lunch:lowA(), evening:none(), status:"planned"},
    {d:26, morning:easy(5,"38분"), lunch:none(), evening:none(), status:"planned"},
    {d:27, morning:tempo(6.25,40,"10.3",25), lunch:none(), evening:none(), status:"planned"},
    {d:28, morning:none(), lunch:upper(), evening:none(), status:"planned"},
    {d:29, morning:easy(4,"30분"), lunch:lowB(), evening:none(), status:"planned"},
    {d:30, morning:none(), lunch:none(), evening:none(), status:"planned", note:"휴식"},
    {d:31, morning:easy(8,"1시간",{key:true}), lunch:none(), evening:none(), status:"planned", key:true},
  ];


  var FORM_TEXT={
    "A":"데드리프트 100kg × 7회 × 3 → 힙쓰러스트 120kg × 12회 × 3 (세트 끝 10초 버티기) → 힙어브덕션 110kg × 12회 × 3 → 백 익스텐션 10kg × 15회 × 3 → 스텝업 좌상·우상·좌하·우하 × 20회 & 우상·좌상·우하·좌하 × 20회 (맨몸) → 데드버그 8회 × 2 & 버드독 8회 × 2. 총 18세트 210회 10,830kg — 12/2 실시 내용.",
    "B":"① 시티드 레그프레스 125kg × 12회 × 3 & 카프레이즈 125kg × 12회 × 3 → ② 레그 익스텐션 54kg × 12회 × 3 & 레그 컬 54kg × 12회 × 3 → 이너타이 124kg × 12회 × 3 → 플랭크 6분 (정면 40초 · 좌 40초 · 우 40초 × 3세트).",
    "UPPER_SS":"상체 슈퍼세트 (2026-11-23 확정) — ① 페이스풀 10×15×3 & 암풀다운 17.5×15×3 ② 체스트프레스머신 47×12×3 & 체스트 플라이 머신 30×12×3 ③ 어시스트 내로우 친업 (몸무게−43.75)×12×3 & 케이블 로우로우 50×12×3 ④ 숄더프레스머신 39×12×3 & 사이드 레터럴레이즈머신 20×20×3 · 총 24세트 330회."
  };
  var KEY_TEXT={ /* LSD 날 설명 — {날짜: "글"} */ };

  var STAIR_LOG=[ /* 스텝밀 하루 한 줄 — {d:5, min:30, fl:100, hr:125} (선택: hrMax · load · sec · at) · 여러 번이면 줄 추가 */ ];
  var DUR={1:{w:2900,run:601}}; /* 1/1 상체 웨이트 48:20 (2900, 25572498717) · 트레드밀 러닝 10:01 (601, 25572580573) */ /* 운동 시간(초) — {날짜:{run:초, w:초, b:초, s:스텝밀 초}} · s는 같은 날 kind:"stair" 슬롯의 sec 합과 같아야 한다 */
  var RUN_PLAN_KM=101.08; /* 1월 러닝 목표 km (2027-01-01 확정) — 1/1 이지 1.33 + 1/3 이지 6 + 21 + 23.5 + 26 + 23.25 · 실적·수정과 무관하게 고정 */
  var RUN_CANCELED_KM=0;
  var ACT={1:{s:8337,f:0,dn:1,note:"최종"},2:{s:50,f:0,dn:0,note:"19:00 기준"}}; /* 걸음·층 — {날짜:{s:걸음, f:오른 층, dn:내려간 층, note:"최종"}} */
  var ACT_LAST=2;
  var DATA_DAY=2; /* 데이터 기준일 — 1월 N일 (1월 1일 첫 동기화 때 1) */

  var RECOVERY_JAN=[ /* 1월 줄만 더한다 {d:"1/1",sleep:점수,hrv:ms,ready:준비 상태, status:"트레이닝 상태",acute:단기 부하,acuteSt:"낮음",rhr:안정시 심박,bb:바디 배터리,vo2:44,recH:회복 시간(h),stress:스트레스} */
    {d:"1/1",sleep:78,hrv:69,ready:58,status:"생산적",acute:416,acuteSt:"최적",vo2:44,rhr:51,bb:92,recH:14},
    {d:"1/2",sleep:91,hrv:68,ready:83,status:"생산적",acute:344,acuteSt:"최적",vo2:44,rhr:48,bb:99,recH:0}
  ];
  var RECOVERY_14=arr(DEC.RECOVERY_14).concat(RECOVERY_JAN).slice(-14); /* 12월 끝 + 1월 → 최근 14줄 */
  var SLEEP_JAN=[ /* 1월 줄만 더한다 {d:"1/1",score,min,need,bed,wake} */
    {d:"1/1",score:78,min:443,need:490,bed:"00:29",wake:"8:03"},
    {d:"1/2",score:91,min:599,need:440,bed:"21:44",wake:"7:44"}
  ];
  var SLEEP_LOG=arr(DEC.SLEEP_LOG).concat(SLEEP_JAN).slice(-28); /* 최근 28일 */
  var HEIGHT_M=DEC.HEIGHT_M||1.74;
  var WEIGHT_JAN=[ /* 1월 체중만 더한다 {d:"1/3",kg:84.6} */ ];
  var WEIGHT_LOG=arr(DEC.WEIGHT_LOG).concat(WEIGHT_JAN);
  var ASSIST_OFFSET=DEC.ASSIST_OFFSET||43.75;
  var GEAR_JAN=[ /* 1/2 19:00 가민 장비 페이지 조회 · 변동 없음 */
    {name:"KS900",km:92.2,life:500,act:22,last:"12/21",memo:"LSD·일요일 기본"},
    {name:"EVO SL",km:26.0,life:600,act:7,last:"12/25",memo:"가벼운 날·짧은 러닝"},
    {name:"Novablast 6",km:29.9,life:650,act:6,last:"1/1",memo:"트레드밀 기본"},
    {name:"ONEMIX O-Suspension",km:8.2,life:600,act:2,last:"12/1",memo:"발 안쪽 쓸림 — 힐 락·두꺼운 양말"}
  ];
  var GEAR=GEAR_JAN||arr(DEC.GEAR);
  /* 최근 석 달 — 11월 · 12월 · 1월(진행 중). 11·12월 줄은 12월 파일 MONTH_CMP에서 가져온다(12월 줄 tag가 '진행 중'이면 '12월 파일 기준'). 1월 줄은 1월 동기화 때 고친다 */
  var CMP_JAN={m:"1월",tag:"진행 중",km:"1.48",cnt:1,pace:"6′46″",hr:145,w:1,wkg:"13,930",steps:"4,194",sn:"2일"};
  var MONTH_CMP=arr(DEC.MONTH_CMP).filter(function(c){return c.m==="11월"||c.m==="12월";}).map(function(c){var o={};for(var k in c){o[k]=c[k];} if(o.m==="12월"&&/진행/.test(o.tag)){o.tag="12월 파일 기준";} return o;}).concat([CMP_JAN]);
  var ACUTE_JAN=[ /* 1월 단기 부하만 더한다 {d:"1/3", load:400, st:"최적", lo:350, hi:700, note:""} */
    {d:"1/1", load:416, st:"최적", lo:312.8, hi:586.5, note:"가민 4주 트레이닝 상태 보고서(acuteLoadData) 1/1 15:40 조회 · 만성 391 · ACWR 42% · 최적 범위 312.8~586.5"},
    {d:"1/2", load:344, st:"최적", lo:300, hi:562.5, note:"가민 4주 트레이닝 상태 보고서(acuteLoadData) 1/2 19:00 조회 · 만성 375 · ACWR 38% · 최적 범위 300~562.5"}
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
    today:"<b>1월 2일(토) · 휴식</b> — 수면 <b>91점</b>(매우 좋음 · 9시간 59분 · 21:44~07:44 · 권장 7시간 20분) · HRV 68ms(균형 잡힘) · 준비 상태 <b>83</b>(높음 · 충분히 회복 · 회복 시간 0h · 07:44 갱신 · 기상 후) · 안정시 심박 48bpm(7일 평균 51bpm) · 단기 부하 344(최적) · 트레이닝 상태 생산적 · VO₂ Max 44 · 바디 배터리 99(아침 최고) → 98(08:00 · 충전 +57 / 소모 −2) · 걸음 50보(목표 10,910 · 0.0km · 713kcal · 오른 0층 / 내려간 0층 · 워치 마지막 동기화 08:03 · 19:00 기준) · 체중 측정 없음(최신 12/25 84.7kg) · <span class=\"muted\">가민 기준 1월 2일 19:00</span>",          /* 오늘 줄 (m12Today) */
    headNote:"",       /* 변경 내역 */
    headSub:"1월 계획 — 러닝 주 4회 아침(템포 또는 노르웨지안은 주 1회 · 나머지 이지런 · 월 약 101.08km) · 점심 웨이트 상체 · A형 · B형 매주 3회 · 토요일 휴식",
    kpiRunDaysFoot:"1월 러닝 계획 18회 · 템포 2회 · 노르웨지안 2회 · 나머지 이지런", kpiWeightFoot:"1월 웨이트 계획 13회 — 상체 5회(1/1 포함) · A형 4회 · B형 4회",
    runFoot:"1월 러닝 목표 101.08km — 주간 7.3 · 21 · 23.5 · 26 · 23.3km", wFoot:"평소 주 월 A형 · 목 상체 · 금 B형 · 1/4·1/11 주는 화 B형 · 목 A형 · 금 상체", bFoot:"",   /* 달성 게이지 아래 줄 (g12RunFoot 등) */
    timeNote:"", timeRunPlan:"",
    trendAsOf:"1/2 19:00 조회", gearNote:"가민 장비 페이지 실측 누적 · 설정 수명 기준 (1/2 19:00 조회 · 변동 없음 · <b>Novablast 6 29.9/650km · 6활동 · 1/1</b> · EVO SL 26.0/600km · 7활동 · KS900 92.2/500km · 22활동 · ONEMIX 8.2)",
    achieveList:"<li><span class=\"check\" aria-hidden=\"true\">✓</span><span><span class=\"who\">1/1(금) 신정 — 아침 상체 웨이트 29세트 실시</span> — 09:07 시작 · 29세트 469회 13,930kg · 48:20 (운동 48:20 · 휴식 0:00) · 평균 심박 114 / 최대 153 · 321kcal · 운동 부하 24 · 가민 활동 25572498717 · 이어 10:05 트레드밀 이지런 1.48km · 10:01 (평균 6′46″/km · 평균 심박 145 — 잠정 기준 130 초과 · 최대 152 · 123kcal · 운동 부하 31 · Novablast 6 · 가민 활동 25572580573) · 걸음 8,337보(최종 · 목표 11,550 달성 72% · 6.7km · 2,644kcal) · 오른 층 0층 / 내려간 층 1층 · 수면 78점(7시간 23분 · 00:29~08:03 · 권장 8시간 10분) · HRV 69ms(균형 잡힘) · 준비 상태 58(중간 · 회복 시간 14h · 10:15 갱신 · 활동 후) · 안정시 심박 51bpm · 단기 부하 416(최적) · 바디 배터리 92(아침 최고) → 28(저녁 최저)</span></li>\\n<li><span class=\"check\" aria-hidden=\"true\">○</span><span><span class=\"who\">러닝 계획 (주 4회 아침 · 101.08km)</span> — 수요일만 템포 또는 노르웨지안 — 1/6 노르웨지안 4x4(질주 10.0km/h) · 1/13 템포 9.8km/h 20분 · 1/20 노르웨지안 4x4(질주 10.5km/h) · 1/27 템포 10.3km/h 25분 · 나머지는 이지런(7′30″~8′00″/km) · 일요일은 길게 7 · 8 · 10 · 8km · 토요일 휴식</span></li>\\n<li><span class=\"check\" aria-hidden=\"true\">○</span><span><span class=\"who\">강도</span> — 대화 가능한 속도 · 평균 심박 130 이하 · 갑자기 올리지 않기 · 운동 전 간식, 운동 후 바로 식사와 따뜻한 음료</span></li>\\n<li><span class=\"check\" aria-hidden=\"true\">○</span><span><span class=\"who\">웨이트 계획 (점심 · 매주 3회)</span> — 평소 주 월 하체 A형 · 목 상체 슈퍼세트 24세트 · 금 하체 B형 — 1/4(시무식)·1/11(휴가) 주는 화 B형 · 목 A형 · 금 상체 · 1월 13회(상체 5 · A형 4 · B형 4)</span></li>", achieveNote:"",
    miles:"", chartNote:"1월 계획 — 수요일만 템포 또는 노르웨지안(1/6 · 1/20 노르웨지안 · 1/13 · 1/27 템포), 나머지는 이지런. 일요일은 길게 달리는 이지런.", bodyList:"<li>체중 — 10/27 90.5kg → 11/20 86.8kg → 11/26 86.6kg → 11/30 86.2kg → 12/7 87.0kg → 12/8 86.5kg → 12/16 85.0kg → 12/21 85.1kg → 12/23 85.0kg → 12/24 84.8kg → <b>12/25 84.7kg (최신 · 07:49 · BMI 28.0)</b> · 감량 중 (12/8 대비 −1.8kg · 12/25 84.7kg이 12월 최저)</li>\\n<li>VO₂ Max 44 (좋음 · 12/19 44로 올라감 · 12/13 43.5) · 젖산 역치 171bpm / 5:46/km</li>\\n<li>존2 — 130~143bpm (만 38세 · 안정심박 53bpm 기준)</li>\\n<li>레이스 예상 (11/19) — 5K 26:44 · 10K 58:08 · 하프 2:18:13</li>\\n<li>러닝화 (1/2 19:00 가민 장비 페이지 · 변동 없음) — KS900 92.2/500km (22활동 · 12/21) · EVO SL 26.0/600km (7활동 · 12/25) · <b>Novablast 6 29.9/650km (6활동 · 1/1)</b> · ONEMIX O-Suspension 8.2/600km (2활동 · 12/1)</li>", footer:"2027년 1월 계획(1/1 확정) — 러닝 주 4회 아침 · 점심 웨이트 상체·A형·B형 매주 3회. 잠정 기준(data/health.js)은 그대로 두어 기준을 넘은 기록은 빨갛게 표시된다. 12월에서 이어지는 체중·수면·회복·러닝화·10km 기록은 12월 파일을 그대로 읽는다.",
    cmpNote:"11월 확정 · 12월 확정 · 1월 진행 중",
    refPattern:"", refTread:"", refAb:"", refMob:"", refBase:"", refRule:""
  };

  return {DAYS:DAYS, FORM_TEXT:FORM_TEXT, KEY_TEXT:KEY_TEXT, DUR:DUR, RUN_PLAN_KM:RUN_PLAN_KM, RUN_CANCELED_KM:RUN_CANCELED_KM, ACT:ACT, ACT_LAST:ACT_LAST, DATA_DAY:DATA_DAY, RECOVERY_14:RECOVERY_14, SLEEP_LOG:SLEEP_LOG, HEIGHT_M:HEIGHT_M, WEIGHT_LOG:WEIGHT_LOG, ASSIST_OFFSET:ASSIST_OFFSET, GEAR:GEAR, MONTH_CMP:MONTH_CMP, TEN_K:TEN_K, TARGET_WEIGHT:TARGET_WEIGHT, TARGET_DATE:TARGET_DATE, TARGET_FROM:TARGET_FROM, START_WEIGHT:START_WEIGHT, ACUTE_LOG:ACUTE_LOG, STAIR_LOG:STAIR_LOG, TEXT:TEXT};
})();
