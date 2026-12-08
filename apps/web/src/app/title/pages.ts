import { Component, Mount } from 'effect/ui'
import type { View } from 'effect/ui'
import type { H } from 'effect/ui/html/Html'
import { css, cx } from '@quorum/styled-system/css'
import {
  ArrowUpRight,
  Building2,
  History,
  Plus,
  Settings,
  Check,
  ChevronRight,
  ClipboardPaste,
  Copy,
  Download,
  Lock,
  Play,
  Trash2,
  Upload,
  type IconNode,
} from 'lucide'
import { Effect } from 'effect'
import {
  ACHIEVEMENT_IDS,
  ERAS,
  MUTATORS,
  MUTATOR_IDS,
  PERKS,
  PERK_IDS,
  VENTURES,
  VENTURE_IDS,
  type RequestKind,
  type VentureId,
} from '@quorum/simulation/catalog'
import { CHALLENGES, dailyDrill } from '@quorum/simulation/challenges'
import { levelOf, perkPrice, foundingOf } from '@quorum/simulation/founder'
import { legacyMultiplier, startEra } from '@quorum/simulation/founding'
import { SANDBOX_IDS, SANDBOX_THEMES, type SandboxId } from '@quorum/simulation/sandbox-ids'
import { GUIDED_SUMMARY } from '@quorum/simulation/sandbox-summary'
import { clock, compact, money, ms } from '@quorum/ui/game/format'
import { MAX_COMPANY_NAME, nameOr, recent, fileOf, type CompanyFile } from '../../game/saves.ts'
import { savesOf } from '../../game/saves-machine.ts'
import { LOGOS, logoOf, type LogoId } from '../../game/logos.ts'
import { pwaInstalled, pwaInstallable } from '../../game/pwa-machine.ts'
import { browserFamilyOf, onIos } from '../../platform/pwa.ts'
import { localized, type Messages } from '../../i18n/messages.ts'
import type { Locale } from '../../i18n/index.ts'
import { supportedLocales } from '../../i18n/index.ts'
import * as S from '../../game/title-styles.ts'
import { buttonClass } from '../ui/button-styles.ts'
import { icon } from '../ui/icon.ts'
import { TitleMessage, type MenuChoice, type MenuPage } from './messages.ts'
import type { FoundStep, TitleModel } from './model.ts'

export type Page = MenuPage | 'main' | 'save'

const CTA = buttonClass('default', 'lg', S.CTA)
const OUTLINE = buttonClass('outline', 'lg', S.CTA)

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

const companyMark = (
  logo: LogoId,
  className: string,
  h: H<TitleMessage>,
): View.Content<TitleMessage> => {
  const def = logoOf(logo)
  return h.svg
    .attr('viewBox', '0 0 24 24')
    .attr('aria-hidden', 'true')
    .class(className)
    .style({ color: `oklch(0.8 0.15 ${def.hue})` })
    .children(
      ...def.paths.map((d) =>
        h.path
          .attr('d', d)
          .attr('fill', 'none')
          .attr('stroke', 'currentColor')
          .attr('stroke-width', '1.9')
          .attr('stroke-linecap', 'round')
          .attr('stroke-linejoin', 'round')
          .children(),
      ),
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

/* ==========================================================================
   Main page: the console
   ========================================================================== */

const lastFile = (model: TitleModel): CompanyFile | null => {
  const index = savesOf(model.saves)
  return fileOf(index, index.lastPlayed)
}

/* The raise bar: the Era the Company is in and how near its raise is. */
const raiseBar = (
  h: H<TitleMessage>,
  t: Messages,
  stage: number,
  users: number,
): View.Content<TitleMessage> => {
  const era = ERAS[Math.min(stage, ERAS.length - 1)]!
  const name = t.catalog.eras[Math.min(stage, t.catalog.eras.length - 1)]?.name ?? era.name
  const raise = Number.isFinite(era.raiseAt)
  return h.div.class(S.RAISE).children(
    h.span.class('qm-raise-era').children(name),
    raise
      ? h.span
          .class('qm-raise-of')
          .children(`${compact(users)} / ${compact(era.raiseAt)} ${t.title.users}`)
      : null,
    raise
      ? h.span
          .class('qm-raise-track')
          .attr('role', 'progressbar')
          .attr('aria-label', name)
          .attr('aria-valuemin', '0')
          .attr('aria-valuemax', '100')
          .attr('aria-valuenow', `${Math.round(Math.min(1, users / era.raiseAt) * 100)}`)
          .children(
            h.span
              .class('qm-lit')
              .style({ width: `${Math.min(1, users / era.raiseAt) * 100}%` })
              .children(),
          )
      : null,
  )
}

/* A drawing on a 120 unit square: ink strokes, a soft fill, a lit accent,
   and the loose parts that drift and glint while the plate is held. */
type Art = Readonly<{
  lines: string
  fills?: string | undefined
  accent?: string | undefined
  float?: string | undefined
  glint?: string | undefined
  dots?: ReadonlyArray<readonly [number, number, number]> | undefined
}>

const art = (h: H<TitleMessage>, drawing: Art): View.Content<TitleMessage> =>
  h.svg
    .class('qm-art')
    .attr('viewBox', '0 0 120 120')
    .attr('aria-hidden', 'true')
    .children(
      drawing.fills === undefined
        ? null
        : h.path.class('qm-art-fill').attr('d', drawing.fills).children(),
      drawing.accent === undefined
        ? null
        : h.path.class('qm-art-accent').attr('d', drawing.accent).children(),
      h.path.attr('d', drawing.lines).children(),
      ...(drawing.dots ?? []).map(([cx, cy, r]) =>
        h.circle.attr('cx', `${cx}`).attr('cy', `${cy}`).attr('r', `${r}`).children(),
      ),
      drawing.float === undefined
        ? null
        : h.path.class('qm-art-float').attr('d', drawing.float).children(),
      drawing.glint === undefined
        ? null
        : h.path.class('qm-art-glint').attr('d', drawing.glint).children(),
    )

/* A four point sparkle centred on x, y. */
const sparkle = (x: number, y: number, r: number): string =>
  `M${x} ${y - r}Q${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y}Q${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r}Q${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y}Q${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r}Z`

/* A ring of radius r around x, y, as one path. */
const ring = (x: number, y: number, r: number): string =>
  `M${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}Z`

/* A flask on the bench with a test tube leaning on it, bubbling over. */
const FLASK: Art = {
  lines:
    'M50 6H70V11H50ZM53 11V42M67 11V42M53 42L26 92Q22 104 34 104H86Q98 104 94 92L67 42M35.4 74Q42.7 70 50 74T64.6 74T79.2 74L84.6 74M44 54H50M41 60H46M38 66H44M80 82L86 94M2 108H118M10 46L21 100Q24 108 30 105Q35 102 33 96L22 43ZM8 46L24 42M104 108V100M100 108V102',
  fills: 'M50 6H70V11H50Z',
  accent:
    'M35.4 74Q42.7 70 50 74T64.6 74T84.6 74L94 92Q98 104 86 104H34Q22 104 26 92ZM15 70L27 67.5L33 96Q35 102 30 105Q24 108 21 100Z',
  float: `${ring(60, -4, 3)}${ring(67, -13, 2)}${ring(55, -20, 1.5)}${ring(62, -28, 1)}`,
  glint: `${sparkle(100, 30, 6)}${sparkle(112, 46, 3)}`,
  dots: [
    [58, 90, 3],
    [68, 84, 2.2],
    [50, 96, 1.6],
    [74, 96, 1.4],
    [27, 88, 1.4],
  ],
}

/* A target, a dart in the bull and another on its way in. */
const TARGET: Art = {
  lines: `${ring(56, 64, 42)}${ring(56, 64, 32)}${ring(56, 64, 22)}${ring(56, 64, 12)}M56 16V24M56 104V112M8 64H16M96 64H104M58 62L96 24M96 24L98 12L104 16M96 24L108 22L104 16M46 108L40 118M66 108L72 118`,
  accent: `${ring(56, 64, 32)}${ring(56, 64, 22)}${ring(56, 64, 12)}`,
  glint: `${sparkle(112, 40, 5)}${sparkle(40, 14, 3)}`,
  dots: [[56, 64, 2.5]],
}

/* A cup on a plinth between two laurel branches, a star on its face. */
const TROPHY: Art = {
  lines:
    'M40 18H80V40Q80 64 60 68Q40 64 40 40ZM40 18Q60 24 80 18M40 26H32Q26 26 26 34Q26 46 42 50M80 26H88Q94 26 94 34Q94 46 78 50M56 68V80M64 68V80M52 80H68V84H52ZM42 84H78V92H42ZM36 92H84V106H36ZM50 97H70V101H50ZM46 28V44M28 104Q10 82 18 52M92 104Q110 82 102 52M60.0 33.0L62.4 38.8L68.6 39.2L63.8 43.2L65.3 49.3L60.0 46.0L54.7 49.3L56.2 43.2L51.4 39.2L57.6 38.8Z',
  accent:
    'M60.0 33.0L62.4 38.8L68.6 39.2L63.8 43.2L65.3 49.3L60.0 46.0L54.7 49.3L56.2 43.2L51.4 39.2L57.6 38.8ZM22 94Q12 93 9 85Q18 85 22 94ZM18 80Q8 78 7 70Q16 71 18 80ZM17 66Q8 62 9 54Q17 57 17 66ZM98 94Q108 93 111 85Q102 85 98 94ZM102 80Q112 78 113 70Q104 71 102 80ZM103 66Q112 62 111 54Q103 57 103 66Z',
  fills: 'M36 92H84V106H36Z',
  float: 'M24 8L28 12M30 4L32 10M90 6L86 12M96 10L92 14M60 2V8',
  glint: `${sparkle(104, 28, 6)}${sparkle(16, 30, 4)}${sparkle(76, 8, 3)}`,
}

/* A cut stone and its facets, a smaller one fallen beside it, a glint. */
const GEM: Art = {
  lines:
    'M24 44L42 24H78L96 44L60 106ZM24 44H96M42 24L50 44L60 24L70 44L78 24M50 44L60 106L70 44M34 44L60 106M86 44L60 106M100 96L106 90H114L120 96L110 110ZM100 96H120M106 90L110 96L114 90M110 96V110M0 112H120',
  accent: 'M42 24L50 44H24ZM60 24L70 44H50ZM70 44L60 106L86 44ZM106 90L110 96H100Z',
  float: 'M60 14V4M44 16L38 8M76 16L82 8',
  glint: `${sparkle(100, 18, 7)}${sparkle(18, 70, 4)}${sparkle(92, 76, 3)}`,
}

const gauge = (h: H<TitleMessage>, label: string, value: string, extra = '', state = '') =>
  h.div
    .class(cx('qm-gauge', state))
    .children(
      h.dt.children(label),
      h.dd.children(value, extra === '' ? null : h.span.class('qm-gauge-of').children(extra)),
    )

/* The Company on the display: its mark and name, the raise meter, and the
   four figures the HUD leads with. */
const readout = (
  h: H<TitleMessage>,
  model: TitleModel,
  file: CompanyFile,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage> | null> => {
  const current = model.current?.id === file.id ? model.current : null
  const stage = current?.stage ?? file.stage
  const users = current?.users ?? file.users
  const era = ERAS[Math.min(stage, ERAS.length - 1)]!
  return [
    h.div
      .class(S.READOUT_HEAD)
      .children(
        companyMark(file.logo, S.LOGO, h),
        h.span.class(S.READOUT_NAME).children(file.name),
        h.span.class(S.READOUT_ERA).children(clock(current?.time ?? file.time)),
      ),
    raiseBar(h, t, stage, users),
    current === null
      ? null
      : h.dl
          .class(S.GAUGES)
          .children(
            gauge(h, t.hud.cash, money(current.cash)),
            gauge(h, t.hud.users, compact(current.users)),
            gauge(
              h,
              'Apdex',
              current.apdex.toFixed(2),
              ` / ${era.apdexTarget.toFixed(2)}`,
              current.apdex >= era.apdexTarget ? 'is-ok' : 'is-low',
            ),
            gauge(h, t.hud.latency, ms(current.latency)),
          ),
  ]
}

/* The console's display and the one coloured key under it. With no Company
   the display shows the raises ahead and the key founds one. */
const transport = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
  active: boolean,
  keys: View.Content<TitleMessage>,
): View.Content<TitleMessage> => {
  const file = lastFile(model)
  return h.section
    .key('hero')
    .class(S.TRANSPORT)
    .style({ '--i': '0' })
    .attr('aria-label', file === null ? t.title.playNow : file.name)
    .children(
      h.div
        .class(S.DISPLAY)
        .class(file === null ? 'is-idle' : undefined)
        .children(
          ...(file === null
            ? [h.h1.class(S.EMBLEM).children(wordmark(h))]
            : readout(h, model, file, t)),
        ),
      notice(h, model, active),
      h.button
        .class(S.PLAY)
        .attr('type', 'button')
        .attr('data-nav', '')
        .attr('data-key', file === null ? 'start' : 'continue')
        .attr('data-first', '')
        .on('click', () =>
          file === null ? TitleMessage.CompanyFounded() : TitleMessage.Continued(),
        )
        .children(
          h.span.children(file === null ? t.title.playNow : t.title.continueText),
          h.span.class('qm-play-go').children(glyph(Play, h)),
        ),
      keys,
    )
}

type Destination = Readonly<{
  key: string
  label: string
  message: TitleMessage
}>

type Plate = Destination &
  Readonly<{
    figure: string
    of?: string | undefined
    detail?: string | undefined
    art: Art
  }>

type FunctionKey = Destination & Readonly<{ icon: IconNode; count?: string | undefined }>

/* What every destination carries: a digit jumps to it, as on the old index. */
const destination = (h: H<TitleMessage>, r: Destination, hotkey: number) =>
  h.button
    .key(r.key)
    .attr('type', 'button')
    .attr('data-nav', '')
    .attr('data-key', r.key)
    .attr('data-branch', '')
    .attr('data-hotkey', `${hotkey}`)
    .attr('aria-keyshortcuts', `${hotkey}`)
    .on('click', () => r.message)

/* A module plate: a molded key the width of its slot, a drawing pressed
   large into its face, its name, a line of what waits behind it, and its
   count. */
const plate = (h: H<TitleMessage>, r: Plate, hotkey: number): View.Content<TitleMessage> =>
  destination(h, r, hotkey)
    .class(S.PLATE)
    .style({ gridArea: r.key, '--i': `${hotkey}` })
    .children(
      art(h, r.art),
      h.span
        .class('qm-plate-top')
        .children(
          h.span.class('qm-plate-name').children(r.label),
          h.span.class('qm-plate-key').attr('aria-hidden', 'true').children(`${hotkey}`),
        ),
      r.detail === undefined ? null : h.span.class('qm-plate-detail').children(r.detail),
      h.span
        .class('qm-plate-figure')
        .children(
          h.span.class('qm-lit').children(r.figure),
          r.of === undefined ? null : h.span.class('qm-plate-of').children(r.of),
        ),
    )

/* A round key with its name printed on the shell under it. */
const roundKey = (h: H<TitleMessage>, r: FunctionKey, hotkey: number): View.Content<TitleMessage> =>
  destination(h, r, hotkey)
    .class(S.ROUND_KEY)
    .children(
      h.span
        .class('qm-cap')
        .children(
          glyph(r.icon, h),
          r.count === undefined ? null : h.span.class('qm-key-count').children(r.count),
        ),
      h.span.class('qm-key-name').children(r.label),
    )

const mainBoard = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
  active: boolean,
): View.Content<TitleMessage> => {
  const count = savesOf(model.saves).companies.length
  const { founder } = model
  const passed = SANDBOX_IDS.filter((id) => model.passed.includes(id)).length
  const solved = CHALLENGES.filter((entry) => founder.completed.includes(entry.id)).length
  const earned = founder.achievements.length
  const exits = founder.history.length
  const drill = model.today === '' ? null : dailyDrill(model.today)
  const to = (menu: MenuPage) => TitleMessage.MenuChosen({ menu })
  /* The latest achievement earned, or the first to earn on a fresh founder. */
  const spotlightId = founder.achievements[earned - 1] ?? ACHIEVEMENT_IDS[0]
  const spotlight = spotlightId === undefined ? undefined : t.catalog.achievements[spotlightId].name
  const next = SANDBOX_IDS.find((id) => !model.passed.includes(id))
  const nextSandbox = next === undefined ? undefined : t.catalog.guided[next].name
  const plates: ReadonlyArray<Plate> = [
    {
      key: 'sandbox',
      label: t.title.sandbox,
      figure: `${passed}`,
      of: `/${SANDBOX_IDS.length}`,
      art: FLASK,
      detail: nextSandbox,
      message: to('sandbox'),
    },
    {
      key: 'challenges',
      label: t.title.challenges,
      figure: `${solved}`,
      of: `/${CHALLENGES.length}`,
      art: TARGET,
      detail: drill === null ? undefined : `${t.title.dailyDrill}: ${drill.brief}`,
      message: to('challenges'),
    },
    {
      key: 'achievements',
      label: t.title.achievements,
      figure: `${earned}`,
      of: `/${ACHIEVEMENT_IDS.length}`,
      art: TROPHY,
      detail: spotlight,
      message: to('achievements'),
    },
    {
      key: 'legacy',
      label: t.title.legacyShop,
      figure: `${founder.legacy}`,
      art: GEM,
      message: to('legacy'),
    },
  ]
  const keys: ReadonlyArray<FunctionKey> = [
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
            count: `${count}`,
            icon: Building2,
            message: to('companies'),
          },
        ]
      : []),
    {
      key: 'history',
      label: t.title.history,
      count: exits === 0 ? undefined : `${exits}`,
      icon: History,
      message: to('history'),
    },
    { key: 'settings', label: t.title.settings, icon: Settings, message: to('settings') },
  ]
  return h.nav
    .class(S.BENTO)
    .attr('aria-label', t.title.mainMenu)
    .attr('data-grid', '')
    .children(
      transport(
        h,
        model,
        t,
        active,
        h.div
          .class(S.ROUND_KEYS)
          .children(...keys.map((entry, at) => roundKey(h, entry, plates.length + at + 1))),
      ),
      ...plates.map((entry, at) => plate(h, entry, at + 1)),
    )
}

/* One device: the wordmark printed on its shell, and the board below it. */
export const mainPage = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
  active: boolean,
): View.Content<TitleMessage> =>
  h.div
    .class(S.CONSOLE)
    .children(
      lastFile(model) === null ? null : h.h1.class(S.BRAND).children(wordmark(h)),
      mainBoard(h, model, t, active),
    )

/* ==========================================================================
   Companies and their save
   ========================================================================== */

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

/* ==========================================================================
   Practice
   ========================================================================== */

const teaserOf = (id: SandboxId): number => {
  const { objectives } = GUIDED_SUMMARY[id]
  const fired = objectives.findIndex((objective) => objective.incident !== undefined)
  return fired >= 0 ? fired : Math.min(1, objectives.length - 1)
}

/* Sandbox: one steel instrument. A glass tuning band lists the themes with
   their passed counts, and a needle slides to the one tuned in; its
   Sandboxes read out as lines on a glass screen below, and one key starts a
   Free Sandbox. An amber LED marks the next unpassed Sandbox and its theme,
   and the band opens on that theme until the player picks. */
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
  return [
    h.div
      .key('device')
      .class(S.DEVICE)
      .children(
        ...['is-tl', 'is-tr', 'is-bl', 'is-br'].map((corner) =>
          h.span.class(cx(S.READER_SCREW, corner)).attr('aria-hidden', 'true').children(),
        ),
        h.div
          .key('themes')
          .class(S.BAND)
          .attr('role', 'tablist')
          .attr('aria-label', t.title.sandbox)
          .style({ '--col': `${at % 4}`, '--row': `${Math.floor(at / 4)}` })
          .children(
            ...SANDBOX_THEMES.map((theme) => {
              const passed = theme.sandboxes.filter((id) => model.passed.includes(id)).length
              return h.button
                .key(`theme-${theme.key}`)
                .attr('type', 'button')
                .attr('role', 'tab')
                .attr('data-nav', '')
                .attr('data-key', `theme-${theme.key}`)
                .attr('aria-selected', theme.key === shown.key ? 'true' : 'false')
                .attr('aria-controls', 'sandbox-theme')
                .class(
                  cx(
                    S.STATION,
                    theme.sandboxes.some((id) => id === next) && 'is-next',
                    passed === theme.sandboxes.length && 'is-done',
                  ),
                )
                .on('click', () => TitleMessage.SandboxThemeChosen({ theme: theme.key }))
                .children(
                  h.span.class('qm-station-name').children(t.title.sandboxThemes[theme.key]),
                  h.span.class('qm-station-count').children(`${passed}/${theme.sandboxes.length}`),
                )
            }),
          ),
        h.div
          .key(`theme-${shown.key}`)
          .class(cx(S.GRID, 'is-screen'))
          .attr('id', 'sandbox-theme')
          .attr('role', 'tabpanel')
          .attr('aria-label', t.title.sandboxThemes[shown.key])
          .attr('data-grid', '')
          .children(
            ...shown.sandboxes.map((id) =>
              tile(h, t, {
                key: id,
                label: t.catalog.guided[id].name,
                detail: t.catalog.guided[id].objectives[teaserOf(id)]?.goal,
                state: model.passed.includes(id) ? 'done' : id === next ? 'next' : 'open',
                stamp: model.passed.includes(id) ? t.sandbox.passed : undefined,
                message: TitleMessage.GuidedStarted({ id }),
              }),
            ),
          ),
        h.div
          .key('free')
          .class(cx(S.BUS, S.DEVICE_KEY))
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
  const earned = model.founder.achievements
  /* An annunciator panel: one window per achievement, lit once earned. The
     page's figure already counts them, so the panel needs no meter. */
  return [
    h.div
      .class(cx(S.GRID, 'is-annunciator'))
      .attr('data-grid', '')
      .children(
        ...[...ACHIEVEMENT_IDS]
          .sort((a, b) => Number(earned.includes(b)) - Number(earned.includes(a)))
          .map((id) => {
            const isEarned = earned.includes(id)
            return h.div
              .key(id)
              .attr('tabindex', '-1')
              .attr('data-nav', '')
              .attr('data-key', id)
              .attr('role', 'group')
              .attr(
                'aria-label',
                `${t.catalog.achievements[id].name}. ${t.catalog.achievements[id].condition}. ${isEarned ? t.title.earned : t.title.notYet}`,
              )
              .class(cx(S.TILE, 'is-badge', isEarned ? 'is-done' : 'is-locked'))
              .children(
                h.span.class(S.TILE_HEAD).children(
                  h.span.class(S.TILE_NAME).children(t.catalog.achievements[id].name),
                  h.span
                    .class(S.TILE_STATE)
                    .attr('aria-hidden', 'true')
                    .children(glyph(isEarned ? Check : Lock, h)),
                ),
                h.span.class(S.TILE_DETAIL).children(t.catalog.achievements[id].condition),
              )
          }),
      ),
  ]
}

/* ==========================================================================
   Settings
   ========================================================================== */

export type SettingRow =
  | Readonly<{ kind: 'volume'; id: 'volume' | 'music'; label: string }>
  | Readonly<{ kind: 'toggle'; id: string; label: string; isOn: boolean; message: TitleMessage }>
  | Readonly<{ kind: 'language'; label: string }>
  | Readonly<{
      kind: 'action'
      id: string
      label: string
      glyph: IconNode
      message: TitleMessage
    }>

export type SettingsPart = Readonly<{
  id: string
  label: string
  rows: ReadonlyArray<SettingRow>
}>

export const settingsSections = (model: TitleModel, t: Messages): ReadonlyArray<SettingsPart> => {
  const prefs = model.prefs
  const toggle = (id: string, label: string, isOn: boolean, message: TitleMessage): SettingRow => ({
    kind: 'toggle',
    id,
    label,
    isOn,
    message,
  })
  return [
    {
      id: 'sound',
      label: t.panels.sound,
      rows: [
        { kind: 'volume', id: 'volume', label: t.panels.volume },
        { kind: 'volume', id: 'music', label: t.panels.music },
        toggle('mute', t.panels.muteSoundM, prefs.muted, TitleMessage.MuteToggled()),
      ],
    },
    {
      id: 'play',
      label: t.panels.play,
      rows: [
        toggle('easy-mode', t.panels.easyMode, prefs.easyMode, TitleMessage.EasyModeToggled()),
        ...(prefs.easyMode
          ? [
              toggle(
                'auto-pause',
                t.panels.pauseOnSEV1AndSEV2,
                prefs.autoPause,
                TitleMessage.AutoPauseToggled(),
              ),
            ]
          : []),
        toggle(
          'blur-pause',
          t.panels.pauseOnBlur,
          prefs.blurPause,
          TitleMessage.BlurPauseToggled(),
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
          TitleMessage.MotionToggled(),
        ),
        toggle('text', t.panels.textAt150, prefs.text === 'large', TitleMessage.TextToggled()),
        toggle('theme', t.panels.darkMode, prefs.theme === 'dark', TitleMessage.ThemeToggled()),
        { kind: 'language', label: t.panels.language },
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
          TitleMessage.AgentAccessToggled(),
        ),
        toggle(
          'analytics',
          t.panels.shareAnonymousUsageData,
          prefs.analytics,
          TitleMessage.AnalyticsToggled(),
        ),
        {
          kind: 'action',
          id: 'privacy-policy',
          label: t.panels.privacyPolicy,
          glyph: ArrowUpRight,
          message: TitleMessage.PrivacyOpened(),
        },
      ],
    },
    {
      id: 'save',
      label: t.panels.save,
      rows: [
        {
          kind: 'action',
          id: 'save-export',
          label: t.panels.copySaveAsText,
          glyph: Copy,
          message: TitleMessage.SaveExported(),
        },
        {
          kind: 'action',
          id: 'save-download',
          label: t.panels.downloadSaveFile,
          glyph: Download,
          message: TitleMessage.SaveDownloaded(),
        },
        {
          kind: 'action',
          id: 'save-file',
          label: t.panels.importSaveFile,
          glyph: Upload,
          message: TitleMessage.SaveFileAsked(),
        },
        {
          kind: 'action',
          id: 'save-paste',
          label: t.panels.pasteASave,
          glyph: ClipboardPaste,
          message: TitleMessage.SaveImportAsked(),
        },
        {
          kind: 'action',
          id: 'copy-state',
          label: t.panels.copyStateAsJSON,
          glyph: Copy,
          message: TitleMessage.StateCopied(),
        },
      ],
    },
  ]
}

/* The arc a knob's ring follows: 270°, open at the bottom. */
const KNOB_ARC = 'M12.2 51.8 A28 28 0 1 1 51.8 51.8'

/* A knob turns by dragging up or down or by the wheel. Each turn sets the
   hidden range input, whose input event carries the new level. */
const KnobDrag = Mount.make('TitleKnobDrag', {}, (knob: HTMLElement) =>
  Effect.scoped(
    Effect.gen(function* () {
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const input = knob.querySelector('input')!
          const set = (next: number) => {
            const level = Math.max(0, Math.min(100, Math.round(next / 5) * 5))
            if (input.disabled || String(level) === input.value) return
            input.value = String(level)
            input.dispatchEvent(new Event('input', { bubbles: true }))
          }
          let from: { y: number; level: number } | null = null
          const onDown = (event: PointerEvent) => {
            if (input.disabled) return
            event.preventDefault()
            knob.focus({ preventScroll: true })
            knob.setPointerCapture(event.pointerId)
            from = { y: event.clientY, level: Number(input.value) }
          }
          const onMove = (event: PointerEvent) => {
            if (from) set(from.level + (from.y - event.clientY) / 1.5)
          }
          const onUp = () => {
            from = null
          }
          const onWheel = (event: WheelEvent) => {
            if (input.disabled) return
            event.preventDefault()
            set(Number(input.value) + (event.deltaY < 0 ? 5 : -5))
          }
          knob.addEventListener('pointerdown', onDown)
          knob.addEventListener('pointermove', onMove)
          knob.addEventListener('pointerup', onUp)
          knob.addEventListener('pointercancel', onUp)
          knob.addEventListener('wheel', onWheel, { passive: false })
          return () => {
            knob.removeEventListener('pointerdown', onDown)
            knob.removeEventListener('pointermove', onMove)
            knob.removeEventListener('pointerup', onUp)
            knob.removeEventListener('pointercancel', onUp)
            knob.removeEventListener('wheel', onWheel)
          }
        }),
        (cleanup) => Effect.sync(cleanup),
      )
      return yield* Effect.never
    }),
  ).pipe(Effect.as(Component.noop)),
)

/* A level is a knob: the cap turns through 270° and the lit ring shows how
   far, with the level in a readout under it. */
const knob = (
  model: TitleModel,
  id: 'volume' | 'music',
  name: string,
  h: H<TitleMessage>,
): View.Content<TitleMessage> => {
  const value = model.prefs[id]
  const isDisabled = model.prefs.muted
  const changed = (next: number): TitleMessage =>
    id === 'music'
      ? TitleMessage.MusicChanged({ music: next })
      : TitleMessage.VolumeChanged({ volume: next })
  return h.div
    .key(id)
    .class('qm-cell')
    .children(
      h.div
        .attr('id', `${id}-knob`)
        .attr('role', 'slider')
        .attr('tabindex', '0')
        .attr('aria-valuemin', '0')
        .attr('aria-valuemax', '100')
        .attr('aria-valuenow', String(value))
        .attr('aria-valuetext', `${value}%`)
        .attr('aria-labelledby', `${id}-label`)
        .attr('aria-disabled', isDisabled ? 'true' : undefined)
        .attr('data-first', id === 'volume' ? '' : undefined)
        .class(S.KNOB)
        .style({ '--turn': `${-135 + value * 2.7}deg` })
        .onMount(KnobDrag({}))
        .on(
          'keydown',
          ({ key }) => {
            if (isDisabled) return undefined
            const next =
              key === 'ArrowRight' || key === 'PageUp'
                ? Math.min(100, value + 5)
                : key === 'ArrowLeft' || key === 'PageDown'
                  ? Math.max(0, value - 5)
                  : key === 'Home'
                    ? 0
                    : key === 'End'
                      ? 100
                      : null
            return next === null ? undefined : changed(next)
          },
          { preventDefault: true },
        )
        .children(
          h.svg
            .class('qm-knob-ring')
            .attr('viewBox', '0 0 64 64')
            .attr('aria-hidden', 'true')
            .children(
              h.path
                .class('qm-knob-track')
                .attr('d', KNOB_ARC)
                .attr('pathLength', '100')
                .children(),
              h.path
                .class('qm-knob-level')
                .attr('d', KNOB_ARC)
                .attr('pathLength', '100')
                .style({ strokeDasharray: `${value} 100` })
                .children(),
            ),
          h.span.class('qm-knob-cap').attr('aria-hidden', 'true').children(),
          h.input
            .attr('type', 'range')
            .attr('min', '0')
            .attr('max', '100')
            .attr('step', '5')
            .attr('hidden', '')
            .attr('tabindex', '-1')
            .attr('aria-hidden', 'true')
            .value(String(value))
            .disabled(isDisabled)
            .on('input', ({ value: next }) => changed(Number(next))),
        ),
      h.span.class('qm-readout').attr('aria-hidden', 'true').children(`${value}`),
      h.span.attr('id', `${id}-label`).class('qm-cell-label').children(name),
    )
}

/* An on/off setting is a rocker, like a light switch: the top pressed is
   on, and the slot in the paddle lights. */
const rocker = (
  row: Extract<SettingRow, { kind: 'toggle' }>,
  h: H<TitleMessage>,
): View.Content<TitleMessage> =>
  h.div
    .key(row.id)
    .class('qm-cell')
    .children(
      h.button
        .attr('type', 'button')
        .attr('role', 'switch')
        .attr('aria-checked', row.isOn ? 'true' : 'false')
        .attr('aria-labelledby', `${row.id}-label`)
        .class(S.ROCKER)
        .on('click', () => row.message)
        .children(
          h.span
            .class('qm-rocker-paddle')
            .attr('aria-hidden', 'true')
            .children(h.span.class('qm-rocker-led').children()),
        ),
      h.span
        .attr('id', `${row.id}-label`)
        .class('qm-cell-label')
        .on('click', () => row.message)
        .children(row.label),
    )

/* The language is a bank of interlocking preset keys: pressing one releases
   the one that was in. */
const presets = (locale: Locale, label: string, h: H<TitleMessage>): View.Content<TitleMessage> =>
  h.div
    .key('language')
    .class(cx('qm-cell', 'is-wide'))
    .children(
      h.div
        .attr('role', 'radiogroup')
        .attr('aria-labelledby', 'language-label')
        .class(S.PRESETS)
        .children(
          ...supportedLocales.map((choice) =>
            h.button
              .key(`locale-${choice.value}`)
              .attr('type', 'button')
              .attr('role', 'radio')
              .attr('lang', choice.value)
              .attr('aria-checked', choice.value === locale ? 'true' : 'false')
              .on('click', () => TitleMessage.LocaleChosen({ locale: choice.value }))
              .children(
                h.span.class('qm-preset-led').attr('aria-hidden', 'true').children(),
                h.span.children(choice.label),
              ),
          ),
        ),
      h.span.attr('id', 'language-label').class('qm-cell-label').children(label),
    )

/* A one-shot action is a function key with its name printed under it. */
const functionKey = (
  row: Extract<SettingRow, { kind: 'action' }>,
  h: H<TitleMessage>,
): View.Content<TitleMessage> =>
  h.button
    .key(row.id)
    .attr('type', 'button')
    .class(cx('qm-cell', S.FKEY))
    .on('click', () => row.message)
    .children(
      h.span.class('qm-fkey-cap').attr('aria-hidden', 'true').children(glyph(row.glyph, h)),
      h.span.class('qm-cell-label').children(row.label),
    )

const control = (
  row: SettingRow,
  model: TitleModel,
  h: H<TitleMessage>,
): View.Content<TitleMessage> => {
  switch (row.kind) {
    case 'volume':
      return knob(model, row.id, row.label, h)
    case 'toggle':
      return rocker(row, h)
    case 'language':
      return presets(model.prefs.locale, row.label, h)
    case 'action':
      return functionKey(row, h)
  }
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

/* Settings is one device: each section a module plate set into the rack,
   its controls named on the plate. */
const settingsBody = (
  h: H<TitleMessage>,
  model: TitleModel,
  t: Messages,
): ReadonlyArray<View.Content<TitleMessage>> => [
  h.div
    .key('panel')
    .class(S.PANEL)
    .attr('data-grid', '')
    .children(
      ...settingsSections(model, t).map((part, index) =>
        h.section
          .key(part.id)
          .class(S.MODULE)
          .attr('aria-labelledby', `module-${part.id}`)
          .style({ '--i': `${index}` })
          .children(
            h.h2.attr('id', `module-${part.id}`).class('qm-module-name').children(part.label),
            h.div
              .class('qm-module-row')
              .children(...part.rows.map((row) => control(row, model, h))),
          ),
      ),
    ),
  ...pwaSection(h, model, t),
]

/* ==========================================================================
   New company
   ========================================================================== */

const FOUND_STEPS: ReadonlyArray<FoundStep> = ['company', 'venture', 'mutators']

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
    mutators: t.title.mutators,
  }
  const value: Record<FoundStep, string | null> = {
    company: nameOr(model.draft.name),
    venture: `${venture.name} ×${venture.legacy.toFixed(1)}`,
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
    venture: { label: t.title.mutators, step: 'mutators' },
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

/* ==========================================================================
   Pages
   ========================================================================== */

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
  return h.div
    .class(S.SUB)
    .children(
      h.header
        .class(S.SUB_HEAD)
        .children(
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
