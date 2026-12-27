# Blood builds the Solver, qmc, and the models

[Blood](https://github.com/anomalyco/blood) is the one compiled language in this repo. It builds the
Solver (`packages/simulation/solver`), the content compiler (`packages/qmc`), and the models of the
state machines (`packages/verification`). [ADR 0025](./0025-the-solve-runs-in-a-rust-solver.md)
still says why the solve is a WebAssembly module, and
[ADR 0030](./0030-catalog-content-is-written-in-lisp.md) why the content has a compiler. This record
replaces the language that each of them chose.

Before this, the repo had three toolchains for that work: Rust for the Solver and qmc, spock for the
models, and z3 for its proofs. Blood's own `verify` package explores a model's states inside
`blood test`, so one pinned compiler covers all three.

Every figure stayed the same. Both Solvers solved 155,051 Games from the test suites and 8,000 random
boards: 0 of 257 million figures differed. qmc writes the same TypeScript byte for byte. Each model
reaches the same number of states as before, and each bug model breaks the same rule.

Before is Rust and spock, after is Blood, on an idle orb with 2 cores and 4 GB. Cold means no build
output and no compiler cache.

| What                                     | Before         | After         |
| ---------------------------------------- | -------------- | ------------- |
| `solve`, 200 Nodes                       | 1.65 ms        | 0.82 ms       |
| Bottleneck search, 200 Nodes             | 0.83 ms        | 0.40 ms       |
| Design compile, 200 Nodes                | 0.026 ms       | 0.039 ms      |
| `solver.wasm`, raw and gzipped           | 354 KB, 111 KB | 294 KB, 97 KB |
| Solver build, cold                       | 5.9 s          | 10.4 s        |
| Solver build, one-line edit              | 5.3 s          | 4.7 s         |
| `content`, cold                          | 24.8 s         | 20.5 s        |
| Models, run only                         | 30.1 s         | 19.8 s        |
| Models, cold, with the compile           | 30.1 s         | 97.6 s        |
| `turbo run test --force`, without models | 206 s          | 143 s         |

The first port was as fast as Rust. The rest came from profiles: a percentile search that needs no
exponential and runs four at a time in SIMD lanes, one pool for the outcomes, and passes that clear
and compare only the kinds a Node carries. The Design compile is still slower than Rust's.

qmc is a dev build. A release build runs in 27 ms and the dev build in 66 ms, but the release build
takes 45 s to compile cold and the dev build 11 s.

Considered options:

- **Keep Rust and spock.** Rust is stable and its proofs through z3 covered every size. It costs two
  more toolchains, and the models could not share code with anything. Rejected.
- **Move only the Solver.** qmc writes the Solver's catalog as source, so the repo would need both
  compilers to build one module. Rejected.

## Consequences

- Blood is pre-alpha, and its authors say not to use it in production. The Solver is in production.
  `scripts/install-blood.sh` pins one version and checks the installer's hash. Before an
  upgrade, compare the new module's figures with the old module's. Going back means reverting to the Rust sources in git.
- Blood has no proof for every size. Ten models that z3 proved for every size are now checked for
  every state up to a bound, which the name of each test gives. A bug that needs a larger size gets
  past them.
- The step rules, the induction check, and the trace check are this repo's code
  (`rules.blood`, `trace.blood`), not part of `verify`.
- A cold model check compiles for over a minute, so `.github/actions/blood` caches Blood's objects.
  Both WebAssembly modules are release builds. A dev build of the trace checker compiles 3 s sooner
  after an edit, but the conformance tests of the Simulation then take 4 s longer on every run.
- The Solver builds with full LTO, which makes a solve 11 to 14% faster than ThinLTO and the
  Bottleneck search about 19% faster. The module grows by 1%, and a build after an edit takes 2.8 s
  in place of 1.5 s.
- Every contributor and CI job needs Blood, clang, and lld. `.agents/setup` installs them in an orb,
  and `.github/actions/blood` in CI. Blood has no formatter yet.
- `pnpm test` checks the models first and then runs Vitest, so CI has no separate job for them. The
  two do not run together, because a 4 GB orb runs out of memory when they do.
