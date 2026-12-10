# 🎄 It's Christmas — Claude Code 크리스마스 테마

Claude Code 대화 뒤로 눈 내리는 겨울 풍경을 깔아 주는 테마예요. 데스크톱 앱에서는 픽셀아트 설산과 호수, 크리스마스 트리가 배경이 되고, 터미널에서는 화면 뒤로 눈이 내려요.

![눈 내리는 밤, 산타가 사다리를 타고 트리에 별을 다는 장면](docs/scene-night-santa.png)

> [ITlearning/claude-code-let-it-snow](https://github.com/ITlearning/claude-code-let-it-snow)(MIT)를 바탕으로 고친 버전이에요.

## 원본에서 달라진 점

- **산타 이야기**: 2분쯤마다 산타가 와서 사다리를 타고 트리 꼭대기에 별을 다시 달고, 선물을 두고 가요. 트리 불이 켜진 뒤 산타와 사다리, 선물은 사라지고 불 켜진 트리만 남아요.
- **썰매**: 3분쯤마다 산타 썰매와 순록이 달 옆을 지나가요.
- **풍경**: 설산, 깊은 숲, 장식한 선착장이 있는 호수, 오른쪽의 큰 트리.
- **눈**: 원본보다 천천히 내려요. 단계는 끔 · 조금(light) · 보통(normal) 세 가지예요.
- **밤 · 낮**: 기본은 창이 어두우면 밤, 밝으면 흐린 겨울 낮이에요. 명령어로 하나에 고정할 수도 있어요.
- **대화 뒤 유리**: 픽셀아트가 뿌옇게 보이지 않도록 흐림 없이 옅은 흰빛만 깔았어요.

| 밤에 지나가는 썰매 | 흐린 겨울 낮 |
| --- | --- |
| ![달 옆을 지나가는 산타 썰매](docs/scene-night-sleigh.png) | ![낮 장면](docs/scene-day.png) |

*위 그림은 배경 장면만 따로 그린 것이에요. 실제 앱에서는 이 위에 대화창이 올라가요.*

## 설치

Claude Code 터미널 프롬프트에서:

```
/plugin install let-it-snow --marketplace xxxiynyng/its-christmas
```

`y`로 마켓플레이스 추가를 승인하고, 설치 범위를 고르면 돼요(첫 번째인 user가 보통이에요).

셸에서:

```
claude plugin install let-it-snow --marketplace xxxiynyng/its-christmas
```

데스크톱 앱(`/plugin`이 안 되는 곳)에서는 입력창 옆 **+** → **Plugins** → **Add marketplace**에 `xxxiynyng/its-christmas`를 넣고 **Add plugin**을 누르세요.

원본 let-it-snow가 이미 설치돼 있다면 먼저 지우고 설치하세요. 플러그인 이름이 같아요.

## 조작법

| 명령어 | 하는 일 |
| --- | --- |
| `/snow` | 눈 켜기 · 끄기 (마지막 단계를 기억해요) |
| `/snow light` | 눈 조금 |
| `/snow normal` | 보통 눈 (기본) |
| `/snow more` / `/snow less` | 한 단계 더 / 덜 |
| `/snow off` | 눈 끄기 |
| `/snow tree` | 지금 바로 산타가 와서 별을 달아요 (약 23초) |
| `/snow sleigh` | 지금 바로 썰매가 달 옆을 지나가요 (20초) |
| `/snow night` | 창 설정과 상관없이 눈 오는 밤 |
| `/snow day` | 창 설정과 상관없이 흐린 겨울 낮 |
| `/snow auto` | 어두운 창은 밤, 밝은 창은 낮 (기본) |
| `/snow help` | 명령어 목록 보기 |

눈 단계와 밤 · 낮 설정은 다음 세션에도 이어져요.

## 터미널

Claude Code의 전체 화면 레이아웃에서는 창 전체 뒤로 눈이 내려요. 글자를 가리지는 않아요.

![터미널 전체 화면에 내리는 눈](docs/terminal-fullscreen.gif)

예전 방식의 기본 화면에서는 프롬프트 바로 위 몇 줄에만 내려요.

![기본 화면의 프롬프트 위에 내리는 눈](docs/terminal-main-screen.png)

전체 화면으로 바꾸려면 `/tui fullscreen`, 되돌리려면 `/tui default`를 입력하세요. 이 테마가 설정을 대신 바꾸지는 않아요.

## 소리

세션 제목 표시줄의 스피커 버튼을 누르면 소리가 나요. 잔잔한 바람, 가끔 먼 썰매 방울 소리, 메시지를 보내거나 Claude가 답을 마칠 때 작은 종소리가 나요.

시스템에서 동작 줄이기를 켜 둔 사람에게는 장면이 멈춘 채로 보이고, 터미널 눈은 꺼져 있어요.

## 라이선스

MIT. 원작: [ITlearning](https://github.com/ITlearning/claude-code-let-it-snow)
