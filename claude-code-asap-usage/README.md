# ASAP 사용량 테마 (/asap-usage)

Claude Code 데스크톱 앱(Code 탭)에서 **주간 한도 사용량**에 따라 배경 장면이 바뀌는 테마예요. 입력창 위에는 5시간·주간 사용량과 초기화까지 남은 시간이 같이 떠요.

| 테마 | 쓸수록 |
|---|---|
| `water` 어항 | 물이 차오르고 물고기가 늘어요 |
| `seoul` 서울 | 아침 → 노을 → 밤 |
| `xmas` 크리스마스 | 선물이 쌓이고 눈사람이 녹아요 |
| `snow` 눈 | 눈이 쌓이고, 5시간 한도가 차면 눈발이 굵어져요 |
| `kakao` 카톡 | 입력창 위 공지로 사용량 |
| `apple` 애플 | 입력창 위 배터리로 남은 양 |

## 설치

```
claude plugin marketplace add aiasapkr/ASAP-Lab
claude plugin install asap-usage@asap-themes
```

Claude 앱을 껐다 켜고 새 세션에서 `/asap-usage water` 를 보내요.

## 명령어

- `/asap-usage <테마>` 테마 고르기 · `/asap-usage <테마> 60` 사용량 60%일 때 미리 보기
- `/asap-usage tour` 모든 테마 한 바퀴 · `/asap-usage off` 끄기

사용량 값은 Claude Code가 주는 공식 값이라 Pro·Max 구독 계정에서만 나와요. ASAP이 만든 비공식 플러그인이에요(MIT).
