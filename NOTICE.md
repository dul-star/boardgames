# 함께 들어 있는 소프트웨어

이 앱(`index.html`, `js/`)은 GPL-3.0-or-later로 배포합니다. 아래 구성 요소 가운데 Fairy-Stockfish만 직접 고쳐서 빌드했고, 나머지는 고치지 않고 그대로 넣었습니다.

## Stockfish 19 Lite — `sf/`
- 허가: GPL-3.0 (`sf/LICENSE.txt`)
- 저작권: The Stockfish developers
- 빌드: Stockfish.js v19.0.1 (Nathan Rugg), npm `stockfish` 19.0.1의 `stockfish-19-lite-single.js` / `.wasm`
- 소스: https://github.com/nmrugg/stockfish.js (v19.0.1), 원본 https://github.com/official-stockfish/Stockfish

## Fairy-Stockfish — `fsf/`
- 허가: GPL-3.0 (`fsf/LICENSE.txt`)
- 저작권: The Stockfish developers, Fabian Fichter 외 Fairy-Stockfish 기여자
- 원본: https://github.com/fairy-stockfish/Fairy-Stockfish (커밋 4779441)
- 빌드: 이 저장소에서 직접 빌드 (큰 판, 단일 스레드, wasm32-wasi). 고친 내용과 빌드 방법은 `fsf/source/`에 있습니다.

## Rapfi 0.44.01 — `rf/`
- 허가: GPL-3.0 (`rf/GPL-3.0.txt`, `rf/LICENSE.md`)
- 저작권: Rapfi developers
- 빌드: npm `xiaokuihua-engine-gomoku` 1.0.0의 `rapfi.js` / `rapfi.wasm` (단일 스레드, SIMD)
- 소스와 빌드 방법: `rf/SOURCE.md`, 원본 https://github.com/dhbloo/rapfi (커밋 1387d11)
- `rf/model.txt`: rapfi-networks의 `classical/model210901.bin`을 base64로 적은 것 (CC0)
- `rf/config.txt`: 위 패키지의 `config.toml`에서 신경망 평가 부분을 뺀 것

## KataGo v1.15.3 — `kg/`
- 허가: MIT (`kg/LICENSE.md`)
- 저작권: David J Wu ("lightvector") 외
- 빌드: npm `xiaokuihua-engine-go` 1.0.0의 `katago.js` / `katago.wasm` (Eigen, 단일 스레드)
- 소스: https://github.com/lightvector/KataGo
- `kg/go-net.txt`: 신경망 `g170e-b10c128-s1141046784-d204142634.bin.gz`를 base64로 적은 것 (CC0)
