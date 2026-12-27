import { newGame } from '@quorum/simulation/company'
import { emptyFounder } from '@quorum/simulation/founder'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

const sent = vi.hoisted(() => [] as Array<string>)
const download = vi.hoisted(() => ({ finish: () => {} }))

vi.mock('posthog-js', async () => {
  await new Promise<void>((resolve) => (download.finish = resolve))
  return {
    default: {
      init: () => {},
      register: () => {},
      opt_in_capturing: () => {},
      opt_out_capturing: () => {},
      capture: (event: string) => void sent.push(event),
    },
  }
})

const resumed = [{ t: 1, type: 'SessionResumed', data: '{"context":{"stage":0}}' }]

const start = async () => {
  const analytics = await import('./analytics.ts')
  const { loadPrefs } = await import('../game/prefs-store.ts')
  analytics.begin({
    founder: { ...emptyFounder(), deviceId: 'device' },
    prefs: loadPrefs(),
    saves: { _tag: 'Loading' },
    route: 'Company',
  })
  return analytics
}

beforeEach(() => {
  sent.length = 0
  vi.resetModules()
  vi.useFakeTimers()
  vi.stubEnv('VITE_POSTHOG_KEY', 'phc_test')
  vi.stubGlobal('window', {
    location: { origin: 'https://play.example', search: '' },
    addEventListener: () => {},
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

test('events logged while PostHog downloads are sent once it starts', async () => {
  const analytics = await start()
  analytics.forward(resumed, newGame())
  await vi.waitFor(() => {
    download.finish()
    expect(sent).toEqual(['app:session_start', 'session:resumed'])
  })
  analytics.forward(resumed, newGame())
  expect(sent).toEqual(['app:session_start', 'session:resumed', 'session:resumed'])
})

test('turning analytics off while PostHog downloads drops what it held', async () => {
  const analytics = await start()
  analytics.forward(resumed, newGame())
  analytics.setAnalyticsEnabled(false)
  await vi.waitFor(() => {
    download.finish()
    expect(sent).toContain('app:session_start')
  })
  expect(sent).not.toContain('session:resumed')
})
