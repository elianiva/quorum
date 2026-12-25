import { Command, Component, Head, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { css } from '@quorum/styled-system/css'
import { Effect, Option, Schema } from 'effect'
import { parsePrefs } from '../game/prefs-schema.ts'
import { play, prepare, setMuted, setVolume } from '../game/sound.ts'
import { PREFS_KEY, readStored } from '../game/storage.ts'
import { Locale } from '../i18n/index.ts'
import { splashWords } from '../i18n/splash/index.ts'
import { AppRoute } from './routes.ts'
import { Boot } from './boot.ts'
import { splash } from './title/Splash.ts'
import { loadPrefs } from '../game/prefs-store.ts'
import { buttonClass } from './ui/button-styles.ts'

/* The splash needs no Solver, so the pages wait for it instead. A Node host installs
   it before tests run, and there is nothing left to fetch there. */
const solverInstalled = async (): Promise<void> => {
  if (typeof window === 'undefined') return
  const { solverReady } = await import('@quorum/simulation/host/browser')
  await solverReady
}

/* The splash needs neither page. Both load in their own chunks while the
   player reads the badge, so the splash paints without them. A page solves as it
   renders, so it is not ready before the Solver, but its chunk downloads alongside. */
const TitlePage = Component.lazy('TitlePage', async () => {
  const [module] = await Promise.all([import('./title/TitlePage.ts'), solverInstalled()])
  return module.TitlePage
})
const CompanyPage = Component.lazy('CompanyPage', async () => {
  const [module] = await Promise.all([import('./game/CompanyPage.ts'), solverInstalled()])
  return module.CompanyPage
})

export const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
  ClockedIn: {},
  TitleRevealed: {},
  ReloadPressed: {},
})
export type AppMessage = typeof AppMessage.Type

/* Both pages draw a board, so its renderer starts once they have loaded. The saved theme
   is not on the page until one of them opens. */
const PreloadPages = Command.make('PreloadPages', {}, () =>
  Effect.promise(async () => {
    await Promise.all([TitlePage.preload(), CompanyPage.preload()])
    if (typeof window === 'undefined') return
    const { prepareBoards } = await import('@quorum/ui/board/board')
    prepareBoards(loadPrefs().theme === 'dark')
  }).pipe(Effect.as(Component.noop)),
)

/* The splash holds the menu back for one beat after the badge goes in. */
export const RevealTitle = Command.make('RevealTitle', {}, () =>
  Effect.sleep('900 millis').pipe(Effect.as(AppMessage.TitleRevealed())),
)

/* The badge answers with a sound the moment it goes in, so its render cannot wait for that. */
const PrepareClockIn = Command.make('PrepareClockIn', {}, () =>
  Effect.sync(() => {
    prepare('clockin')
    return Component.noop
  }),
)

/* The title page applies the saved sound settings, but it has not loaded yet,
   so the clock-in reads them itself. */
const PlayClockIn = Command.make('PlayClockIn', {}, () =>
  Effect.sync(() => {
    const stored = readStored(PREFS_KEY)
    const prefs = stored === null ? Option.none() : parsePrefs(stored)
    if (Option.isSome(prefs)) {
      setMuted(prefs.value.muted)
      setVolume(prefs.value.volume)
    }
    play('clockin')
    return Component.noop
  }),
)

const Reload = Command.make('Reload', {}, () =>
  Effect.sync(() => {
    location.reload()
    return Component.noop
  }),
)

/* `?prepare` skips the splash in development (docs/tooling.md). */
const skipsSplash = (): boolean =>
  import.meta.env.DEV &&
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).has('prepare')

const AppModel = Schema.Struct({
  route: AppRoute,
  boot: Boot,
  locale: Locale,
})
type AppModel = typeof AppModel.Type

const App = Html.component({
  name: 'App',
  props: Schema.Struct({ route: AppRoute }),
  model: AppModel,
  message: AppMessage,
}).make({
  init: ($) => {
    const prefs = loadPrefs()
    const next = $.set({
      route: $.props.route,
      boot: { _tag: skipsSplash() ? 'Ready' : 'Shut' },
      locale: prefs.locale,
    })
    return prefs.muted
      ? next.run(PreloadPages.make())
      : next.run(PreloadPages.make(), PrepareClockIn.make())
  },

  update: {
    ChangedRoute: ($, { route }) => $.evolve({ route }),

    ClockedIn: ($) => {
      if ($.model.boot._tag !== 'Shut') return $.model
      return $.set({ ...$.model, boot: { _tag: 'Clocking' } }).run(
        PlayClockIn.make(),
        RevealTitle.make(),
      )
    },

    TitleRevealed: ($) => $.evolve({ boot: { _tag: 'Ready' } }),

    ReloadPressed: ($) => $.set($.model).run(Reload.make()),
  },

  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessage.ChangedRoute({ route })),
  ],

  head: () => [Head.title('Quorum')],

  view: (h, model) => {
    if (model.boot._tag !== 'Ready')
      return splash(h, {
        clocking: model.boot._tag === 'Clocking',
        locale: model.locale,
        onClockIn: AppMessage.ClockedIn,
      })
    /* A page whose chunk has not arrived yet shows the boot screen from index.html. */
    const loading = () =>
      h.div
        .class('boot')
        .children(
          h.span.class('boot-word').children('quorum'),
          h.span.class('boot-bar').attr('aria-hidden', 'true').children(),
          h.span.class('boot-note').attr('role', 'status').children('Loading'),
        )
    /* The player may have changed the language since the app opened, so read it again. */
    const crashed = () => {
      const words = splashWords(loadPrefs().locale)
      return h.main
        .attr('role', 'alert')
        .class(
          css({
            position: 'fixed',
            inset: '0',
            display: 'grid',
            placeContent: 'center',
            justifyItems: 'center',
            gap: '5',
            backgroundColor: 'background',
            color: 'foreground',
          }),
        )
        .children(
          h.h1
            .class(css({ fontSize: 'type.20', fontWeight: 'semibold', letterSpacing: 'tight' }))
            .children(words.crashed),
          h.button
            .attr('type', 'button')
            .class(buttonClass())
            .on('click', () => AppMessage.ReloadPressed())
            .children(words.reload),
        )
    }
    const fallback = (result: Component.Lazy.Result) =>
      result._tag === 'Failure' ? crashed() : loading()
    if (
      model.route._tag === 'Company' ||
      model.route._tag === 'Sandbox' ||
      model.route._tag === 'Challenge' ||
      model.route._tag === 'Room'
    )
      return CompanyPage(h, {
        key:
          model.route._tag === 'Sandbox'
            ? `sandbox-${model.route.params.sandbox}`
            : model.route._tag === 'Challenge'
              ? `challenge-${model.route.params.challenge}`
              : model.route._tag === 'Room'
                ? `room-${model.route.params.room}`
                : 'company',
        props: { route: model.route },
        fallback,
      })
    const menu = model.route._tag === 'Menu' ? model.route.params.menu : 'main'
    return TitlePage(h, { key: 'title', props: { menu }, fallback })
  },
})

export { App }
