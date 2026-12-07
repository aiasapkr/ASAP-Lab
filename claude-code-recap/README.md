# ASAP 2026 AI 리캡

Claude Code나 Codex에서 한 번 부르면 올해 내 AI 사용 기록으로 46초 스토리 영상(MP4, 1080×1920)이 만들어져요. 아무것도 고르지 않아도 돼요. 대화한 날, 달별 빈도, 많이 쓴 시간대, 자주 한 말, 많이 파고든 주제, 나의 AI 유형이 들어가요.

코드 에이전트를 안 쓰면 웹에서 질문을 복사해 ChatGPT·Claude·Gemini에 붙여 넣어 만들 수 있어요: https://asapai.co.kr/lab/recap/

## Claude Code

```
claude plugin marketplace add aiasapkr/ASAP-Lab
claude plugin install asap-recap@asap-themes
```

Claude Code를 종료했다가 다시 켜고, 새 대화에서 입력해요. 이름을 같이 적으면 영상에 들어가요.

```
/asap-recap:recap 민수
```

## Codex

```
codex plugin marketplace add aiasapkr/ASAP-Lab
codex plugin add asap-recap@asap-lab
```

Codex를 다시 켜고, 새 대화에서 "내 2026 AI 리캡 영상 만들어 줘"라고 말해요.

## 기록은 어디로 가나요

스킬의 스크립트(`skills/recap/scripts/recap_stats.py`)가 이 컴퓨터의 `~/.claude/projects`, `~/.codex/sessions`, `~/.codex/history.jsonl`을 읽어 날짜·시간대·자주 한 말만 셉니다. 기록 원문은 어디에도 올리지 않아요. 영상은 브라우저 안에서 만들어지고, 링크에는 요약된 숫자와 주제 이름만 들어가요.

플러그인 하나에 Claude Code용(`.claude-plugin`)과 Codex용(`.codex-plugin`) 설명 파일이 같이 있고, 실제 내용은 둘 다 같은 스킬(`skills/recap/SKILL.md`)이에요. ASAP이 만든 비공식 플러그인이에요(MIT).
