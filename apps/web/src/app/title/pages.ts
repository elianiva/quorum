import { Component, Mount } from 'effect/ui'
import type { View } from 'effect/ui'
import type { H } from 'effect/ui/html/Html'
import { css, cx } from '@quorum/styled-system/css'
import {
  ArrowLeft,
  BookOpen,
  Coffee,
  FlaskConical,
  MessageSquare,
  Gem,
  Target,
  Trophy,
  Building2,
  History,
  Plus,
  Settings,
  Check,
  ChevronRight,
  Download,
  Play,
  Trash2,
  Upload,
  type IconNode,
} from 'lucide'
import { Effect } from 'effect'
import {
  ACHIEVEMENT_GROUPS,
  ACHIEVEMENT_IDS,
  ERAS,
  LANGUAGES,
  MUTATORS,
  RUNTIMES,
  MUTATOR_IDS,
  PERKS,
  PERK_IDS,
  VENTURES,
  VENTURE_IDS,
  type AchievementId,
  type RequestKind,
  type VentureId,
} from '@quorum/simulation/catalog'
import { tallyOf, type Tally } from '@quorum/simulation/achievements'
import { CHALLENGES, dailyDrill } from '@quorum/simulation/challenges'
import { levelOf, perkPrice, foundingOf, unseenAchievements } from '@quorum/simulation/founder'
import {
  foundingLanguageOf,
  foundingLanguagesOf,
  legacyMultiplier,
  startEra,
  startRuntimeOf,
} from '@quorum/simulation/founding'
import { SANDBOX_IDS, SANDBOX_THEMES, type SandboxId } from '@quorum/simulation/sandbox-ids'
import { GUIDED_SUMMARY } from '@quorum/simulation/sandbox-summary'
import { clock, compact } from '@quorum/ui/game/format'
import { MAX_COMPANY_NAME, nameOr, recent, fileOf, type CompanyFile } from '../../game/saves.ts'
import { savesOf } from '../../game/saves-machine.ts'
import { LOGOS } from '../../game/logos.ts'
import { companyMark } from '../ui/company-mark.ts'
import { pwaInstalled, pwaInstallable } from '../../game/pwa-machine.ts'
import { browserFamilyOf, onIos } from '../../platform/pwa.ts'
import { DISCLAIMER_URL, SOURCE_URL, WIKI_URL } from '../../platform/analytics.ts'
import { siGithub } from 'simple-icons'
import { WallClock } from './Splash.ts'
import { localized, type Messages } from '../../i18n/messages.ts'
import * as S from '../../game/title-styles.ts'
import { PrefsMessage } from '../../game/prefs.ts'
import { settingsSections, type SettingMessages } from '../../game/settings.ts'
import { settingsDevice } from '../ui/settings.ts'
import { buttonClass } from '../ui/button-styles.ts'
import { icon } from '../ui/icon.ts'
import { kbdClass } from '@quorum/ui/primitives/kbd'
import { TitleMessage, type MenuChoice, type MenuPage } from './messages.ts'
import type { FoundStep, TitleModel } from './model.ts'

export type Page = MenuPage | 'main' | 'save'

const CTA = buttonClass('default', 'lg', S.CTA)
const OUTLINE = buttonClass('outline', 'lg', S.CTA)
const ENTRY = buttonClass('outline', 'row', S.ENTRY)
const PLAY = buttonClass('default', 'lg', S.PLAY)

const wordmark = <Msg>(h: H<Msg>): View.Content<Msg> => {
  const glyphs: ReadonlyArray<{ at: number; paths: ReadonlyArray<string> }> = [
    { at: 0, paths: ['M89 11V150', 'M50 11a39 39 0 1 0 0.01 0'] },
    { at: 120, paths: ['M11 0V50a39 39 0 0 0 78 0', 'M89 0V100'] },
    { at: 240, paths: ['M50 11a39 39 0 1 0 0.01 0'] },
    { at: 360, paths: ['M11 0V100', 'M11 50a39 39 0 0 1 39-39H60'] },
    { at: 440, paths: ['M11 0V50a39 39 0 0 0 78 0', 'M89 0V100'] },
    {
      at: 560,
      paths: ['M11 0V100', 'M11 45a34.5 34.5 0 0 1 69 0V100', 'M80 45a34.5 34.5 0 0 1 69 0V100'],
    },
  ]
  return h.svg
    .class(cx(S.MARK, 'is-hero'))
    .attr('viewBox', '0 0 720 194')
    .attr('role', 'img')
    .attr('aria-label', 'Quorum')
    .children(
      ...glyphs.flatMap(({ at, paths }, letter) =>
        paths.map((d) =>
          h.path
            .attr('d', d)
            .attr('transform', `translate(${at} 0)`)
            .attr('pathLength', '1')
            .style({ '--i': `${letter}` })
            .children(),
        ),
      ),
      h.circle.attr('cx', '89').attr('cy', '180').attr('r', '14').children(),
    )
}

const glyph = (node: IconNode, h: H<TitleMessage>): View.Content<TitleMessage> =>
  icon(h, node, S.ICON)

type Line = Readonly<{
  key: string
  label: string
  detail?: string | undefined
  figure?: View.Content<TitleMessage> | string | undefined
  lead?: View.Content<TitleMessage> | undefined
  message: TitleMessage | null
  hotkey?: number | undefined
  first?: boolean | undefined
  danger?: boolean | undefined
  pick?: 'radio' | 'checkbox' | undefined
  checked?: boolean | undefined
  index?: number | undefined
  branch?: boolean | undefined
  open?: boolean | undefined
}>

const line = (h: H<TitleMessage>, r: Line): View.Content<TitleMessage> => {
  const message = r.message
  const button = h.button
    .key(r.key)
    .attr('type', 'button')
    .attr('data-nav', '')
    .attr('data-key', r.key)
    .attr('data-first', r.first ? '' : undefined)
    .attr('data-branch', r.branch ? '' : undefined)
    .attr('data-hotkey', r.hotkey === undefined ? undefined : `${r.hotkey}`)
    .attr('aria-keyshortcuts', r.hotkey === undefined ? undefined : `${r.hotkey}`)
    .attr('role', r.pick)
    .attr('aria-checked', r.pick === undefined ? undefined : r.checked === true ? 'true' : 'false')
    .attr('aria-disabled', message === null ? 'true' : undefined)
    .style({ '--i': `${r.index ?? 0}` })
    .class(
      cx(
        S.LINE,
        r.danger && 'is-danger',
        r.open && 'is-open',
        !r.hotkey && !r.pick && !r.lead && 'is-bare',
      ),
    )
  const clickable = message === null ? button : button.on('click', () => message)
  return clickable.children(
    r.hotkey !== undefined
      ? h.span.class(S.NUM).attr('aria-hidden', 'true').children(`${r.hotkey}`.padStart(2, '0'))
      : r.pick !== undefined
        ? h.span
            .class(cx(S.TICK, `is-${r.pick}`))
            .attr('aria-hidden', 'true')
            .children(r.checked === true ? glyph(Check, h) : null)
        : (r.lead ?? null),
    h.span
      .class(S.TEXT)
      .children(
        h.span.class(S.LABEL).children(r.label),
        r.detail === undefined ? null : h.span.class(S.DETAIL).children(r.detail),
      ),
    r.figure === undefined ? null : h.span.class(S.FIGURE).children(r.figure),
  )
}

const record = (
  h: H<TitleMessage>,
  r: Readonly<{ key: string; label: string; detail: string; figure: string }>,
): View.Content<TitleMessage> =>
  h.li
    .key(r.key)
    .attr('tabindex', '-1')
    .attr('data-nav', '')
    .attr('data-key', r.key)
    .class(cx(S.LINE, 'is-record is-bare'))
    .children(
      h.span
        .class(S.TEXT)
        .children(
          h.span.class(S.LABEL).children(r.label),
          h.span.class(S.DETAIL).children(r.detail),
        ),
      h.span.class(S.FIGURE).children(r.figure),
    )

type TileState = 'done' | 'next' | 'open'

const tile = (
  h: H<TitleMessage>,
  t: Messages,
  r: Readonly<{
    key: string
    label: string
    detail?: string | undefined
    figure?: string | undefined
    state?: TileState | undefined
    message?: TitleMessage | undefined
    pick?: 'radio' | 'checkbox' | undefined
    checked?: boolean | undefined
    mark?: View.Content<TitleMessage> | undefined
    stamp?: string | undefined
  }>,
): View.Content<TitleMessage> => {
  const state = r.state ?? 'open'
  const message = r.message
  const button = h.button
    .key(r.key)
    .attr('type', 'button')
    .attr('data-nav', '')
    .attr('data-key', r.key)
    .attr('data-first', state === 'next' ? '' : undefined)
    .attr('aria-disabled', message === undefined ? 'true' : undefined)
    .attr('role', r.pick)
    .attr('aria-checked', r.pick === undefined ? undefined : r.checked === true ? 'true' : 'false')
    .attr('aria-description', state === 'done' ? t.title.earned : undefined)
    .class(cx(S.TILE, `is-${state}`, r.checked === true && 'is-on'))
  const clickable = message === undefined ? button : button.on('click', () => message)
  return clickable.children(
    h.span.class(S.TILE_HEAD).children(
      r.mark ?? null,
      h.span.class(S.TILE_NAME).children(r.label),
      h.span
        .class(S.TILE_STATE)
        .attr('aria-hidden', 'true')
        .children(
          r.pick !== undefined
            ? h.span
                .class(cx(S.TICK, `is-${r.pick}`))
                .children(r.checked === true ? glyph(Check, h) : null)
            : state === 'done'
              ? glyph(Check, h)
              : state === 'next'
                ? glyph(ChevronRight, h)
                : null,
        ),
    ),
    r.detail === undefined ? null : h.span.class(S.TILE_DETAIL).children(r.detail),
    r.figure === undefined ? null : h.span.class(S.TILE_FIGURE).children(r.figure),
    r.stamp === undefined ? null : h.span.class(S.STAMP).children(r.stamp),
  )
}

const section = (
  h: H<TitleMessage>,
  title: string,
  body: ReadonlyArray<View.Content<TitleMessage>>,
  grid = false,
): View.Content<TitleMessage> =>
  h.section
    .key(`section-${title}`)
    .class(S.SECTION)
    .children(
      h.h2.class(S.EYEBROW).children(title),
      h.div
        .class(grid ? S.GRID : cx(S.BUS, 'is-screen'))
        .attr('data-grid', grid ? '' : undefined)
        .children(...body),
    )

const note = (h: H<TitleMessage>, text: string): View.Content<TitleMessage> =>
  h.p.key(`note-${text}`).class(S.NOTE).children(text)

/* A passing notice, such as a failed import, announced once: in the column that has focus. */
const notice = (
  h: H<TitleMessage>,
  model: TitleModel,
  active: boolean,
): View.Content<TitleMessage> | null =>
  model.notice === null || !active
    ? null
    : h.p.key(`notice-${model.notice}`).class(S.NOTE).attr('role', 'status').children(model.notice)

/* Main page: the console */

const lastFile = (model: TitleModel): CompanyFile | null => {
  const index = savesOf(model.saves)
  return fileOf(index, index.lastPlayed)
}

/* The Company's server room, the world behind the menu: a desk in the
   Garage, and more racks with every Era after it. */
type Entry = Readonly<{
  key: string
  label: string
  icon: IconNode
  count?: string | undefined
  /* Lights an amber lamp by the count, for something the player has not looked at yet. */
  fresh?: boolean | undefined
  message: TitleMessage
}>

/* One menu button: its glyph, its name, its count, and the digit that jumps
   to it. */
const entry = (h: H<TitleMessage>, r: Entry, hotkey: number): View.Content<TitleMessage> =>
  h.button
    .key(r.key)
    .class(ENTRY)
    .attr('type', 'button')
    .attr('data-nav', '')
    .attr('data-key', r.key)
    .attr('data-branch', '')
    .attr('data-hotkey', `${hotkey}`)
    .attr('aria-keyshortcuts', `${hotkey}`)
    .on('click', () => r.message)
    .children(
      glyph(r.icon, h),
      h.span.class('qm-entry-name').children(r.label),
      r.count === undefined
        ? null
        : h.span.class(cx('qm-entry-count', r.fresh === true && 'is-fresh')).children(r.count),
      h.kbd.class(cx(kbdClass, 'qm-entry-key')).attr('aria-hidden', 'true').children(`${hotkey}`),
    )

const external = (h: H<TitleMessage>, href: string, label: string) =>
  h.a
    .attr('href', href)
    .attr('target', '_blank')
    .attr('rel', 'noreferrer noopener')
    .attr('aria-label', label)
    .attr('title', label)

const githubMark = (h: H<TitleMessage>): View.Content<TitleMessage> =>
  h.svg
    .class(S.ICON)
    .attr('viewBox', '0 0 24 24')
    .attr('fill', 'currentColor')
    .attr('aria-hidden', 'true')
    .children(h.path.attr('d', siGithub.path).children())

/* The foot of the column: one row of links out, with the build and the
   time at its end, and the disclaimer as fine print under it. A browser that
   cannot prompt to install gets its own instructions as a notice. */
const menuFoot = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): View.Content<TitleMessage> => {
  const release: string | undefined = import.meta.env.VITE_SENTRY_RELEASE
  const build = release === undefined || release === '' ? 'dev' : release.slice(0, 7)
  const offer =
    !pwaInstalled(model.pwa) &&
    !model.prefs.pwaPromptSeen &&
    savesOf(model.saves).companies.length > 0
  const help = onIos()
    ? `${t.pwa.installHelp[browserFamilyOf()]} ${t.pwa.moveNote}`
    : t.pwa.installHelp[browserFamilyOf()]
  return h.footer.class(S.MENU_FOOT).children(
    h.div.class(S.META).children(
      h.div.class(S.TOOLS).children(
        external(h, WIKI_URL, t.title.wiki).class(S.TOOL).children(glyph(BookOpen, h)),
        external(h, `${SOURCE_URL}/issues`, t.title.feedback)
          .class(S.TOOL)
          .children(glyph(MessageSquare, h)),
        external(h, 'https://ko-fi.com/elianiva', t.title.supportOnKofi)
          .class(S.TOOL)
          .children(glyph(Coffee, h)),
        external(h, SOURCE_URL, t.title.openSourceOnGitHub).class(S.TOOL).children(githubMark(h)),
        offer
          ? h.button
              .class(S.TOOL)
              .attr('type', 'button')
              .attr('aria-label', t.pwa.installQuorum)
              .attr('title', pwaInstallable(model.pwa) ? t.pwa.installPrompt : help)
              .on('click', () =>
                pwaInstallable(model.pwa)
                  ? TitleMessage.PwaInstallChosen()
                  : TitleMessage.Noticed({ message: help }),
              )
              .children(glyph(Download, h))
          : null,
      ),
      external(
        h,
        build === 'dev' ? SOURCE_URL : `${SOURCE_URL}/commit/${release}`,
        `${t.title.build} ${build}`,
      )
        .class(S.BUILD)
        .children(build),
      h.span
        .class(S.CLOCK)
        .onMount(WallClock({ locale: model.prefs.locale }))
        .children('--:--'),
    ),
    h.a
      .class(S.DISCLAIMER)
      .attr('href', DISCLAIMER_URL)
      .attr('target', '_blank')
      .attr('rel', 'noreferrer noopener')
      .children(t.title.quorumIsAGameAndSimplifies),
  )
}

/* The main menu, as Factorio draws it: the world behind, one framed column
   in front. The wordmark, the save you play on, the one key that plays, and
   a button for every page. */
export const mainPage = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
  active: boolean,
): View.Content<TitleMessage> => {
  const file = lastFile(model)
  const { founder } = model
  const count = savesOf(model.saves).companies.length
  const passed = SANDBOX_IDS.filter((id) => model.passed.includes(id)).length
  const solved = CHALLENGES.filter((it) => founder.completed.includes(it.id)).length
  const exits = founder.history.length
  const to = (menu: MenuPage) => TitleMessage.MenuChosen({ menu })
  const modes: ReadonlyArray<Entry> = [
    {
      key: 'sandbox',
      label: t.title.sandbox,
      icon: FlaskConical,
      count: `${passed}/${SANDBOX_IDS.length}`,
      message: to('sandbox'),
    },
    {
      key: 'challenges',
      label: t.title.challenges,
      icon: Target,
      count: `${solved}/${CHALLENGES.length}`,
      message: to('challenges'),
    },
    {
      key: 'achievements',
      label: t.title.achievements,
      icon: Trophy,
      count: `${founder.achievements.length}/${ACHIEVEMENT_IDS.length}`,
      fresh: unseenAchievements(founder).length > 0,
      message: to('achievements'),
    },
    {
      key: 'legacy',
      label: t.title.legacyShop,
      icon: Gem,
      count: `${founder.legacy}`,
      message: to('legacy'),
    },
  ]
  const files: ReadonlyArray<Entry> = [
    { key: 'new', label: t.title.newCompany, icon: Plus, message: to('found') },
    {
      key: 'import',
      label: t.title.importACompany,
      icon: Upload,
      message: TitleMessage.CompanyFileAsked(),
    },
    ...(count > 0
      ? [
          {
            key: 'companies',
            label: t.title.companies,
            icon: Building2,
            count: `${count}`,
            message: to('companies'),
          },
        ]
      : []),
    {
      key: 'history',
      label: t.title.history,
      icon: History,
      count: exits === 0 ? undefined : `${exits}`,
      message: to('history'),
    },
    { key: 'settings', label: t.title.settings, icon: Settings, message: to('settings') },
  ]
  return h.div.class(S.CONSOLE).children(
    h.nav
      .class(S.MENU)
      .attr('aria-label', t.title.mainMenu)
      .children(
        h.h1.class(S.BRAND).children(wordmark(h)),
        file === null
          ? null
          : h.p
              .class(S.SLOT)
              .children(
                companyMark(file.logo, S.LOGO_SMALL, h),
                h.span.class('qm-slot-name').children(file.name),
                h.span.class('qm-slot-line').children(fileLine(file, t)),
              ),
        notice(h, model, active),
        h.button
          .class(PLAY)
          .attr('type', 'button')
          .attr('data-nav', '')
          .attr('data-key', file === null ? 'start' : 'continue')
          .attr('data-first', '')
          .on('click', () =>
            file === null ? TitleMessage.CompanyFounded() : TitleMessage.Continued(),
          )
          .children(
            glyph(Play, h),
            h.span.children(file === null ? t.title.playNow : t.title.continueText),
          ),
        h.div.class(S.ENTRIES).children(...modes.map((it, at) => entry(h, it, at + 1))),
        h.div
          .class(cx(S.ENTRIES, 'is-pairs'))
          .children(...files.map((it, at) => entry(h, it, modes.length + at + 1))),
        menuFoot(h, model, t),
      ),
  )
}

/* Companies and their save */

const dateOf = (file: CompanyFile): string =>
  new Date(file.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

const fileLine = (file: CompanyFile, t: Messages): string =>
  `${t.catalog.ventures[file.venture].name} · ${t.title.eraUsersTime(t.catalog.eras[file.stage]?.name ?? '', compact(file.users), clock(file.time))}`

const companiesBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  const index = savesOf(model.saves)
  const rows: Array<View.Content<TitleMessage>> = []
  if (index.companies.length === 0) rows.push(note(h, t.title.noCompaniesSavedYet))
  rows.push(
    h.div
      .key('company-list')
      .class(cx(S.BUS, 'is-screen'))
      .children(
        line(h, {
          key: 'import',
          label: t.title.importACompany,
          figure: glyph(ChevronRight, h),
          message: TitleMessage.CompanyFileAsked(),
        }),
        ...recent(index.companies).map((file, at) =>
          line(h, {
            key: file.id,
            lead: companyMark(file.logo, S.LOGO_SMALL, h),
            label: file.name,
            detail: fileLine(file, t),
            figure:
              file.online !== null
                ? `${t.room.onlineMark} · ${file.online.code}`
                : file.id === index.lastPlayed
                  ? t.title.current
                  : dateOf(file),
            message: TitleMessage.CompanyChosen({ id: file.id }),
            branch: true,
            open: model.saveFocus === file.id,
            index: at,
          }),
        ),
      ),
  )
  return rows
}

const saveBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  const index = savesOf(model.saves)
  const file = index.companies.find((entry) => entry.id === model.saveFocus)
  if (file === undefined) return []
  const isCurrent = file.id === index.lastPlayed
  const started = new Date(file.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  return [
    h.div
      .class(S.FILE)
      .children(
        companyMark(file.logo, S.LOGO_LARGE, h),
        h.dl
          .class(cx(S.VITALS, 'is-file'))
          .children(
            h.div
              .class(S.VITAL)
              .children(
                h.dt.children(t.title.venture),
                h.dd.children(t.catalog.ventures[file.venture].name),
              ),
            h.div
              .class(S.VITAL)
              .children(h.dt.children(t.hud.users), h.dd.children(compact(file.users))),
            h.div
              .class(S.VITAL)
              .children(h.dt.children(t.title.mutators), h.dd.children(`${file.mutators.length}`)),
          ),
      ),
    h.div.class(S.BUS).children(
      line(h, {
        key: 'open',
        label: isCurrent ? t.title.continueText : t.title.openCompany,
        detail: `${t.catalog.eras[file.stage]?.name ?? ''} · ${clock(file.time)} · ${t.title.started(started)}`,
        figure: glyph(ChevronRight, h),
        message: TitleMessage.CompanyOpened({ id: file.id }),
        first: true,
      }),
      ...(model.saveConfirm._tag === 'Confirming'
        ? [
            line(h, {
              key: 'delete-yes',
              label: t.title.deleteForever,
              detail: t.title.theCompanyAndItsDesignAre,
              figure: glyph(Trash2, h),
              message: TitleMessage.CompanyDeleteConfirmed(),
              danger: true,
            }),
            line(h, {
              key: 'delete-no',
              label: t.title.keepCompany,
              message: TitleMessage.CompanyDeleteCancelled(),
            }),
          ]
        : [
            line(h, {
              key: 'delete',
              label: t.title.deleteCompany,
              figure: glyph(Trash2, h),
              message: TitleMessage.CompanyDeleteAsked(),
            }),
          ]),
    ),
  ]
}

/* Practice */

const teaserOf = (id: SandboxId): number => {
  const { objectives } = GUIDED_SUMMARY[id]
  const fired = objectives.findIndex((objective) => objective.incident !== undefined)
  return fired >= 0 ? fired : Math.min(1, objectives.length - 1)
}

/* Sandbox: a radio tuner. The themes are stations on an FM band, each
   with a pip per Sandbox, and a needle swings to the one tuned in. Below it,
   the tuned station's Sandboxes sit on a label plate like the achievements:
   a passed one on tape in its station's colour, the rest as empty slots, and
   the next one to play with an amber tab. The band opens on that station
   until the player tunes, and one key starts a Free Sandbox. */
const sandboxBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  const next = SANDBOX_IDS.find((id) => !model.passed.includes(id))
  const shown =
    SANDBOX_THEMES.find((theme) => theme.key === model.sandboxTheme) ??
    SANDBOX_THEMES.find((theme) => theme.sandboxes.some((id) => id === next)) ??
    SANDBOX_THEMES[0]!
  const at = SANDBOX_THEMES.indexOf(shown)
  const count = SANDBOX_THEMES.length
  const stateOf = (id: SandboxId) =>
    model.passed.includes(id) ? 'done' : id === next ? 'next' : 'open'
  const passedIn = (theme: (typeof SANDBOX_THEMES)[number]) =>
    theme.sandboxes.filter((id) => model.passed.includes(id)).length
  return [
    h.div
      .key('device')
      .class(S.SANDBOX)
      .attr('data-tuner', '')
      .children(
        ...['is-tl', 'is-tr', 'is-bl', 'is-br'].map((corner) =>
          h.span.class(cx(S.READER_SCREW, corner)).attr('aria-hidden', 'true').children(),
        ),
        h.div
          .key('dial')
          .class(S.DIAL)
          .children(
            h.div
              .class('qm-band')
              .attr('role', 'tablist')
              .attr('aria-label', t.title.sandbox)
              .style({ '--n': `${count}`, '--at': `${at}` })
              .children(
                ...SANDBOX_THEMES.map((theme) =>
                  h.button
                    .key(`theme-${theme.key}`)
                    .attr('type', 'button')
                    .attr('role', 'tab')
                    .attr('data-nav', '')
                    .attr('data-key', `theme-${theme.key}`)
                    .attr('aria-selected', theme.key === shown.key ? 'true' : 'false')
                    .attr('aria-controls', 'sandbox-theme')
                    .class(S.STATION)
                    .on('click', () => TitleMessage.SandboxThemeChosen({ theme: theme.key }))
                    .children(
                      h.span.class('qm-station-name').children(t.title.sandboxThemes[theme.key]),
                      h.span
                        .class('qm-pips')
                        .attr('aria-hidden', 'true')
                        .children(
                          ...theme.sandboxes.map((id) =>
                            h.span.class(cx('qm-pip', `is-${stateOf(id)}`)).children(),
                          ),
                        ),
                    ),
                ),
              ),
          ),
        h.section
          .key(`theme-${shown.key}`)
          .class(S.LABEL_PLATE)
          .attr('id', 'sandbox-theme')
          .attr('role', 'tabpanel')
          .attr('aria-labelledby', 'sandbox-theme-name')
          .attr('data-grid', '')
          .children(
            h.h2
              .class('qm-board-head')
              .children(
                h.span.attr('id', 'sandbox-theme-name').children(t.title.sandboxThemes[shown.key]),
                h.span
                  .class('qm-board-count')
                  .children(`${passedIn(shown)}/${shown.sandboxes.length}`),
              ),
            h.div.class('qm-board-spots').children(
              ...shown.sandboxes.map((id, index) => {
                const state = stateOf(id)
                const { name, objectives } = t.catalog.guided[id]
                return h.button
                  .key(id)
                  .attr('type', 'button')
                  .attr('data-nav', '')
                  .attr('data-key', id)
                  .attr('data-first', state === 'next' ? '' : undefined)
                  .attr('aria-description', state === 'done' ? t.sandbox.passed : undefined)
                  .class(
                    cx(
                      S.LABEL_SPOT,
                      state === 'done' ? 'is-done' : 'is-locked',
                      state === 'next' && 'is-next',
                    ),
                  )
                  .style({ '--tilt': `${((index * 37 + at * 11) % 7) - 3}`, '--i': `${index}` })
                  .on('click', () => TitleMessage.GuidedStarted({ id }))
                  .children(
                    h.span
                      .class(cx('qm-tape', `is-tape-${at % 5}`))
                      .children(
                        name,
                        state === 'next'
                          ? h.span
                              .class('qm-tape-new')
                              .attr('aria-hidden', 'true')
                              .children(t.title.next)
                          : null,
                      ),
                    h.span.class('qm-tape-why').children(objectives[teaserOf(id)]?.goal ?? ''),
                  )
              }),
            ),
          ),
        h.div
          .key('free')
          .class(cx(S.BUS, S.FREE))
          .children(
            line(h, {
              key: 'free',
              label: t.title.freeSandbox,
              figure: glyph(ChevronRight, h),
              message: TitleMessage.FreeSandboxStarted(),
            }),
          ),
      ),
  ]
}

const challengesBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  const done = model.founder.completed
  const drill = model.today === '' ? null : dailyDrill(model.today)
  const challenge = (id: string, label: string, detail: string, legacy: number) =>
    line(h, {
      key: id,
      label,
      detail,
      figure: done.includes(id) ? glyph(Check, h) : legacy > 0 ? t.title.legacy(legacy) : undefined,
      message: TitleMessage.ChallengeStarted({ id }),
    })
  return [
    ...(drill === null
      ? []
      : [
          section(h, t.title.dailyDrill, [challenge(drill.id, t.title.dailyDrill, drill.brief, 0)]),
        ]),
    ...ERAS.flatMap((era, stage) => {
      const list = CHALLENGES.filter((entry) => entry.era === stage)
      if (list.length === 0) return []
      const solved = list.filter((entry) => done.includes(entry.id)).length
      return [
        section(
          h,
          `${t.catalog.eras[stage]?.name ?? era.name} · ${solved}/${list.length}`,
          list.map((entry) =>
            challenge(
              entry.id,
              t.catalog.challenges[entry.id]!.name,
              t.catalog.challenges[entry.id]!.brief,
              entry.legacy,
            ),
          ),
        ),
      ]
    }),
  ]
}

const legacyBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => [
  h.div.class(cx(S.BUS, 'is-screen')).children(
    ...PERK_IDS.map((id) => {
      const def = localized(PERKS[id], t.catalog.perks[id])
      const price = perkPrice(model.founder, id)
      const level = levelOf(model.founder, id)
      return line(h, {
        key: id,
        label: def.name,
        detail: def.effect,
        lead: h.span
          .class(S.PIPS)
          .attr('aria-label', `${level}/${def.costs.length}`)
          .attr('role', 'img')
          .children(
            ...def.costs.map((_, at) => h.span.class(at < level ? 'is-on' : undefined).children()),
          ),
        figure: price === null ? glyph(Check, h) : t.title.legacy(price),
        message:
          price !== null && model.founder.legacy >= price ? TitleMessage.PerkBought({ id }) : null,
      })
    }),
  ),
]

const historyBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  if (model.founder.history.length === 0) return [note(h, t.title.noExitsYet)]
  return [
    h.ol.class(cx(S.BUS, 'is-screen')).children(
      ...model.founder.history
        .map((entry, index) => {
          const exit = t.catalog.exits[entry.exit].name
          const venture = t.catalog.ventures[entry.founding.venture].name
          return record(h, {
            key: `h${index}`,
            label: entry.name || `${exit} · ${venture}`,
            detail: `${entry.name ? `${exit} · ` : ''}${venture} · ${t.title.eraUsersTime(t.catalog.eras[entry.stage]?.name ?? '', compact(entry.peak), clock(entry.time))}`,
            figure: `+${entry.legacy}`,
          })
        })
        .toReversed(),
    ),
  ]
}

const achievementsBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  const { founder } = model
  const unseen = unseenAchievements(founder)
  const tallies = tallyOf(founder.stats)
  /* A label board, one row per group in the order a Company meets them. Each
     earned achievement is its name punched on a strip of label tape, stuck on
     a touch crooked, with what earned it written below; one earned since the
     last look carries a new tab. An unearned one is an empty slot with the
     name pencilled in, and a meter when it is earned by counting. The tape
     colour and tilt come from its place in the catalog, so they never move. */
  const spot = (id: AchievementId): View.Content<TitleMessage> => {
    const isEarned = founder.achievements.includes(id)
    const isNew = unseen.includes(id)
    const tally = isEarned ? undefined : tallies[id]
    const at = ACHIEVEMENT_IDS.indexOf(id)
    const { name, condition } = t.catalog.achievements[id]
    return h.div
      .key(id)
      .attr('tabindex', '-1')
      .attr('data-nav', '')
      .attr('data-key', id)
      .attr('role', 'group')
      .attr(
        'aria-label',
        [
          name,
          condition,
          isEarned ? t.title.earned : t.title.notYet,
          isNew ? t.title.new : null,
          tally ? `${tally.count}/${tally.goal}` : null,
        ]
          .filter((part) => part !== null)
          .join('. '),
      )
      .class(cx(S.LABEL_SPOT, isEarned ? 'is-done' : 'is-locked', isNew && 'is-new'))
      .style({ '--tilt': `${((at * 37) % 7) - 3}` })
      .children(
        h.span
          .class(cx('qm-tape', `is-tape-${at % 5}`))
          .attr('aria-hidden', 'true')
          .children(name, isNew ? h.span.class('qm-tape-new').children(t.title.new) : null),
        h.span.class('qm-tape-why').attr('aria-hidden', 'true').children(condition),
        tally === undefined ? null : meter(h, tally),
      )
  }
  return [
    h.div
      .class(S.BOARD)
      .attr('data-grid', '')
      .children(
        ...ACHIEVEMENT_GROUPS.map((group) =>
          h.section
            .key(group.key)
            .class('qm-board-row')
            .children(
              h.h2
                .class('qm-board-head')
                .children(
                  h.span.children(t.title.achievementGroups[group.key]),
                  h.span
                    .class('qm-board-count')
                    .children(
                      `${group.achievements.filter((id) => founder.achievements.includes(id)).length}/${group.achievements.length}`,
                    ),
                ),
              h.div.class('qm-board-spots').children(...group.achievements.map(spot)),
            ),
        ),
      ),
  ]
}

/* How far a counted achievement has got: a segment per step when there are
   few, else a filled track. */
const meter = (h: H<TitleMessage>, { count, goal }: Tally): View.Content<TitleMessage> =>
  h.span
    .class(cx('qm-tally', goal <= 10 && 'is-steps'))
    .attr('aria-hidden', 'true')
    .style({ '--fill': `${count / goal}` })
    .children(
      h.span
        .class('qm-tally-track')
        .children(
          ...(goal <= 10
            ? Array.from({ length: goal }, (_, step) =>
                h.span.class(step < count ? 'is-on' : undefined),
              )
            : []),
        ),
      h.span.class('qm-tally-count').children(`${count}/${goal}`),
    )

/* Settings */

const settingMessages: SettingMessages<TitleMessage> = {
  pref: (message) =>
    PrefsMessage.match(message, {
      LocaleChosen: ({ locale }) => TitleMessage.LocaleChosen({ locale }),
      MuteToggled: () => TitleMessage.MuteToggled(),
      VolumeChanged: ({ volume }) => TitleMessage.VolumeChanged({ volume }),
      MusicChanged: ({ music }) => TitleMessage.MusicChanged({ music }),
      AutoPauseToggled: () => TitleMessage.AutoPauseToggled(),
      BlurPauseToggled: () => TitleMessage.BlurPauseToggled(),
      EasyModeToggled: () => TitleMessage.EasyModeToggled(),
      AgentAccessToggled: () => TitleMessage.AgentAccessToggled(),
      MotionToggled: () => TitleMessage.MotionToggled(),
      AnalyticsToggled: () => TitleMessage.AnalyticsToggled(),
      TextToggled: () => TitleMessage.TextToggled(),
      ThemeToggled: () => TitleMessage.ThemeToggled(),
    }),
  privacy: TitleMessage.PrivacyOpened(),
  saveExported: TitleMessage.SaveExported(),
  saveDownloaded: TitleMessage.SaveDownloaded(),
  saveFile: TitleMessage.SaveFileAsked(),
  savePaste: TitleMessage.SaveImportAsked(),
  stateCopied: TitleMessage.StateCopied(),
}

const pwaSection = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  if (pwaInstalled(model.pwa)) return []
  const installable = pwaInstallable(model.pwa)
  const rows: Array<View.Content<TitleMessage>> = [
    line(h, {
      key: 'pwa-install-setting',
      label: t.pwa.installQuorum,
      detail: installable ? t.pwa.installDetail : t.pwa.installHelp[browserFamilyOf()],
      figure: glyph(Download, h),
      message: installable ? TitleMessage.PwaInstallChosen() : null,
    }),
  ]
  if (onIos()) rows.push(note(h, t.pwa.moveNote))
  return [section(h, t.pwa.app, rows)]
}

const settingsBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => [
  settingsDevice(h, settingsSections(model.prefs, t, settingMessages)),
  ...pwaSection(h, model, t),
]

/* New company */

const FOUND_STEPS: ReadonlyArray<FoundStep> = ['company', 'venture', 'language', 'mutators']

const inputClass = css({
  backgroundColor: 'well',
  boxShadow: 'well',
  borderColor: 'transparent',
  height: '8',
  borderRadius: 'lg',
  borderWidth: '1px',
  paddingInline: '2.5',
  paddingBlock: '1',
  fontSize: 'type.16',
  lineHeight: 'normal',
  transitionProperty: 'color, background-color, border-color, text-decoration-color, fill, stroke',
  transitionTimingFunction: 'default',
  transitionDuration: 'fast',
  width: '100%',
  minWidth: '0',
  outlineStyle: 'none',
  '&::placeholder': { color: 'mutedForeground' },
  '&:focus-visible': { borderColor: 'ring', boxShadow: 'focusWell' },
})

const companyStep = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => [
  h.label
    .key('name')
    .class(S.FIELD)
    .children(
      h.span.class(S.EYEBROW).children(t.title.companyName),
      h.input
        .class(cx(inputClass, S.NAME_INPUT))
        .attr('type', 'text')
        .value(model.draft.name)
        .attr('placeholder', t.title.nameYourCompany)
        .attr('maxlength', `${MAX_COMPANY_NAME}`)
        .attr('autocomplete', 'off')
        .attr('spellcheck', 'false')
        .attr('data-nav', '')
        .attr('data-key', 'name')
        .attr('data-first', '')
        .on('input', ({ value }) => TitleMessage.CompanyNameChanged({ name: value })),
    ),
  section(
    h,
    t.title.logo,
    LOGOS.map((logo) =>
      tile(h, t, {
        key: `logo-${logo.id}`,
        label: t.logos[logo.id],
        mark: companyMark(logo.id, S.LOGO_SMALL, h),
        pick: 'radio',
        checked: model.draft.logo === logo.id,
        message: TitleMessage.LogoChosen({ logo: logo.id }),
      }),
    ),
    true,
  ),
]

const busiest = (t: Messages, id: VentureId): string => {
  const shares = VENTURES[id].shares ?? ERAS[ERAS.length - 1]!.mix
  return (Object.entries(shares) as Array<[RequestKind, number]>)
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([kind, share]) => `${t.catalog.kinds[kind].label} ${Math.round(share * 1000) / 10}%`)
    .join(' · ')
}

const ventureStep = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  const founding = foundingOf(model.founder)
  return [
    h.div
      .class(S.GRID)
      .attr('data-grid', '')
      .children(
        ...VENTURE_IDS.map((id) => {
          const def = localized(VENTURES[id], t.catalog.ventures[id])
          return tile(h, t, {
            key: id,
            label: def.name,
            detail: `${def.summary}. ${busiest(t, id)}`,
            figure: `×${def.legacy.toFixed(1)}`,
            pick: 'radio',
            checked: id === founding.venture,
            message: TitleMessage.VentureChosen({ id }),
          })
        }),
      ),
  ]
}

const languageStep = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  const founding = foundingOf(model.founder)
  const chosen = foundingLanguageOf(founding)
  return [
    h.div
      .class(S.GRID)
      .attr('data-grid', '')
      .children(
        ...foundingLanguagesOf(VENTURES[founding.venture]).map((id) => {
          const language = LANGUAGES[id]
          const runtime = RUNTIMES[startRuntimeOf(id)]
          return tile(h, t, {
            key: id,
            label: language.name,
            detail: t.title.languageDetail(
              language.velocity.toFixed(2),
              language.hireTime.toFixed(1),
              language.salary.toFixed(2),
              runtime.name,
            ),
            figure: `${runtime.speed.toFixed(2)}×`,
            pick: 'radio',
            checked: id === chosen,
            message: TitleMessage.LanguageChosen({ id }),
          })
        }),
      ),
  ]
}

const mutatorStep = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  const founding = foundingOf(model.founder)
  return [
    h.div
      .class(S.GRID)
      .attr('data-grid', '')
      .children(
        ...MUTATOR_IDS.map((id) =>
          tile(h, t, {
            key: id,
            label: t.catalog.mutators[id].name,
            detail: t.catalog.mutators[id].rule,
            figure: `+${Math.round(MUTATORS[id].legacy * 100)}%`,
            pick: 'checkbox',
            checked: founding.mutators.includes(id),
            message: TitleMessage.MutatorToggled({ id }),
          }),
        ),
      ),
  ]
}

const stageBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  step: FoundStep,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> =>
  step === 'company'
    ? companyStep(h, model, t)
    : step === 'venture'
      ? ventureStep(h, model, t)
      : step === 'language'
        ? languageStep(h, model, t)
        : mutatorStep(h, model, t)

const foundStages = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): View.Content<TitleMessage> => {
  const at = FOUND_STEPS.indexOf(model.foundStep)
  const founding = foundingOf(model.founder)
  const venture = localized(VENTURES[founding.venture], t.catalog.ventures[founding.venture])
  const picked = founding.mutators.map((id) => t.catalog.mutators[id].name)
  const label: Record<FoundStep, string> = {
    company: t.title.company,
    venture: t.title.venture,
    language: t.title.language,
    mutators: t.title.mutators,
  }
  const value: Record<FoundStep, string | null> = {
    company: nameOr(model.draft.name),
    venture: `${venture.name} ×${venture.legacy.toFixed(1)}`,
    language: LANGUAGES[foundingLanguageOf(founding)].name,
    mutators:
      picked.length === 0
        ? null
        : `${picked.slice(0, 2).join(' · ')}${picked.length > 2 ? ` +${picked.length - 2}` : ''}`,
  }
  return h.ol
    .key('stages')
    .class(S.PHASES)
    .attr('aria-label', t.title.newCompany)
    .children(
      ...FOUND_STEPS.map((step, index) => {
        const open = index === at
        const done = index < at
        const head = [
          h.span
            .class(S.PHASE_NODE)
            .attr('aria-hidden', 'true')
            .children(done ? glyph(Check, h) : `${index + 1}`),
          h.span.class(S.PHASE_LABEL).children(label[step]),
          done && value[step] ? h.span.class(S.PHASE_VALUE).children(value[step]!) : null,
          open
            ? null
            : h.span.class(S.PHASE_GO).attr('aria-hidden', 'true').children(glyph(ChevronRight, h)),
        ]
        return h.li
          .key(step)
          .class(cx(S.PHASE, open && 'is-open', done && 'is-done'))
          .children(
            open
              ? h.div
                  .class(S.PHASE_HEAD)
                  .attr('aria-current', 'step')
                  .children(...head)
              : h.button
                  .attr('type', 'button')
                  .attr('data-nav', '')
                  .attr('data-key', `step-${step}`)
                  .class(S.PHASE_HEAD)
                  .on('click', () => TitleMessage.FoundStepChosen({ step }))
                  .children(...head),
            open
              ? h.div
                  .class(S.PHASE_BODY)
                  .onMount(FocusFirst({}))
                  .children(...stageBody(h, model, step, t))
              : null,
          )
      }),
    )
}

export const foundBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => [foundStages(h, model, t)]

const foundFoot = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): View.Content<TitleMessage> => {
  const founding = foundingOf(model.founder)
  const ahead: Record<FoundStep, Readonly<{ label: string; step: FoundStep }> | null> = {
    company: { label: t.title.venture, step: 'venture' },
    venture: { label: t.title.language, step: 'language' },
    language: { label: t.title.mutators, step: 'mutators' },
    mutators: null,
  }
  const next = ahead[model.foundStep]
  return h.footer.class(S.FOOT).children(
    h.div
      .class(S.PREVIEW)
      .attr('aria-live', 'polite')
      .children(
        companyMark(model.draft.logo, S.LOGO, h),
        h.span
          .class(S.TEXT)
          .children(
            h.span.class(S.LABEL).children(nameOr(model.draft.name)),
            h.span
              .class(S.DETAIL)
              .children(t.title.legacy2(startEra(founding), legacyMultiplier(founding).toFixed(2))),
          ),
      ),
    h.div.class(S.FOOT_ACTIONS).children(
      ...(next === null
        ? [
            h.button
              .class(OUTLINE)
              .attr('type', 'button')
              .attr('data-nav', '')
              .attr('data-key', 'preseed')
              .attr('aria-description', t.title.skipsGarage)
              .attr('title', t.title.skipsGarage)
              .on('click', () => TitleMessage.PreseedStarted())
              .children(t.title.startInPreSeed),
            h.button
              .class(CTA)
              .attr('type', 'button')
              .attr('data-nav', '')
              .attr('data-key', 'found')
              .on('click', () => TitleMessage.CompanyFounded())
              .children(
                h.span.children(t.title.found(nameOr(model.draft.name))),
                glyph(ChevronRight, h),
              ),
          ]
        : [
            h.button
              .class(CTA)
              .attr('type', 'button')
              .attr('data-nav', '')
              .attr('data-key', 'next')
              .on('click', () => TitleMessage.FoundStepChosen({ step: next.step }))
              .children(h.span.children(`${t.title.next}: ${next.label}`), glyph(ChevronRight, h)),
          ]),
    ),
  )
}

/* Pages */

export const pageOf = (model: TitleModel, menu: MenuChoice): Page =>
  menu === 'companies' && model.saveFocus !== null ? 'save' : menu

export const trailOf = (page: Page): ReadonlyArray<Page> =>
  page === 'main' ? ['main'] : page === 'save' ? ['main', 'companies', 'save'] : ['main', page]

export const memoryOf = (model: TitleModel, page: Page): string =>
  page === 'save' ? `save-${model.saveFocus}` : page === 'found' ? 'found' : page

export const fromOf = (model: TitleModel, page: Page): string | null =>
  page === 'main' ? null : page === 'save' ? model.saveFocus : page === 'found' ? 'new' : page

export const pageTitle = (t: Messages, page: Page, model: TitleModel): string => {
  switch (page) {
    case 'main':
      return ''
    case 'save':
      return (
        savesOf(model.saves).companies.find((file) => file.id === model.saveFocus)?.name ??
        t.title.company
      )
    case 'achievements':
      return t.title.achievements
    case 'challenges':
      return t.title.challenges
    case 'companies':
      return t.title.companies
    case 'found':
      return t.title.newCompany
    case 'history':
      return t.title.history
    case 'legacy':
      return t.title.legacyShop
    case 'sandbox':
      return t.title.sandbox
    case 'settings':
      return t.title.settings
  }
}

export const pageFigure = (model: TitleModel, page: Page, t: Messages): string | undefined => {
  const legacy = t.title.legacy(model.founder.legacy)
  switch (page) {
    case 'achievements':
      return `${model.founder.achievements.length}/${ACHIEVEMENT_IDS.length}`
    case 'challenges':
    case 'found':
    case 'legacy':
      return legacy
    case 'companies':
      return `${savesOf(model.saves).companies.length}`
    case 'history':
      return `${model.founder.history.length}`
    case 'sandbox':
      return `${SANDBOX_IDS.filter((id) => model.passed.includes(id)).length}/${SANDBOX_IDS.length}`
    case 'main':
    case 'save':
    case 'settings':
      return undefined
  }
}

const pageBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  page: Exclude<Page, 'main'>,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => {
  switch (page) {
    case 'companies':
      return companiesBody(h, model, t)
    case 'save':
      return saveBody(h, model, t)
    case 'sandbox':
      return sandboxBody(h, model, t)
    case 'challenges':
      return challengesBody(h, model, t)
    case 'legacy':
      return legacyBody(h, model, t)
    case 'history':
      return historyBody(h, model, t)
    case 'achievements':
      return achievementsBody(h, model, t)
    case 'settings':
      return settingsBody(h, model, t)
    case 'found':
      return foundBody(h, model, t)
  }
}

/* The message that closes a page and shows its parent. */
export const backOf = (page: Exclude<Page, 'main'>): TitleMessage =>
  page === 'save' ? TitleMessage.CompanyClosed() : TitleMessage.MenuChosen({ menu: 'main' })

/* A page's way back is the tab of its parent sheet, above it on the deck. */
export const subPage = (
  h: H<TitleMessage>,
  model: TitleModel,
  page: Exclude<Page, 'main'>,
  t: Messages,
  active: boolean,
): View.Content<TitleMessage> => {
  const figure = pageFigure(model, page, t)
  return h.div.class(S.SUB).children(
    h.header.class(S.SUB_HEAD).children(
      h.button
        .attr('type', 'button')
        .attr('aria-label', t.title.back)
        .attr('title', t.title.back)
        .class(S.TOOL)
        .on('click', () => backOf(page))
        .children(glyph(ArrowLeft, h)),
      h.h1.class(S.SUB_TITLE).children(pageTitle(t, page, model)),
      figure === undefined ? null : h.span.class(S.SUB_FIGURE).children(figure),
    ),
    h.div.class(S.SUB_BODY).children(...pageBody(h, model, page, t)),
    page === 'found' ? foundFoot(h, model, t) : null,
    notice(h, model, active),
  )
}

/* The focus lands on the first choice of a column when it appears, or on the
   open founding station's first field. */
export const FocusFirst = Mount.make('TitleFocusFirst', {}, (node: HTMLElement) =>
  Effect.sync(() => {
    if (node.querySelector('[data-nav]:focus')) return
    const stops = [
      ...node.querySelectorAll<HTMLElement>(
        '[data-nav], .qm-panel :is([role="switch"], [role="slider"], [role="radio"], button)',
      ),
    ].filter((stop) => stop.getClientRects().length > 0)
    const target =
      stops.find((stop) => stop.hasAttribute('data-first')) ??
      stops.find((stop) => stop.getAttribute('aria-checked') === 'true') ??
      stops[0]
    target?.focus({ preventScroll: true })
  }).pipe(Effect.as(Component.noop)),
)
