---
name: recap
description: 2026 AI 리캡 영상 만들기. 사용자가 "AI 리캡", "올해 AI 결산", "리캡 영상 만들어 줘"라고 하거나 /asap-recap:recap 을 부르면 쓴다. 이 컴퓨터의 Claude Code·Codex 기록을 세서 asapai.co.kr/lab/recap 링크를 만들고 브라우저로 열어 MP4를 저장한다.
license: MIT
allowed-tools: Bash(python3 *recap_stats.py*), Bash(open *asapai.co.kr/lab/recap*), Bash(xdg-open *asapai.co.kr/lab/recap*), Bash(cmd /c start *asapai.co.kr/lab/recap*)
---

사용자의 2026 AI 리캡 영상을 만든다. 사용자에게 아무것도 고르게 하지 않는다. 말투는 해요체, 짧게. Claude Code와 Codex 어디서 불러도 같은 순서로 한다.

영상에 넣을 이름: 사용자가 스킬을 부르며 함께 적은 이름이나 닉네임 (예: `/asap-recap:recap 민수`, "ASAP 이름으로 리캡 만들어 줘" → 민수, ASAP). 14자까지. 없으면 이름 없이 만들고 묻지 않는다.

## 1. 내 기록에서 숫자 뽑기

아래 명령 하나를 실행한다. `<이 SKILL.md가 있는 폴더>` 는 지금 읽고 있는 이 파일의 폴더 경로로 바꾼다. 이 컴퓨터의 Claude Code·Codex 기록만 읽고 아무 데도 보내지 않는다.

```bash
python3 "<이 SKILL.md가 있는 폴더>/scripts/recap_stats.py"
```

`error` 가 나오면 그 문장을 전하고, "https://asapai.co.kr/lab/recap/ 에서 질문을 복사해 평소 쓰는 AI에 붙여 넣어 보세요"라고 안내하고 끝낸다.

## 2. 링크 값 채우기

결과 JSON과 네 메모리(있으면)만 보고 채운다. **확인할 수 없는 값은 지어내지 말고 뺀다.**

| 키 | 값 |
|---|---|
| `name` | 위 이름. 없으면 뺀다 |
| `tools` | 많이 쓴 순서로 최대 3개, 쉼표로 구분. `uses_claude_code` 면 `Claude+Code`, `uses_codex` 면 `Codex` (둘 다면 `claude_code_prompts`·`codex_prompts` 가 큰 쪽이 먼저). 네가 확실히 아는 다른 AI 도구가 있으면 더한다 |
| `days` | `days` 그대로 |
| `m` | `months` 12개를 쉼표로 |
| `time` | `time` 그대로 (null 이면 뺀다) |
| `say` | `say` 를 `번호~비율` 로 쉼표 연결 (예: `5~41,1~21`) |
| `topics` | `projects`(폴더 이름·질문 수)와 `sample`(질문 표본)을 보고 올해 유난히 파고든 주제 3개. 고유명사나 구체적인 대상이 들어가게 4~16자, `주제~비율` (비율은 projects 비중으로 어림). 공부·업무·코딩처럼 넓은 말은 금지 |
| `start` | 질문하는 방식: 0 생각나는 대로 바로 친다 / 1 대충 정리해서 묻는다 / 2 예시부터 붙여 넣는다 / 3 조건을 꼼꼼히 적는다. `median_prompt_chars` 와 표본으로 고른다 (짧고 즉흥적이면 0, 길고 조건이 많으면 3) |
| `done` | 답을 받은 뒤: 0 첫 답이면 충분 / 1 한두 번 고쳐 달라 한다 / 2 마음에 들 때까지 다시 / 3 한 줄씩 직접 다듬는다. 표본의 "다시·수정·고쳐" 빈도로 고른다 |
| `stuck` | 막혔을 때: 0 다른 AI한테 물어본다 / 1 질문을 처음부터 다시 쓴다 / 2 일단 잔다 / 3 될 때까지 붙잡는다. 표본으로 판단이 안 서면 뺀다 |

표본 속 비밀번호·키·개인 정보는 주제로 쓰지 않는다.

## 3. 바로 열기

값을 `키=값` 으로 `&` 로 이어 링크를 만든다. 링크에 공백을 넣지 않고 띄어쓰기는 `+` 로 쓴다. 끝에 `&save=1` 을 붙인다.

```
https://asapai.co.kr/lab/recap/#name=민수&tools=Claude+Code,Codex&start=0&done=2&time=2&m=0,1,1,2,3,3,4,4,4,4,4,4&days=201&topics=유튜브+쇼츠+자동화~38,인스타+캐러셀+제작~30,노치+앱+만들기~11&say=5~41,1~21,2~17,0~8,4~7&stuck=3&save=1
```

기본 브라우저로 연다. macOS `open "링크"`, Linux `xdg-open "링크"`, Windows `cmd /c start "" "링크"`. 페이지가 열리면 30초쯤 뒤 MP4가 다운로드 폴더에 저장된다.

## 4. 알려 주기

1. "브라우저에서 영상을 만드는 중이에요. 30초쯤 뒤 다운로드 폴더에 MP4가 저장돼요."
2. 채운 값 한 줄 요약 (예: 201일 · 밤 7–11시 · 1위 주제 …)
3. `save=1` 을 뺀 링크 (다시 보거나 친구에게 보여 줄 때)
4. 추정한 값이 있으면 한 줄로 밝힌다. 기록은 이 컴퓨터 밖으로 나가지 않았다고 덧붙인다.
