# 칙칙한 클로드코드 옷 입혀주기 · ASAP 테마 7종

Claude Code 데스크톱 앱(Code 탭)에 입히는 테마 플러그인이에요. 채팅창에 `/asap-theme 이름`을 치면 그 자리에서 바뀌어요.

| 명령어 | 모습 |
|---|---|
| `/asap-theme xmas` | 크리스마스: 트리와 눈사람 위로 눈이 내리고 화면 아래에 쌓여요 |
| `/asap-theme seoul` | 서울 밤: 남산타워·롯데타워·한강 다리 위로 가는 비 |
| `/asap-theme snow` | 눈: 밤하늘에 눈만 내려요 |
| `/asap-theme apple` | iMessage: 파란 말풍선 |
| `/asap-theme kakao` | 카카오톡: 노란 말풍선 |
| `/asap-theme slack` | 슬랙: 가지색 입력창 |
| `/asap-theme dm` | 인스타 DM: 보라 말풍선 |
| `/asap-theme off` | 원래 화면으로 |

## 실제 화면

| 크리스마스 `xmas` | 서울 밤 `seoul` |
|---|---|
| ![크리스마스](previews/xmas.jpg) | ![서울 밤](previews/seoul.jpg) |
| **눈 `snow`** | **iMessage `apple`** |
| ![눈](previews/snow.jpg) | ![iMessage](previews/apple.jpg) |
| **카카오톡 `kakao`** | **슬랙 `slack`** |
| ![카카오톡](previews/kakao.jpg) | ![슬랙](previews/slack.jpg) |
| **인스타 DM `dm`** | |
| ![인스타 DM](previews/dm.jpg) | |

## 설치

Claude Code가 깔린 터미널에서 두 줄을 차례로 실행해요.

```bash
claude plugin marketplace add aiasapkr/ASAP-Lab
claude plugin install asap-themes@asap-themes
```

Claude 앱을 껐다 켠 뒤 새 세션에서 `/asap-theme xmas`를 쳐 보세요.

## 지우기

```bash
claude plugin uninstall asap-themes@asap-themes
claude plugin marketplace remove asap-themes
```

## 알아 둘 것

- 테마는 세션에 하나만 입혀져요. 다른 테마 플러그인과 같이 켜 두면 서로 덮어써요.
- `/theme`은 앱에 원래 있는 색 설정이에요. ASAP 테마는 `/asap-theme`로 바꿔요.
- 서울 밤·크리스마스 그림은 앱이 사진 파일을 받지 않아 색 조각 도형으로 다시 그렸어요.
- 카카오·슬랙·인스타그램·애플의 공식 테마가 아니고 로고도 쓰지 않았어요.
