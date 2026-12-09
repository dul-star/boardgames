# 보드게임 모음

체스·바둑·장기·오목·알까기를 한곳에서 두는 웹 앱입니다. 설치나 빌드 없이 `index.html`을 웹 서버에 올리면 돌아갑니다.

- 컴퓨터와 두기(10단계, 무작위 실수 없이 생각하는 깊이로만 구분), 한 기기로 둘이서 두기
- 갈 수 있는 곳 표시, 힌트, 무르기, 다시 보기, 퍼즐(체스·장기)

## 허가

이 앱 전체는 **GNU General Public License v3.0 이상**(GPL-3.0-or-later)으로 배포합니다. 전문은 `LICENSE.txt`에 있습니다.
함께 들어 있는 엔진과 신경망의 출처·허가는 `NOTICE.md`에 있습니다.

## 폴더

| 위치 | 내용 |
|---|---|
| `index.html`, `js/` | 앱 화면과 게임 규칙, 기본 컴퓨터 (이 저장소에서 직접 작성) |
| `sf/` | Stockfish 19 Lite (WebAssembly) — 체스 중급 이상 |
| `fsf/` | Fairy-Stockfish (WebAssembly) — 장기 중급 이상. 빌드 소스는 `fsf/source/` |
| `rf/` | Rapfi (WebAssembly) — 오목 상급 이상 |
| `kg/` | KataGo (WebAssembly)와 신경망 — 바둑 중급 이상 |

## 실행

```bash
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

엔진은 웹 워커로 돌아가므로 `file://`로 열면 기본 컴퓨터만 동작합니다.

## 소스

https://github.com/dul-star/boardgames
