#!/usr/bin/env python3
"""2026 AI 리캡용 숫자 뽑기. 내 컴퓨터의 Claude Code·Codex 기록만 읽고, 아무 데도 보내지 않는다.
출력(JSON): 대화한 날 수, 달별 빈도(0~4), 시간대, 자주 한 말 비율, 프로젝트별 비중, 주제 판단용 질문 표본."""
import json, os, random, re, sys, glob, datetime as dt
from collections import Counter

YEAR = int(os.environ.get("RECAP_YEAR", "2026"))
HOME = os.path.expanduser("~")
prompts = []  # (local datetime, text, project)

def add(ts, text, proj=""):
    if not isinstance(text, str):
        return
    t = text.strip()
    if not t or t.startswith("<") or t.startswith("/") or t.startswith("[Request interrupted") or len(t) < 2:
        return
    try:
        if isinstance(ts, (int, float)):
            d = dt.datetime.fromtimestamp(ts / 1000 if ts > 1e11 else ts)
        else:
            d = dt.datetime.fromisoformat(str(ts).replace("Z", "+00:00")).astimezone().replace(tzinfo=None)
    except Exception:
        return
    if d.year == YEAR:
        prompts.append((d, t, proj))

# Claude Code: 프로젝트별 대화 기록
seen_uuid = set()
for f in glob.glob(f"{HOME}/.claude/projects/*/*.jsonl"):
    proj = "-".join([x for x in os.path.basename(os.path.dirname(f)).split("-") if x][-2:]) or "home"
    try:
        for line in open(f, encoding="utf-8", errors="ignore"):
            if '"type":"user"' not in line.replace(" ", ""):
                continue
            try:
                j = json.loads(line)
            except Exception:
                continue
            if j.get("type") != "user" or j.get("isMeta") or j.get("isSidechain") or j.get("isCompactSummary"):
                continue
            # 이어 하기·포크한 대화는 앞 기록을 새 파일에 그대로 복사한다 → 같은 메시지(uuid)는 한 번만
            u = j.get("uuid")
            if u in seen_uuid:
                continue
            seen_uuid.add(u)
            # claude -p 같은 자동 실행(스크립트·예약 작업)은 내가 친 말이 아니다
            if str(j.get("entrypoint", "")).startswith("sdk"):
                continue
            c = (j.get("message") or {}).get("content")
            if isinstance(c, list):
                c = " ".join(x.get("text", "") for x in c if isinstance(x, dict) and x.get("type") == "text")
            add(j.get("timestamp"), c, proj)
    except Exception:
        pass
has_claude = bool(prompts)

n_claude = len(prompts)

# Codex: 데스크톱 앱·CLI 대화(sessions/**/rollout-*.jsonl 의 사용자 입력) + history.jsonl(ts=초, text). 같은 날 같은 문장은 한 번만
seen = set()
def add_codex(ts, text, proj):
    if not isinstance(text, str) or not text.strip():
        return
    k = (str(ts)[:10], text.strip()[:200])
    if k in seen:
        return
    seen.add(k)
    add(ts, text, proj)
for f in glob.glob(f"{HOME}/.codex/sessions/**/rollout-*.jsonl", recursive=True):
    proj = "codex"
    try:
        for line in open(f, encoding="utf-8", errors="ignore"):
            if '"role":"user"' not in line.replace(" ", "") and '"cwd"' not in line:
                continue
            try:
                j = json.loads(line)
            except Exception:
                continue
            p = j.get("payload") or {}
            if j.get("type") == "session_meta" and p.get("cwd"):
                proj = "codex-" + "-".join([x for x in str(p["cwd"]).split("/") if x][-1:])
            if j.get("type") == "response_item" and p.get("role") == "user":
                for x in p.get("content") or []:
                    if isinstance(x, dict) and x.get("type") == "input_text":
                        t = x.get("text", "")
                        if t.startswith("#") or "<INSTRUCTIONS>" in t[:300]:
                            continue
                        add_codex(j.get("timestamp"), t, proj)
    except Exception:
        pass
f = f"{HOME}/.codex/history.jsonl"
if os.path.exists(f):
    for line in open(f, encoding="utf-8", errors="ignore"):
        try:
            j = json.loads(line)
            ts = j.get("ts")
            add_codex(dt.datetime.fromtimestamp(ts).isoformat() if isinstance(ts, (int, float)) else ts, j.get("text"), "codex")
        except Exception:
            pass
n_codex = len(prompts) - n_claude
has_codex = n_codex > 0

if not prompts:
    print(json.dumps({"error": f"{YEAR}년 기록을 찾지 못했어요"}, ensure_ascii=False))
    sys.exit(0)

days = sorted({p[0].date() for p in prompts})
per_month = Counter(d.month for d in days)
def level(n):
    return 0 if n == 0 else 1 if n <= 3 else 2 if n <= 9 else 3 if n <= 19 else 4
months = [level(per_month.get(m, 0)) for m in range(1, 13)]

# 시간: 시각별 질문 수에서 가장 붐빈 3시간 구간(자정을 넘지 않게)
hour_c = Counter(d.hour for d, _, _ in prompts)
hours = [hour_c.get(h, 0) for h in range(24)]
best = max(range(22), key=lambda h: sum(hours[h:h + 3]))
time_range = [best, best + 3]
time_share = round(sum(hours[best:best + 3]) * 100 / len(prompts))

# 묻는 방식(즉흥 -1 ↔ 설계 1): 150자 이상이거나 여러 줄로 조건을 적은 질문 비율
long_ratio = sum(1 for _, t, _ in prompts if len(t) >= 150 or t.count("\n") >= 2) / len(prompts)
ask_score = round(max(-1.0, min(1.0, (long_ratio - 0.25) / 0.25)), 2)
# 답을 받은 뒤(빠르게 -1 ↔ 끝까지 1): 짧게 고쳐 달라는 말(다시·아니·말고·수정·바꿔·빼 줘·좀 더 …) 비율
FIX = re.compile(r"다시|아니|말고|수정|고쳐|바꿔|빼줘|빼 줘|ㄴㄴ|틀렸|이상해|안 ?돼|안됨|좀 더|더 ")
fix_ratio = sum(1 for _, t, _ in prompts if len(t) <= 80 and FIX.search(t)) / len(prompts)
react_score = round(max(-1.0, min(1.0, (fix_ratio - 0.10) / 0.10)), 2)

# 자주 한 말: 미리 정한 목록 없이, 내가 실제로 짧게 친 말을 그대로 센다(2~20자, 끝 문장부호·공백만 다듬음)
def clean(t):
    t = re.sub(r"\s+", " ", t.strip())
    return re.sub(r"[\s.!~ㅎㅋ]+$", "", t)
short_c = Counter()
for _, t, _ in prompts:
    c = clean(t)
    if 2 <= len(c) <= 20 and "\n" not in t.strip() and not re.search(r"https?://|/Users/|[A-Za-z0-9_]{25,}", c):
        short_c[c] += 1
frequent_short = [[t, n] for t, n in short_c.most_common(40) if n >= 2]

projects = Counter(p[2] for p in prompts).most_common(8)
random.seed(YEAR)
short = [t for _, t, _ in prompts if len(t) <= 400]
sample = [t[:140].replace("\n", " ") for t in random.sample(short, min(120, len(short)))]
lens = sorted(len(t) for _, t, _ in prompts)

print(json.dumps({
    "year": YEAR, "prompts": len(prompts), "days": len(days), "first_day": str(days[0]),
    "months": months, "month_days": [per_month.get(m, 0) for m in range(1, 13)],
    "time_range": time_range, "time_share": time_share, "hours": hours,
    "ask_score": ask_score, "long_prompt_pct": round(long_ratio * 100), "react_score": react_score, "fix_prompt_pct": round(fix_ratio * 100),
    "frequent_short": frequent_short, "uses_claude_code": has_claude, "uses_codex": has_codex,
    "claude_code_prompts": n_claude, "codex_prompts": n_codex,
    "median_prompt_chars": lens[len(lens) // 2], "projects": projects, "sample": sample,
}, ensure_ascii=False))
