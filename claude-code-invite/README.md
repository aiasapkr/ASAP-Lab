# ASAP 연말 약속 초대장

Claude에게 모임 이름만 말하면 초대장 링크를 만들어 줘요. 친구들은 카톡에서 링크를 열면 봉투가 도착해 있고, 열어서 "참석"이나 "아쉽지만 다음에"로 회신해요. 네이버 지도·카카오맵 링크를 주면 약도도 들어가요. 참석자 이름을 넣어 두면 단톡방에서 친구들이 자기 이름만 눌러 답해요. 로그인도 앱 설치도 없어요.

테마는 눈 · 연회장 · 크리스마스 세 가지예요. Claude 없이 웹에서 바로 만들 수도 있어요: asapai.co.kr/i/

## 설치

```
claude plugin marketplace add aiasapkr/ASAP-Lab
claude plugin install asap-invite@asap-themes
```

설치한 뒤 Claude 앱을 종료했다가 다시 켜요(맥은 Cmd+Q). 새 대화에서 아래를 입력해요.

```
/asap-invite:invite
```

## 저장하는 것

초대장 내용(모임 이름·날짜·장소·한마디)과 회신한 이름이 asapai.co.kr에 저장되고, 링크를 아는 사람만 볼 수 있어요. 만든 사람은 관리 링크에서 언제든 지울 수 있어요.

## 만든 재료

초대장 페이지는 아래 오픈소스와 데이터를 썼어요. 고맙습니다.

| 이름 | 쓴 곳 | 라이선스 |
|---|---|---|
| [papercraft](https://github.com/xikhar/papercraft) (Shikhar) | 봉투 뒤 종이 장면(연회장·눈·크리스마스) | MIT |
| [three.js](https://github.com/mrdoob/three.js) | 종이 장면을 그리는 3D 엔진 | MIT |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | 약도의 길·물·공원 데이터 | ODbL, © OpenStreetMap 기여자 |

이 폴더의 플러그인은 asapai.co.kr 초대장 API를 부르는 명령 하나라서 위 코드는 들어 있지 않아요. 종이 장면은 사이트에서 돌고, 각 장면 페이지 머리에 두 라이선스 고지문을 넣어 뒀어요. ASAP이 만든 비공식 플러그인이에요(MIT).

자세히: https://asapai.co.kr/i/
