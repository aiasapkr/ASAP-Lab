# 에이전트를 실무에 넣는 13단계 (ASAP 스킬)

앤트로픽 현장 엔지니어(FDE) 팀이 고객사와 에이전트 하나를 아이디어에서 운영까지 가져가는 절차를 공개했어요. 5단계 13스텝이에요. 이 스킬은 그 절차를 한국어로 정리해서, 내 서비스의 일 하나에 바로 대입해 보게 해 줘요.

에이전트로 만들고 싶은 일을 말하면 Claude가 이렇게 같이 봐요.

1. 다른 해법(그냥 코드, API 한 번, 기존 도구)으로 되는 일은 아닌지 단계별로 나눠 보기
2. 기술 적합 5문항, 사업 적합 5문항으로 2×2 칸에 놓기
3. 만들 준비 5가지(시스템, 업무 지식, 데이터 권한, 사람, 보안 검토) 확인
4. 결론: 만들기 · 보류 · 다른 도구로 · 보관함
5. 만들기면 요구 문서, 구조, 플랫폼, 합격 기준, 평가 세트, 반복 개선, 섀도 모드, 출시, 유지까지 계획서로

결과는 프로젝트 폴더의 `AGENT_PLAN.md` 한 파일로 남아요. 모르는 칸은 지어내지 않고 `확인 필요`로 비워 두고, 누구에게 물어야 하는지 적어 줘요.

## 설치

```
claude plugin marketplace add aiasapkr/ASAP-Lab
claude plugin install asap-agent-playbook@asap-themes
```

설치한 뒤 Claude 앱을 종료했다가 다시 켜요(맥은 Cmd+Q). 서비스 폴더에서 새 세션을 열고 아래를 입력해요.

```
/asap-agent-playbook:agent-playbook 고객 문의를 분류하고 답장 초안을 쓰는 에이전트
```

"이거 에이전트로 만들어도 될까?"처럼 말로 물어도 스킬이 알아서 불려요.

## 들어 있는 것

| 파일 | 내용 |
|---|---|
| `skills/agent-playbook/SKILL.md` | 진행 순서와 지키는 규칙 |
| `references/playbook.md` | 13스텝 한국어 요약과 체크리스트 |
| `references/plan-template.md` | AGENT_PLAN.md 틀 |

## 알아 둘 점

- 원문은 대기업·규제 산업 고객사에 배포한 경험에서 나온 절차예요. 작은 팀이면 줄여도 되는 부분을 "작은 팀이면" 줄로 따로 표시했어요(이 줄은 원문에 없는 ASAP의 덧붙임이에요).
- 원문에 없는 기간·성공률 같은 숫자는 넣지 않았어요. 원문 그림의 50%에서 90%로 오르는 막대도 원문이 밝힌 예시 수치예요.
- 외부로 아무것도 보내지 않아요. 파일 쓰기는 AGENT_PLAN.md 하나예요.

원문: [How Anthropic's engineers turn ideas into AI agents](https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents) (앤트로픽, 2026-12-07). ASAP이 만든 비공식 스킬이에요(MIT).

자세히: https://asapai.co.kr/code/claude-agent-playbook/
