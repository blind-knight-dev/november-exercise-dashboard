#!/usr/bin/env python3
"""가민 커넥트 숫자를 모아 data/garmin-auto/YYYY-MM-DD.json 에 저장합니다.

- GitHub Actions(.github/workflows/garmin-collect.yml)에서만 돌리는 용도입니다.
- 토큰은 환경 변수 GARMIN_TOKENS(비밀 값)에서만 읽고, 파일·로그에 남기지 않습니다.
- 피클이 관리하는 data/2026-12.js 같은 달 파일은 건드리지 않습니다.
- 저장소가 공개라서, 지금 대시보드에 이미 올라가는 수준의 요약 숫자만 남깁니다
  (위치·경로·기기 번호·원본 응답은 저장하지 않음).
"""
import argparse
import datetime as dt
import json
import os
import pathlib
import sys

try:
    from zoneinfo import ZoneInfo
    KST = ZoneInfo("Asia/Seoul")
except Exception:  # pragma: no cover
    KST = dt.timezone(dt.timedelta(hours=9))

OUT_DIR = pathlib.Path(__file__).resolve().parent.parent / "data" / "garmin-auto"


def _dig(obj, *path):
    for key in path:
        if isinstance(obj, dict):
            obj = obj.get(key)
        elif isinstance(obj, list) and isinstance(key, int) and -len(obj) <= key < len(obj):
            obj = obj[key]
        else:
            return None
    return obj


def _num(v, nd=None):
    if isinstance(v, bool) or v is None:
        return None
    try:
        f = float(v)
    except (TypeError, ValueError):
        return None
    return round(f, nd) if nd is not None else (int(f) if f == int(f) else f)


def _safe(fn, *args):
    try:
        return fn(*args)
    except Exception as e:  # 한 항목이 실패해도 나머지는 모읍니다.
        print(f"  - {getattr(fn, '__name__', fn)} 건너뜀: {type(e).__name__}", file=sys.stderr)
        return None


def _first_device(d):
    """{기기번호: {...}} 형태에서 값 하나만 꺼냅니다(기기 번호는 저장 안 함)."""
    if isinstance(d, dict) and d:
        return next(iter(d.values()))
    return None


def build_day(api, day: str) -> dict:
    rec = {"date": day}

    stats = _safe(api.get_stats, day) or {}
    rec["rhr"] = _num(stats.get("restingHeartRate"))
    rec["stress"] = _num(stats.get("averageStressLevel"))
    rec["bbHigh"] = _num(stats.get("bodyBatteryHighestValue"))
    rec["bbLow"] = _num(stats.get("bodyBatteryLowestValue"))
    rec["steps"] = _num(stats.get("totalSteps"))

    sleep = _safe(api.get_sleep_data, day) or {}
    rec["sleep"] = _num(_dig(sleep, "dailySleepDTO", "sleepScores", "overall", "value"))
    secs = _num(_dig(sleep, "dailySleepDTO", "sleepTimeSeconds"))
    rec["sleepH"] = round(secs / 3600, 1) if secs else None

    hrv = _safe(api.get_hrv_data, day) or {}
    rec["hrv"] = _num(_dig(hrv, "hrvSummary", "lastNightAvg"))
    rec["hrvSt"] = _dig(hrv, "hrvSummary", "status")

    ready = _safe(api.get_training_readiness, day)
    if isinstance(ready, list) and ready:
        ready = ready[0]
    rec["ready"] = _num(_dig(ready, "score"))
    rec["recH"] = _num(_dig(ready, "recoveryTime"))
    if rec["recH"] is not None:
        rec["recH"] = round(rec["recH"] / 60, 1)  # 분 단위로 가정 → 시간 (첫 수집 때 가민 앱 값과 맞춰 볼 것)

    ts = _safe(api.get_training_status, day) or {}
    latest = _first_device(_dig(ts, "mostRecentTrainingStatus", "latestTrainingStatusData"))
    rec["statusKey"] = _dig(latest, "trainingStatusFeedbackPhrase")
    rec["acute"] = _num(_dig(latest, "acuteTrainingLoadDTO", "dailyTrainingLoadAcute"))
    rec["acuteStKey"] = _dig(latest, "acuteTrainingLoadDTO", "acwrStatus")
    rec["vo2"] = _num(_dig(ts, "mostRecentVO2Max", "generic", "vo2MaxPreciseValue"), 1)

    acts = _safe(api.get_activities_by_date, day, day) or []
    rec["acts"] = []
    for a in acts if isinstance(acts, list) else []:
        dur = _num(a.get("duration"))
        dist = _num(a.get("distance"))
        rec["acts"].append({
            "name": a.get("activityName"),
            "type": _dig(a, "activityType", "typeKey"),
            "start": (a.get("startTimeLocal") or "")[11:16] or None,
            "min": round(dur / 60) if dur else None,
            "km": round(dist / 1000, 2) if dist else None,
            "avgHr": _num(a.get("averageHR")),
            "load": _num(a.get("activityTrainingLoad"), 0),
        })

    rec["collectedAt"] = dt.datetime.now(KST).strftime("%Y-%m-%dT%H:%M+09:00")
    return rec


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=2, help="오늘부터 며칠 전까지 모을지 (기본 2: 어제·오늘)")
    args = ap.parse_args()

    token = os.environ.get("GARMIN_TOKENS", "").strip()
    if not token:
        print("GARMIN_TOKENS 비밀 값이 없어 아무것도 하지 않고 끝냅니다.")
        return 0

    from garminconnect import Garmin

    api = Garmin()
    api.login(token)  # 토큰 문자열을 바로 넣습니다(파일로 저장하지 않음).

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    today = dt.datetime.now(KST).date()
    for back in range(max(1, args.days) - 1, -1, -1):
        day = (today - dt.timedelta(days=back)).isoformat()
        print(f"{day} 모으는 중")
        rec = build_day(api, day)
        (OUT_DIR / f"{day}.json").write_text(
            json.dumps(rec, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
