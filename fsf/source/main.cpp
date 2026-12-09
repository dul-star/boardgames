// WebAssembly (wasm32-wasi reactor) entry points for Fairy-Stockfish, single-threaded.
// fsf_init() once, then fsf_cmd("<one UCI command>") per command; output goes to stdout.
#include <cstdlib>
#include <iostream>

#include "bitboard.h"
#include "endgame.h"
#include "position.h"
#include "psqt.h"
#include "search.h"
#include "syzygy/tbprobe.h"
#include "thread.h"
#include "tt.h"
#include "uci.h"
#include "piece.h"
#include "variant.h"
#include "xboard.h"

using namespace Stockfish;

extern "C" {

// wasi has no madvise; tablebases are not used in this build
int madvise(void*, unsigned long, int) { return 0; }

// thread_local destructors never run in this build (the module lives as long as the page)
int __cxa_thread_atexit(void (*)(void*), void*, void*) { return 0; }

__attribute__((export_name("fsf_init"))) void fsf_init() {
    static char  a0[] = "fsf";
    static char* av[] = {a0, nullptr};
    pieceMap.init();
    variants.init();
    CommandLine::init(1, av);
    UCI::init(Options);
    Tune::init();
    PSQT::init(variants.find(Options["UCI_Variant"])->second);
    Bitboards::init();
    Position::init();
    Bitbases::init();
    Endgames::init();
    Threads.set(1);
    Search::clear();
}

__attribute__((export_name("fsf_cmd"))) void fsf_cmd(char* s) {
    static char a0[] = "fsf";
    char*       av[] = {a0, s, nullptr};
    UCI::loop(2, av);
    std::cout.flush();
}

__attribute__((export_name("fsf_alloc"))) char* fsf_alloc(int n) { return (char*) std::malloc(n); }
__attribute__((export_name("fsf_free"))) void fsf_free(char* p) { std::free(p); }
}
