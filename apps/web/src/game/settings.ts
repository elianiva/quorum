import { ArrowUpRight, ClipboardPaste, Copy, Download, Upload, type IconNode } from 'lucide'
import type { Locale } from '@/i18n/index.ts'
import type { Messages } from '@/i18n/messages.ts'
import type { Prefs } from './prefs-schema.ts'
import { PrefsMessage } from './prefs.ts'

/* One setting, with the message each of its controls sends. The title
   screen and a game draw the same rows with their own messages. */
export type Setting<Msg> =
  | Readonly<{
      kind: 'level'
      id: 'volume' | 'music'
      label: string
      value: number
      isDisabled: boolean
      change: (level: number) => Msg
    }>
  | Readonly<{ kind: 'toggle'; id: string; label: string; isOn: boolean; message: Msg }>
  | Readonly<{ kind: 'language'; locale: Locale; choose: (locale: Locale) => Msg }>
  | Readonly<{
      kind: 'action'
      id: string
      label: string
      glyph: IconNode
      message: Msg | null
    }>

export type SettingSection<Msg> = Readonly<{
  id: string
  label: string
  /* Its actions are one bank of keys instead of rows. */
  bank?: boolean
  rows: ReadonlyArray<Setting<Msg>>
}>

/* The messages that are not a change to the prefs. */
export type SettingMessages<Msg> = Readonly<{
  pref: (message: PrefsMessage) => Msg
  privacy: Msg
  saveExported: Msg
  saveDownloaded: Msg
  saveFile: Msg
  savePaste: Msg
  stateCopied: Msg
}>

export const settingsSections = <Msg>(
  prefs: Prefs,
  t: Messages,
  on: SettingMessages<Msg>,
): ReadonlyArray<SettingSection<Msg>> => {
  const toggle = (
    id: string,
    label: string,
    isOn: boolean,
    message: PrefsMessage,
  ): Setting<Msg> => ({
    kind: 'toggle',
    id,
    label,
    isOn,
    message: on.pref(message),
  })
  return [
    {
      id: 'sound',
      label: t.panels.sound,
      rows: [
        {
          kind: 'level',
          id: 'volume',
          label: t.panels.volume,
          value: prefs.volume,
          isDisabled: prefs.muted,
          change: (volume) => on.pref(PrefsMessage.VolumeChanged({ volume })),
        },
        {
          kind: 'level',
          id: 'music',
          label: t.panels.music,
          value: prefs.music,
          isDisabled: prefs.muted,
          change: (music) => on.pref(PrefsMessage.MusicChanged({ music })),
        },
        toggle('mute', t.panels.muteSoundM, prefs.muted, PrefsMessage.MuteToggled()),
      ],
    },
    {
      id: 'play',
      label: t.panels.play,
      rows: [
        toggle('easy-mode', t.panels.easyMode, prefs.easyMode, PrefsMessage.EasyModeToggled()),
        ...(prefs.easyMode
          ? [
              toggle(
                'auto-pause',
                t.panels.pauseOnSEV1AndSEV2,
                prefs.autoPause,
                PrefsMessage.AutoPauseToggled(),
              ),
            ]
          : []),
        toggle(
          'blur-pause',
          t.panels.pauseOnBlur,
          prefs.blurPause,
          PrefsMessage.BlurPauseToggled(),
        ),
      ],
    },
    {
      id: 'display',
      label: t.panels.display,
      rows: [
        toggle(
          'motion',
          t.panels.reduceMotion,
          prefs.motion === 'reduce',
          PrefsMessage.MotionToggled(),
        ),
        toggle('text', t.panels.textAt150, prefs.text === 'large', PrefsMessage.TextToggled()),
        toggle('theme', t.panels.darkMode, prefs.theme === 'dark', PrefsMessage.ThemeToggled()),
      ],
    },
    {
      id: 'privacy',
      label: t.panels.privacy,
      rows: [
        toggle(
          'agent-access',
          t.panels.agentAccess,
          prefs.agentAccess,
          PrefsMessage.AgentAccessToggled(),
        ),
        toggle(
          'analytics',
          t.panels.shareAnonymousUsageData,
          prefs.analytics,
          PrefsMessage.AnalyticsToggled(),
        ),
        {
          kind: 'action',
          id: 'privacy-policy',
          label: t.panels.privacyPolicy,
          glyph: ArrowUpRight,
          message: on.privacy,
        },
      ],
    },
    {
      id: 'language',
      label: t.panels.language,
      rows: [
        {
          kind: 'language',
          locale: prefs.locale,
          choose: (locale) => on.pref(PrefsMessage.LocaleChosen({ locale })),
        },
      ],
    },
    {
      id: 'save',
      label: t.panels.save,
      bank: true,
      rows: [
        {
          kind: 'action',
          id: 'save-export',
          label: t.panels.copySaveAsText,
          glyph: Copy,
          message: on.saveExported,
        },
        {
          kind: 'action',
          id: 'save-download',
          label: t.panels.downloadSaveFile,
          glyph: Download,
          message: on.saveDownloaded,
        },
        {
          kind: 'action',
          id: 'save-file',
          label: t.panels.importSaveFile,
          glyph: Upload,
          message: on.saveFile,
        },
        {
          kind: 'action',
          id: 'save-paste',
          label: t.panels.pasteASave,
          glyph: ClipboardPaste,
          message: on.savePaste,
        },
        {
          kind: 'action',
          id: 'copy-state',
          label: t.panels.copyStateAsJSON,
          glyph: Copy,
          message: on.stateCopied,
        },
      ],
    },
  ]
}
