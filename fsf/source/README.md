# fsf.wasm 빌드 방법

`fsf/fsf.wasm`은 Fairy-Stockfish를 브라우저에서 스레드 없이 돌리도록 빌드한 것입니다.

- 원본: https://github.com/fairy-stockfish/Fairy-Stockfish 커밋 `4779441`
- 컴파일러: zig 0.14.1 (`pip install ziglang==0.14.1`), 대상 `wasm32-wasi`, reactor 모델
- 옵션: `LARGEBOARDS`, `PRECOMPUTED_MAGICS`, `NNUE_EMBEDDING_OFF`, `USE_POPCNT`, SIMD128

## 고친 내용

1. `src/main.cpp`를 이 폴더의 `main.cpp`로 바꿉니다. `fsf_init()`과 `fsf_cmd(한 줄 UCI 명령)`을 내보냅니다.
2. `fsf-wasm.patch`를 적용합니다.
   - `thread.cpp`: 스레드를 만들지 않고 탐색을 호출한 자리에서 바로 실행합니다.
   - `uci.cpp`: 명령마다 `UCI::loop`를 한 번씩 부르므로 판 상태를 `static`으로 유지합니다.
3. `compat/`: wasm32-wasi의 libc++에 없는 `std::mutex`·`std::thread` 등을 빈 구현으로 채웁니다.

## 빌드

```bash
git clone https://github.com/fairy-stockfish/Fairy-Stockfish && cd Fairy-Stockfish && git checkout 4779441
patch -p1 < ../fsf-wasm.patch && cp ../main.cpp src/main.cpp
cp -r ../compat . && cp ../build.sh . && ./build.sh   # fsf.wasm 생성
```

실행 쪽(WASI 대역과 UCI 호출)은 `js/fsfworker.js`에 있습니다.
