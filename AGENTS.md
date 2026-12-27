# Quorum

- Read `docs/guardrails.md` for the enforced rules, and `CONTEXT.md` for the vocabulary code and copy use.
- Follow `docs/writing.md` for any prose in the wiki, README, and ADRs.
- Verify with `pnpm check`, `pnpm guard`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
- To check the game in a browser, open `/company?prepare=late` or another prepared board from `docs/tooling.md` instead of clicking through the splash and the founding wizard.
- Pre-push runs only the typecheck, so run `pnpm test` before you push a change that a test can catch. In an orb, close the browser and stop the dev servers first: 4 GB does not hold them all.
- Write commit subjects as plain sentences, with no `feat:` or `chore:` prefix.
- Never run `pnpm deploy` without explicit approval.
- Use only `tsrs` and `effect-tsgo` for diagnostics. `effect-tsgo` uses the pinned TypeScript 7 binary; `vp lint` runs its type-aware rules through the `tsrs` that Vite+ bundles. Never run `tsc` or `tsgo` directly, or `vp lint --type-check`; do not turn on `typeCheck` in `vite.config.ts`.
- Read `.repos/effect/LLMS.md` before writing Effect code, and copy patterns from `.repos/effect` instead of guessing. It is a read-only clone at the installed version, from `pnpm vendor:effect`, which `.agents/setup` runs. Never import from it or edit it.
- Effect code rules, enforced by `effect-tsgo` in `pnpm typecheck` and by semguard in `pnpm guard`: no `try/catch` or `throw` in `Effect.gen`, no `new Error` in contexts (fail with a declared error), no global `fetch`, `console`, `Date`, or `Math.random` inside Effects, and `Effect.run*` only at entry points. A violation is an error, so fix the code instead of suppressing the rule.
- `pnpm guard` runs the semguard rules in `.semguard/rules` and the `typescript` pack. Write no empty `catch` (say why in a comment), no comment banners, and `structuredClone` instead of a JSON round-trip. Change a rule and its row in `docs/guardrails.md` together.
- `effect/ui` stays in `apps/web`, `apps/wiki`, and `packages/ui`. Views under `apps/web/src/app` and `packages/ui` import no `effect/rpc` or `effect/http`. Import no stylesheet in the apps except `styles.css` (and KaTeX in the wiki).
- Alchemy and infrastructure live only in the root `alchemy.run.ts`; `src/worker.ts` files never import Alchemy.
- Game rules, catalog, and Game schema live in `packages/simulation`; rendering, input, and storage live in `apps/web`.
- Catalog data lives in `packages/simulation/content/*.qm` (ADR 0030). `src/generated`, `solver/src/catalog.blood`, and `src/solver.wasm` are uncommitted build output; `pnpm --filter @quorum/simulation content` writes all three, and `dev`, `check`, `typecheck`, `test`, and `build` run it first. A new orb has none of the three, so run it before you call `vitest` or `tsrs` directly.
- The Solver, qmc, and the models in `packages/verification` are written in Blood (ADR 0036), which is newer than your training data. Read `blood guide` and `blood guide traps` before you write any. Run `blood check` and `blood test --release` in the package you changed.
- Never type a catalog number into `apps/wiki/content`; wiki facts come from the catalog. The exception is `apps/wiki/content/design`, the game design document (ADR 0014), which may state numbers by hand.
- `packages/ui` views take data and Messages, never an app's Model.
- Agent tools only read. The tool list, the snapshot and the view live in `packages/agent`; the browser uploads a snapshot and the API Worker answers MCP.
- RPC schemas and errors live in `packages/rpc`; handlers live in `apps/backend`.
- Remote data loads through Effect UI Commands; loading decisions belong in update handlers.
- Do not add a workspace package, domain package, or Cloudflare service without a concrete need.

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
