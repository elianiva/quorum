import { Router, type Renderer } from 'effect/ui'
import { HtmlHydrate } from 'effect/ui/html'
import { Effect } from 'effect'
import { BrowserRouter } from 'effect/ui/html'
import { localeOfPath, stripLocale } from '../i18n/locale.ts'
import { startAnalytics } from '../platform/analytics.ts'
import { startTheme } from '../theme.ts'
import 'katex/dist/katex.min.css'
import '../styles.css'
import { SiteApp } from './App.ts'
import { loadProse } from './content.ts'
import { startReader } from './reader.ts'
import { SiteRoute } from './routes.ts'
import { installSolver } from '../solver.ts'

startTheme()
startAnalytics()
startReader()

installSolver(async () => {
  const { solverReady } = await import('@quorum/simulation/host/browser')
  await solverReady
})

/* A first visit already shows its text, so its boards download along with the solver. */
if (document.querySelector('[data-lazy-island] > [role="img"], [role="img"][data-lazy-island]'))
  import('@quorum/ui/board/board').catch(() => {
    // The board imports it again when it mounts, and handles the failure.
  })
await loadProse(localeOfPath(location.pathname), stripLocale(location.pathname))

const state = JSON.parse(document.getElementById('state')?.textContent ?? '{}') as Renderer.State

const hydrate = Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(
    SiteApp,
    Router.props(SiteRoute),
    document.getElementById('app')!,
    state,
  )
  yield* root.adopted
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.provide(BrowserRouter.layer({ routes: SiteRoute })))

Effect.runFork(hydrate)
