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
            if j.get("type") != "user" or j.get("isMeta") or j.get("isSidechain"):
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

# 페이지 시간대: 0 아침 6–9시 / 1 낮 12–17시 / 2 밤 19–23시 / 3 새벽 0–4시
B = [(6, 9), (12, 17), (19, 23), (0, 4)]
tc = Counter()
for d, _, _ in prompts:
    for i, (a, b) in enumerate(B):
        if a <= d.hour < b:
            tc[i] += 1
time_idx = tc.most_common(1)[0][0] if tc else None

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
    "time": time_idx, "time_counts": {str(k): v for k, v in tc.items()},
    "frequent_short": frequent_short, "uses_claude_code": has_claude, "uses_codex": has_codex,
    "claude_code_prompts": n_claude, "codex_prompts": n_codex,
    "median_prompt_chars": lens[len(lens) // 2], "projects": projects, "sample": sample,
}, ensure_ascii=False))
