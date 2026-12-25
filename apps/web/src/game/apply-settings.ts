import { setAnalyticsEnabled } from '../platform/analytics.ts'
import { setSentryConsent } from '../platform/sentry.ts'
import { setAgentAccess } from './agent-room.ts'
import type { Prefs } from './prefs-schema.ts'
import { setMuted, setVolume } from './sound.ts'

export type Settings = Pick<
  Prefs,
  'muted' | 'volume' | 'motion' | 'locale' | 'agentAccess' | 'text' | 'theme' | 'analytics'
>

/** `root` is null where no document exists, such as in tests on Node. */
export const applySettings = (root: HTMLElement | null, settings: Settings): void => {
  setMuted(settings.muted)
  setVolume(settings.volume)
  setAgentAccess(settings.agentAccess)
  setAnalyticsEnabled(settings.analytics)
  setSentryConsent(settings.analytics)
  if (root === null) return
  root.lang = settings.locale
  if (settings.motion === 'reduce') root.dataset['motion'] = 'reduce'
  else delete root.dataset['motion']
  if (settings.text === 'large') root.dataset['text'] = '150'
  else delete root.dataset['text']
  root.classList.toggle('dark', settings.theme === 'dark')
}
