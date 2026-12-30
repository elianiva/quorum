# Tooling

| Tool                       | Owns                                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------- |
| pnpm                       | Workspace installation and package linking                                             |
| Turborepo                  | Cached build, typecheck, and test task graph                                           |
| Vite+ (`vp`)               | Root formatting/lint configuration and unified checks                                  |
| Oxfmt                      | Formatting engine used by Vite+ for TypeScript and Markdown                            |
| `qmc fmt`                  | Field and table layout for `.qm` content                                               |
| Oxlint                     | Lint engine used by Vite+                                                              |
| Vite                       | Web app bundler, integrated into Alchemy's website dev/deploy flow                     |
| Alchemy                    | Local Cloudflare development and deployment through the root `alchemy.run.ts`          |
| Vitest                     | Unit and integration tests                                                             |
| Blood                      | Compiler for the Solver, qmc, and the models; `pnpm verify` runs every model           |
| Playwright                 | Browsers for the cross-engine check (`pnpm test:engines`)                              |
| `tsrs`                     | Rust port of the TypeScript 7 compiler; type checks and type-aware lint                |
| `effect-tsgo`              | Effect diagnostics; runs in `pnpm typecheck`                                           |
| `@effect/language-service` | Effect diagnostics config and editor support, including per-file `allowedUnstableApis` |

Use `pnpm check` for the Vite+ checks, and `pnpm verify` to check the models in `packages/verification`, which `pnpm test` also runs. `scripts/install-blood.sh` pins the Blood version for orbs and CI. Blood has no formatter yet, so nothing checks the layout of `.blood` files. Use `pnpm typecheck`, `pnpm test`, and `pnpm build` for Turbo tasks. Do not add standalone Prettier or ESLint configurations alongside Vite+.

Dependencies are pinned to exact versions in workspace manifests and `pnpm-lock.yaml`. Keep Effect on one version across the workspace. `effect/ui` ships inside `effect` and is experimental: a patch release can break it, so review its release notes when upgrading Effect.

## TypeScript and unstable Effect APIs

`pnpm typecheck` runs `tsrs --noEmit`, then `effect-tsgo diagnostics --strict`, which reads the `@effect/language-service` plugin entry in each tsconfig. Effect warnings fail the command. Quick fixes, refactors, and completions are editor features that the diagnostics command does not provide.

`tsrs` and `effect-tsgo` are the only type checkers. The workspace installs TypeScript 7 only because `effect-tsgo diagnostics` needs a TypeScript binary; do not run `tsc` or `tsgo` directly.

`vp lint` runs Oxlint's type-aware rules through the `tsrs` that Vite+ bundles. `effect-tsgo` checks the Effect rules in `pnpm typecheck`. Its Oxlint integration replaces the `oxlint-tsgolint` backend, which Vite+ no longer uses, so the Effect rules do not run in `vp lint`.

Unstable and experimental Effect APIs fail typecheck unless a tsconfig override allows them for named files. Each override lives beside the code that needs it, for example in `apps/backend/tsconfig.json`. See [Guardrails](guardrails.md) for the rule and the current exceptions.

## Common commands

```sh
pnpm check
pnpm typecheck
pnpm test
pnpm test:full
pnpm build
pnpm test:engines
pnpm dev
```

`pnpm test` runs the fast suite: every package's rule and model tests, the wiki and the Workers, and plays the guided Sandboxes in 10-second Steps. `pnpm test:full` (`FULL_TESTS=1 pnpm test`) adds the whole-game runs: every Component and incident end to end, the Challenge reference solutions, and the Balanced bot through Series B. `SLOW_TESTS=1` plays the Sandboxes in 1-second Steps. CI runs `pnpm test` only; run the full suite by hand when you tune balance.

The tests of half as many packages as there are cores run at once, because each package starts its own
Vitest workers. On a 2-core orb with 4 GB, one package at a time adds 0.8 GB at its peak, and all of
them at once add 2.5 GB.

`pnpm test:engines` replays one fixed Company and every Challenge's reference solution in Chromium, Firefox, and WebKit (Vitest browser mode with Playwright) and in workerd, and compares the hashes with Node's. It is not part of `pnpm test` because it needs browser binaries: install them with `pnpm --filter @quorum/simulation exec playwright install chromium firefox webkit`, plus `playwright install-deps webkit` on Linux (`.agents/setup` does both in an orb). In CI, the Engines workflow runs it when `packages/simulation` changes.

`pnpm deploy` modifies Cloudflare infrastructure. It is not part of routine verification.

## Open a prepared board

In a development server, `?prepare` skips the splash. It does nothing in a production build.

| URL                        | Opens                                                                            |
| -------------------------- | -------------------------------------------------------------------------------- |
| `/company?prepare=new`     | A new Company on the Garage board                                                |
| `/company?prepare=late`    | A funded Company on the food delivery Design, with every Research item completed |
| `/sandbox/<id>?prepare`    | That Sandbox; `free` is the free Sandbox                                         |
| `/challenges/<id>?prepare` | That Challenge                                                                   |

Each load of a `/company` URL replaces the Company named Prepared and leaves other Companies alone.
The late Company has a new Company's teams and services, so use it to check the board and the panels,
not balance. `apps/web/src/game/prepared.ts` builds both Companies.

## Interface languages

See [Interface languages](i18n.md) for the English/French/Chinese presentation boundary,
translation catalog and acceptance checks.
