#!/bin/sh
# Builds fsf.wasm (Fairy-Stockfish, large boards, single thread) with zig c++ for wasm32-wasi.
set -e
cd "$(dirname "$0")"
SRCS="benchmark.cpp bitbase.cpp bitboard.cpp endgame.cpp evaluate.cpp main.cpp material.cpp misc.cpp movegen.cpp movepick.cpp parser.cpp partner.cpp pawns.cpp piece.cpp position.cpp psqt.cpp search.cpp thread.cpp timeman.cpp tt.cpp uci.cpp ucioption.cpp tune.cpp syzygy/tbprobe.cpp variant.cpp xboard.cpp nnue/evaluate_nnue.cpp nnue/features/half_ka_v2.cpp nnue/features/half_ka_v2_variants.cpp"
FLAGS="-target wasm32-wasi -mexec-model=reactor -std=c++17 -O3 -DNDEBUG -fno-exceptions -DLARGEBOARDS -DPRECOMPUTED_MAGICS -DNNUE_EMBEDDING_OFF -DIS_64BIT -DUSE_POPCNT -msimd128 -D_WASI_EMULATED_MMAN -Icompat -include compat/compat.h -Wno-everything"
mkdir -p obj
for f in $SRCS; do o=obj/$(echo $f | tr '/' '_').o; [ -f $o ] || python3 -m ziglang c++ $FLAGS -c src/$f -o $o & 
  while [ $(jobs -r | wc -l) -ge 2 ]; do sleep 0.3; done; done; wait
python3 -m ziglang c++ $FLAGS obj/*.o -lwasi-emulated-mman -s -o fsf.wasm
ls -la fsf.wasm
