// Single-threaded stand-ins for the threading types libc++ omits on wasm32-wasi.
#pragma once
#ifdef __cplusplus
#include <mutex>
#include <chrono>
namespace std {
struct mutex { void lock() {} void unlock() {} bool try_lock() { return true; } };
template<class... M> struct scoped_lock { explicit scoped_lock(M&...) {} };
struct condition_variable {
    void notify_one() {}
    void notify_all() {}
    template<class L> void wait(L&) {}
    template<class L, class P> void wait(L&, P) {}
};
struct thread {
    thread() = default;
    template<class F, class... A> explicit thread(F&&, A&&...) {}
    void join() {}
    void detach() {}
    bool joinable() const { return false; }
    static unsigned hardware_concurrency() { return 1; }
};
namespace this_thread { template<class D> void sleep_for(const D&) {} }
}
#endif
