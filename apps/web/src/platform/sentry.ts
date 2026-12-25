import * as Sentry from '@sentry/browser'
import { Cause, Layer, Option, Schema } from 'effect'
import { MessageLog } from 'effect/ui'
import { API_PREFIX, ApiError } from '@quorum/rpc'
import { SIM_VERSION } from '@quorum/simulation/version'
import type { BoardStart } from '@quorum/ui/board/board'
import { crashTagsOf, type CrashContext } from '../game/crash-context.ts'
import { PREFS_KEY, readStored } from '../game/storage.ts'

const DSN = import.meta.env.VITE_SENTRY_DSN
const RELEASE = import.meta.env.VITE_SENTRY_RELEASE

const TRACES_SAMPLE_RATE = 0.1
const PROFILE_SESSION_SAMPLE_RATE = 0.05

const optedOut = (): boolean => {
  if (navigator.doNotTrack === '1') return true
  const raw = readStored(PREFS_KEY)
  if (raw === null) return false
  try {
    return (JSON.parse(raw) as { analytics?: unknown }).analytics === false
  } catch {
    return false
  }
}

/* Dark Reader rejects with this string when Safari cannot load an inline SVG it copied. */
const IGNORED_ERRORS = ['Non-Error promise rejection captured with value: Unable to load image']

/* The page's own inline scripts are tiny, so a stack made only of frames in the page
   document comes from code a browser injected, such as the Google app on iOS. */
const injected = (event: Sentry.ErrorEvent): boolean => {
  const frames = (event.exception?.values ?? []).flatMap((value) => value.stacktrace?.frames ?? [])
  const page = `${location.origin}${location.pathname}`
  return frames.length > 0 && frames.every((frame) => frame.filename?.split(/[?#]/)[0] === page)
}

let muted = false

/** Drops every later report from this page, which is about to reload. */
export const muteSentry = (): void => {
  muted = true
}

export const setSentryConsent = (next: boolean): void => {
  if (!next) void Sentry.close()
}

export const startSentry = (): void => {
  if (!DSN || !import.meta.env.PROD || optedOut()) return
  Sentry.init({
    dsn: DSN,
    release: RELEASE,
    integrations: [Sentry.browserTracingIntegration(), Sentry.browserProfilingIntegration()],
    tracesSampleRate: TRACES_SAMPLE_RATE,
    profileSessionSampleRate: PROFILE_SESSION_SAMPLE_RATE,
    profileLifecycle: 'trace',
    tracePropagationTargets: [`${API_PREFIX}/`],
    initialScope: { tags: { service: 'web', sim_version: SIM_VERSION } },
    ignoreErrors: IGNORED_ERRORS,
    beforeSend: (event) => (muted || injected(event) ? null : event),
  })
}

let game: CrashContext | null = null

/** Keeps what a crash report says about the game. Call it before the game's `update`, so a
    Message that throws is the one the report names. */
export const noteGame = (context: CrashContext): void => {
  game = context
}

/* Effect UI catches what a component throws and only logs it to the console, so Sentry's own
   handlers never see it. The component's `Failed` entry is the one place that has the error. */
const reportCrash = (entry: MessageLog.Failed): void => {
  Sentry.captureException(Cause.squash(entry.cause), {
    level: 'fatal',
    tags: {
      failed_in: entry.in,
      ...(game !== null && entry.path.includes('/CompanyPage[') ? crashTagsOf(game) : {}),
    },
  })
}

export const crashReports = Layer.succeed(MessageLog.MessageLog, {
  enabled: Boolean(DSN),
  record: (entry) => {
    if (entry._tag === 'Failed') reportCrash(entry)
  },
})

export const reportBoardFailure = (error: unknown): void => {
  if (!DSN) return
  Sentry.captureException(error, {
    level: 'error',
    tags: { board: 'start-failed' },
  })
}

/* A start this slow is also sent as a warning, beside the span every start sends. */
const SLOW_START_MS = 1000

/** Sends a board's start as a span with how long each phase took, and a warning when it was
    slow or the watchdog found it stuck. */
export const reportBoardStart = (start: BoardStart): void => {
  if (!DSN) return
  const attributes: Record<string, string | number | boolean> = {
    'board.ms': Math.round(start.ms),
    'board.reused': start.reused,
    'board.restart': start.restart ?? 'none',
    'board.stuck': start.stuck ?? 'none',
  }
  for (const [phase, ms] of Object.entries(start.took))
    attributes[`board.${phase}_ms`] = Math.round(ms)
  const end = performance.timeOrigin + performance.now()
  Sentry.startInactiveSpan({
    name: 'board.start',
    op: 'board',
    startTime: end - start.ms,
    attributes,
    forceTransaction: true,
  }).end(end)
  if (start.stuck === null && start.ms < SLOW_START_MS) return
  Sentry.captureMessage(
    start.stuck === null ? 'The board started slowly' : 'The board did not start in time',
    {
      level: 'warning',
      tags: {
        board: start.stuck === null ? 'slow-start' : 'stuck-start',
        board_stuck: start.stuck ?? 'none',
        board_restart: start.restart ?? 'none',
      },
      contexts: { board: attributes },
      fingerprint: ['board-start', start.stuck ?? 'slow'],
    },
  )
}

export const reportSurveyFailure = (
  error: { readonly _tag: string; readonly message: string },
  exit: { readonly exit: string; readonly stage: number },
): void => {
  if (!DSN) return
  const rejected = Option.isSome(Schema.decodeUnknownOption(ApiError)(error))
  const report = new Error(rejected ? error.message : 'The API Worker could not be reached.')
  report.name = rejected ? 'SurveyRejected' : 'SurveyUnreachable'
  Sentry.captureException(report, {
    level: 'error',
    tags: {
      survey: rejected ? 'rejected' : 'unreachable',
      exit: exit.exit,
      era: String(exit.stage),
    },
    fingerprint: ['survey-submit', rejected ? 'rejected' : 'unreachable', exit.exit],
  })
}

export const traced = <Result>(
  name: string,
  attributes: Record<string, string | number | boolean>,
  run: () => Result,
): Result => (DSN ? Sentry.startSpan({ name, op: 'game', attributes }, run) : run())

export const annotateSpan = (attributes: Record<string, string | number | boolean>): void => {
  if (DSN) Sentry.getActiveSpan()?.setAttributes(attributes)
}
