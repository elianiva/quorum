# Architecture

## Runtime boundaries

`apps/web` and `apps/backend` are separate deployable applications. The browser sends requests to the website origin. The website Worker forwards `/api/*` requests to the API Worker through an Alchemy-managed service binding. Alchemy deploys both Workers in one stack.

```text
Browser / Effect UI
       │ same-origin /api/rpc
       ▼
Website Worker ── service binding ──► API Worker
                                           │
                                           ▼
                                      Effect RPC
                                           │
                                           ▼
                                      packages/rpc
```

`apps/wiki` is a third deployable application with no API. `@effect/ui`'s `HtmlServerVite` prerenders every page at build time, and `Cloudflare.Website.StaticSite` serves `dist/site`; its generated Worker answers only 404s ([ADR 0009](adr/0009-the-wiki-is-a-prerendered-app.md)).

The service binding is a deployment concern. Business handlers must not depend on Cloudflare types or bindings. The root `alchemy.run.ts` owns all resource declarations. Each app exposes a plain `src/worker.ts` runtime entry module; these modules do not import Alchemy or declare infrastructure.

## Request routing

`packages/rpc/src/paths.ts` owns `API_PREFIX` and `RPC_PATH`. `alchemy.run.ts` derives the website's `runWorkerFirst` rule from `API_PREFIX`, so the path that the contract declares and the path that the deployment routes cannot drift apart.

The website Worker therefore receives only requests under that prefix, and forwards them to the API Worker through the service binding. Every other path is served from the static assets, including the client-side fallback for unmatched routes.

The API Worker sets `workersDev: false`. The website origin is its only public surface, so a caller cannot skip the website Worker by addressing the API directly.

## Rooms

A Company can go online in a Room. The Room is the `RoomObject` Durable Object, hosted by the API
Worker and bound through Alchemy as one namespace. It owns the Game, its Dashboard samples, the
Seats, the open vote, and the revision. The website Worker forwards `/api/room/socket` through the
same service binding, and the API Worker hands the upgrade to the Room's object.

The browser never steps a Company in a live Room. `tick` still solves the Ledger
so the Board draws, but time advances only on the Room's alarm. Intents and Room messages are
declared in `packages/simulation/src/room.ts`, beside the Simulation, because their payloads are the
Game and its Intents; `packages/rpc` keeps the paths and the two plain RPCs. The owner takes the
Company offline with a token that lives in its Company file, which writes the Room's final Game back
to the browser and deletes the object.

Cursors are Presence, not a move. A Seat sends its pointer 25 times a second at most, the Room relays
each frame to the other Seats without saving it, and the Board draws the gaps as a spline. A pointer
never enters a snapshot, so a Seat that joins late sees no one else's stale cursor. A frame can also
carry the panel its Seat opened: the pointer stays where it was, and its label says what the Seat is
doing until the pointer moves again.

## Telemetry

Sentry records errors, traces, and profiles ([ADR 0013](./adr/0013-sentry-for-errors-traces-and-profiles.md)). Cloudflare Workers Observability keeps logs only: `alchemy.run.ts` turns its traces off, so a request is traced once. Observability is configured on the host resources in `alchemy.run.ts`, never in contexts.

- `apps/web/src/platform/sentry.ts` owns the browser Sentry setup. `reportBoardFailure` records a board that fails to start; `traced` wraps work that matters to load time or smoothness.
- Both Workers wrap their entry with `Sentry.withSentry`. They need the `nodejs_compat` flag, which `sentryCompatibility` sets. The API Worker also provides the Effect tracer, logger, and error reporter, so `Effect.withSpan` in a context becomes a Sentry span.
- A failed survey submission is captured with the Exit's type, Era, and one sentence, never the answers.
- Sampling: traces 10%, profiles 5% of sessions. Review both after a week of real traffic.

## Product analytics

The browser sends anonymous PostHog events through the website Worker at `/q` (`POSTHOG_PROXY_PREFIX` in `packages/rpc/src/paths.ts`). The Worker forwards them to PostHog Cloud US; the browser never calls PostHog directly, so ad blockers do not match the hostname.

- `apps/web/src/platform/analytics.ts` owns the SDK, the session, and the heartbeat.
- `apps/web/src/game/analytics-bridge.ts` maps the playtest log to the eight events the plan keeps.
- `apps/web/src/game/analytics-budget.ts` caps a session at 80 events and a device at 600 a month. Funnel events bypass the session cap, never the month cap.
- `apps/wiki/src/platform/analytics.ts` sends `$pageview` for the wiki in the same project.
- `VITE_POSTHOG_KEY` is required at build time for both apps. Without it, the SDK never loads and nothing is sent.
- Settings has **Share anonymous usage data**. The policy is `apps/wiki/content/about/privacy.md`.
- The Exit survey's answers are a D1 row the API Worker validates ([ADR 0028](./adr/0028-the-exit-survey-is-a-d1-row.md)). A sent survey also emits `survey:submitted` with the Exit's figures and the length of each answer, never the text.

## Code ownership

- `apps/web/src/app` owns the Effect UI application. Commands load remote data; update handlers decide when to load or reload it. A flow with exclusive phases is an `@typeonce/effect-machine` definition beside its tagged state union, not a set of nullable fields ([ADR 0011](adr/0011-state-machines-are-for-flows.md)); [State machines](state-machines.md) lists every machine and the properties it holds. `src/game/update.ts` routes Messages; a subject's handlers live in `src/game/update/<subject>.ts` and its Message cases in `src/game/message/<subject>.ts` ([ADR 0015](adr/0015-update-handlers-live-by-subject.md)).
- `apps/backend/src/contexts` is the home for server-side bounded contexts as product vocabulary is discovered. Do not pre-invent product domains in the scaffold.
- `apps/wiki` owns the wiki: `src/site/entry.server.ts` serves the Effect UI app, `src/site/content.ts` reads the Markdown in `content/`, `src/site/reference` builds catalog pages from `@quorum/simulation`, and `scripts/site-artifacts.ts` writes the prerendered pages, Markdown twins, search indexes, sitemap, and social cards. Islands in Markdown render Effect UI views.
- `packages/rpc` owns the public wire contract only: Effect RPC groups, request/response schemas, declared errors, and the API path prefix.
- `packages/simulation` owns the Simulation: the catalog, the Game schema, the solver, the Step, actions, and the Sandboxes. The catalog's data is written in `content/*.qm` and compiled into `src/generated` ([ADR 0030](adr/0030-catalog-content-is-written-in-lisp.md)). A Node's lifecycle is one tagged state in `src/life.ts`, not separate fields ([ADR 0011](adr/0011-state-machines-are-for-flows.md)). The browser plays it and the API Worker will replay Challenges with it ([ADR 0004](adr/0004-simulation-package.md)). It imports only `effect` and its own files, and uses only exact math, so every runtime computes the same Game. The solve runs in a WebAssembly solver built from Blood in `packages/simulation/solver`. Each runtime installs it once through `@quorum/simulation/host/node`, `host/browser`, or `host/worker` ([ADR 0025](./adr/0025-the-solve-runs-in-a-rust-solver.md), [ADR 0036](adr/0036-blood-builds-the-solver-qmc-and-the-models.md), [Solver README](../packages/simulation/solver/README.md)).
- `packages/qmc` owns the content compiler: a Blood program with no dependencies that reads `packages/simulation/content`, refuses content that contradicts itself, and writes the generated catalog and the Solver's `catalog.blood` ([README](../packages/qmc/README.md)). It is a build tool, so no package imports it.
- `packages/verification` (`@quorum/verification`) owns the models: Blood copies of the state machines and graph rules, checked over every reachable state, and `traceRefusal`, which checks a recorded run of the real code against a model. Only tests import it.
- `packages/ui` (`@quorum/ui`) owns the design language and the views both apps show ([ADR 0010](adr/0010-ui-package.md)): the primitives under `src/primitives`, the Graphite theme in the Panda preset `src/panda/preset.ts` (each app's `panda.config.ts` loads it through `src/panda/config.ts`), the shared game views, number formats, and icons under `src/game`, and the Pixi board with its routing and compute worker under `src/board`. A view takes the data it shows, never an app's Model; the board takes a `BoardState` with a `translate` function and reports gestures and sounds through callbacks. It ships TypeScript source; each app's Vite build compiles it. `src/boundary.test.ts` checks its import rules.
- `packages/agent` owns the read-only agent surface: the tool list, the Agent snapshot schema, the incremental upload schema, the shared `readTool`, and the MCP request handler. The browser builds a snapshot from its Model and uploads it; the API Worker answers `/mcp` from the Agent room's Durable Object ([ADR 0020](adr/0020-agents-read-a-company-through-a-remote-mcp-server.md)). It imports the Simulation, so the tool view reads the same Game the board does.

## Dependency direction

```text
apps/web ─────────► packages/agent, packages/rpc, packages/simulation, packages/ui
apps/backend ─────► packages/agent, packages/rpc, packages/simulation
apps/wiki ────────► packages/simulation, packages/ui
packages/rpc ─────► effect
packages/simulation ► effect
packages/agent ─────► packages/simulation, effect
packages/ui ───────► packages/simulation, @typeonce/effect-machine, lucide, pixi.js
```

The web app must not import backend implementation modules. The wiki must not import either other app or `packages/rpc`. The RPC package must not import either app or the Simulation. The Simulation must not import either app, `packages/rpc`, or any UI, browser, or Cloudflare module. The agent package must not import either app, `packages/rpc`, or a UI, browser, or Cloudflare module; it may import the Simulation because it reads the Game. The UI package must not import an app or `packages/rpc`, and its primitives must not import its game views, its board, or the Simulation. Share the wire contract, not internal backend models.

## Cloudflare scope

The stack provisions the website Worker, the API Worker, one D1 database, `Results`, bound to the API Worker as `FEEDBACK` for the Exit survey, and two Durable Object namespaces the API Worker hosts: `RoomObject` for an online Company, and `AgentRoom` for a Company exposed to agents. The D1 database keeps its first name because renaming it would create a new, empty database. The Exit survey needs a durable row the Worker validates, not an analytics event ([ADR 0028](./adr/0028-the-exit-survey-is-a-d1-row.md)). Challenges are scored in the browser and send nothing ([ADR 0016](./adr/0016-challenges-are-scored-in-the-browser.md)). The schema is in `apps/backend/migrations`, which Alchemy applies on deploy.

The survey context sees only its store service, `SurveyStore` (`apps/backend/src/contexts/survey/store.ts`). Its D1 implementation uses the structural `SqlRunner` in `apps/backend/src/platform/sql.ts`, which a `D1Database` satisfies; tests run the same SQL on `node:sqlite`. A Room and an Agent room are that requirement for the two Durable Object namespaces. Add R2, Access, or other Cloudflare
services only when a product feature requires them.
