#!/usr/bin/env node
/* 대시보드 점검 — 설치할 것 없이 `node tools/check.js` 로 실행한다.
   1) index.html 안의 스크립트에 문법 오류가 없는지
   2) data/*.js 파일이 읽히고, 필요한 값이 제대로 들어 있는지
   3) 화면의 글 칸(data-text)마다 TEXT에 같은 이름의 값이 있는지
   문제가 있으면 무엇이 틀렸는지 적고 실패(종료 코드 1)로 끝난다. */
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var root = path.resolve(__dirname, "..");
var problems = [], notes = [];
function bad(msg) { problems.push(msg); }

/* 1) index.html 인라인 스크립트 문법 */
var html = fs.readFileSync(path.join(root, "index.html"), "utf8");
var re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi, m, n = 0, srcs = [];
while ((m = re.exec(html))) {
  var attrs = m[1] || "";
  var src = /\bsrc\s*=\s*"([^"]+)"/i.exec(attrs);
  if (src) { srcs.push(src[1]); continue; }
  if (/type\s*=\s*"(?!text\/javascript|module)/i.test(attrs)) { continue; }
  n++;
  try { new vm.Script(m[2], { filename: "index.html 스크립트 " + n }); }
  catch (e) { bad("index.html " + n + "번째 스크립트 문법 오류: " + e.message); }
}
notes.push("index.html 스크립트 " + n + "개 문법 확인");

/* 2) 데이터 파일 */
var dataDir = path.join(root, "data");
var allFiles = fs.existsSync(dataDir) ? fs.readdirSync(dataDir) : [];
var files = allFiles.filter(function (f) { return /^(template-)?\d{4}-\d{2}\.js$/.test(f); }).sort();
if (!allFiles.some(function (f) { return /^\d{4}-\d{2}\.js$/.test(f); })) { bad("data 폴더에 YYYY-MM.js 데이터 파일이 없다"); }
srcs.filter(function (s) { return /^data\//.test(s); }).forEach(function (s) {
  if (!fs.existsSync(path.join(root, s))) { bad("index.html이 불러오는 " + s + " 파일이 없다"); }
});
var allText = {};
/* 경고 — 점검은 통과시키되 눈에 띄게 알린다 (2026-12-22) */
var warns = [];
function warn(m) { warns.push(m); }
/* 심박 점검 기준일 — data/health.js HOLD.from (없으면 2026-12-18). 이 날부터의 실시 기록만 hr을 본다 */
var HR_FROM = "2026-12-18";
try {
  var hb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(dataDir, "health.js"), "utf8"), hb);
  var hh = hb.window.DASH_HEALTH && hb.window.DASH_HEALTH.HOLD;
  if (hh && /^\d{4}-\d{2}-\d{2}$/.test(hh.from || "")) { HR_FROM = hh.from; }
} catch (e) { /* health.js 오류는 아래 4)에서 알린다 */ }
/* 실제 달 파일은 같은 상자에서 차례로 읽는다 — 1월 파일이 12월 파일 값을 이어 받기 때문 (template-는 따로) */
var shared = { window: {}, console: console };
files.forEach(function (f) {
  var key = f.replace(/\.js$/, "").replace(/^template-/, ""), y = +key.slice(0, 4), mo = +key.slice(5, 7);
  var daysInMonth = new Date(y, mo, 0).getDate();
  var isTpl = /^template-/.test(f);
  var sandbox = isTpl ? { window: {}, console: console } : shared;
  try { vm.runInNewContext(fs.readFileSync(path.join(dataDir, f), "utf8"), sandbox, { filename: "data/" + f }); }
  catch (e) { bad("data/" + f + " 읽기 오류: " + e.message + " — 쉼표·따옴표·괄호를 먼저 확인"); return; }
  var D = sandbox.window.DASH_DATA && sandbox.window.DASH_DATA[key];
  if (!D) { bad("data/" + f + " 에 window.DASH_DATA[\"" + key + "\"]가 없다"); return; }
  var daysKey = D.DAYS ? "DAYS" : Object.keys(D).filter(function (k) { return /^DAYS_\d+$/.test(k); })[0];
  var DAYS = daysKey && D[daysKey];
  if (!Array.isArray(DAYS)) { bad(f + ": DAYS_ 배열이 없다"); return; }
  if (DAYS.length !== daysInMonth) { bad(f + ": " + daysKey + "는 " + daysInMonth + "일이어야 하는데 " + DAYS.length + "일이다"); }
  DAYS.forEach(function (day, i) {
    if (!day || day.d !== i + 1) { bad(f + ": " + daysKey + "[" + i + "]의 d가 " + (i + 1) + "이 아니다"); return; }
    ["morning", "lunch", "evening"].forEach(function (k) {
      var s = day[k];
      if (s === undefined) { bad(f + ": " + mo + "/" + day.d + " " + k + " 칸이 비어 있다(none()이라도 넣기)"); return; }
      if (!s) { return; }
      if (s.done && s.missed) { bad(f + ": " + mo + "/" + day.d + " " + k + " 에 done과 missed가 함께 있다"); }
      if (s.kind === "run" && s.done && !(typeof s.km === "number" && s.km > 0)) { bad(f + ": " + mo + "/" + day.d + " 실시한 러닝에 km 숫자가 없다"); }
      if (s.load != null && !(typeof s.load === "number" && s.load >= 0)) { bad(f + ": " + mo + "/" + day.d + " load(운동 부하)는 숫자여야 한다: " + s.load); }
      if (s.hr != null && !(typeof s.hr === "number" && s.hr > 60 && s.hr < 220)) { bad(f + ": " + mo + "/" + day.d + " hr 값이 이상하다: " + s.hr); }
      /* 스텝밀 전용 슬롯 (2026-12-22): kind "stair" — sec(초)와 층수·스텝 등 숫자 칸을 본다 */
      if (s.kind === "stair") {
        if (s.done && !(typeof s.sec === "number" && s.sec > 0)) { bad(f + ": " + mo + "/" + day.d + " " + k + " 실시한 스텝밀에 sec(초) 숫자가 없다"); }
        ["sec", "floors", "steps", "rise", "hrMax", "kcal"].forEach(function (t) { if (s[t] != null && !(typeof s[t] === "number" && s[t] >= 0)) { bad(f + ": " + mo + "/" + day.d + " " + k + " 스텝밀 " + t + "는 숫자여야 한다: " + s[t]); } });
      }
    });
  });
  if (!(typeof D.DATA_DAY === "number" && D.DATA_DAY >= 0 && D.DATA_DAY <= daysInMonth)) { bad(f + ": DATA_DAY는 0~" + daysInMonth + " 숫자여야 한다 (지금 " + D.DATA_DAY + ")"); }
  /* 앞 달에서 이어 받은 값 — 1월 파일은 12월 파일을 읽어 잇는다 (2026-12-22) */
  if (!isTpl && key === "2027-01") {
    var P = shared.window.DASH_DATA && shared.window.DASH_DATA["2026-12"];
    if (P) {
      var lw = (P.WEIGHT_LOG || []).length, lr = (P.RECOVERY_14 || []).length;
      if ((D.WEIGHT_LOG || []).length < lw) { bad(f + ": WEIGHT_LOG가 12월 기록(" + lw + "줄)을 이어 받지 못했다"); }
      if (lr && !(D.RECOVERY_14 || []).length) { bad(f + ": RECOVERY_14가 12월 기록을 이어 받지 못했다"); }
      if (D.TARGET_WEIGHT !== P.TARGET_WEIGHT || D.TARGET_DATE !== P.TARGET_DATE) { bad(f + ": TARGET_WEIGHT·TARGET_DATE가 12월 파일과 다르다"); }
      notes.push(f + " — 12월에서 이어 받음: 체중 " + (D.WEIGHT_LOG || []).length + "줄 · 회복 " + (D.RECOVERY_14 || []).length + "줄 · 수면 " + (D.SLEEP_LOG || []).length + "줄 · 러닝화 " + (D.GEAR || []).length + "켤레 · 10km " + (D.TEN_K || []).length + "건");
    }
  }
  /* (2026-12-22) 기준일 전인데 status:"planned"로 남은 날 · HOLD 기간 실시 기록의 평균 심박 hr 누락 */
  if (!isTpl && typeof D.DATA_DAY === "number") {
    var pend = DAYS.filter(function (day) { return day && day.d < D.DATA_DAY && day.status === "planned"; }).map(function (day) { return mo + "/" + day.d; });
    if (pend.length) { warn(f + ": 기준일(" + mo + "/" + D.DATA_DAY + ") 전인데 status:\"planned\"로 남은 날 " + pend.length + "일 — " + pend.join(", ") + " (done · partial · missed로 마감)"); }
    DAYS.forEach(function (day) {
      if (!day) { return; }
      var isoN = y + "-" + (mo < 10 ? "0" : "") + mo + "-" + (day.d < 10 ? "0" : "") + day.d;
      if (isoN >= HR_FROM && typeof day.note === "string" && /존2[^·—]{0,12}안/.test(day.note.replace(/<[^>]+>/g, ""))) { warn(f + ": " + mo + "/" + day.d + " note — 잠정 기간에는 '존2 안' 대신 '잠정 기준 130 이내/초과'로 쓴다"); }
      var iso = y + "-" + (mo < 10 ? "0" : "") + mo + "-" + (day.d < 10 ? "0" : "") + day.d;
      if (iso < HR_FROM) { return; }
      ["morning", "lunch", "evening"].forEach(function (k) {
        var s = day[k];
        if (!s || !s.done || s.light) { return; }
        var aero = s.kind === "run" || s.kind === "stair" || s.kind === "bike" || s.walk;
        ["label", "short", "timeDetail", "detail"].forEach(function (t) { if (typeof s[t] === "string" && /존2[^·—]{0,12}안/.test(s[t])) { warn(f + ": " + mo + "/" + day.d + " " + k + "." + t + " — 잠정 기간(" + HR_FROM + "~)에는 '존2 안' 대신 '잠정 기준 130 이내/초과'로 쓴다"); } });
        if (aero && typeof s.hr !== "number") { warn(f + ": " + mo + "/" + day.d + " " + k + " 실시 기록(" + (s.walk ? "걷기" : s.kind) + ")에 평균 심박 hr 숫자가 없다 — 심박 130 초과 표시를 할 수 없다"); }
      });
    });
  }
  if (typeof D.RUN_PLAN_KM !== "number") { bad(f + ": RUN_PLAN_KM 숫자가 없다"); }
  if (!D.TEXT || typeof D.TEXT !== "object") { bad(f + ": TEXT 묶음이 없다"); }
  else {
    Object.keys(D.TEXT).forEach(function (k) {
      if (typeof D.TEXT[k] !== "string") { bad(f + ": TEXT." + k + " 는 글(문자열)이어야 한다"); }
      allText[k] = true;
    });
  }
  if (D.DUR12 || D.DUR || D["DUR" + mo]) {
    var DUR = D.DUR || D["DUR" + mo] || D.DUR12;
    Object.keys(DUR).forEach(function (k) {
      var di = +k;
      if (di < 1 || di > daysInMonth) { bad(f + ": 운동 시간 표에 없는 날짜 " + k); return; }
      var o = DUR[k] || {};
      ["run", "w", "b", "s", "wk"].forEach(function (t) {
        if (o[t] != null && !(typeof o[t] === "number" && o[t] > 0)) { bad(f + ": 운동 시간 표 " + k + "일 " + t + "(초)는 양수 숫자여야 한다"); }
      });
      /* 스텝밀 슬롯(kind:"stair")의 sec 합과 DUR[날짜].s 가 같아야 한다 (2026-12-22) */
      var day = DAYS[di - 1], secSum = 0;
      if (day) { ["morning", "lunch", "evening"].forEach(function (kk) { var sl = day[kk]; if (sl && sl.kind === "stair" && sl.done) { secSum += (sl.sec || 0); } }); }
      if (secSum > 0 && o.s !== secSum) { bad(f + ": " + k + "일 운동 시간 s(" + (o.s || 0) + ")가 스텝밀 슬롯 sec 합(" + secSum + ")과 다르다"); }
      if (secSum === 0 && o.s) { bad(f + ": " + k + "일 운동 시간 s가 있는데 실시한 스텝밀(kind:\"stair\") 슬롯이 없다"); }
    });
    DAYS.forEach(function (day) {
      ["morning", "lunch", "evening"].forEach(function (kk) {
        var sl = day[kk];
        if (sl && sl.kind === "stair" && sl.done) {
          var o2 = DUR[day.d];
          if (!(o2 && typeof o2.s === "number" && o2.s > 0)) { bad(f + ": " + mo + "/" + day.d + " " + kk + " 스텝밀 슬롯이 있는데 운동 시간 표 " + day.d + "일 s(초)가 없다"); }
        }
      });
    });
  }
  /* 스텝밀 하루 한 줄 STAIR_LOG (2026-12-22) — d · min · fl · hr 필수 */
  if (D.STAIR_LOG != null) {
    if (!Array.isArray(D.STAIR_LOG)) { bad(f + ": STAIR_LOG는 배열이어야 한다"); }
    else { D.STAIR_LOG.forEach(function (o, i) {
      var w = f + ": STAIR_LOG " + (i + 1) + "번째 줄";
      if (!o || !(typeof o.d === "number" && o.d >= 1 && o.d <= daysInMonth)) { bad(w + " d는 1~" + daysInMonth + " 날짜 숫자"); return; }
      ["min", "fl", "hr"].forEach(function (t) { if (!(typeof o[t] === "number" && o[t] > 0)) { bad(w + " (" + mo + "/" + o.d + ") " + t + " 숫자가 없다 (min·fl·hr 필수)"); } });
      ["hrMax", "load", "sec", "steps", "rise", "kcal"].forEach(function (t) { if (o[t] != null && !(typeof o[t] === "number" && o[t] >= 0)) { bad(w + " (" + mo + "/" + o.d + ") " + t + "는 숫자"); } });
      if (o.at != null && !/^(morning|lunch|evening)$/.test(o.at)) { bad(w + " at은 morning · lunch · evening 중 하나"); }
      if (DUR && DUR[o.d] && DUR[o.d].s != null) { warn(w + " (" + mo + "/" + o.d + ") — STAIR_LOG가 있으면 운동 시간 s는 화면이 계산하니 DUR에 적지 않는다"); }
    }); }
  }
  /* 화면 글에 바뀐 과정 문구 (2026-12-22) — 최종값만 적는다: 지시·옮김·이월·정정 전 값은 적지 않는다 */
  if (!isTpl) {
    var HIST = /지시|옮겨|옮긴|옮겼|옮김|이월|에서 이동|앞당겨|에서 정정|로 정정|정정했|19:00 잠정|잠정 [0-9][0-9,]*보|대비 [+−-][0-9,]+보|→ 최종/, hist = [];
    var look = function (where, v) { if (typeof v === "string") { var m = v.replace(/<[^>]+>/g, "").match(HIST); if (m) { hist.push(where + "(" + m[0] + ")"); } } };
    Object.keys(D.TEXT || {}).forEach(function (k) { look("TEXT." + k, D.TEXT[k]); });
    Object.keys(D.KEY_TEXT || {}).forEach(function (k) { look("KEY_TEXT." + k, D.KEY_TEXT[k]); });
    DAYS.forEach(function (day) {
      if (!day) { return; }
      look(mo + "/" + day.d + " note", day.note);
      ["morning", "lunch", "evening"].forEach(function (k) { var s = day[k]; if (s) { ["label", "short", "timeDetail", "detail"].forEach(function (t) { look(mo + "/" + day.d + " " + k + "." + t, s[t]); }); } });
    });
    if (hist.length) { warn(f + ": 화면 글에 바뀐 과정 문구 " + hist.length + "곳 — " + hist.slice(0, 6).join(", ") + (hist.length > 6 ? " 외" : "") + " (최종값만 남기고 지시·옮김·정정 전 값은 지운다)"); }
  }
  if (D.ACUTE_LOG != null) {
    if (!Array.isArray(D.ACUTE_LOG)) { bad(f + ": ACUTE_LOG는 배열이어야 한다"); }
    else { D.ACUTE_LOG.forEach(function (o, i) {
      var w = f + ": ACUTE_LOG " + (i + 1) + "번째 줄";
      if (!o || !/^\d{1,2}\/\d{1,2}$/.test(o.d || "")) { bad(w + " d는 \"M/D\" (예: \"12/22\")"); return; }
      if (!(typeof o.load === "number" && o.load >= 0)) { bad(w + " (" + o.d + ") load는 숫자"); }
      if ((o.lo != null || o.hi != null) && !(typeof o.lo === "number" && typeof o.hi === "number" && o.lo < o.hi)) { bad(w + " (" + o.d + ") 최적 범위는 lo < hi 숫자 둘 다"); }
      if (o.st != null && typeof o.st !== "string") { bad(w + " (" + o.d + ") st는 글자"); }
      if (o.src != null && o.src !== "capture") { bad(w + " (" + o.d + ") src는 \"capture\"(화면 캡처 추정치)만 쓴다 — 정확한 값이면 src를 빼기"); }
    }); }
  }
  if (Array.isArray(D.WEIGHT_LOG)) { D.WEIGHT_LOG.forEach(function (w) { if (!(typeof w.kg === "number" && w.kg > 30 && w.kg < 200)) { bad(f + ": WEIGHT_LOG " + w.d + " kg 값이 이상하다"); } }); }
  if (Array.isArray(D.TEN_K)) { D.TEN_K.forEach(function (r) { if (!/^(\d+:)?\d{1,2}:\d{2}$/.test(r.time)) { bad(f + ": TEN_K " + r.d + " 시간 형식은 59:12 또는 1:03:11"); } }); }
  if (D.TARGET_WEIGHT != null && typeof D.TARGET_WEIGHT !== "number") { bad(f + ": TARGET_WEIGHT는 숫자 또는 null"); }
  if (D.TARGET_DATE != null && !/^\d{4}-\d{2}-\d{2}$/.test(D.TARGET_DATE)) { bad(f + ": TARGET_DATE는 2027-06-30 같은 YYYY-MM-DD 형식"); }
  if (D.TARGET_FROM != null && !(D.TARGET_FROM && /^\d{1,2}\/\d{1,2}$/.test(D.TARGET_FROM.d) && typeof D.TARGET_FROM.kg === "number")) { bad(f + ": TARGET_FROM은 {d:\"12/14\",kg:85.0} 형식"); }
  if (Array.isArray(D.RECOVERY_14)) { D.RECOVERY_14.forEach(function (r) { if (!(typeof r.ready === "number" && typeof r.hrv === "number")) { bad(f + ": RECOVERY_14 " + r.d + " 의 ready·hrv는 숫자여야 한다 (오늘 판단 카드가 쓴다)"); }
    ["acute", "rhr", "bb", "vo2", "recH", "stress"].forEach(function (k) { if (r[k] != null && typeof r[k] !== "number") { bad(f + ": RECOVERY_14 " + r.d + " 의 " + k + "는 숫자여야 한다 (따옴표 없이)"); } });
    ["status", "acuteSt"].forEach(function (k) { if (r[k] != null && typeof r[k] !== "string") { bad(f + ": RECOVERY_14 " + r.d + " 의 " + k + "는 글이어야 한다"); } });
  }); }
  notes.push("data/" + f + " 확인 (" + DAYS.length + "일 · 기록 기준 " + mo + "/" + D.DATA_DAY + ")");
});

/* 3) 글 칸 이름 — 12월 화면 틀의 칸은 데이터 파일 중 하나(12월 파일)에 있으면 된다. 새 달 파일은 짧은 이름(today 등)도 쓸 수 있다 */
Object.keys(allText).forEach(function (k) { if (!/^[mg]12/.test(k)) { var c = k.charAt(0).toUpperCase() + k.slice(1); allText["m12" + c] = true; allText["g12" + c] = true; } });
var tre = /data-text="([^"]+)"/g, t;
while ((t = tre.exec(html))) { if (!allText[t[1]]) { bad("index.html의 글 칸 \"" + t[1] + "\"에 들어갈 TEXT." + t[1] + " 값이 데이터 파일에 없다"); } }

/* 4) 건강 기록 data/health.js (2026-12-18) — 있으면 모양을 본다 */
(function () {
  var hp = path.join(dataDir, "health.js");
  if (!fs.existsSync(hp)) { return; }
  var box = { window: {} };
  try { vm.runInNewContext(fs.readFileSync(hp, "utf8"), box, { filename: "data/health.js" }); }
  catch (e) { bad("data/health.js 읽기 오류: " + e.message + " — 쉼표·따옴표·괄호를 먼저 확인"); return; }
  var H = box.window.DASH_HEALTH;
  if (!H) { bad("data/health.js 에 window.DASH_HEALTH가 없다"); return; }
  var isD = function (x) { return typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x); };
  var num = function (x) { return typeof x === "number" && isFinite(x); };
  var bp = function (a, where) {
    if (a == null) { return; }
    if (!Array.isArray(a)) { bad(where + "는 [[수축기, 이완기, 맥박], ...] 모양이어야 한다"); return; }
    a.forEach(function (x, i) { if (!Array.isArray(x) || !num(x[0]) || !num(x[1]) || (x[2] != null && !num(x[2]))) { bad(where + " " + (i + 1) + "번째 측정값이 [숫자, 숫자, 숫자 또는 null]이 아니다"); } });
  };
  (H.BP_LOG || []).forEach(function (o, i) { if (!isD(o.d)) { bad("BP_LOG " + (i + 1) + "번째 줄 날짜 d가 YYYY-MM-DD가 아니다"); } bp(o.am, "BP_LOG " + o.d + " am"); bp(o.pm, "BP_LOG " + o.d + " pm"); });
  (H.HEADACHE_LOG || []).forEach(function (o, i) { if (!isD(o.d)) { bad("HEADACHE_LOG " + (i + 1) + "번째 줄 날짜가 YYYY-MM-DD가 아니다"); } if (o.min != null && !num(o.min)) { bad("HEADACHE_LOG " + o.d + " min(분)은 숫자"); } if (o.eye && !/^(한쪽|양쪽)$/.test(o.eye)) { bad("HEADACHE_LOG " + o.d + " eye는 \"한쪽\" 또는 \"양쪽\""); } });
  (H.SYMPTOM_LOG || []).forEach(function (o, i) { if (!isD(o.d)) { bad("SYMPTOM_LOG " + (i + 1) + "번째 줄 날짜가 YYYY-MM-DD가 아니다"); } });
  (H.REDUCE_PLAN || []).forEach(function (o, i) { if (!isD(o.from) || (o.to && !isD(o.to))) { bad("REDUCE_PLAN " + (i + 1) + "번째 줄 from/to가 YYYY-MM-DD가 아니다"); } });
  (H.WEIGHT_PLAN || []).forEach(function (o, i) { if (!isD(o.d) || !num(o.kg)) { bad("WEIGHT_PLAN " + (i + 1) + "번째 줄은 {d:\"YYYY-MM-DD\", kg:숫자}"); } });
  if (H.HOLD && ((H.HOLD.from && !isD(H.HOLD.from)) || (H.HOLD.until && !isD(H.HOLD.until)))) { bad("HOLD from/until이 YYYY-MM-DD가 아니다"); }
  notes.push("data/health.js 확인 (혈압 " + (H.BP_LOG || []).length + "일 · 두통 " + (H.HEADACHE_LOG || []).length + "건)");
})();

notes.forEach(function (s) { console.log("· " + s); });
if (warns.length) { console.log("\n경고 " + warns.length + "건 (점검은 통과):"); warns.forEach(function (w) { console.log("  ⚠ " + w); }); }
if (problems.length) {
  console.error("\n문제 " + problems.length + "건:");
  problems.forEach(function (p) { console.error("  ✗ " + p); });
  process.exit(1);
}
console.log("\n✓ 점검 통과");
