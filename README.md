# 운동 대시보드

https://blind-knight-dev.github.io/november-exercise-dashboard/

## 파일 구성

| 파일 | 내용 | 매일 고치나 |
|---|---|---|
| `data/2026-12.js` | 12월 데이터와 글 칸(TEXT) | 예 — 매일 20시 동기화 때 이 파일만 |
| `index.html` | 화면(디자인·계산 코드), 10·11월 기록 | 아니오 — 화면을 바꿀 때만 |
| `tools/check.js` | 점검 스크립트 | 아니오 |

## 매일 업데이트 순서

1. `data/2026-12.js`에서 가민 값을 고친다: `DATA_DAY`, `DAYS_12`의 그날 칸(`done:true` / `missed:true`, `km`, `hr`), `DUR12`, `ACT_12`, `RECOVERY_14`, `WEIGHT_LOG`, `GEAR`, `MONTH_CMP`.
2. 바뀐 문구는 같은 파일 맨 아래 `TEXT`에서 고친다. 키 이름이 화면의 칸 이름이다 (`m12Today`, `m12AchieveList` 등).
3. `node tools/check.js`를 실행해 `✓ 점검 통과`를 확인한다. GitHub에 올리면 Actions의 "대시보드 점검"이 같은 검사를 한다.

자동 계산되는 것: 실적/목표 거리와 "오늘까지 계획 대비", 존2 심박 점검, 10km·체중 목표 추이, 미실시 막대(점선), 달성 현황 접기(최근 2일만 펼침).

- 새 10km 이상 기록 → `TEN_K`에 한 줄 추가
- 목표 체중을 정하면 → `TARGET_WEIGHT`에 숫자

## 오류가 나면

데이터 파일에 문법 오류가 있으면 화면 맨 위에 빨간 안내가 뜬다(조용히 빈 화면이 되지 않는다). 점검은 오류를 알려 줄 뿐 배포를 막지는 않으므로, 빨간 안내나 Actions 실패 메일을 보면 바로 고친다.

## 새 달 추가

`data/2026-12.js`를 복사해 `data/2027-01.js`로 만들고 키를 `"2027-01"`로 바꾼다. `index.html`에는 12월 탭 블록을 복사한 1월 탭과 `<script src="data/2027-01.js"></script>`를 추가한다.
