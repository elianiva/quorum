# Sentry records errors, traces, and profiles

PostHog counts what players do ([ADR 0008](./0008-users-are-counted-per-region.md) counts users;
`apps/web/src/platform/analytics.ts` sends the events). It cannot say why a tick took 60 ms, why a
request failed, or where a crash came from. The Simulation runs in the browser and is replayed in the
API Worker ([ADR 0004](./0004-simulation-package.md)), so a slow step or a crash is the failure that
matters most.

We add Sentry (SaaS) for three jobs, and keep PostHog for product events:

- **Errors**, with source maps, from the browser and both Workers. `reportBoardFailure` captures a board that fails to start. `crashReports` captures what a component throws, which Effect UI only logs to the console, and tags it with the Message, route, session, and Era. A survey submission that the API rejects or cannot reach is captured with the Exit's type and Era, never the answers.
- **Traces** from the API Worker through the website Worker to D1. Sentry owns traces; Cloudflare Workers Observability keeps logs only.
- **Profiles** of the page, in 5% of sessions, in Chromium only.

Only the app edges import Sentry: `apps/web/src/platform/sentry.ts` and the two Worker entries.
`packages/simulation`, the backend contexts, and `packages/ui` do not. Contexts mark work with
`Effect.withSpan` and `ErrorReporter.report`, and the Worker entry decides where those go.

Considered options:

- **`@sentry/effect` everywhere.** It supports Effect 4, but its Node entry pulls in `@sentry/node`,
  and the browser has no Effect failures to report: Effect UI Commands turn failures into Messages.
  The API Worker uses its tracer and logger. The browser uses `@sentry/browser`.
- **A span per Message or Command.** Sentry bills spans, and nearly all of these run in under a
  millisecond. The API Worker traces its own Commands; work in the browser worth a breakdown
  (compute, save, replay) uses `traced`. Rejected: no browser Message gets a span.
- **Session Replay.** Company names and mail are player text, and the crash tags cover most needs.
  Rejected.

## Consequences

- The deploy sets `VITE_SENTRY_DSN` (required for `prod`) and `VITE_SENTRY_RELEASE`. A build with
  `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, and `SENTRY_PROJECT` uploads hidden source maps.
- The browser follows the "Share anonymous usage data" setting and Do Not Track. The privacy page
  names Sentry as a second processor.
- Traces are sampled at 10% in the browser. Both Workers follow the browser's choice, and the
  website Worker starts no trace of its own, so PostHog ingest is never traced. Raise
  `TRACES_SAMPLE_RATE` when a breakdown is missing.
- The browser sends the `SubmitSurvey` span through `SentryEffectTracer`, which drops any attribute
  that is not a string, number, or boolean: a Command's arguments hold the whole Game.
- Trace headers go only to `/api/`. The PostHog proxy at `/q` never receives them.
- Source maps upload from the build, with a debug ID in each bundle: the website build uploads the
  assets and its Worker (`apps/web/vite.config.ts`), and the API Worker's rolldown build uploads its
  own (`alchemy.run.ts`). Only the public assets lose their maps; the Worker maps stay in `.alchemy`
  and `dist/ssr`, which no deploy ships.
