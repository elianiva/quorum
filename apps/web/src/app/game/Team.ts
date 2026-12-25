import { Mount } from 'effect/ui'
import type { View } from 'effect/ui'
import type { H } from 'effect/ui/html/Html'
import { css, cx } from '@quorum/styled-system/css'
import { Effect, Option, Queue, Result, Stream } from 'effect'
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Bug,
  ChartColumn,
  Check,
  ChevronRight,
  Code,
  Container,
  CreditCard,
  Database,
  Crown,
  Gem,
  GraduationCap,
  Hourglass,
  Lock,
  MessageCircle,
  Minus,
  Newspaper,
  Pencil,
  Play,
  Plus,
  Rabbit,
  Rocket,
  Scissors,
  Scale,
  Shield,
  ShieldCheck,
  Siren,
  Smartphone,
  FlaskConical,
  RefreshCw,
  Trash2,
  TrendingUp,
  UserMinus,
  X,
  Zap,
  type IconNode,
} from 'lucide'
import {
  CONTENT_MOOD,
  REQUEST_KINDS,
  FEATURES,
  FEATURE_AREAS,
  FEATURE_IDS,
  FRAMEWORKS,
  FRAMEWORK_IDS,
  LANGUAGES,
  LANGUAGE_IDS,
  LAYOFF_MORALE,
  LEVER_KINDS,
  LEVER_OWNER,
  FIXES,
  SUPPORTED_QUARTERS,
  LOAD_TEST_DAYS,
  QUARTER_DAYS,
  leverDh,
  leverGrowthTotal,
  POLICY_IDS,
  RESEARCH,
  RUNTIMES,
  RUNTIME_IDS,
  SERVICE_SETUP_DH,
  TASKS,
  TASK_IDS,
  type FeatureArea,
  type FeatureId,
  type FrameworkId,
  type LeverKind,
  type RequestKind,
  type ResearchId,
  type PolicyId,
  type RuntimeId,
  type TaskId,
  PATCH_GRACE,
} from '@quorum/simulation/catalog'
import { MAX_NAME_CHARS, leverRefusal } from '@quorum/simulation/work'
import { frameworkReady, has, ramOf, runtimeReady } from '@quorum/simulation/lookups'
import {
  activeIncident,
  type BlockKind,
  type Engineer,
  type LanguageId,
  type Game,
  type GameNode,
  type Service,
  type Team,
  type TeamKind,
  type WorkItem,
  type WorkKind,
} from '@quorum/simulation/state'
import {
  daysUntil,
  deployEvery,
  devHoursRate,
  doraMetrics,
  languagesInUse,
  learnTargetOf,
  membersOf,
  nextBadDeployChance,
  offsiteCost,
  ownerOf,
  payrollOf,
  policyNow,
  rampSeconds,
  pipelineOf,
  quarterSeconds,
  salaryOf,
  serviceBurnOf,
  serviceOf,
  serviceOfKind,
  serversOfService,
  stackOf,
  sharesDatabase,
  signingOf,
  teamOutputs,
  trainCost,
  trainSeconds,
  trainingOf,
  unhappy,
  upkeepShare,
} from '@quorum/simulation/team'
import { overdueBy } from '@quorum/simulation/cve'
import { boostRateOf } from '@quorum/simulation/studies'
import { currentStudy } from '@quorum/simulation/study-machine'
import type { Ledger } from '@quorum/simulation/ledger'
import {
  canBoost,
  teamBoosting,
  teamHasEngineers,
  teamReady,
} from '@quorum/simulation/research-team'
import { ResearchMessage, speedFactorOf } from '../../game/research.ts'
import {
  adoptionShareOf,
  isBuilt,
  isFeatureLive,
  liftReading,
  liveFeatures,
  readingOf,
  shippingFeatures,
  type Reading,
  mixOf,
} from '@quorum/simulation/features'
import { isReady, stepsOf, stepOf } from '@quorum/simulation/migration'
import {
  PLATFORM_STAGE,
  assignments,
  setTeamKind,
  loadBalancersOf,
  nodesOfService,
  serviceRefusal,
  settingUp,
  worksOn,
} from '@quorum/simulation/work'
import {
  featureHoursOf,
  featureRefusal,
  linkPolicyOf,
  MAX_TEAMS,
  iterateHoursOf,
  iterateRefusal,
  removeRefusal,
  runbookKinds,
  runbookRefusal,
  rushBugOf,
  rushDebtOf,
  splitCost,
  splitRefusal,
  capabilityKloc,
  taskRefusal,
} from '@quorum/simulation/work'
import { refusalIn } from '../../i18n/refusal.ts'
import { money, sharePercent, percent } from '@quorum/ui/game/format'
import { STACK_LOGOS, type StackLogoId } from '@quorum/ui/game/icons'
import { serviceTradeoff } from './Tradeoff.ts'
import { Message } from '../../game/message.ts'
import { ledgerOf, type Model, type TeamPane } from '../../game/model.ts'
import { identityOf } from '../../game/mail.ts'
import { glowing, shown } from '../../game/reveal.ts'
import { copy, localized, nodeTitle, type Messages } from '../../i18n/messages.ts'
import { QUEUE, TeamMessage } from '../../game/team.ts'
import { packetColor } from '@quorum/ui/game/packets'
import { badge, type BadgeVariant } from '../ui/badge.ts'
import {
  DRAG_BUTTON_LEFT,
  dragDropTarget,
  dragGhostStyle,
  dragIsActive,
  dragItemId,
  dropTargetAt,
} from '../ui/drag.ts'
import { icon } from '../ui/icon.ts'
import { ring } from '../ui/ring.ts'
import {
  EYEBROW,
  FIGURE,
  PANEL,
  SCROLL,
  EYEBROW_STYLE,
  PANEL_STYLE,
  WELL,
  WELL_STYLE,
} from '@quorum/ui/game/bits'
import { button, stackLogo } from './inspector/shared.ts'
import { perMinute, serviceName, teamName, workItemName } from './names.ts'
import { SHELL_TITLE, shell } from './shell.ts'

/* The view content and children these helpers pass around. */
type Content = View.Content<Message>
type Child = View.Input<Message>

/* The team's drag-and-drop state and messages. */
type DragModel = Model['board']['team']['drag']
type DragMessage = Parameters<typeof TeamMessage.DragChanged>[0]['message']

/* The work board shares this drag, so the dragged item can also name a work item. */
const draggedEngineer = (game: Game, drag: DragModel): Option.Option<string> =>
  Option.filter(dragItemId(drag), (id) => game.engineers.some((engineer) => engineer.id === id))

const dragChanged = (message: DragMessage): Message =>
  Message.TeamChanged({ message: TeamMessage.DragChanged({ message }) })

/* The pointer and keyboard wiring for the sortable team list. */
const attachDrag = (host: HTMLElement, offer: (message: DragMessage) => void): (() => void) => {
  const events = new AbortController()
  let pointer: number | null = null
  let keyboard = false
  let keyboardTarget: Readonly<{ containerId: string; index: number }> | null = null
  let last: Readonly<{
    screenX: number
    screenY: number
    clientX: number
    clientY: number
  }> | null = null
  let frame: number | null = null
  let scroller: HTMLElement | null = null
  const handleOf = (target: EventTarget | null): HTMLElement | null => {
    const element = target instanceof Element ? target : null
    const handle = element?.closest<HTMLElement>('[data-sortable-id]') ?? null
    return handle !== null && host.contains(handle) ? handle : null
  }
  const handlesOf = (handle: HTMLElement): ReadonlyArray<HTMLElement> => {
    const container = handle.closest<HTMLElement>('[data-droppable-id]')
    return [...(container ?? host).querySelectorAll<HTMLElement>('[data-sortable-id]')]
  }
  const containerOf = (handle: HTMLElement): string =>
    handle.closest<HTMLElement>('[data-droppable-id]')?.getAttribute('data-droppable-id') ?? ''
  const containers = (): ReadonlyArray<HTMLElement> => [
    ...host.querySelectorAll<HTMLElement>('[data-droppable-id]'),
  ]
  const countIn = (containerId: string): number =>
    containers()
      .find((entry) => entry.getAttribute('data-droppable-id') === containerId)
      ?.querySelectorAll('[data-sortable-id]').length ?? 0
  const scrollParentOf = (element: HTMLElement): HTMLElement | null => {
    let current: HTMLElement | null = element
    while (current !== null) {
      const overflow = getComputedStyle(current).overflowY
      if (/(auto|scroll)/.test(overflow) && current.scrollHeight > current.clientHeight)
        return current
      current = current.parentElement
    }
    return null
  }
  const stopScroll = () => {
    if (frame !== null) cancelAnimationFrame(frame)
    frame = null
    last = null
    scroller = null
  }
  const scrollStep = () => {
    frame = null
    if (pointer === null || last === null || scroller === null) return
    const box = scroller.getBoundingClientRect()
    if (last.clientX < box.left || last.clientX > box.right) return
    const edge = 48
    const top = last.clientY - box.top
    const bottom = box.bottom - last.clientY
    const depth = top < edge ? edge - top : bottom < edge ? edge - bottom : 0
    if (depth <= 0) return
    const step = Math.ceil(16 * (depth / edge))
    const before = scroller.scrollTop
    scroller.scrollTop += top < edge ? -step : step
    if (scroller.scrollTop === before) return
    offer({
      _tag: 'MovedPointer',
      screenX: last.screenX,
      screenY: last.screenY,
      clientX: last.clientX,
      clientY: last.clientY,
      maybeDropTarget: dropTargetAt(last.clientX, last.clientY),
    })
    frame = requestAnimationFrame(scrollStep)
  }
  const startScroll = () => {
    if (frame === null && pointer !== null && last !== null)
      frame = requestAnimationFrame(scrollStep)
  }
  const moveTo = (target: Readonly<{ containerId: string; index: number }>) => {
    keyboardTarget = target
    offer({
      _tag: 'CompletedResolveKeyboardMove',
      targetContainerId: target.containerId,
      targetIndex: target.index,
    })
  }
  const down = (event: PointerEvent) => {
    if (event.button !== DRAG_BUTTON_LEFT) return
    if (event.target instanceof Element && event.target.closest('button, select, input') !== null)
      return
    const handle = handleOf(event.target)
    if (handle === null) return
    const itemId = handle.dataset['sortableId']
    if (itemId === undefined) return
    const containerId = containerOf(handle)
    if (containerId === '') return
    pointer = event.pointerId
    last = null
    scroller = scrollParentOf(host)
    offer({
      _tag: 'PressedDraggable',
      itemId,
      containerId,
      index: handlesOf(handle).indexOf(handle),
      screenX: event.screenX,
      screenY: event.screenY,
    })
  }
  const move = (event: PointerEvent) => {
    if (pointer === null || pointer !== event.pointerId) return
    last = {
      screenX: event.screenX,
      screenY: event.screenY,
      clientX: event.clientX,
      clientY: event.clientY,
    }
    offer({
      _tag: 'MovedPointer',
      screenX: event.screenX,
      screenY: event.screenY,
      clientX: event.clientX,
      clientY: event.clientY,
      maybeDropTarget: dropTargetAt(event.clientX, event.clientY),
    })
    startScroll()
  }
  const up = (event: PointerEvent) => {
    if (pointer === null || pointer !== event.pointerId) return
    pointer = null
    stopScroll()
    offer({ _tag: 'ReleasedPointer' })
  }
  const cancel = (event: PointerEvent) => {
    if (pointer === null || pointer !== event.pointerId) return
    pointer = null
    stopScroll()
    offer({ _tag: 'CancelledDrag' })
  }
  const key = (event: KeyboardEvent) => {
    if (keyboard) {
      if (event.key === 'Escape') {
        keyboard = false
        offer({ _tag: 'CancelledDrag' })
      } else if (event.key === 'Tab') {
        const all = containers()
        const current = all.findIndex(
          (entry) => entry.getAttribute('data-droppable-id') === keyboardTarget?.containerId,
        )
        if (current < 0) return
        const next = (current + (event.shiftKey ? -1 : 1) + all.length) % all.length
        const container = all[next]
        const id = container?.getAttribute('data-droppable-id')
        if (container === undefined || id === null || id === undefined) return
        moveTo({ containerId: id, index: Math.min(keyboardTarget?.index ?? 0, countIn(id)) })
      } else if (event.key === ' ' || event.key === 'Enter') {
        keyboard = false
        keyboardTarget = null
        offer({ _tag: 'ConfirmedKeyboardDrop' })
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (keyboardTarget === null) return
        const index =
          event.key === 'ArrowDown'
            ? Math.min(countIn(keyboardTarget.containerId), keyboardTarget.index + 1)
            : Math.max(0, keyboardTarget.index - 1)
        moveTo({ ...keyboardTarget, index })
      }
      event.preventDefault()
      return
    }
    if (pointer !== null) {
      if (event.key !== 'Escape') return
      pointer = null
      offer({ _tag: 'CancelledDrag' })
      return
    }
    if (event.key !== ' ' && event.key !== 'Enter') return
    const handle = handleOf(event.target)
    if (handle === null || handle !== event.target) return
    const itemId = handle.dataset['sortableId']
    if (itemId === undefined) return
    const containerId = containerOf(handle)
    if (containerId === '') return
    keyboard = true
    const index = handlesOf(handle).indexOf(handle)
    keyboardTarget = { containerId, index }
    offer({
      _tag: 'ActivatedKeyboardDrag',
      itemId,
      containerId,
      index,
    })
    event.preventDefault()
  }
  host.addEventListener('pointerdown', down, { signal: events.signal })
  document.addEventListener('pointermove', move, { signal: events.signal })
  document.addEventListener('pointerup', up, { signal: events.signal })
  document.addEventListener('pointercancel', cancel, { signal: events.signal })
  document.addEventListener('keydown', key, { signal: events.signal })
  return () => {
    stopScroll()
    events.abort()
  }
}

const TeamDrag = Mount.makeStream('TeamDrag', {}, (element: HTMLElement) =>
  Stream.callback<Message>((queue) =>
    Effect.scoped(
      Effect.gen(function* () {
        const offer = (message: DragMessage) => Queue.offerUnsafe(queue, dragChanged(message))
        yield* Effect.acquireRelease(
          Effect.sync(() => attachDrag(element, offer)),
          (dispose) => Effect.sync(dispose),
        )
        return yield* Effect.never
      }),
    ),
  ),
)

const nameOf = (id: string): string => identityOf(id).name

const HUES = [28, 62, 150, 195, 240, 285, 330]
const hueOf = (id: string): number => HUES[Number(id.slice(1)) % HUES.length] ?? 240

const amount = (value: number): string =>
  value < 10 ? value.toFixed(1) : String(Math.floor(value))
const dh = (t: Messages, value: number): string => t.units.devHours(amount(value))

const wait = (t: Messages, seconds: number): string =>
  seconds < 90 ? t.units.s(Math.max(0, Math.ceil(seconds))) : t.units.min(Math.ceil(seconds / 60))

const planned = (game: Game, id: FeatureId): boolean =>
  isBuilt(game, id) || game.backlog.some((item) => item.ref === id)

/* The runtime a Service in this language starts on: the first one the Company can run. */
const runtimeFor = (game: Game, language: LanguageId): RuntimeId | undefined =>
  RUNTIME_IDS.find((id) => RUNTIMES[id].language === language && runtimeReady(game, id))

const readyLanguages = (game: Game): ReadonlyArray<LanguageId> => [
  ...new Set(RUNTIME_IDS.filter((id) => runtimeReady(game, id)).map((id) => RUNTIMES[id].language)),
]

const frameworksFor = (game: Game, language: LanguageId): ReadonlyArray<FrameworkId> =>
  FRAMEWORK_IDS.filter(
    (id) => id === 'none' || (FRAMEWORKS[id].language === language && frameworkReady(game, id)),
  )

const clamp = (share: number): number => Math.max(0, Math.min(1, share))

const POLICY_ICONS: Record<PolicyId, IconNode> = {
  'move-fast': Rabbit,
  balanced: Scale,
  quality: Gem,
}

const kindOf = (t: Messages): Record<WorkKind, Readonly<{ label: string; fill: string }>> => ({
  feature: { label: t.team.feature, fill: css({ backgroundColor: 'groupEdge' }) },
  iterate: { label: t.team.iteration, fill: css({ backgroundColor: 'groupEdge' }) },
  lever: { label: t.levers.label, fill: css({ backgroundColor: 'groupEdge' }) },
  task: { label: t.team.engineering, fill: css({ backgroundColor: 'groupData' }) },
  migration: { label: t.team.migration, fill: css({ backgroundColor: 'groupCompute' }) },
  spike: { label: t.team.spike, fill: css({ backgroundColor: 'groupOps' }) },
  patch: { label: t.team.security, fill: css({ backgroundColor: 'danger' }) },
  split: { label: t.team.split, fill: css({ backgroundColor: 'groupOps' }) },
  move: { label: t.team.move, fill: css({ backgroundColor: 'groupCompute' }) },
})

const STRIPES = 'repeating-linear-gradient(-45deg, oklch(1 0 0 / 0.28) 0 6px, transparent 6px 12px)'

const heading = (title: string, right: Child, h: H<Message>): Content =>
  h.div
    .class(
      css({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '2',
        paddingInline: '1',
        paddingTop: '2',
      }),
    )
    .children(h.span.class(EYEBROW).children(title), right)

const iconButton = (
  label: string,
  glyph: IconNode,
  message: Message,
  enabled: boolean,
  h: H<Message>,
  className = '',
): Content =>
  button(
    h,
    {
      onClick: message,
      isDisabled: !enabled,
      variant: 'ghost',
      size: 'icon-xs',
      className: cx(
        css({
          color: 'mutedForeground',
        }),
        className,
      ),
      attributes: { 'aria-label': label, title: label },
    },
    icon(
      h,
      glyph,
      css({
        width: '3.5',
        height: '3.5',
      }),
    ),
  )

const renameField = (draft: string, label: string, placeholder: string, h: H<Message>): Content => {
  const t = copy(h)
  return h.div
    .class(
      css({
        display: 'flex',
        minWidth: '0',
        flex: '1 1 0%',
        alignItems: 'center',
        gap: '1',
      }),
    )
    .children(
      h.input
        .attr('type', 'text')
        .value(draft)
        .attr('placeholder', placeholder)
        .attr('maxlength', String(MAX_NAME_CHARS))
        .attr('autocomplete', 'off')
        .attr('spellcheck', 'false')
        .attr('autofocus', '')
        .attr('aria-label', label)
        .on('input', ({ value: name }) =>
          Message.TeamChanged({ message: TeamMessage.RenameChanged({ name }) }),
        )
        .on('keydown', (payload) =>
          payload.key === 'Enter'
            ? Message.TeamChanged({ message: TeamMessage.RenameCommitted() })
            : payload.key === 'Escape'
              ? Message.TeamChanged({ message: TeamMessage.RenameCancelled() })
              : undefined,
        )
        .class(
          css(WELL_STYLE, {
            height: '7',
            minWidth: '0',
            flex: '1 1 0%',
            borderRadius: 'lg',
            paddingInline: '2',
            fontSize: 'type.12',
            outlineStyle: 'none',
          }),
        ),
      iconButton(
        t.team.saveName,
        Check,
        Message.TeamChanged({ message: TeamMessage.RenameCommitted() }),
        draft.trim() !== '',
        h,
      ),
      iconButton(
        t.team.cancel,
        X,
        Message.TeamChanged({ message: TeamMessage.RenameCancelled() }),
        true,
        h,
      ),
    )
}

const halo = (share: number, className: string, h: H<Message>): Content => {
  const radius = 25
  const length = 2 * Math.PI * radius
  return h.svg
    .attr('aria-hidden', 'true')
    .attr('xmlns', 'http://www.w3.org/2000/svg')
    .attr('viewBox', '0 0 54 54')
    .attr('fill', 'none')
    .class(
      cx(
        css({
          pointerEvents: 'none',
          position: 'absolute',
          inset: '-5px',
          width: '54px',
          height: '54px',
        }),
        className,
      ),
    )
    .children(
      h.circle
        .attr('cx', '27')
        .attr('cy', '27')
        .attr('r', String(radius))
        .attr('stroke', 'currentColor')
        .attr('stroke-width', '2.5')
        .attr('opacity', '0.18')
        .children(),
      h.circle
        .attr('cx', '27')
        .attr('cy', '27')
        .attr('r', String(radius))
        .attr('stroke', 'currentColor')
        .attr('stroke-width', '2.5')
        .attr('stroke-linecap', 'round')
        .attr('stroke-dasharray', `${length}`)
        .attr('stroke-dashoffset', `${length * (1 - clamp(share))}`)
        .attr('transform', 'rotate(-90 27 27)')
        .class(
          css({
            transitionProperty: 'stroke-dashoffset',
            transitionDuration: 'normal',
            transitionTimingFunction: 'out',
          }),
        )
        .children(),
    )
}

const seatLabels = (name: string, note: Child, h: H<Message>): ReadonlyArray<Content> => [
  h.span
    .class(
      css({
        marginTop: '1',
        width: '100%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        fontSize: 'type.12-5',
        fontWeight: 'medium',
      }),
    )
    .children(name),
  h.span
    .class(
      cx(
        FIGURE,
        css({
          width: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontSize: 'type.10-5',
          color: 'mutedForeground',
        }),
      ),
    )
    .children(note),
]

const seat = (
  key: string,
  face: Child,
  name: string,
  note: Child,
  corners: ReadonlyArray<Child>,
  className: string,
  h: H<Message>,
): Content =>
  h.div
    .key(key)
    .class(
      cx(
        cx(
          css({
            position: 'relative',
            display: 'flex',
            minWidth: '0',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1.5',
            borderRadius: 'xl',
            paddingInline: '1.5',
            paddingTop: '3.5',
            paddingBottom: '2.5',
            textAlign: 'center',
          }),
          'group',
        ),
        className,
      ),
    )
    .children(face, ...seatLabels(name, note, h), ...corners)

const corner = (side: 'left' | 'right', control: Child, h: H<Message>): Content =>
  h.div
    .class(
      cx(
        css({
          position: 'absolute',
          top: '1',
          opacity: 0,
          transitionProperty: 'opacity',
          transitionDuration: 'fast',
          transitionTimingFunction: 'out',
          '.group:hover &': {
            opacity: 1,
          },
          '.group:focus-within &': {
            opacity: 1,
          },
          '@media(hover:none)': {
            opacity: 1,
          },
        }),
        side === 'left'
          ? css({
              left: '1',
            })
          : css({
              right: '1',
            }),
      ),
    )
    .children(control)

const face = (
  hue: number | null,
  content: Child,
  badgeMark: Child,
  ringMark: Child,
  h: H<Message>,
): Content =>
  h.span
    .class(
      cx(
        css({
          position: 'relative',
          display: 'grid',
          width: '11',
          height: '11',
          flexShrink: '0',
          placeItems: 'center',
          borderRadius: 'full',
          fontSize: 'type.17',
          fontWeight: 'semibold',
          color: 'white',
          boxShadow: 'pressed',
        }),
        hue === null &&
          css({
            layerStyle: 'primaryFill',
            color: 'onPrimaryFill',
          }),
      ),
    )
    .style(
      hue === null
        ? {}
        : {
            backgroundImage: `linear-gradient(to bottom, oklch(0.72 0.13 ${hue}), oklch(0.6 0.15 ${hue}))`,
          },
    )
    .children(ringMark, content, badgeMark)

const languageMark = (language: Engineer['language'], h: H<Message>): Content =>
  h.span
    .class(
      css({
        position: 'absolute',
        right: '-0.25rem',
        bottom: '-0.25rem',
        display: 'grid',
        width: '18px',
        height: '18px',
        placeItems: 'center',
        borderRadius: 'full',
        backgroundColor: 'card',
        boxShadow: 'raised',
      }),
    )
    .children(
      stackLogo(
        language,
        css({
          width: '3',
          height: '3',
        }),
        h,
      ),
    )

const engineerSeat = (game: Game, engineer: Engineer, h: H<Message>): Content => {
  const t = copy(h)

  const ramp = (game.time - engineer.hiredAt) / rampSeconds(game)
  const ramping = ramp < 1
  const name = nameOf(engineer.id)
  const training = trainingOf(engineer)
  const learned = training
    ? 1 - (training.readyAt - game.time) / trainSeconds(training.language)
    : 0
  return seat(
    engineer.id,
    face(
      hueOf(engineer.id),
      h.span.children(name.slice(0, 1)),
      languageMark(engineer.language, h),
      training
        ? halo(learned, css({ color: 'primary' }), h)
        : ramping
          ? halo(ramp, css({ color: 'ok' }), h)
          : undefined,
      h,
    ),
    name,
    training
      ? t.team.learning(LANGUAGES[training.language].name)
      : ramping
        ? t.team.ramping
        : t.units.perSecond(money(salaryOf(game, engineer.language))),
    [],
    css({ layerStyle: 'raised', boxShadow: 'raised' }),
    h,
  )
}

const engineerControls = (game: Game, engineer: Engineer, h: H<Message>): ReadonlyArray<Child> => {
  const t = copy(h)

  const teams = game.teams
  const index = teams.findIndex((team) => team.id === engineer.team)
  const next = teams[(index + 1) % teams.length]
  const language = learnTargetOf(game)
  const price = trainCost(game, language)
  const learns = engineer.language !== language && !trainingOf(engineer)
  return [
    teams.length > 1 || learns
      ? corner(
          'left',
          h.div
            .class(
              css({
                display: 'flex',
              }),
            )
            .children(
              teams.length > 1 && next
                ? iconButton(
                    t.team.moveTo(teamName(t, next)),
                    ArrowLeftRight,
                    Message.TeamChanged({
                      message: TeamMessage.EngineerAssigned({
                        engineerId: engineer.id,
                        teamId: next.id,
                      }),
                    }),
                    true,
                    h,
                  )
                : undefined,
              learns
                ? iconButton(
                    t.team.learn(LANGUAGES[language].name, money(price)),
                    GraduationCap,
                    Message.TeamChanged({
                      message: TeamMessage.TrainChosen({ engineerId: engineer.id }),
                    }),
                    game.cash >= price,
                    h,
                  )
                : undefined,
            ),
          h,
        )
      : undefined,
    corner(
      'right',
      iconButton(
        t.team.layOff(nameOf(engineer.id)),
        UserMinus,
        Message.TeamChanged({ message: TeamMessage.LayoffChosen({ engineerId: engineer.id }) }),
        true,
        h,
        css({ _hover: { color: 'danger' } }),
      ),
      h,
    ),
  ]
}

const founderSeat = (h: H<Message>): Content => {
  const t = copy(h)
  return seat(
    'founder',
    face(
      null,
      icon(
        h,
        Crown,
        css({
          width: '18px',
          height: '18px',
        }),
      ),
      undefined,
      undefined,
      h,
    ),
    t.team.you,
    t.team.founder,
    [],
    css({ layerStyle: 'raised', boxShadow: 'raised' }),
    h,
  )
}

const hireSeat = (game: Game, language: LanguageId, h: H<Message>): Content => {
  const t = copy(h)

  const price = signingOf(game, language)
  const open = game.stage >= 1
  const afford = game.cash >= price
  return h.button
    .key(`hire-${language}`)
    .attr('type', 'button')
    .on('click', () => Message.TeamChanged({ message: TeamMessage.HireChosen({ language }) }))
    .disabled(!open || !afford)
    .attr(
      'aria-label',
      open ? t.team.hireEngineerFor(LANGUAGES[language].name, money(price)) : t.team.hiringLocked,
    )
    .class(
      cx(
        cx(
          css({
            display: 'flex',
            minWidth: '0',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1.5',
            borderRadius: 'xl',
            borderWidth: '1.5px',
            borderStyle: 'dashed',
            paddingInline: '1.5',
            paddingTop: '3.5',
            paddingBottom: '2.5',
            textAlign: 'center',
          }),
          'press',
          'group',
        ),
        open && afford
          ? css({
              borderColor: 'color-mix(in oklab, var(--foreground) 25%, transparent)',
              color: 'foreground',
              _hover: {
                borderColor: 'color-mix(in oklab, var(--foreground) 45%, transparent)',
                backgroundColor: 'color-mix(in oklab, var(--foreground) 3%, transparent)',
              },
            })
          : css({
              cursor: 'not-allowed',
              borderColor: 'color-mix(in oklab, var(--foreground) 12%, transparent)',
              color: 'mutedForeground',
            }),
      ),
    )
    .children(
      h.span
        .class(
          cx(
            css({
              position: 'relative',
              display: 'grid',
              width: '11',
              height: '11',
              placeItems: 'center',
              borderRadius: 'full',
            }),
            open && afford
              ? css({
                  layerStyle: 'primaryFill',
                  color: 'onPrimaryFill',
                  boxShadow: 'primary',
                })
              : css(WELL_STYLE, { borderRadius: 'full' }),
          ),
        )
        .children(
          icon(
            h,
            open ? Plus : Lock,
            open
              ? css({
                  width: '5',
                  height: '5',
                })
              : css({
                  width: '4',
                  height: '4',
                }),
          ),
          open ? languageMark(language, h) : undefined,
        ),
      ...seatLabels(
        open ? t.team.hire : t.team.locked,
        open ? money(price) : (t.catalog.eras[1]?.name ?? ''),
        h,
      ),
    )
}

const pendingSeat = (game: Game, id: string, readyAt: number, h: H<Message>): Content => {
  const t = copy(h)

  const left = readyAt - game.time
  return seat(
    id,
    h.span
      .class(
        css({
          position: 'relative',
          display: 'grid',
          width: '11',
          height: '11',
          placeItems: 'center',
          borderRadius: 'full',
          borderWidth: '1.5px',
          borderStyle: 'dashed',
          borderColor: 'color-mix(in oklab, var(--foreground) 25%, transparent)',
          color: 'mutedForeground',
        }),
      )
      .children(
        icon(
          h,
          Hourglass,
          css({
            width: '4',
            height: '4',
          }),
        ),
      ),
    nameOf(id),
    t.team.inText(wait(t, left)),
    [],
    css({
      backgroundColor: 'color-mix(in oklab, var(--foreground) 2.5%, transparent)',
      boxShadow: 'line',
    }),
    h,
  )
}

const policySwitch = (team: Team, h: H<Message>): Content => {
  const t = copy(h)
  return h.div
    .class(
      css(
        {
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '0.75',
          padding: '0.75',
        },
        WELL_STYLE,
        {
          borderRadius: 'lg',
        },
      ),
    )
    .children(
      ...POLICY_IDS.map((policy) => {
        const selected = team.policy === policy
        return h.button
          .key(`${team.id}-${policy}`)
          .attr('type', 'button')
          .attr('aria-pressed', selected ? 'true' : 'false')
          .on('click', () =>
            Message.TeamChanged({ message: TeamMessage.PolicyChosen({ teamId: team.id, policy }) }),
          )
          .class(
            cx(
              cx(
                css({
                  display: 'flex',
                  height: '8',
                  minWidth: '0',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1.5',
                  borderRadius: 'lg',
                  paddingInline: '2',
                  fontSize: 'type.12',
                  fontWeight: 'medium',
                }),
                'press',
              ),
              selected
                ? css({
                    layerStyle: 'raised',
                    color: 'foreground',
                    boxShadow: 'raised',
                  })
                : css({
                    color: 'mutedForeground',
                    _hover: {
                      backgroundColor: 'color-mix(in oklab, var(--foreground) 5%, transparent)',
                      color: 'foreground',
                    },
                  }),
            ),
          )
          .children(
            icon(
              h,
              POLICY_ICONS[policy],
              css({
                width: '3.5',
                height: '3.5',
              }),
            ),
            h.span
              .class(
                css({
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }),
              )
              .children(t.catalog.policies[policy].label),
          )
      }),
    )
}

const kindsOf = (t: Messages): ReadonlyArray<readonly [TeamKind, string, ResearchId | null]> => [
  ['product', t.team.product, null],
  ['platform', t.team.platform, 'platform-team'],
  ['sre', 'SRE', 'sre-team'],
  ['data', t.team.data, 'data-team'],
  ['security', t.team.security, 'security-team'],
]

const kindSwitch = (game: Game, team: Team, h: H<Message>): Content => {
  const t = copy(h)
  return h.div
    .class(
      css(
        {
          display: 'flex',
          gap: '0.75',
          padding: '0.75',
        },
        WELL_STYLE,
        {
          borderRadius: 'lg',
        },
      ),
    )
    .children(
      ...kindsOf(t).map(([kind, label, research]) => {
        const selected = team.kind === kind
        const result = setTeamKind(game, team.id, kind)
        const refusal = Result.isFailure(result) ? refusalIn(t, result.failure) : null
        const needs = research !== null && !has(game, research) ? research : null
        return h.button
          .key(`${team.id}-${kind}`)
          .attr('type', 'button')
          .attr('aria-pressed', selected ? 'true' : 'false')
          .disabled(refusal !== null && needs === null)
          .attr('title', refusal ?? label)
          .on('click', () =>
            needs !== null
              ? Message.ResearchShown({ id: needs })
              : Message.TeamChanged({ message: TeamMessage.KindChosen({ teamId: team.id, kind }) }),
          )
          .class(
            cx(
              cx(
                css({
                  display: 'flex',
                  height: '8',
                  minWidth: '0',
                  flex: '1 1 auto',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 'lg',
                  paddingInline: '1.5',
                  fontSize: 'type.12',
                  fontWeight: 'medium',
                }),
                'press',
              ),
              selected
                ? css({
                    layerStyle: 'raised',
                    color: 'foreground',
                    boxShadow: 'raised',
                  })
                : refusal !== null
                  ? css({
                      color: 'color-mix(in oklab, var(--muted-foreground) 45%, transparent)',
                      _hover: {
                        backgroundColor: 'color-mix(in oklab, var(--foreground) 5%, transparent)',
                        color: 'mutedForeground',
                      },
                      _enabled: {
                        cursor: 'pointer',
                      },
                      _disabled: {
                        cursor: 'not-allowed',
                      },
                    })
                  : css({
                      color: 'mutedForeground',
                      _hover: {
                        backgroundColor: 'color-mix(in oklab, var(--foreground) 5%, transparent)',
                        color: 'foreground',
                      },
                    }),
            ),
          )
          .children(
            h.span
              .class(
                css({
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }),
              )
              .children(label),
          )
      }),
    )
}

const researchRow = (game: Game, team: Team, ledger: Ledger, h: H<Message>): Content => {
  const t = copy(h)
  const study = currentStudy(game.studies)
  const assigned = assignments(game).get(team.id)
  const rate = study ? boostRateOf(game, ledger, team, study.id) : 0
  const boosting = game.researchTeam === team.id && rate > 0
  const name = study ? t.catalog.research[study.id].name : null
  const reason = !study
    ? t.team.noStudy
    : !teamReady(game, team)
      ? t.team.ramping
      : assigned
        ? t.team.building(workItemName(t, assigned))
        : !teamHasEngineers(game, team)
          ? t.team.noEngineers
          : !canBoost(game, team, study.id)
            ? t.team.cantBoost(name ?? '')
            : null
  const label =
    boosting && name ? t.team.boosting(name) : (reason ?? (name ? t.team.boost(name) : ''))
  return h.div
    .class(
      css(
        {
          display: 'flex',
          alignItems: 'center',
          gap: '2',
          paddingInline: '2.5',
          paddingBlock: '2',
        },
        WELL_STYLE,
        {
          borderRadius: 'lg',
        },
      ),
    )
    .attr('title', boosting && team.kind !== 'product' ? t.team.effectOnHold : t.team.boostHelp)
    .children(
      icon(
        h,
        Zap,
        css({
          width: '3.5',
          height: '3.5',
          flexShrink: '0',
          color: boosting ? 'ok' : 'mutedForeground',
        }),
      ),
      h.span
        .class(
          css({
            minWidth: '0',
            flex: '1 1 0%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontSize: 'type.12-5',
            color: reason && !boosting ? 'mutedForeground' : 'foreground',
          }),
        )
        .children(label),
      rate > 0
        ? h.span
            .class(cx(FIGURE, css({ fontSize: 'type.11', color: 'ok' })))
            .children(t.research.speed(speedFactorOf(1 + rate)))
        : undefined,
      study && rate > 0
        ? button(
            h,
            {
              onClick: Message.TeamChanged({
                message: boosting
                  ? TeamMessage.ResearchTeamCleared()
                  : TeamMessage.ResearchTeamChosen({ teamId: team.id }),
              }),
              variant: boosting ? 'outline' : 'default',
              size: 'sm',
            },
            boosting ? t.team.stopBoost : t.team.boostAction,
          )
        : undefined,
    )
}

const pod = (model: Model, team: Team, index: number, h: H<Message>): Content => {
  const t = copy(h)

  const game = model.board.game
  const output = teamOutputs(game, ledgerOf(model)).find((entry) => entry.team.id === team.id)
  const now = policyNow(game, team)
  const pending = game.hires.filter((entry) => entry.team === team.id)
  const members = membersOf(game, team)
  const sandbox = game.sandbox
  const target = dragDropTarget(model.board.team.drag)
  const dropTarget =
    dragIsActive(model.board.team.drag) &&
    Option.exists(target, (entry) => entry.containerId === team.id)
  const renaming = model.board.team.rename
  const editTeam =
    renaming !== null && renaming.target === 'team' && renaming.id === team.id ? renaming : null
  return h.section
    .key(team.id)
    .attr('data-droppable-id', team.id)
    .attr('role', 'listbox')
    .attr('aria-label', teamName(t, team))
    .class(
      css(
        PANEL_STYLE,
        {
          display: 'flex',
          flexDirection: 'column',
          gap: '3',
          padding: '3',
          transitionProperty: 'box-shadow',
          transitionDuration: 'fast',
          transitionTimingFunction: 'out',
        },
        dropTarget && {
          boxShadow: 'selectedHalo',
        },
      ),
    )
    .children(
      h.div
        .class(
          css({
            display: 'flex',
            alignItems: 'flex-start',
            gap: '2',
            paddingInline: '1',
          }),
        )
        .children(
          h.div
            .class(
              css({
                display: 'flex',
                minWidth: '0',
                flex: '1 1 0%',
                flexDirection: 'column',
              }),
            )
            .children(
              h.div
                .class(
                  css({
                    display: 'flex',
                    minWidth: '0',
                    alignItems: 'center',
                    gap: '1',
                  }),
                )
                .children(
                  editTeam
                    ? renameField(editTeam.draft, t.team.teamName, team.name, h)
                    : h.span
                        .class(
                          css({
                            minWidth: '0',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontSize: 'type.15',
                            fontWeight: 'semibold',
                            letterSpacing: 'body',
                          }),
                        )
                        .children(teamName(t, team)),
                  editTeam
                    ? undefined
                    : iconButton(
                        t.team.renameTeam,
                        Pencil,
                        Message.TeamChanged({
                          message: TeamMessage.RenameStarted({
                            target: 'team',
                            id: team.id,
                          }),
                        }),
                        true,
                        h,
                      ),
                ),
              h.span
                .class(
                  css({
                    fontSize: 'type.11-5',
                    color: 'mutedForeground',
                  }),
                )
                .children(t.team.people(output?.headcount ?? 0)),
            ),
          h.div
            .class(
              css({
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
              }),
            )
            .children(
              h.span
                .class(
                  cx(
                    FIGURE,
                    css({
                      fontSize: 'type.22',
                      lineHeight: 'none',
                      fontWeight: 'medium',
                    }),
                  ),
                )
                .children(perMinute(output?.devHoursPerSecond ?? 0)),
              h.span
                .class(
                  css(EYEBROW_STYLE, {
                    marginTop: '1',
                    fontSize: 'type.9-5',
                  }),
                )
                .children(t.team.dHMin),
            ),
          index > 0
            ? iconButton(
                t.team.removeTeam,
                Trash2,
                Message.TeamChanged({ message: TeamMessage.Removed({ teamId: team.id }) }),
                true,
                h,
              )
            : undefined,
        ),
      moraleCard(game, team, h),
      index > 0 && !sandbox && game.stage >= PLATFORM_STAGE ? kindSwitch(game, team, h) : undefined,
      !sandbox && !teamReady(game, team)
        ? h.span
            .class(
              css({
                marginTop: '-0.375rem',
                paddingInline: '1',
                fontSize: 'type.11',
                color: 'warn',
              }),
            )
            .children(t.team.ramping)
        : undefined,
      team.kind === 'product' ? policySwitch(team, h) : undefined,
      team.kind === 'product' && now.id !== team.policy
        ? h.span
            .class(
              css({
                marginTop: '-0.375rem',
                paddingInline: '1',
                fontSize: 'type.11',
                color: 'mutedForeground',
              }),
            )
            .children(t.team.untilTomorrow(t.catalog.policies[now.id].label))
        : undefined,
      h.div
        .class(
          css({
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '2',
          }),
        )
        .children(
          index === 0 ? founderSeat(h) : undefined,
          ...members.map((engineer) =>
            h.div
              .key(engineer.id)
              .class(
                cx(
                  css({
                    position: 'relative',
                  }),
                  'group',
                ),
              )
              .children(
                h.div
                  .attr('data-draggable-id', engineer.id)
                  .attr('data-sortable-id', engineer.id)
                  .attr('role', 'option')
                  .attr('aria-roledescription', 'draggable')
                  .attr('tabindex', '0')
                  .style({
                    touchAction: 'none',
                    userSelect: 'none',
                    webkitUserSelect: 'none',
                  })
                  .attr('aria-label', t.team.moveFrom(nameOf(engineer.id), teamName(t, team)))
                  .class(
                    cx(
                      css({
                        cursor: 'grab',
                        touchAction: 'none',
                        borderRadius: 'xl',
                        _focusVisible: {
                          outlineWidth: '2px',
                          outlineStyle: 'solid',
                          outlineColor: 'primary',
                        },
                        _active: {
                          cursor: 'grabbing',
                        },
                      }),
                      Option.exists(
                        dragItemId(model.board.team.drag),
                        (id) => id === engineer.id,
                      ) &&
                        css({
                          opacity: 0.45,
                        }),
                    ),
                  )
                  .children(engineerSeat(game, engineer, h)),
                ...engineerControls(game, engineer, h),
              ),
          ),
          ...pending.map((entry) => pendingSeat(game, entry.id, entry.readyAt, h)),
          ...(index === 0 && !sandbox && game.stage >= 1
            ? languagesInUse(game).map((language) => hireSeat(game, language, h))
            : []),
        ),
      sandbox
        ? undefined
        : team.kind === 'platform'
          ? platformWork(game, team, h)
          : team.kind === 'sre'
            ? sreWork(game, team, h)
            : team.kind === 'data'
              ? dataWork(game, team, h)
              : team.kind === 'security'
                ? securityWork(game, team, h)
                : working(
                    assignments(game).get(team.id),
                    index === 0 || members.length > 0,
                    waitingFor(game, team),
                    teamBoosting(game, team),
                    h,
                  ),
      sandbox ? undefined : researchRow(game, team, ledgerOf(model), h),
    )
}

const deskRow = (glyph: IconNode, text: string, h: H<Message>): Content =>
  h.div
    .class(
      css(
        {
          display: 'flex',
          alignItems: 'center',
          gap: '2',
          paddingInline: '2.5',
          paddingBlock: '2',
        },
        WELL_STYLE,
        {
          borderRadius: 'lg',
        },
      ),
    )
    .children(
      icon(
        h,
        glyph,
        css({
          width: '3.5',
          height: '3.5',
          color: 'mutedForeground',
        }),
      ),
      h.span
        .class(
          css({
            fontSize: 'type.12-5',
            color: 'mutedForeground',
          }),
        )
        .children(text),
    )

const sreWork = (game: Game, team: Team, h: H<Message>): Content => {
  const t = copy(h)
  const holding = teamBoosting(game, team)
  return deskRow(
    Siren,
    holding
      ? t.team.pagerOff
      : game.runbooks.length === 0
        ? t.team.holdsThePager
        : t.team.holdsThePagerRunbooks(game.runbooks.length),
    h,
  )
}

const dataWork = (game: Game, team: Team, h: H<Message>): Content => {
  const t = copy(h)
  return deskRow(
    Database,
    teamBoosting(game, team) ? t.team.dataOff : t.team.runsTheWarehouseReportAndAI,
    h,
  )
}

const platformWork = (game: Game, team: Team, h: H<Message>): Content => {
  const t = copy(h)
  return deskRow(
    Container,
    teamBoosting(game, team) ? t.team.platformOff : t.team.runsClustersAndDeploys,
    h,
  )
}

const securityWork = (game: Game, team: Team, h: H<Message>): Content => {
  const t = copy(h)
  return deskRow(Shield, teamBoosting(game, team) ? t.team.securityOff : t.team.securityDesk, h)
}

const working = (
  item: WorkItem | undefined,
  staffed: boolean,
  waits: number,
  boosting: boolean,
  h: H<Message>,
): Content => {
  const t = copy(h)
  return h.div
    .class(
      css(
        {
          display: 'flex',
          alignItems: 'center',
          gap: '2',
          paddingInline: '2.5',
          paddingBlock: '2',
        },
        WELL_STYLE,
        {
          borderRadius: 'lg',
        },
      ),
    )
    .children(
      ...(item
        ? [
            statusMark('building', item.spent / item.cost, h),
            h.span
              .class(
                cx(
                  FIGURE,
                  css({
                    fontSize: 'type.11',
                    color: 'mutedForeground',
                  }),
                ),
              )
              .children(codeOf(item.kind, item.ref)),
            h.span
              .class(
                css({
                  minWidth: '0',
                  flex: '1 1 0%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontSize: 'type.12-5',
                  fontWeight: 'medium',
                }),
              )
              .children(workItemName(t, item)),
            h.span
              .class(
                cx(
                  FIGURE,
                  css({
                    fontSize: 'type.11-5',
                    color: 'mutedForeground',
                  }),
                ),
              )
              .children(`${Math.floor(clamp(item.spent / item.cost) * 100)}%`),
          ]
        : [
            statusMark('queued', 0, h),
            h.span
              .class(
                css({
                  fontSize: 'type.12-5',
                  color: 'mutedForeground',
                }),
              )
              .children(
                boosting
                  ? t.team.onResearch
                  : staffed
                    ? waits > 0
                      ? t.team.waitingItems(waits)
                      : t.team.nothingAssigned
                    : t.team.noEngineers,
              ),
          ]),
    )
}

const fold = (
  key: string,
  className: string,
  summary: ReadonlyArray<Child>,
  body: Child,
  h: H<Message>,
): Content =>
  h.details
    .key(key)
    .class(cx(className, 'fold', 'group'))
    .children(
      h.summary
        .class(
          css({
            display: 'flex',
            cursor: 'pointer',
            listStyleType: 'none',
            alignItems: 'flex-start',
            gap: '2',
            '&::-webkit-details-marker': {
              display: 'none',
            },
          }),
        )
        .children(
          h.span
            .class(
              css({
                display: 'flex',
                height: '6',
                flexShrink: '0',
                alignItems: 'center',
              }),
            )
            .children(
              icon(
                h,
                ChevronRight,
                cx(
                  css({
                    width: '3.5',
                    height: '3.5',
                    color: 'mutedForeground',
                    '.group[open] > summary &': {
                      rotate: '90deg',
                    },
                  }),
                  'fold-chevron',
                ),
              ),
            ),
          ...summary,
        ),
      body,
    )

const dashedFold = (
  key: string,
  glyph: IconNode,
  label: string,
  body: Child,
  h: H<Message>,
): Content =>
  fold(
    key,
    css({
      borderRadius: 'lg',
      borderWidth: '1px',
      borderStyle: 'dashed',
      borderColor: 'color-mix(in oklab, var(--foreground) 18%, transparent)',
      '& > summary': { paddingInline: '2.5', paddingBlock: '2' },
    }),
    [
      h.span
        .class(
          css({
            display: 'flex',
            height: '6',
            alignItems: 'center',
            gap: '1.5',
            fontSize: 'type.12',
            fontWeight: 'medium',
          }),
        )
        .children(icon(h, glyph, css({ width: '3.5', height: '3.5', color: 'primary' })), label),
    ],
    body,
    h,
  )

const quiet = (text: string, h: H<Message>): Content =>
  h.span
    .class(
      css({
        color: 'mutedForeground',
      }),
    )
    .children(text)

const fact = (label: string, value: Child, h: H<Message>): ReadonlyArray<Child> => [
  h.dt
    .class(
      css({
        color: 'mutedForeground',
      }),
    )
    .children(label),
  h.dd
    .class(
      css({
        minWidth: '0',
        margin: '0',
      }),
    )
    .children(value),
]

const nodeChips = (
  nodes: ReadonlyArray<GameNode>,
  empty: string,
  game: Game,
  h: H<Message>,
): Content => {
  const t = copy(h)
  return h.div
    .class(
      css({
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1',
      }),
    )
    .children(
      ...(nodes.length === 0
        ? [quiet(empty, h)]
        : nodes.map((node) =>
            h.button
              .key(node.id)
              .attr('type', 'button')
              .on('click', () => Message.RevealNode({ nodeId: node.id }))
              .attr('aria-label', t.team.openNode(nodeTitle(t, game, node)))
              .class(
                css({
                  height: '5.5',
                  borderRadius: 'md',
                  paddingInline: '1.5',
                  backgroundColor: 'color-mix(in oklab, var(--foreground) 6%, transparent)',
                  _hover: {
                    backgroundColor: 'color-mix(in oklab, var(--foreground) 12%, transparent)',
                  },
                }),
              )
              .children(nodeTitle(t, game, node)),
          )),
    )
}

const SERVICE_SELECT = css(WELL_STYLE, {
  justifySelf: 'start',
  maxWidth: '100%',
  height: '6',
  borderRadius: 'lg',
  paddingInline: '1.5',
  fontSize: 'type.11',
})

type StackChoice = Readonly<{
  label: string
  language: LanguageId
  framework: FrameworkId
  languages: ReadonlyArray<LanguageId>
  frameworks: ReadonlyArray<FrameworkId>
  disabled: boolean
  onLanguage: (language: LanguageId) => Message
  onFramework: (framework: FrameworkId) => Message
  /** Hovering a language previews the rewrite; null when there is nothing to preview. */
  onPreview: ((language: LanguageId) => Message) | null
}>

const brandOf = (id: StackLogoId): string => STACK_LOGOS[id].color ?? 'var(--foreground)'

/* One language as a card in the roster: its logo, its name, and how fast it ships. */
const languageTile = (
  choice: StackChoice,
  language: LanguageId,
  ready: boolean,
  h: H<Message>,
): Content => {
  const t = copy(h)
  const on = language === choice.language
  const brand = brandOf(language)
  const velocity = LANGUAGES[language].velocity
  const pips = Math.max(1, Math.min(5, Math.round(velocity * 4)))
  const live = ready && !on && !choice.disabled
  const base = h.button
    .key(`lang-${language}`)
    .attr('type', 'button')
    .attr('role', 'radio')
    .attr('aria-checked', on ? 'true' : 'false')
    .attr('aria-disabled', live || on ? undefined : 'true')
    .attr(
      'title',
      ready
        ? `${LANGUAGES[language].name} · ${t.tradeoff.velocity} ${velocity.toFixed(1)}×`
        : t.inspectorShared.researchToUnlock(LANGUAGES[language].name),
    )
    .class(
      css({
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1',
        minWidth: '0',
        borderRadius: 'lg',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'color-mix(in oklab, var(--foreground) 10%, transparent)',
        backgroundColor: 'card',
        paddingTop: '1.5',
        paddingBottom: '1',
        paddingInline: '0.5',
        cursor: 'pointer',
        transitionProperty: 'translate, box-shadow, border-color, background-color, opacity',
        transitionDuration: '160ms',
        transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
        _hover: { translate: '0 -2px' },
        /* Covers the strip a lifted tile leaves, so a pointer on its lower edge stays on it. */
        _after: {
          content: '""',
          position: 'absolute',
          insetInline: '0',
          top: '100%',
          height: '3px',
        },
        _active: { scale: '0.97' },
        '&[aria-disabled="true"]': {
          cursor: 'not-allowed',
          opacity: '0.4',
          filter: 'grayscale(100%)',
          _hover: { translate: '0' },
        },
        '&[aria-checked="true"]': { cursor: 'default', _hover: { translate: '0' } },
        '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0ms' },
      }),
    )
    .style(
      on
        ? {
            borderColor: `color-mix(in oklab, ${brand} 70%, transparent)`,
            background: `linear-gradient(180deg, color-mix(in oklab, ${brand} 16%, var(--card)), var(--card))`,
            boxShadow: `0 0 0 3px color-mix(in oklab, ${brand} 18%, transparent), 0 6px 14px -6px color-mix(in oklab, ${brand} 55%, transparent)`,
          }
        : {},
    )
  const hovered =
    live && choice.onPreview
      ? base
          .on('pointerenter', () => choice.onPreview?.(language))
          .on('focus', () => choice.onPreview?.(language))
          .on('pointerleave', () => Message.OptionLeft())
      : base
  const clickable = live ? hovered.on('click', () => choice.onLanguage(language)) : hovered
  return clickable.children(
    stackLogo(language, css({ width: '5', height: '5' }), h),
    h.span
      .class(
        css({
          maxWidth: '100%',
          truncate: true,
          fontSize: 'type.10-5',
          fontWeight: on ? 'semibold' : 'medium',
        }),
      )
      .children(LANGUAGES[language].name),
    h.span
      .attr('aria-hidden', 'true')
      .class(css({ display: 'flex', gap: '0.5' }))
      .children(
        ...[1, 2, 3, 4, 5].map((pip) =>
          h.span
            .key(`pip-${pip}`)
            .class(css({ width: '1', height: '1', borderRadius: 'full' }))
            .style({
              background:
                pip <= pips
                  ? on
                    ? brand
                    : 'color-mix(in oklab, var(--foreground) 45%, transparent)'
                  : 'color-mix(in oklab, var(--foreground) 12%, transparent)',
            })
            .children(),
        ),
      ),
    ready
      ? on
        ? h.span
            .class(
              css({
                position: 'absolute',
                top: '-1.5',
                right: '-1.5',
                display: 'grid',
                width: '4',
                height: '4',
                placeItems: 'center',
                borderRadius: 'full',
                color: 'white',
              }),
            )
            .style({ background: brand })
            .children(icon(h, Check, css({ width: '2.5', height: '2.5' })))
        : undefined
      : h.span
          .class(css({ position: 'absolute', top: '1', right: '1', color: 'mutedForeground' }))
          .children(icon(h, Lock, css({ width: '2.5', height: '2.5' }))),
  )
}

/* A Service's code as a loadout: a roster of languages, then the frameworks for the chosen one. */
const stackSelects = (choice: StackChoice, h: H<Message>): Content => {
  const t = copy(h)
  const ready = new Set(choice.languages)
  const frameworks = choice.frameworks.includes(choice.framework)
    ? choice.frameworks
    : [choice.framework, ...choice.frameworks]
  return h.div
    .class(css({ display: 'flex', minWidth: '0', flexDirection: 'column', gap: '2' }))
    .children(
      h.div
        .attr('role', 'radiogroup')
        .attr('aria-label', t.team.languageOf(choice.label))
        .class(
          css({
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(52px, 1fr))',
            gap: '1.5',
          }),
        )
        .children(
          ...LANGUAGE_IDS.toSorted(
            (left, right) =>
              Number(ready.has(right) || right === choice.language) -
              Number(ready.has(left) || left === choice.language),
          ).map((language) =>
            languageTile(choice, language, ready.has(language) || language === choice.language, h),
          ),
        ),
      h.div
        .attr('role', 'radiogroup')
        .attr('aria-label', t.team.frameworkOf(choice.label))
        .class(css({ display: 'flex', flexWrap: 'wrap', gap: '1' }))
        .children(
          ...frameworks.map((framework) => {
            const on = framework === choice.framework
            const chip = h.button
              .key(`fw-${framework}`)
              .attr('type', 'button')
              .attr('role', 'radio')
              .attr('aria-checked', on ? 'true' : 'false')
              .attr('aria-disabled', choice.disabled && !on ? 'true' : undefined)
              .class(
                css({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1',
                  height: '6',
                  borderRadius: 'full',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: 'color-mix(in oklab, var(--foreground) 10%, transparent)',
                  paddingInline: '2',
                  fontSize: 'type.11',
                  color: 'mutedForeground',
                  cursor: 'pointer',
                  _hover: { color: 'foreground' },
                  '&[aria-checked="true"]': {
                    color: 'foreground',
                    fontWeight: 'medium',
                    backgroundColor: 'color-mix(in oklab, var(--foreground) 8%, transparent)',
                    borderColor: 'color-mix(in oklab, var(--foreground) 25%, transparent)',
                  },
                  '&[aria-disabled="true"]': { cursor: 'not-allowed', opacity: '0.5' },
                }),
              )
            return (
              on || choice.disabled ? chip : chip.on('click', () => choice.onFramework(framework))
            ).children(
              framework === 'none'
                ? undefined
                : stackLogo(framework, css({ width: '3', height: '3' }), h),
              t.catalog.frameworks[framework].name,
            )
          }),
        ),
    )
}

const serviceStack = (model: Model, service: Service, h: H<Message>): Content => {
  const t = copy(h)
  const game = model.board.game
  const stack = stackOf(game, service)
  const language = RUNTIMES[stack.runtime].language
  const choose = (runtime: RuntimeId | null, framework: FrameworkId | null) =>
    Message.TeamChanged({
      message: TeamMessage.ServiceStackChosen({ serviceId: service.id, runtime, framework }),
    })
  // The Tradeoff card hangs off one of the Service's App Servers; without one there is no traffic to preview.
  const anchor = serversOfService(game, service)[0]?.id ?? service.id
  const option = (next: LanguageId) =>
    ({ kind: 'service', id: runtimeFor(game, next) ?? stack.runtime, service: service.id }) as const
  return h.div
    .class(css({ display: 'flex', minWidth: '0', flexDirection: 'column', gap: '2.5' }))
    .children(
      stackSelects(
        {
          label: serviceName(t, service),
          language,
          framework: stack.framework,
          languages: readyLanguages(game),
          frameworks: frameworksFor(game, language),
          disabled: game.sandbox || service.migration._tag !== 'Idle',
          onLanguage: (next) => Message.OptionChosen({ nodeId: anchor, option: option(next) }),
          onFramework: (next) => choose(null, next),
          onPreview:
            service.codebase > 0
              ? (next) => Message.OptionPreviewed({ nodeId: anchor, option: option(next) })
              : null,
        },
        h,
      ),
      serviceTradeoff(h, model, service, stack),
    )
}

/* A new, empty Service: a name and the Stack its code is written in. */
const newService = (model: Model, h: H<Message>): Content => {
  const t = copy(h)
  const game = model.board.game
  const draft = model.board.team.service
  const team = (message: TeamMessage) => Message.TeamChanged({ message })
  const runtime = draft.runtime ?? stackOf(game).runtime
  const language = RUNTIMES[runtime].language
  const request = { name: draft.name, runtime, framework: draft.framework }
  const refusal = serviceRefusal(game, request)
  return h.div
    .class(
      css({
        display: 'flex',
        flexDirection: 'column',
        gap: '2.5',
        marginInline: '2.5',
        marginBottom: '2.5',
        borderTopWidth: '1px',
        borderTopStyle: 'solid',
        borderTopColor: 'color-mix(in oklab, var(--foreground) 8%, transparent)',
        paddingTop: '3',
      }),
    )
    .children(
      h.input
        .attr('type', 'text')
        .value(draft.name)
        .attr('placeholder', t.team.nameNewService)
        .attr('aria-label', t.team.newServiceName)
        .attr('maxlength', String(MAX_NAME_CHARS))
        .on('input', ({ value: name }) => team(TeamMessage.ServiceNamed({ name })))
        .class(
          css(WELL_STYLE, {
            height: '7',
            borderRadius: 'lg',
            paddingInline: '2',
            fontSize: 'type.12',
            outlineStyle: 'none',
          }),
        ),
      stackSelects(
        {
          label: t.team.newService,
          language,
          framework: draft.framework,
          languages: readyLanguages(game),
          frameworks: frameworksFor(game, language),
          disabled: false,
          onPreview: null,
          onLanguage: (next) =>
            team(
              TeamMessage.NewServiceRuntimeChosen({ runtime: runtimeFor(game, next) ?? runtime }),
            ),
          onFramework: (framework) => team(TeamMessage.NewServiceFrameworkChosen({ framework })),
        },
        h,
      ),
      h.div
        .class(css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2' }))
        .children(
          button(
            h,
            {
              onClick: team(TeamMessage.ServiceCreated({ runtime })),
              isDisabled: refusal !== null,
              variant: refusal === null ? 'default' : 'outline',
              size: 'sm',
            },
            [
              icon(h, Plus, css({ width: '3.5', height: '3.5' })),
              t.team.setUpFor(t.units.devHours(SERVICE_SETUP_DH)),
            ],
          ),
          refusal === null
            ? undefined
            : h.span
                .class(css({ fontSize: 'type.11', color: 'mutedForeground' }))
                .children(refusalIn(t, refusal)),
        ),
    )
}

const tint = (color: string, percent: number): string =>
  `color-mix(in oklab, ${color} ${percent}%, transparent)`

const packet = (h: H<Message>, kind: RequestKind, size = 8): Content =>
  h.span
    .attr('aria-hidden', 'true')
    .class(css({ flexShrink: '0', borderRadius: 'full' }))
    .style({
      width: `${size}px`,
      height: `${size}px`,
      background: packetColor(kind),
      boxShadow: `0 0 0 2px ${tint(packetColor(kind), 25)}`,
    })

const CARVE_CARD = css({
  display: 'flex',
  minWidth: '0',
  alignItems: 'center',
  gap: '2',
  borderRadius: 'lg',
  paddingInline: '2.5',
  paddingBlock: '1.5',
  fontSize: 'type.12',
  textAlign: 'start',
})

/* Where a carve-out lands: a Service other than the starting one. */
type CarveTarget = Readonly<{
  value: string
  label: string
  language: LanguageId
}>

const carveTargets = (t: Messages, game: Game): ReadonlyArray<CarveTarget> =>
  game.services.slice(1).map((service) => ({
    value: service.id,
    label: serviceName(t, service),
    language: RUNTIMES[stackOf(game, service).runtime].language,
  }))

const targetCard = (model: Model, target: CarveTarget, h: H<Message>): Content => {
  const draft = model.board.team.service
  const on = draft.target === target.value
  const team = (message: TeamMessage) => Message.TeamChanged({ message })
  return h.button
    .key(`target-${target.value}`)
    .attr('type', 'button')
    .attr('aria-pressed', on ? 'true' : 'false')
    .on('click', () => team(TeamMessage.ServiceTargetChosen({ target: on ? '' : target.value })))
    .class(
      cx(
        CARVE_CARD,
        css({
          width: '100%',
          cursor: 'pointer',
          borderWidth: '1px',
          borderStyle: 'solid',
          transitionProperty: 'border-color, background-color, box-shadow, translate',
          transitionDuration: '160ms',
          transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
          _active: { scale: '0.98' },
        }),
        on
          ? css({
              borderColor: 'color-mix(in oklab, var(--primary) 70%, transparent)',
              backgroundColor: 'color-mix(in oklab, var(--primary) 10%, transparent)',
              boxShadow: '0 0 0 3px color-mix(in oklab, var(--primary) 18%, transparent)',
            })
          : css({
              borderColor: 'color-mix(in oklab, var(--foreground) 12%, transparent)',
              _hover: {
                borderColor: 'color-mix(in oklab, var(--foreground) 30%, transparent)',
                translate: '0 -1px',
              },
            }),
      ),
    )
    .children(
      stackLogo(target.language, css({ width: '4', height: '4' }), h),
      h.span
        .class(css({ minWidth: '0', flex: '1', truncate: true, fontWeight: 'medium' }))
        .children(target.label),
    )
}

/* Every served kind as a slice of one bar, sized by its share of traffic. Chosen slices lift out. */
type Slice = Readonly<{ kind: RequestKind; share: number; on: boolean; toggle: Message }>

const carvingBoard = (slices: ReadonlyArray<Slice>, h: H<Message>): Content => {
  const t = copy(h)
  return h.div
    .attr('aria-hidden', 'true')
    .class(
      css({
        display: 'flex',
        height: '7',
        alignItems: 'flex-end',
        gap: '0.5',
      }),
    )
    .children(
      ...slices.map(({ kind, share, on, toggle }) => {
        const label = t.catalog.kinds[kind].label
        return h.button
          .key(`slice-${kind}`)
          .attr('type', 'button')
          .attr('tabindex', '-1')
          .attr('aria-pressed', on ? 'true' : 'false')
          .attr('aria-label', `${label} · ${share}%`)
          .attr('title', `${label} · ${share}%`)
          .on('click', () => toggle)
          .class(
            css({
              minWidth: '1.5',
              height: '4',
              cursor: 'pointer',
              borderRadius: 'sm',
              transitionProperty: 'height, opacity, translate, box-shadow',
              transitionDuration: '200ms',
              transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
              opacity: '0.35',
              _hover: { opacity: '0.7' },
              '&[aria-pressed="true"]': {
                height: '6',
                opacity: '1',
                translate: '0 -2px',
              },
              '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0ms' },
            }),
          )
          .style({
            flexGrow: String(Math.max(share, 1)),
            flexBasis: '0',
            background: packetColor(kind),
            boxShadow: on ? `0 4px 10px -2px ${tint(packetColor(kind), 60)}` : 'none',
          })
          .children()
      }),
    )
}

/* The bar's legend, and the way to pick kinds by name: one toggle per served kind. */
const kindLegend = (game: Game, slices: ReadonlyArray<Slice>, h: H<Message>): Content => {
  const t = copy(h)
  const legendButton = ({ kind, share, on, toggle }: Slice): Content => {
    return h.button
      .key(`legend-${kind}`)
      .attr('type', 'button')
      .attr('aria-pressed', on ? 'true' : 'false')
      .on('click', () => toggle)
      .class(
        css({
          display: 'flex',
          height: '6',
          cursor: 'pointer',
          alignItems: 'center',
          gap: '1.5',
          borderRadius: 'md',
          paddingInline: '2',
          fontSize: 'type.11-5',
          color: 'mutedForeground',
          transitionProperty: 'background-color, color, box-shadow',
          transitionDuration: '160ms',
          transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
          _hover: { color: 'foreground', backgroundColor: 'muted' },
          _active: { scale: '0.97' },
          '&[aria-pressed="true"]': { color: 'foreground', fontWeight: 'medium' },
        }),
      )
      .style(
        on
          ? {
              background: tint(packetColor(kind), 16),
              boxShadow: `inset 0 0 0 1px ${tint(packetColor(kind), 45)}`,
            }
          : {},
      )
      .children(
        packet(h, kind, 7),
        t.catalog.kinds[kind].label,
        h.span
          .class(cx(FIGURE, css({ fontSize: 'type.10', color: 'mutedForeground' })))
          .children(`${share}%`),
      )
  }
  const groups = game.services
    .map((service) => ({
      service,
      own: slices.filter(({ kind }) => serviceOfKind(game, kind).id === service.id),
    }))
    .filter((group) => group.own.length > 0)
  return h.div
    .attr('role', 'group')
    .attr('aria-label', t.team.carveBoard)
    .class(css({ display: 'flex', flexDirection: 'column', gap: '2' }))
    .children(
      ...groups.map(({ service, own }) =>
        h.div
          .key(`legend-group-${service.id}`)
          .attr('role', 'group')
          .attr('aria-label', serviceName(t, service))
          .class(css({ display: 'flex', flexDirection: 'column', gap: '1' }))
          .children(
            h.span
              .class(
                css({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.5',
                  fontSize: 'type.10',
                  fontWeight: 'semibold',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: 'mutedForeground',
                }),
              )
              .children(
                stackLogo(
                  RUNTIMES[stackOf(game, service).runtime].language,
                  css({ width: '3', height: '3' }),
                  h,
                ),
                serviceName(t, service),
              ),
            h.div
              .class(css({ display: 'flex', flexWrap: 'wrap', gap: '1' }))
              .children(...own.map(legendButton)),
          ),
      ),
    )
}

const carveOut = (model: Model, h: H<Message>): Content => {
  const t = copy(h)
  const game = model.board.game
  const draft = model.board.team.service
  const order = (kind: RequestKind) =>
    game.services.findIndex((service) => service.id === serviceOfKind(game, kind).id)
  const mix = mixOf(game)
  const candidates = REQUEST_KINDS.filter((kind) => (mix[kind] ?? 0) > 0).toSorted(
    (left, right) => order(left) - order(right),
  )
  const request = { kinds: draft.kinds, service: draft.target }
  const refusal = splitRefusal(game, request)
  const targets = carveTargets(t, game)
  const sources = [...new Set(draft.kinds.map((kind) => serviceOfKind(game, kind)))]
  const from = sources[0] ?? serviceOf(game)
  const total = candidates.reduce((sum, kind) => sum + (mix[kind] ?? 0), 0) || 1
  const percentOf = (kinds: ReadonlyArray<RequestKind>) =>
    Math.round((kinds.reduce((sum, kind) => sum + (mix[kind] ?? 0), 0) / total) * 100)
  const share = percentOf(draft.kinds)
  const slices = candidates.map((kind): Slice => {
    const on = draft.kinds.includes(kind)
    const kinds = on ? draft.kinds.filter((each) => each !== kind) : [...draft.kinds, kind]
    return {
      kind,
      share: percentOf([kind]),
      on,
      toggle: Message.TeamChanged({ message: TeamMessage.ServiceKindsPicked({ kinds }) }),
    }
  })
  const kloc = draft.kinds.reduce((sum, kind) => sum + capabilityKloc(game, kind), 0)
  const caption = css({
    fontSize: 'type.10',
    fontWeight: 'semibold',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: 'mutedForeground',
  })
  if (candidates.length === 0)
    return h.p
      .class(css({ margin: '2.5', fontSize: 'type.11-5', color: 'mutedForeground' }))
      .children(t.team.noLiveFeatureLeft)
  return h.div
    .class(
      css({
        display: 'flex',
        flexDirection: 'column',
        gap: '3',
        marginInline: '2.5',
        marginBottom: '2.5',
        borderTopWidth: '1px',
        borderTopStyle: 'solid',
        borderTopColor: 'color-mix(in oklab, var(--foreground) 8%, transparent)',
        paddingTop: '3',
      }),
    )
    .children(
      carvingBoard(slices, h),
      kindLegend(game, slices, h),
      h.div
        .class(
          css({
            display: 'grid',
            gridTemplateColumns: 'auto 1fr',
            columnGap: '2',
            rowGap: '1.5',
            alignItems: 'center',
          }),
        )
        .children(
          h.span.class(caption).children(t.team.carveFrom),
          h.div
            .class(cx(CARVE_CARD, css(WELL_STYLE, { borderRadius: 'lg' })))
            .children(
              stackLogo(
                RUNTIMES[stackOf(game, from).runtime].language,
                css({ width: '4', height: '4' }),
                h,
              ),
              h.span
                .class(css({ minWidth: '0', flex: '1', truncate: true, fontWeight: 'medium' }))
                .children(
                  sources.length > 1
                    ? sources.map((service) => serviceName(t, service)).join(' + ')
                    : serviceName(t, from),
                ),
              ...draft.kinds.map((kind) => packet(h, kind)),
            ),
          h.span.children(),
          h.div
            .attr('aria-hidden', 'true')
            .class(
              css({
                position: 'relative',
                display: 'flex',
                height: '4',
                alignItems: 'center',
                color: 'mutedForeground',
                '&::before': {
                  content: '""',
                  flex: '1',
                  borderTopWidth: '1.5px',
                  borderTopStyle: 'dashed',
                  borderTopColor: 'color-mix(in oklab, var(--foreground) 22%, transparent)',
                },
              }),
            )
            .children(
              icon(
                h,
                Scissors,
                css({
                  position: 'absolute',
                  left: '3',
                  width: '3.5',
                  height: '3.5',
                  paddingInline: '0.5',
                  backgroundColor: 'card',
                  boxSizing: 'content-box',
                }),
              ),
            ),
          h.span
            .class(cx(caption, css({ alignSelf: 'start', paddingTop: '2' })))
            .children(t.team.carveTo),
          targets.length === 0
            ? h.span
                .class(css({ fontSize: 'type.11-5', color: 'mutedForeground' }))
                .children(t.team.noCarveTarget)
            : h.div
                .attr('role', 'group')
                .attr('aria-label', t.team.carveOutTarget)
                .class(css({ display: 'flex', flexDirection: 'column', gap: '1.5' }))
                .children(...targets.map((target) => targetCard(model, target, h))),
        ),
      h.div
        .class(
          css({
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '2',
          }),
        )
        .children(
          button(
            h,
            {
              onClick: Message.TeamChanged({ message: TeamMessage.SplitChosen() }),
              isDisabled: refusal !== null,
              variant: refusal === null ? 'default' : 'outline',
              size: 'sm',
              attributes: {
                title: refusal === null ? t.team.moveFeaturesToCodebase : refusalIn(t, refusal),
              },
            },
            [
              icon(h, Scissors, css({ width: '3.5', height: '3.5' })),
              draft.kinds.length === 0
                ? t.team.carveOut
                : t.team.splitFor(t.units.devHours(splitCost(game, request))),
            ],
          ),
          draft.kinds.length > 0
            ? h.span
                .class(cx(FIGURE, css({ fontSize: 'type.11', color: 'mutedForeground' })))
                .children(t.team.carveShare(share, kloc.toFixed(1)))
            : undefined,
        ),
      refusal === null || draft.kinds.length === 0
        ? undefined
        : h.span
            .class(css({ fontSize: 'type.11', color: 'mutedForeground' }))
            .children(refusalIn(t, refusal)),
    )
}

const servicesCard = (model: Model, h: H<Message>): Content => {
  const t = copy(h)

  const game = model.board.game
  const shared = game.services.filter((service) => sharesDatabase(game, service)).length
  const renaming = model.board.team.rename
  return h.section
    .key('services')
    .class(
      cx(
        PANEL,
        css({
          display: 'flex',
          flexShrink: '0',
          flexDirection: 'column',
          gap: '2.5',
          paddingInline: '4',
          paddingTop: '3.5',
          paddingBottom: '3',
        }),
      ),
    )
    .children(
      heading(
        t.team.services,
        h.span
          .class(
            cx(
              FIGURE,
              css({
                fontSize: 'type.11',
                color: 'mutedForeground',
              }),
            ),
          )
          .children(
            shared > 1
              ? t.team.codebasesOneDatabase(game.services.length)
              : t.team.codebases(game.services.length),
          ),
        h,
      ),
      ...game.services.map((service) => {
        const owner = ownerOf(game, service)
        const paged = activeIncident(game)?.service === service.id
        const databases = game.nodes.filter((node) => node.type === 'database')
        const editService =
          renaming !== null && renaming.target === 'service' && renaming.id === service.id
            ? renaming
            : null
        return fold(
          service.id,
          css(
            WELL_STYLE,
            {
              borderRadius: 'lg',
              '& > summary': {
                paddingInline: '2.5',
                paddingBlock: '2',
              },
            },
            paged && {
              boxShadow: 'dangerLine',
            },
          ),
          [
            h.div
              .class(
                css({
                  display: 'flex',
                  minWidth: '0',
                  flex: '1 1 0%',
                  flexDirection: 'column',
                  gap: '0.5',
                }),
              )
              .children(
                h.div
                  .class(
                    css({
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1.5',
                    }),
                  )
                  .children(
                    editService
                      ? renameField(editService.draft, t.team.serviceNameLabel, service.name, h)
                      : h.span
                          .class(
                            css({
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              fontSize: 'type.12-5',
                              fontWeight: 'medium',
                            }),
                          )
                          .children(serviceName(t, service)),
                    editService
                      ? undefined
                      : iconButton(
                          t.team.renameService,
                          Pencil,
                          Message.TeamChanged({
                            message: TeamMessage.RenameStarted({
                              target: 'service',
                              id: service.id,
                            }),
                          }),
                          true,
                          h,
                        ),
                    settingUp(game, service.id) && !editService
                      ? badge(h, { variant: 'secondary' }, [t.team.settingUp])
                      : undefined,
                    paged && !editService
                      ? badge(
                          h,
                          {
                            variant: 'outline',
                            className: css({
                              color: 'danger',
                            }),
                          },
                          [t.team.paged],
                        )
                      : undefined,
                    game.teams.length > 1 && !editService
                      ? h.span
                          .attr('title', t.team.ownedBy(teamName(t, owner)))
                          .class(
                            css({
                              flexShrink: '0',
                              marginLeft: 'auto',
                              fontSize: 'type.11',
                              color: 'mutedForeground',
                            }),
                          )
                          .children(teamName(t, owner))
                      : undefined,
                  ),
                h.span
                  .class(
                    cx(
                      FIGURE,
                      css({
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontSize: 'type.10-5',
                        color: 'mutedForeground',
                      }),
                    ),
                  )
                  .children(
                    t.team.serviceLine(
                      service.codebase.toFixed(0),
                      Math.round(service.debt * 100),
                      t.units.perSecond(money(serviceBurnOf(game, ledgerOf(model), service))),
                    ),
                  ),
              ),
          ],
          h.dl
            .class(
              css({
                display: 'grid',
                gridTemplateColumns: 'max-content minmax(0, 1fr)',
                alignItems: 'baseline',
                columnGap: '4',
                rowGap: '2',
                marginInline: '2.5',
                marginBottom: '2.5',
                borderTopWidth: '1px',
                borderTopStyle: 'solid',
                borderTopColor: 'color-mix(in oklab, var(--foreground) 8%, transparent)',
                paddingTop: '2.5',
                paddingLeft: '5.5',
                fontSize: 'type.11',
              }),
            )
            .children(
              h.dt
                .class(css({ gridColumn: '1 / -1', color: 'mutedForeground' }))
                .children(t.team.stack),
              h.dd
                .class(css({ gridColumn: '1 / -1', minWidth: '0', marginBottom: '1' }))
                .children(serviceStack(model, service, h)),
              ...fact(
                t.team.features,
                service.features.length === 0
                  ? quiet(
                      service.id === serviceOf(game).id ? t.team.unclaimedFeatures : t.team.noneYet,
                      h,
                    )
                  : service.features.map((id) => t.catalog.features[id].name).join(', '),
                h,
              ),
              ...fact(
                t.team.nodes,
                nodeChips(nodesOfService(game, service.id), t.team.noneYet, game, h),
                h,
              ),
              ...fact(
                t.team.loadBalancers,
                nodeChips(loadBalancersOf(game, service.id), t.team.notBehindOne, game, h),
                h,
              ),
              ...(databases.length > 1
                ? fact(
                    t.team.datastore,
                    h.select
                      .attr('aria-label', t.team.datastore)
                      .on('change', ({ value: datastore }) =>
                        Message.TeamChanged({
                          message: TeamMessage.DatastoreChosen({
                            serviceId: service.id,
                            datastore: datastore === '' ? null : datastore,
                          }),
                        }),
                      )
                      .class(SERVICE_SELECT)
                      .children(
                        h.option
                          .attr('value', '')
                          .selected(service.datastore._tag === 'Auto')
                          .children(t.team.firstDatabase),
                        ...databases.map((node) =>
                          h.option
                            .attr('value', node.id)
                            .selected(
                              service.datastore._tag === 'Pinned' &&
                                service.datastore.id === node.id,
                            )
                            .children(nodeTitle(t, game, node)),
                        ),
                      ),
                    h,
                  )
                : []),
              ...(game.teams.length > 1
                ? fact(
                    t.team.team,
                    h.select
                      .attr('aria-label', t.team.teamThatOwns(serviceName(t, service)))
                      .on('change', ({ value: teamId }) =>
                        Message.TeamChanged({
                          message: TeamMessage.ServiceMoved({ serviceId: service.id, teamId }),
                        }),
                      )
                      .class(SERVICE_SELECT)
                      .children(
                        ...game.teams.map((entry) =>
                          h.option
                            .attr('value', entry.id)
                            .selected(entry.id === service.owner)
                            .children(teamName(t, entry)),
                        ),
                      ),
                    h,
                  )
                : []),
            ),
          h,
        )
      }),
      has(game, 'service-carve-out') && !game.sandbox
        ? dashedFold('new-service', Plus, t.team.newService, newService(model, h), h)
        : undefined,
      has(game, 'service-carve-out')
        ? dashedFold('split', Scissors, t.team.splitAService, carveOut(model, h), h)
        : h.div
            .class(
              css({
                display: 'flex',
                alignItems: 'center',
                gap: '1.5',
                fontSize: 'type.11-5',
                color: 'mutedForeground',
              }),
            )
            .children(
              icon(
                h,
                Lock,
                css({
                  width: '3',
                  height: '3',
                  flexShrink: '0',
                }),
              ),
              t.team.serviceBoundariesSplits(
                t.catalog.research['service-carve-out'].name,
                t.catalog.eras[RESEARCH['service-carve-out'].era]?.name ?? '',
              ),
            ),
    )
}

const DEPLOY_BLOCKS = 20
/* The Game keeps its last four Postmortems. */
const RECOVERY_BARS = 4

const DORA_EMPTY = css({
  backgroundColor: 'color-mix(in oklab, var(--foreground) 10%, transparent)',
})

/* One day, cut into a block per deploy. A part of a deploy gets a narrower block. */
const dayOfDeploys = (perDay: number, h: H<Message>): Content =>
  h.div.class(css({ display: 'flex', width: '100%', height: '100%', gap: '3px' })).children(
    ...Array.from({ length: Math.ceil(perDay) }, (_, index) =>
      h.span
        .key(`slot-${index}`)
        .style({ flexGrow: String(Math.min(1, perDay - index)) })
        .class(css({ flexBasis: '0', minWidth: '0', borderRadius: 'xs', backgroundColor: 'ok' }))
        .children(),
    ),
  )

/* The next release on its way to production: the fill reaches the rocket at the deploy slot. */
const releaseUnderWay = (share: number, h: H<Message>): Content =>
  h.div.class(css({ display: 'flex', width: '100%', height: '100%', gap: '3px' })).children(
    h.div
      .class(cx(css({ flex: '1', overflow: 'hidden', borderRadius: 'md' }), DORA_EMPTY))
      .children(
        h.div
          .style({ width: `${share * 100}%` })
          .class(css({ height: '100%', borderRightRadius: 'xs', backgroundColor: 'ok' }))
          .children(),
      ),
    h.div
      .class(
        cx(
          css({
            display: 'grid',
            width: '10',
            flexShrink: '0',
            placeItems: 'center',
            borderRadius: 'md',
            color: 'ok',
          }),
          DORA_EMPTY,
        ),
      )
      .children(icon(h, Rocket, css({ width: '5', height: '5' }))),
  )

/* A block per deploy, with the bad ones in red. Past 20 deploys, the blocks show the same share. */
const deployBlocks = (deploys: number, bad: number, h: H<Message>): Content => {
  const drawn = Math.min(deploys, DEPLOY_BLOCKS)
  const failed = bad === 0 ? 0 : Math.max(1, Math.round((bad / Math.max(1, deploys)) * drawn))
  return h.div
    .class(
      css({
        display: 'grid',
        width: '100%',
        height: '100%',
        gridTemplateColumns: 'repeat(10, minmax(0, 1fr))',
        gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
        gap: '3px',
      }),
    )
    .children(
      ...Array.from({ length: DEPLOY_BLOCKS }, (_, index) =>
        h.span
          .key(`deploy-${index}`)
          .class(
            cx(
              css({ borderRadius: 'xs' }),
              index < failed
                ? css({ backgroundColor: 'danger' })
                : index < drawn
                  ? css({ backgroundColor: 'ok' })
                  : DORA_EMPTY,
            ),
          )
          .children(),
      ),
    )
}

/* A column per Bad deploy, filled as high as its recovery took, with the newest last. */
const recoveries = (times: ReadonlyArray<number>, h: H<Message>): Content => {
  const longest = Math.max(1, ...times)
  return h.div
    .class(
      css({
        display: 'grid',
        width: '100%',
        height: '100%',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: '3px',
      }),
    )
    .children(
      ...Array.from({ length: RECOVERY_BARS }, (_, index) => {
        const time = times[index]
        return h.div
          .key(`recovery-${index}`)
          .class(
            cx(
              css({
                display: 'flex',
                alignItems: 'flex-end',
                overflow: 'hidden',
                borderRadius: 'sm',
              }),
              DORA_EMPTY,
            ),
          )
          .children(
            time === undefined
              ? undefined
              : h.div
                  .style({ height: `${Math.max(15, (time / longest) * 100)}%` })
                  .class(css({ width: '100%', borderTopRadius: 'xs', backgroundColor: 'warn' }))
                  .children(),
          )
      }),
    )
}

const doraCard = (game: Game, h: H<Message>): Child => {
  const t = copy(h)

  if (game.sandbox || !pipelineOf(game)) return undefined
  const dora = doraMetrics(game)
  const untilDeploy = serviceOf(game).nextDeployAt - game.time
  const recovered = game.postmortems
    .filter((entry) => entry.kind === 'bad-deploy')
    .map((entry) => entry.mttr)
  const tile = (label: string, value: string | null, picture: Content): Content =>
    h.div
      .class(
        cx(
          WELL,
          css({
            display: 'flex',
            minWidth: '0',
            flexDirection: 'column',
            borderRadius: 'lg',
            padding: '2.5',
          }),
        ),
      )
      .children(
        h.div
          .attr('aria-hidden', 'true')
          .class(css({ height: '10', marginBottom: '2.5' }))
          .children(picture),
        h.dt
          .class(css({ order: '1', fontSize: 'type.11-5', color: 'mutedForeground' }))
          .children(label),
        h.dd
          .class(
            cx(
              FIGURE,
              css({ margin: '0', fontSize: 'type.15' }),
              value === null && css({ color: 'mutedForeground' }),
            ),
          )
          .children(value ?? '—'),
      )
  return h.section
    .key('dora')
    .class(
      cx(
        PANEL,
        css({
          display: 'flex',
          flexShrink: '0',
          flexDirection: 'column',
          gap: '2.5',
          paddingInline: '4',
          paddingTop: '3.5',
          paddingBottom: '3',
        }),
      ),
    )
    .children(
      heading(t.team.dORAMetrics, undefined, h),
      h.dl
        .class(
          css({
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '2',
            margin: '0',
          }),
        )
        .children(
          tile(
            t.team.deployFrequency,
            t.team.perDay(dora.deploysPerDay.toFixed(1)),
            dayOfDeploys(dora.deploysPerDay, h),
          ),
          tile(
            t.team.leadTime,
            wait(t, dora.leadTime),
            releaseUnderWay(clamp(1 - untilDeploy / dora.leadTime), h),
          ),
          tile(
            t.team.changeFailureRate,
            `${Math.round(dora.changeFailureRate * 100)}%`,
            deployBlocks(game.deploys, game.badDeploys, h),
          ),
          tile(
            t.team.mttr,
            dora.mttr === null ? null : wait(t, dora.mttr),
            recoveries(recovered, h),
          ),
        ),
    )
}

const moraleCard = (game: Game, team: Team, h: H<Message>): Child => {
  const t = copy(h)

  if (game.sandbox || game.stage < 1) return undefined
  const members = membersOf(game, team)
  const price = offsiteCost(game, team)
  const hit = game.time < game.moraleUntil && game.time >= team.offsiteUntil
  const moraleDays = daysUntil(game, game.moraleUntil)
  const cooling = game.time < team.offsiteReadyAt
  const cooldown = daysUntil(game, team.offsiteReadyAt)
  const unhappyCount = members.filter(unhappy).length
  const slumpingCount =
    members.filter((engineer) => engineer.mood < CONTENT_MOOD).length - unhappyCount
  const needsMood = members.some((engineer) => engineer.mood < CONTENT_MOOD)
  const staffed = team.id === game.teams[0]?.id || members.length > 0
  const needs = staffed && (hit || needsMood)
  const affordable = game.cash >= price
  const enabled = needs && !cooling && affordable
  const mood =
    members.length === 0
      ? t.team.noEngineers
      : unhappyCount > 0
        ? t.team.engineersUnhappy(unhappyCount)
        : slumpingCount > 0
          ? t.team.engineersSlumping(slumpingCount)
          : t.team.everyoneContent
  const moodTone: 'danger' | 'warn' | 'mutedForeground' =
    unhappyCount > 0 ? 'danger' : slumpingCount > 0 ? 'warn' : 'mutedForeground'
  const why = !staffed
    ? t.team.offsiteNeeds
    : !affordable
      ? t.team.offsiteShort
      : t.team.offsiteEffect
  const label = cooling
    ? t.team.nextOffsite(t.units.d(cooldown))
    : !staffed
      ? t.team.offsiteNeeds
      : t.team.teamOffsite(money(price))
  return h.div
    .key(`morale-${team.id}`)
    .class(
      cx(
        WELL,
        css({
          display: 'flex',
          flexDirection: 'column',
          gap: '2',
          borderRadius: 'lg',
          padding: '2.5',
        }),
      ),
    )
    .children(
      heading(
        t.team.morale,
        h.span
          .class(
            cx(
              FIGURE,
              css({
                fontSize: 'type.12',
                color: hit ? 'warn' : 'mutedForeground',
              }),
            ),
          )
          .children(
            hit
              ? t.team.moraleHit(Math.round((1 - LAYOFF_MORALE) * 100), t.units.d(moraleDays))
              : t.team.moraleSteady,
          ),
        h,
      ),
      h.div
        .class(
          css({
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: '2',
            paddingInline: '1',
          }),
        )
        .children(
          h.span.class(EYEBROW).children(t.team.mood),
          h.span
            .class(
              cx(
                FIGURE,
                css({
                  fontSize: 'type.12',
                  color: moodTone,
                }),
              ),
            )
            .children(mood),
        ),
      button(
        h,
        {
          onClick: Message.TeamChanged({
            message: TeamMessage.OffsiteChosen({ teamId: team.id }),
          }),
          isDisabled: !enabled,
          variant: 'default',
          size: 'lg',
          className: css({
            width: '100%',
            justifyContent: 'center',
          }),
          attributes: { title: why },
        },
        label,
      ),
    )
}

const floor = (model: Model, h: H<Message>): Content => {
  const t = copy(h)

  const game = model.board.game
  return h.div
    .class(
      cx(
        css({
          display: 'flex',
          minHeight: '0',
          flexDirection: 'column',
          gap: '3',
          /* On a wide window the dialog itself is these sections' surface, so they draw no card of
             their own, and they stop above the dialog's rounded corner. */
          '@media (min-width: 640px) and (min-height: 500px)': {
            marginBottom: 'var(--frame-inset)',
            '& > section': {
              '--quorum-shadows-card': 'none',
              background: 'none',
              paddingInline: '3',
            },
            '& > button': { marginInline: '3' },
          },
          '@media (min-width: 860px) and (min-height: 500px)': { paddingInline: '2' },
        }),
        SCROLL,
        css({ _compact: { padding: '4' } }),
      ),
    )
    .attr('data-team-drag-floor', '')
    .attr('data-team-drag-active', dragIsActive(model.board.team.drag) ? '' : undefined)
    .onMount(TeamDrag({}))
    .children(
      game.sandbox ? undefined : servicesCard(model, h),
      doraCard(game, h),
      ...game.teams.map((team, index) => pod(model, team, index, h)),
      Option.match(dragGhostStyle(model.board.team.drag), {
        onNone: () => undefined,
        onSome: (style) =>
          Option.match(draggedEngineer(game, model.board.team.drag), {
            onNone: () => undefined,
            onSome: (id) =>
              h.div
                .style(style)
                .class(
                  cx(
                    PANEL,
                    css({
                      pointerEvents: 'none',
                      zIndex: '50',
                      paddingInline: '4',
                      paddingBlock: '3',
                      fontSize: 'type.14',
                      lineHeight: 'fine',
                      fontWeight: 'medium',
                    }),
                  ),
                )
                .children(nameOf(id)),
          }),
      }),
      game.stage >= 1 && game.teams.length < MAX_TEAMS
        ? h.button
            .key('new-team')
            .attr('type', 'button')
            .on('click', () => Message.TeamChanged({ message: TeamMessage.Created() }))
            .class(
              cx(
                css({
                  display: 'flex',
                  height: '12',
                  flexShrink: '0',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2',
                  borderRadius: '2xl',
                  borderWidth: '1.5px',
                  borderStyle: 'dashed',
                  borderColor: 'color-mix(in oklab, var(--foreground) 20%, transparent)',
                  fontSize: 'type.13',
                  fontWeight: 'medium',
                  color: 'mutedForeground',
                  _hover: {
                    borderColor: 'color-mix(in oklab, var(--foreground) 40%, transparent)',
                    color: 'foreground',
                  },
                }),
                'press',
              ),
            )
            .children(
              icon(
                h,
                Plus,
                css({
                  width: '4',
                  height: '4',
                }),
              ),
              t.team.newTeam,
            )
        : undefined,
    )
}

const stackName = (t: Messages, runtime: RuntimeId, framework: FrameworkId): string =>
  `${t.catalog.runtimes[runtime].name}${framework === 'none' ? '' : ` · ${t.catalog.frameworks[framework].name}`}`

const migrationCards = (game: Game, h: H<Message>): ReadonlyArray<Child> =>
  game.services
    .filter((service) => service.migration._tag !== 'Idle')
    .map((service) => migrationCard(game, service, h))

const migrationCard = (game: Game, service: Service, h: H<Message>): Child => {
  const t = copy(h)

  const migration = service.migration
  if (migration._tag === 'Idle') return undefined
  const shifted = stepOf(migration)
  const steps = stepsOf(migration)
  const done = migration._tag === 'Finishing'
  const current = shifted > 0 ? (steps[shifted - 1] ?? 1) : 0
  const next = steps[shifted] ?? 1
  const language = RUNTIMES[migration.runtime].language
  const brand = STACK_LOGOS[language].color ?? 'var(--group-compute)'
  const step = game.backlog.find(
    (item) => item.kind === 'migration' && (item.service ?? serviceOf(game).id) === service.id,
  )
  return h.section
    .key(`migration-${service.id}`)
    .class(
      cx(
        PANEL,
        css({
          display: 'flex',
          flexShrink: '0',
          flexDirection: 'column',
          gap: '3',
          paddingInline: '4',
          paddingTop: '3.5',
          paddingBottom: '3',
        }),
      ),
    )
    .children(
      h.div
        .class(
          css({
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            columnGap: '3',
            rowGap: '2',
          }),
        )
        .children(
          h.div
            .class(
              css({
                display: 'flex',
                minWidth: '0',
                flex: '1 1 0%',
                alignItems: 'center',
                gap: '2.5',
              }),
            )
            .children(
              game.services.length > 1
                ? h.span
                    .class(
                      css({
                        flexShrink: '0',
                        fontSize: 'type.12',
                        fontWeight: 'medium',
                        color: 'mutedForeground',
                      }),
                    )
                    .children(serviceName(t, service))
                : undefined,
              h.span
                .class(
                  css({
                    opacity: 0.45,
                    filter: 'grayscale(100%)',
                  }),
                )
                .children(
                  stackLogo(
                    RUNTIMES[migration.fromRuntime].language,
                    css({
                      width: '5',
                      height: '5',
                    }),
                    h,
                  ),
                ),
              h.span
                .class(
                  css({
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontSize: 'type.13',
                    color: 'mutedForeground',
                    textDecorationLine: 'line-through',
                    textDecorationColor: 'color-mix(in oklab, var(--foreground) 25%, transparent)',
                  }),
                )
                .children(stackName(t, migration.fromRuntime, migration.fromFramework)),
              icon(
                h,
                ArrowRight,
                css({
                  width: '3.5',
                  height: '3.5',
                  flexShrink: '0',
                  color: 'mutedForeground',
                }),
              ),
              stackLogo(
                language,
                css({
                  width: '5',
                  height: '5',
                }),
                h,
              ),
              h.span
                .class(
                  css({
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontSize: 'type.15',
                    fontWeight: 'semibold',
                    letterSpacing: 'body',
                  }),
                )
                .children(stackName(t, migration.runtime, migration.framework)),
              migration.bugs
                ? badge(h, { variant: 'destructive' }, [
                    icon(
                      h,
                      Bug,
                      css({
                        width: '3',
                        height: '3',
                      }),
                    ),
                    t.team.bugs,
                  ])
                : undefined,
            ),
          done
            ? badge(h, { variant: 'secondary' }, [
                icon(
                  h,
                  Check,
                  css({
                    width: '3',
                    height: '3',
                  }),
                ),
                t.team.migrated,
              ])
            : h.div
                .class(
                  css({
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2',
                  }),
                )
                .children(
                  h.span
                    .class(
                      cx(
                        FIGURE,
                        css({
                          fontSize: 'type.11-5',
                          color: 'mutedForeground',
                        }),
                      ),
                    )
                    .children(
                      isReady(migration)
                        ? t.team.ready
                        : step
                          ? `${codeOf('migration', step.ref)} · ${amount(step.spent)}/${dh(t, step.cost)}`
                          : '',
                    ),
                  button(
                    h,
                    {
                      onClick: Message.MigrationCancelled({ serviceId: service.id }),
                      variant: 'ghost',
                      size: 'sm',
                    },
                    t.team.cancel,
                  ),
                  button(
                    h,
                    {
                      onClick: Message.MigrationShifted({ serviceId: service.id }),
                      isDisabled: !isReady(migration),
                      size: 'sm',
                    },
                    [
                      icon(
                        h,
                        ArrowRight,
                        css({
                          width: '3.5',
                          height: '3.5',
                        }),
                      ),
                      t.team.shiftTo(percent(next)),
                    ],
                  ),
                ),
        ),
      h.div
        .class(
          css({
            display: 'flex',
            flexDirection: 'column',
            gap: '1',
          }),
        )
        .children(
          h.div
            .class(
              css(
                {
                  position: 'relative',
                  height: '7',
                  overflow: 'hidden',
                },
                WELL_STYLE,
                {
                  borderRadius: 'lg',
                },
              ),
            )
            .children(
              done
                ? undefined
                : h.div
                    .class(
                      css({
                        position: 'absolute',
                        inset: '0',
                        transitionProperty: 'clip-path',
                        transitionDuration: 'slowest',
                        transitionTimingFunction: 'out',
                      }),
                    )
                    .style({
                      backgroundColor: `color-mix(in oklch, ${brand} ${isReady(migration) ? 45 : 18}%, transparent)`,
                      backgroundImage: STRIPES,
                      clipPath: `inset(0 ${(1 - next) * 100}% 0 0)`,
                    })
                    .children(),
              h.div
                .class(
                  css({
                    position: 'absolute',
                    inset: '0',
                    boxShadow: 'highlightTop',
                    transitionProperty: 'clip-path',
                    transitionDuration: 'glacial',
                    transitionTimingFunction: 'in-out',
                  }),
                )
                .style({
                  backgroundColor: brand,
                  clipPath: `inset(0 ${(1 - current) * 100}% 0 0 round 8px)`,
                })
                .children(),
              ...steps.slice(0, -1).map((share, at) =>
                h.div
                  .key(`tick-${at}`)
                  .class(
                    css({
                      position: 'absolute',
                      insetBlock: '0',
                      width: '1px',
                      backgroundColor: 'color-mix(in oklab, var(--foreground) 15%, transparent)',
                    }),
                  )
                  .style({ left: `${share * 100}%` })
                  .children(),
              ),
              h.span
                .class(
                  cx(
                    FIGURE,
                    css({
                      position: 'absolute',
                      insetBlock: '0',
                      right: '2.5',
                      display: 'flex',
                      alignItems: 'center',
                      fontSize: 'type.11',
                      color: 'mutedForeground',
                    }),
                  ),
                )
                .children(
                  migration.scope === 'worker'
                    ? t.team.ofWorkers(percent(current))
                    : t.team.ofTraffic(percent(current)),
                ),
            ),
          h.div
            .class(
              css({
                position: 'relative',
                height: '3.5',
              }),
            )
            .children(
              ...steps.map((share, at) =>
                h.span
                  .key(`label-${at}`)
                  .class(
                    cx(
                      FIGURE,
                      css({
                        position: 'absolute',
                        top: '0',
                        fontSize: 'type.10',
                      }),
                      at < shifted
                        ? css({
                            color: 'foreground',
                          })
                        : css({
                            color: 'mutedForeground',
                          }),
                      share >= 1
                        ? css({
                            translate: '-100% 0',
                          })
                        : css({
                            translate: '-50% 0',
                          }),
                    ),
                  )
                  .style({ left: `${share * 100}%` })
                  .children(percent(share)),
              ),
            ),
        ),
    )
}

type Status = 'queued' | 'building' | 'shipping' | 'live'

const statusMark = (status: Status, share: number, h: H<Message>): Content => {
  const pie = 2 * Math.PI * 2.5
  const tone =
    status === 'building'
      ? css({ color: 'warn' })
      : status === 'queued'
        ? css({ color: 'mutedForeground' })
        : css({ color: 'ok' })
  return h.svg
    .attr('aria-hidden', 'true')
    .attr('xmlns', 'http://www.w3.org/2000/svg')
    .attr('viewBox', '0 0 14 14')
    .attr('fill', 'none')
    .class(
      cx(
        css({
          width: '3.5',
          height: '3.5',
          flexShrink: '0',
        }),
        tone,
      ),
    )
    .children(
      ...(status === 'live'
        ? [
            h.circle
              .attr('cx', '7')
              .attr('cy', '7')
              .attr('r', '6.5')
              .attr('fill', 'currentColor')
              .children(),
            h.path
              .attr('d', 'M4.3 7.2 6.2 9 9.8 5.2')
              .attr('stroke', 'white')
              .attr('stroke-width', '1.5')
              .attr('stroke-linecap', 'round')
              .attr('stroke-linejoin', 'round')
              .children(),
          ]
        : [
            h.circle
              .attr('cx', '7')
              .attr('cy', '7')
              .attr('r', '6')
              .attr('stroke', 'currentColor')
              .attr('stroke-width', '1.5')
              .attr('stroke-dasharray', status === 'queued' ? '1.6 1.9' : undefined)
              .children(),
            status === 'queued'
              ? undefined
              : h.circle
                  .attr('cx', '7')
                  .attr('cy', '7')
                  .attr('r', '2.5')
                  .attr('stroke', 'currentColor')
                  .attr('stroke-width', '5')
                  .attr('stroke-dasharray', `${pie * clamp(share)} ${pie}`)
                  .attr('transform', 'rotate(-90 7 7)')
                  .children(),
          ]),
    )
}

const codeOf = (kind: WorkKind, ref: string): string => {
  if (kind === 'feature' || kind === 'iterate')
    return `FEAT-${FEATURE_IDS.indexOf(ref as FeatureId) + 1}`
  if (kind === 'task') return `ENG-${TASK_IDS.indexOf(ref as TaskId) + 1}`
  if (kind === 'patch') return `SEC-${ref.slice(-4)}`
  if (kind === 'move') return ref === 'auth' ? 'MOV-1' : 'MOV-2'
  if (kind === 'split') return `SVC-${ref.replace(/\D/g, '') || '2'}`
  if (kind === 'lever') return `LVG-${LEVER_KINDS.indexOf(ref as LeverKind) + 1}`
  return `MIG-${ref.replace(/\D/g, '') || '1'}`
}

const label = (kind: WorkKind, h: H<Message>): Content => {
  const t = copy(h)
  return h.span
    .class(
      css({
        display: 'inline-flex',
        height: '5',
        alignItems: 'center',
        gap: '1',
        borderRadius: 'full',
        paddingInline: '1.5',
        fontSize: 'type.10-5',
        fontWeight: 'medium',
        color: 'mutedForeground',
        boxShadow: 'line',
      }),
    )
    .children(
      h.span
        .class(
          cx(
            css({
              width: '1.5',
              height: '1.5',
              borderRadius: 'full',
            }),
            kindOf(t)[kind].fill,
          ),
        )
        .children(),
      kindOf(t)[kind].label,
    )
}

const waitOf = (t: Messages): Record<BlockKind, string> => ({
  decision: t.team.waitForDecision,
  index: t.team.waitForIndex,
  copy: t.team.waitForCopy,
  size: t.team.waitForSize,
})

const waitChip = (item: WorkItem, h: H<Message>): Content | null => {
  if (item.block._tag !== 'Blocked' || item.kind === 'patch') return null
  const t = copy(h)
  return h.span
    .class(
      css({
        display: 'inline-flex',
        height: '5',
        alignItems: 'center',
        gap: '1',
        borderRadius: 'full',
        paddingInline: '1.5',
        fontSize: 'type.10-5',
        fontWeight: 'medium',
        color: 'warn',
        boxShadow: 'line',
      }),
    )
    .children(
      icon(
        h,
        Hourglass,
        css({
          width: '3',
          height: '3',
        }),
      ),
      t.team.waitingOnYou(waitOf(t)[item.block.reason]),
    )
}

const waitingFor = (game: Game, team: Team): number =>
  game.backlog.filter((item) => item.block._tag === 'Blocked' && worksOn(game, team, item)).length

const readingCopy = (t: Messages): Readonly<Record<Reading, string>> => ({
  early: t.team.tooEarly,
  wins: t.team.wins,
  flat: t.team.flat,
  loses: t.team.loses,
})

const READING_BADGE: Readonly<Record<Reading, BadgeVariant>> = {
  early: 'secondary',
  wins: 'ok',
  flat: 'warn',
  loses: 'destructive',
}

/* Features that need work lead the Live column, the worst first. */
const READING_ORDER: Readonly<Record<Reading, number>> = { loses: 0, flat: 1, early: 2, wins: 2 }

const liveInOrder = (game: Game): ReadonlyArray<FeatureId> => {
  const order = (id: FeatureId) => READING_ORDER[readingOf(game, id) ?? 'early']
  return [...liveFeatures(game)].reverse().toSorted((a, b) => order(a) - order(b))
}

const featureReadout = (game: Game, id: FeatureId, h: H<Message>): Content => {
  const t = copy(h)

  const adopted = Math.round(adoptionShareOf(game, id) * 100)
  const reading = liftReading(game, id)
  const readingNow = readingOf(game, id)
  const lift = reading
    ? t.team.lift(
        `${reading.lift >= 0 ? '+' : ''}${Math.round(reading.lift * 100)}%`,
        Number.isFinite(reading.halfWidth) ? Math.round(reading.halfWidth * 100) : '—',
        reading.verdict === 'wins'
          ? t.team.wins
          : reading.verdict === 'loses'
            ? t.team.loses
            : t.team.tooEarly,
      )
    : null
  return h.span
    .class(
      css({
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '1',
      }),
    )
    .children(
      badge(h, { variant: 'secondary' }, [t.team.adopted(adopted)]),
      ...(lift
        ? [badge(h, { variant: READING_BADGE[readingNow ?? 'early'] }, [lift])]
        : readingNow
          ? [badge(h, { variant: READING_BADGE[readingNow] }, [readingCopy(t)[readingNow]])]
          : []),
    )
}

const needsWork = (game: Game, id: FeatureId): boolean => {
  const reading = readingOf(game, id)
  return (reading === 'flat' || reading === 'loses') && iterateRefusal(game, id) === null
}

/* A weak Feature keeps its Iterate button in view; the others show it with Remove. */
const weakIterate = (game: Game, id: FeatureId, h: H<Message>): Child =>
  needsWork(game, id)
    ? button(
        h,
        {
          onClick: Message.TeamChanged({ message: TeamMessage.FeatureIterated({ id }) }),
          variant: 'outline',
          size: 'xs',
        },
        copy(h).team.iterate(dh(copy(h), iterateHoursOf(game, id))),
      )
    : undefined

const upkeepPill = (game: Game, h: H<Message>): Child => {
  const t = copy(h)

  const share = upkeepShare(game, serviceOf(game))
  if (share <= 0) return undefined
  return h.div
    .key('upkeep')
    .class(
      cx(
        css({
          display: 'flex',
          alignItems: 'center',
          gap: '2',
          borderRadius: 'lg',
          paddingInline: '2.5',
          paddingBlock: '2',
          fontSize: 'type.11-5',
          color: 'mutedForeground',
          boxShadow: 'line',
        }),
      ),
    )
    .children(
      h.span
        .class(
          css({
            flex: '1 1 0%',
          }),
        )
        .children(t.team.upkeep),
      h.span.class(FIGURE).children(t.team.shareOfDevHours(Math.round(share * 100))),
    )
}

const deadline = (game: Game, item: WorkItem, h: H<Message>): Child => {
  const t = copy(h)

  if (item.due === undefined) return undefined
  const late = overdueBy(game, item)
  return h.span
    .class(
      cx(
        FIGURE,
        css({
          display: 'inline-flex',
          height: '5',
          alignItems: 'center',
          borderRadius: 'full',
          paddingInline: '1.5',
          fontSize: 'type.10-5',
          fontWeight: 'medium',
          whiteSpace: 'nowrap',
        }),
        late > 0
          ? css({
              backgroundColor: 'danger',
              color: 'white',
            })
          : css({
              color: 'mutedForeground',
              boxShadow: 'line',
            }),
      ),
    )
    .children(
      late > 0
        ? t.team.exploitIn(wait(t, PATCH_GRACE - late))
        : t.team.dueIn(wait(t, item.due - game.time)),
    )
}

const estimate = (text: string, h: H<Message>): Content =>
  h.span
    .class(
      cx(
        FIGURE,
        css({
          display: 'inline-flex',
          height: '5',
          alignItems: 'center',
          borderRadius: 'full',
          paddingInline: '1.5',
          fontSize: 'type.10-5',
          whiteSpace: 'nowrap',
          color: 'mutedForeground',
          boxShadow: 'line',
        }),
      ),
    )
    .children(text)

const mini = (id: string | null, h: H<Message>): Content => {
  const t = copy(h)
  return h.span
    .key(id ?? 'founder')
    .attr('title', id ? nameOf(id) : t.team.you)
    .class(
      cx(
        css({
          display: 'grid',
          width: '5',
          height: '5',
          flexShrink: '0',
          placeItems: 'center',
          borderRadius: 'full',
          fontSize: 'type.9-5',
          fontWeight: 'semibold',
          color: 'white',
          boxShadow: 'cardRing',
          '&:not(:first-child)': { marginLeft: '-0.375rem' },
        }),
        id === null &&
          css({
            layerStyle: 'primaryFill',
            color: 'onPrimaryFill',
          }),
      ),
    )
    .style(id === null ? {} : { backgroundColor: `oklch(0.64 0.14 ${hueOf(id)})` })
    .children(
      id
        ? nameOf(id).slice(0, 1)
        : icon(
            h,
            Crown,
            css({
              width: '2.5',
              height: '2.5',
            }),
          ),
    )
}

const assignees = (game: Game, team: Team, h: H<Message>): Content => {
  const t = copy(h)
  const people: ReadonlyArray<string | null> = [
    ...(game.teams[0]?.id === team.id ? [null] : []),
    ...membersOf(game, team).map((engineer) => engineer.id),
  ]
  const shown = people.slice(0, 4)
  return h.span
    .class(
      css({
        display: 'flex',
        alignItems: 'center',
      }),
    )
    .attr('title', t.team.labelColon(teamName(t, team)) + ` ${people.length}`)
    .children(
      ...shown.map((id) => mini(id, h)),
      people.length > shown.length
        ? h.span
            .class(
              cx(
                FIGURE,
                css({
                  marginLeft: '1',
                  fontSize: 'type.10-5',
                  color: 'mutedForeground',
                }),
              ),
            )
            .children(`+${people.length - shown.length}`)
        : undefined,
    )
}

const unassigned = (h: H<Message>): Content => {
  const t = copy(h)
  return h.span
    .attr('title', t.team.unassigned)
    .class(
      css({
        width: '5',
        height: '5',
        borderRadius: 'full',
        borderWidth: '1.5px',
        borderStyle: 'dashed',
        borderColor: 'color-mix(in oklab, var(--foreground) 25%, transparent)',
      }),
    )
    .children()
}

const card = (
  key: string,
  code: string,
  title: string,
  status: Status,
  share: number,
  owner: Child,
  chips: ReadonlyArray<Child>,
  actions: ReadonlyArray<Child>,
  late: boolean,
  h: H<Message>,
): Content =>
  h.div
    .key(key)
    .class(
      cx(
        late &&
          css({
            boxShadow: 'dangerRing',
          }),
        cx(
          css({
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: '2',
            borderRadius: 'lg',
            backgroundColor: 'card',
            paddingInline: '3',
            paddingBlock: '2.5',
            boxShadow: 'hoverCard',
            transitionProperty: 'box-shadow',
            transitionDuration: 'fast',
            transitionTimingFunction: 'out',
            _hover: {
              boxShadow: 'hoverCardStrong',
            },
          }),
          'group',
        ),
        status === 'live' &&
          css({
            backgroundColor: 'transparent',
            boxShadow: 'edge',
          }),
      ),
    )
    .children(
      h.div
        .class(
          css({
            display: 'flex',
            alignItems: 'center',
            gap: '2',
          }),
        )
        .children(
          h.span
            .class(
              cx(
                FIGURE,
                css({
                  flex: '1 1 0%',
                  fontSize: 'type.11',
                  color: 'mutedForeground',
                }),
              ),
            )
            .children(code),
          owner,
        ),
      h.div
        .class(
          css({
            display: 'flex',
            alignItems: 'flex-start',
            gap: '2',
          }),
        )
        .children(
          h.span
            .class(
              css({
                marginTop: '2px',
              }),
            )
            .children(statusMark(status, share, h)),
          h.span
            .class(
              cx(
                css({
                  lineClamp: 2,
                  fontSize: 'type.13',
                  lineHeight: 'dense',
                  fontWeight: 'medium',
                }),
                status === 'live' &&
                  css({
                    color: 'mutedForeground',
                  }),
              ),
            )
            .children(title),
        ),
      chips.length > 0
        ? h.div
            .class(
              css({
                display: 'flex',
                minHeight: '5',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '1',
              }),
            )
            .children(...chips)
        : undefined,
      actions.length > 0
        ? h.div
            .class(
              css({
                position: 'absolute',
                top: '1.5',
                right: '1.5',
                display: 'flex',
                alignItems: 'center',
                borderRadius: 'lg',
                backgroundColor: 'card',
                padding: '0.5',
                opacity: 0,
                boxShadow: 'hoverCardElevated',
                transitionProperty: 'opacity',
                transitionDuration: 'fast',
                transitionTimingFunction: 'out',
                '.group:hover &': {
                  opacity: 1,
                },
                '.group:focus-within &': {
                  opacity: 1,
                },
              }),
            )
            .children(...actions)
        : undefined,
    )

const rush = (game: Game, item: WorkItem, h: H<Message>): Content => {
  const t = copy(h)
  const label = t.team.rushWith(dh(t, game.devHours), sharePercent(rushDebtOf(item, game.devHours)))
  const risk = rushBugOf(game, item, game.devHours)
  return iconButton(
    risk > 0 ? `${label} · ${t.team.rushBug(sharePercent(risk))}` : label,
    Zap,
    Message.WorkRushed({ id: item.id }),
    game.devHours >= 0.1,
    h,
  )
}

const cancel = (item: WorkItem, h: H<Message>): Child => {
  const t = copy(h)
  return item.kind === 'migration' || item.ref === 'fix-bugs'
    ? undefined
    : iconButton(t.team.cancel, X, Message.WorkCancelled({ id: item.id }), true, h)
}

const backlogCard = (
  game: Game,
  item: WorkItem,
  index: number,
  team: Team | undefined,
  drag: DragModel,
  h: H<Message>,
): Content => {
  const t = copy(h)

  const share = clamp(item.spent / item.cost)
  const late = overdueBy(game, item) > 0
  const waiting = waitChip(item, h)
  const body = card(
    `item-${item.id}`,
    codeOf(item.kind, item.ref),
    workItemName(t, item),
    team ? 'building' : 'queued',
    share,
    team ? assignees(game, team, h) : unassigned(h),
    [
      label(item.kind, h),
      ...(waiting ? [waiting] : []),
      estimate(
        team || item.spent > 0 ? `${amount(item.spent)}/${dh(t, item.cost)}` : dh(t, item.cost),
        h,
      ),
      deadline(game, item, h),
    ],
    [
      item.block._tag === 'Blocked'
        ? iconButton(t.team.approve, Check, Message.WorkApproved({ id: item.id }), true, h)
        : undefined,
      item.block._tag === 'Held'
        ? iconButton(t.team.resume, Play, Message.WorkResumed({ id: item.id }), true, h)
        : undefined,
      team
        ? undefined
        : iconButton(
            t.team.up,
            ArrowUp,
            Message.WorkMoved({ id: item.id, direction: -1 }),
            index > 0,
            h,
          ),
      team
        ? undefined
        : iconButton(
            t.team.down,
            ArrowDown,
            Message.WorkMoved({ id: item.id, direction: 1 }),
            index < game.backlog.length - 1,
            h,
          ),
      rush(game, item, h),
      cancel(item, h),
    ],
    late,
    h,
  )
  return team
    ? body
    : h.div
        .key(`sort-${item.id}`)
        .attr('data-draggable-id', String(item.id))
        .attr('data-sortable-id', String(item.id))
        .attr('role', 'option')
        .attr('aria-roledescription', 'draggable')
        .attr('tabindex', '0')
        .attr('aria-label', t.team.moveFrom(workItemName(t, item), t.team.upNext))
        .style({ touchAction: 'none', userSelect: 'none', webkitUserSelect: 'none' })
        .class(
          cx(
            css({
              cursor: 'grab',
              borderRadius: 'lg',
              _focusVisible: {
                outlineWidth: '2px',
                outlineStyle: 'solid',
                outlineColor: 'primary',
              },
              _active: { cursor: 'grabbing' },
            }),
            Option.exists(dragItemId(drag), (id) => id === String(item.id)) &&
              css({ opacity: 0.45 }),
          ),
        )
        .children(body)
}

const idleCard = (game: Game, team: Team, h: H<Message>): Content => {
  const t = copy(h)
  const waits = waitingFor(game, team)
  return h.div
    .key(`idle-${team.id}`)
    .class(
      css({
        display: 'flex',
        alignItems: 'center',
        gap: '2',
        borderRadius: 'lg',
        borderWidth: '1.5px',
        borderStyle: 'dashed',
        borderColor: 'color-mix(in oklab, var(--foreground) 15%, transparent)',
        paddingInline: '3',
        paddingBlock: '2.5',
      }),
    )
    .children(
      assignees(game, team, h),
      h.span
        .class(
          css({
            minWidth: '0',
            flex: '1 1 0%',
            fontSize: 'type.12-5',
            lineHeight: 'snug',
            color: 'mutedForeground',
          }),
        )
        .children(
          game.teams[0]?.id === team.id || membersOf(game, team).length > 0
            ? waits > 0
              ? t.team.idleOnYou(teamName(t, team), waits)
              : t.team.idle(teamName(t, team))
            : t.team.noEngineersOn(teamName(t, team)),
        ),
    )
}

const column = (
  key: string,
  status: Status,
  title: string,
  count: number,
  top: Child,
  cards: ReadonlyArray<Child>,
  h: H<Message>,
  droppable?: Readonly<{ id: string; active: boolean }>,
): Content =>
  h.div
    .key(key)
    .attr('data-droppable-id', droppable?.id)
    .class(
      css(
        {
          display: 'flex',
          minHeight: '260px',
          minWidth: '0',
          '@media (max-width: 1199px)': { minHeight: '8rem' },
          _narrow: { minHeight: '0' },
          flexDirection: 'column',
          gap: '1.5',
          borderRadius: 'xl',
          backgroundColor:
            'color-mix(in oklab, var(--foreground) 2.8000000000000003%, transparent)',
          padding: '1.5',
          transitionProperty: 'box-shadow',
          transitionDuration: 'fast',
          transitionTimingFunction: 'out',
        },
        droppable?.active === true && { boxShadow: 'selectedHalo' },
      ),
    )
    .children(
      h.div
        .class(
          css({
            display: 'flex',
            alignItems: 'center',
            gap: '2',
            paddingInline: '1.5',
            paddingTop: '1',
            paddingBottom: '1',
          }),
        )
        .children(
          statusMark(status, status === 'building' ? 0.5 : 1, h),
          h.span
            .class(
              css({
                fontSize: 'type.12-5',
                fontWeight: 'medium',
              }),
            )
            .children(title),
          h.span
            .class(
              cx(
                FIGURE,
                css({
                  fontSize: 'type.12',
                  color: 'mutedForeground',
                }),
              ),
            )
            .children(String(count)),
        ),
      top,
      ...cards,
    )

const deployPill = (game: Game, h: H<Message>): Content => {
  const t = copy(h)

  const built = shippingFeatures(game).length
  const left = serviceOf(game).nextDeployAt - game.time
  const chance = nextBadDeployChance(game)
  const stalled = activeIncident(game)?.kind === 'bad-deploy'
  return h.div
    .key('deploy')
    .class(
      cx(
        css({
          display: 'flex',
          alignItems: 'center',
          gap: '2.5',
          borderRadius: 'lg',
          paddingInline: '2.5',
          paddingBlock: '2',
        }),
        built > 0
          ? css({
              layerStyle: 'primaryFill',
              color: 'onPrimaryFill',
              boxShadow: 'primary',
            })
          : css({
              color: 'mutedForeground',
              boxShadow: 'line',
            }),
      ),
    )
    .children(
      h.span
        .class(
          cx(
            css({
              position: 'relative',
              display: 'grid',
              width: '8',
              height: '8',
              flexShrink: '0',
              placeItems: 'center',
              borderRadius: 'full',
            }),
            built > 0 && !stalled
              ? css({
                  backgroundColor: 'ok',
                  color: 'white',
                })
              : stalled
                ? css({
                    backgroundColor: 'danger',
                    color: 'white',
                  })
                : css({
                    backgroundColor: 'well',
                  }),
          ),
        )
        .children(
          icon(
            h,
            Rocket,
            css({
              width: '3.5',
              height: '3.5',
            }),
          ),
          built > 0 && !stalled
            ? h.span
                .class(
                  css({
                    position: 'absolute',
                    inset: '-3px',
                  }),
                )
                .children(
                  ring(
                    h,
                    1 - left / deployEvery(game),
                    css({
                      width: '38px',
                      height: '38px',
                      color: 'ok',
                    }),
                  ),
                )
            : undefined,
        ),
      h.div
        .class(
          css({
            display: 'flex',
            minWidth: '0',
            flexDirection: 'column',
          }),
        )
        .children(
          h.span
            .class(
              css({
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontSize: 'type.12-5',
                fontWeight: 'medium',
              }),
            )
            .children(
              built === 0
                ? t.team.nothingToShip
                : stalled
                  ? t.team.held
                  : t.team.deployIn(wait(t, left)),
            ),
          chance > 0
            ? h.span
                .attr('title', t.team.chanceADeployShipsABug)
                .class(
                  cx(
                    FIGURE,
                    css({
                      fontSize: 'type.10-5',
                    }),
                    chance >= 0.15
                      ? css({
                          color: 'warn',
                        })
                      : css({
                          opacity: 0.6,
                        }),
                  ),
                )
                .children(t.team.badDeploys(Math.round(chance * 100)))
            : undefined,
        ),
    )
}

const LIVE_SHOWN = 4

const board = (model: Model, h: H<Message>): Content => {
  const t = copy(h)
  const game = model.board.game
  const drag = model.board.team.drag

  const assigned = assignments(game)
  const building = new Set([...assigned.values()].map((item) => item.id))
  const queue = game.backlog.filter((item) => !building.has(item.id))
  const builders = game.teams.filter((team) => team.kind === 'product')
  const live = liveInOrder(game)
  const open = model.board.team.liveOpen
  return h.div
    .class(
      css({
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: '2',
        /* The left column takes 348px of the window, so four columns need a wide one. */
        '@media (max-width: 1199px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
        _narrow: { gridTemplateColumns: 'minmax(0, 1fr)' },
      }),
    )
    .onMount(TeamDrag({}))
    .children(
      column(
        'queued',
        'queued',
        t.team.upNext,
        queue.length,
        undefined,
        queue.length === 0
          ? [
              h.p
                .key('queue-empty')
                .class(
                  css({
                    margin: '0',
                    padding: '1.5',
                    fontSize: 'type.12',
                    color: 'mutedForeground',
                  }),
                )
                .children(t.team.queueEmpty),
            ]
          : queue.map((item) =>
              backlogCard(game, item, game.backlog.indexOf(item), undefined, drag, h),
            ),
        h,
        {
          id: QUEUE,
          active:
            dragIsActive(drag) &&
            Option.exists(dragDropTarget(drag), (target) => target.containerId === QUEUE),
        },
      ),
      column(
        'building',
        'building',
        t.team.inProgress,
        building.size,
        undefined,
        builders.map((team) => {
          const item = assigned.get(team.id)
          return item
            ? backlogCard(game, item, game.backlog.indexOf(item), team, drag, h)
            : idleCard(game, team, h)
        }),
        h,
      ),
      column(
        'shipping',
        'shipping',
        t.team.shipping,
        shippingFeatures(game).length,
        deployPill(game, h),
        shippingFeatures(game).map((id) =>
          card(
            `built-${id}`,
            codeOf('feature', id),
            t.catalog.features[id].name,
            'shipping',
            1,
            undefined,
            [label(isFeatureLive(game, id) ? 'iterate' : 'feature', h)],
            [],
            false,
            h,
          ),
        ),
        h,
      ),
      column(
        'live',
        'live',
        t.team.live,
        live.length,
        upkeepPill(game, h),
        [
          ...live
            .slice(0, open ? live.length : LIVE_SHOWN)
            .map((id) =>
              card(
                `live-${id}`,
                codeOf('feature', id),
                t.catalog.features[id].name,
                'live',
                1,
                undefined,
                [featureReadout(game, id, h), weakIterate(game, id, h)],
                [
                  ...(needsWork(game, id)
                    ? []
                    : [
                        iconButton(
                          t.team.iterate(dh(t, iterateHoursOf(game, id))),
                          RefreshCw,
                          Message.TeamChanged({ message: TeamMessage.FeatureIterated({ id }) }),
                          iterateRefusal(game, id) === null,
                          h,
                        ),
                      ]),
                  iconButton(
                    t.team.removeFeature,
                    Trash2,
                    Message.TeamChanged({ message: TeamMessage.FeatureRemoved({ id }) }),
                    removeRefusal(game, id) === null,
                    h,
                    css({ color: 'danger' }),
                  ),
                ],
                false,
                h,
              ),
            ),
          live.length > LIVE_SHOWN
            ? button(
                h,
                {
                  onClick: Message.TeamChanged({ message: TeamMessage.LiveToggled() }),
                  variant: 'ghost',
                  size: 'xs',
                  key: 'more',
                  attributes: { 'aria-expanded': open ? 'true' : 'false' },
                },
                open ? t.team.showFewer : t.team.more(live.length - LIVE_SHOWN),
              )
            : undefined,
        ],
        h,
      ),
      Option.match(dragGhostStyle(drag), {
        onNone: () => undefined,
        onSome: (style) =>
          Option.match(
            Option.flatMap(dragItemId(drag), (id) =>
              Option.fromNullishOr(game.backlog.find((item) => String(item.id) === id)),
            ),
            {
              onNone: () => undefined,
              onSome: (item) =>
                h.div
                  .style(style)
                  .class(
                    cx(
                      PANEL,
                      css({
                        pointerEvents: 'none',
                        zIndex: '50',
                        paddingInline: '4',
                        paddingBlock: '3',
                        fontSize: 'type.14',
                        lineHeight: 'fine',
                        fontWeight: 'medium',
                      }),
                    ),
                  )
                  .children(workItemName(t, item)),
            },
          ),
      }),
    )
}

const switchPill = (on: boolean, className: string): string =>
  cx(
    css({
      display: 'inline-flex',
      height: '7',
      alignItems: 'center',
      gap: '1.5',
      borderRadius: 'full',
      fontSize: 'type.11-5',
      fontWeight: 'medium',
    }),
    'press',
    className,
    on
      ? css({ layerStyle: 'primaryFill', color: 'onPrimaryFill', boxShadow: 'primary' })
      : css({ color: 'mutedForeground', boxShadow: 'line', _hover: { color: 'foreground' } }),
  )

const SWITCH_PADDING = css({ paddingRight: '1', paddingLeft: '2.5' })

const switchLabel = (
  glyph: IconNode,
  label: string,
  on: boolean,
  h: H<Message>,
): ReadonlyArray<Child> => {
  const t = copy(h)
  return [
    icon(h, glyph, css({ width: '3.5', height: '3.5' })),
    label,
    h.span
      .class(
        cx(
          FIGURE,
          css({
            borderRadius: 'full',
            paddingInline: '1.5',
            paddingBlock: '0.5',
            fontSize: 'type.10',
          }),
          on
            ? css({ backgroundColor: 'color-mix(in oklab, white 20%, transparent)' })
            : css({ backgroundColor: 'well' }),
        ),
      )
      .children(on ? t.team.oN : t.team.oFF),
  ]
}

const chaos = (model: Model, h: H<Message>): Content => {
  const t = copy(h)

  const game = model.board.game
  const target = game.weakest
    ? t.catalog.components[game.nodes.find((entry) => entry.id === game.weakest)?.type ?? 'server']
        .name
    : null
  return h.button
    .attr('type', 'button')
    .attr('role', 'switch')
    .attr('aria-checked', game.chaos ? 'true' : 'false')
    .attr('aria-label', target ? t.team.chaosNextHitsLabel(target) : t.team.chaosExperiments)
    .attr('title', target ? t.team.chaosNextHits(target) : t.team.chaosExperiments)
    .on('click', () => Message.ChaosChosen({ chaos: !game.chaos }))
    .class(switchPill(game.chaos, SWITCH_PADDING))
    .children(...switchLabel(FlaskConical, t.team.chaos, game.chaos, h))
}

/* The shelf: one row per item the team can start now, with when it would land behind the
   backlog. Locked items shrink to one line, grouped by what they wait on. */
type Plan = Readonly<{
  rate: number
  building: ReadonlySet<string>
  ahead: number
  landsAt: ReadonlyMap<string, number>
  line: ReadonlyMap<string, number>
  items: ReadonlyMap<string, WorkItem>
}>

const planOf = (game: Game, rate: number): Plan => {
  const building = new Set([...assignments(game).values()].map((item) => item.ref))
  const landsAt = new Map<string, number>()
  const line = new Map<string, number>()
  const items = new Map<string, WorkItem>()
  let ahead = 0
  game.backlog.forEach((item) => {
    ahead += Math.max(0, item.cost - item.spent)
    if (!items.has(item.ref)) {
      landsAt.set(item.ref, ahead)
      items.set(item.ref, item)
    }
    if (!building.has(item.ref) && !line.has(item.ref)) line.set(item.ref, line.size + 1)
  })
  return { rate, building, ahead, landsAt, line, items }
}

/* A leak counts once it holds a quarter of a server's memory, or during a leak incident. */
const LEAK_NEEDED = 0.25

const DEBT_NEEDED = 0.15

const NOTE = css({ fontSize: 'type.11-5', lineHeight: 'snug', color: 'mutedForeground' })
const NOTE_WARN = css({ fontSize: 'type.11-5', lineHeight: 'snug', color: 'warn' })
const SUBHEAD = css({
  margin: '0',
  paddingInline: '1',
  'ul + &': { paddingTop: '3' },
  fontSize: 'type.11',
  color: 'mutedForeground',
})

const itemTitle = (name: string, code: string, h: H<Message>): Content =>
  h.div
    .class(
      css({
        display: 'flex',
        minWidth: '0',
        flexWrap: 'wrap',
        alignItems: 'baseline',
        columnGap: '1.5',
      }),
    )
    .children(
      h.span
        .class(css({ minWidth: '0', fontSize: 'type.13', fontWeight: 'medium' }))
        .children(name),
      h.span
        .class(
          cx(FIGURE, css({ flexShrink: '0', fontSize: 'type.10-5', color: 'mutedForeground' })),
        )
        .children(code),
    )

/* A kind's dot: which column of the Board an item belongs to. */
const kindDot = (fill: string, h: H<Message>): Content =>
  h.span.attr('aria-hidden', 'true').class(
    cx(
      fill,
      css({
        position: 'relative',
        width: '1.5',
        height: '1.5',
        flexShrink: '0',
        borderRadius: 'full',
      }),
    ),
  )

/* A key at the end of a row: a face standing on a darker base, like a keycap. Pressing
   slides the face down onto the base in 80 ms and lets it spring back in 110 ms. */
const KEY_DEPTH = '3px'
const KEY = css({
  position: 'relative',
  display: 'flex',
  flex: '1',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '2',
  paddingInline: '3',
  height: '8',
  alignSelf: 'center',
  borderRadius: 'md',
  fontSize: 'type.12',
  fontWeight: 'medium',
  cursor: 'pointer',
  userSelect: 'none',
  transitionProperty: 'transform, box-shadow, filter',
  transitionDuration: '110ms',
  transitionTimingFunction: 'out',
  _hover: { filter: 'brightness(1.06)' },
  _active: { transform: `translateY(${KEY_DEPTH})`, transitionDuration: '80ms' },
  _focusVisible: {
    outlineWidth: '2px',
    outlineStyle: 'solid',
    outlineColor: 'ring',
    outlineOffset: '2px',
  },
})
const KEY_ON = css({
  layerStyle: 'primaryFill',
  color: 'onPrimaryFill',
  boxShadow: `inset 0 1px 0 oklch(1 0 0 / 0.22), inset 0 -1px 0 oklch(0 0 0 / 0.25), 0 ${KEY_DEPTH} 0 color-mix(in oklab, {colors.primaryFillBottom}, black 45%), 0 4px 6px -2px oklch(0 0 0 / 0.3)`,
  _active: {
    boxShadow: `inset 0 1px 2px oklch(0 0 0 / 0.35), 0 0 0 color-mix(in oklab, {colors.primaryFillBottom}, black 45%)`,
  },
})
const KEY_OFF = css({
  layerStyle: 'raised',
  color: 'mutedForeground',
  boxShadow: `inset 0 1px 0 {colors.raisedTop}, 0 0 0 1px {colors.hairline}, 0 ${KEY_DEPTH} 0 {colors.hairline}`,
  _hover: { color: 'foreground' },
  _active: { boxShadow: 'inset 0 1px 2px oklch(0 0 0 / 0.12), 0 0 0 1px {colors.hairline}' },
})
const KEY_HELD = css({
  cursor: 'default',
  backgroundImage: 'none',
  backgroundColor: 'well',
  boxShadow: '{shadows.well}',
  color: 'mutedForeground',
  _active: { transform: 'none' },
  _hover: { filter: 'none' },
})

const costCell = (t: Messages, plan: Plan, ref: string, cost: number, h: H<Message>): Content => {
  const item = plan.items.get(ref)
  const at = plan.landsAt.get(ref) ?? plan.ahead + cost
  return h.span
    .class(
      cx(
        FIGURE,
        css({
          textAlign: 'right',
          whiteSpace: 'nowrap',
          fontSize: 'type.10-5',
          lineHeight: 'snug',
          color: 'mutedForeground',
        }),
      ),
    )
    .children(
      h.span
        .class(css({ display: 'block', color: 'foreground' }))
        .children(
          item && plan.building.has(ref)
            ? `${amount(item.spent)}/${dh(t, item.cost)}`
            : dh(t, item?.cost ?? cost),
        ),
      plan.rate > 0
        ? h.span.class(css({ display: 'block' })).children(t.team.landsIn(wait(t, at / plan.rate)))
        : undefined,
    )
}

const shelfAction = (
  t: Messages,
  plan: Plan,
  ref: string,
  label: string,
  message: Message,
  h: H<Message>,
): Content => {
  const item = plan.items.get(ref)
  if (item && plan.building.has(ref))
    return h.span
      .class(cx(KEY, KEY_HELD))
      .children(t.team.inProgress, statusMark('building', clamp(item.spent / item.cost), h))
  if (item)
    return h.button
      .attr('type', 'button')
      .attr('title', t.team.takeOff)
      .on('click', () => Message.WorkCancelled({ id: item.id }))
      .class(cx(KEY, KEY_OFF))
      .children(
        t.team.inLine(plan.line.get(ref) ?? 1),
        icon(h, X, css({ width: '3', height: '3' })),
      )
  return h.button
    .attr('type', 'button')
    .attr('title', t.team.addToTheBacklog)
    .on('click', () => message)
    .class(cx(KEY, KEY_ON))
    .children(label, icon(h, Plus, css({ width: '3.5', height: '3.5' })))
}

const shelfLine = (key: string, glyph: IconNode, name: string, reason: Child, h: H<Message>) =>
  h.div
    .key(key)
    .class(
      css({
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: '2',
        rowGap: '1',
        paddingBlock: '1.5',
        paddingInline: '3',
        borderRadius: 'lg',
        borderWidth: '1px',
        borderStyle: 'dashed',
        borderColor: 'hairline',
        fontSize: 'type.12',
        color: 'mutedForeground',
      }),
    )
    .children(
      icon(h, glyph, css({ width: '3', height: '3', flexShrink: '0' })),
      h.span.class(css({ color: 'foreground' })).children(name),
      reason,
    )

/* The belt: the backlog as blocks riding toward Ship, each as long as the Dev Hours it has left,
   on a ruler of real minutes at the team's rate. */
const belt = (t: Messages, game: Game, plan: Plan, h: H<Message>): Content => {
  const span = Math.max(plan.ahead * 1.1, 24)
  const minutes = plan.rate > 0 ? span / (plan.rate * 60) : 0
  const step = [0.5, 1, 2, 5, 10, 15, 30, 60].find((m) => minutes / m <= 6) ?? 120
  const ticks =
    plan.rate > 0
      ? Array.from({ length: Math.floor(minutes / step) + 1 }, (_, index) => index * step).filter(
          (m) => m <= minutes * 0.92,
        )
      : []
  let at = 0
  return h.div
    .class(
      css({
        display: 'flex',
        flexDirection: 'column',
        gap: '1',
        padding: '1.5',
        borderRadius: 'xl',
        backgroundColor: 'well',
        boxShadow: '{shadows.well}, 0 1px 0 {colors.raisedTop}',
      }),
    )
    .children(
      h.div
        .class(
          css({
            position: 'relative',
            height: '8',
            borderRadius: 'lg',
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent 0 13px, {colors.hairlineSoft} 13px 14px)',
          }),
        )
        .children(
          ...game.backlog.map((item) => {
            const left = Math.max(0, item.cost - item.spent)
            const from = at
            at += left
            const share = item.cost > 0 ? clamp(item.spent / item.cost) : 0
            return h.div
              .key(`belt-${item.id}`)
              .attr('title', workItemName(t, item))
              .style({
                left: `${(from / span) * 100}%`,
                width: `max(0.5rem, calc(${(left / span) * 100}% - 2px))`,
              })
              .class(
                css({
                  position: 'absolute',
                  insetBlock: '0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.5',
                  overflow: 'hidden',
                  paddingInline: '2',
                  borderRadius: 'md',
                  layerStyle: 'raised',
                  boxShadow: 'raised',
                  whiteSpace: 'nowrap',
                  fontSize: 'type.11',
                  transitionProperty: 'left, width',
                  transitionDuration: 'normal',
                  transitionTimingFunction: 'out',
                }),
              )
              .children(
                kindDot(kindOf(t)[item.kind].fill, h),
                plan.building.has(item.ref)
                  ? h.span
                      .attr('aria-hidden', 'true')
                      .style({ width: `${share * 100}%` })
                      .class(
                        css({
                          position: 'absolute',
                          insetBlock: '0',
                          left: '0',
                          backgroundColor: 'warnSoft',
                        }),
                      )
                  : undefined,
                h.span
                  .class(cx(FIGURE, css({ position: 'relative', color: 'mutedForeground' })))
                  .children(codeOf(item.kind, item.ref)),
                h.span
                  .class(
                    css({ position: 'relative', overflow: 'hidden', textOverflow: 'ellipsis' }),
                  )
                  .children(workItemName(t, item)),
              )
          }),
          h.span
            .class(
              cx(
                FIGURE,
                css({
                  position: 'absolute',
                  insetBlock: '0',
                  right: '0',
                  display: 'grid',
                  placeItems: 'center',
                  paddingInline: '2',
                  fontSize: 'type.10',
                  color: 'ok',
                  backgroundImage: 'linear-gradient(90deg, transparent, {colors.well} 35%)',
                }),
              ),
            )
            .children(icon(h, Rocket, css({ width: '3.5', height: '3.5' }))),
        ),
      ticks.length === 0
        ? undefined
        : h.div
            .class(
              cx(
                FIGURE,
                css({
                  position: 'relative',
                  height: '4',
                  fontSize: 'type.10',
                  color: 'mutedForeground',
                }),
              ),
            )
            .children(
              ...ticks.map((m) =>
                h.span
                  .key(`tick-${m}`)
                  .style({ left: `${(m / minutes) * 100}%` })
                  .class(
                    css({
                      position: 'absolute',
                      whiteSpace: 'nowrap',
                      transform: m === 0 ? 'none' : 'translateX(-50%)',
                    }),
                  )
                  .children(m === 0 ? t.team.now : wait(t, m * 60)),
              ),
            ),
    )
}

const AREA_ICONS: Record<FeatureArea, IconNode> = {
  growth: TrendingUp,
  content: Newspaper,
  messaging: MessageCircle,
  mobile: Smartphone,
  billing: CreditCard,
  trust: ShieldCheck,
  platform: Code,
  data: ChartColumn,
}

/* Two cards side by side where the window has the room. */
const FEATURE_GRID = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 21rem), 1fr))',
  gap: '2',
  margin: '0',
  padding: '0',
  listStyle: 'none',
})

const areaTab = (area: FeatureArea | null, on: boolean, h: H<Message>): Content => {
  const t = copy(h)
  return h.button
    .key(`area-${area ?? 'all'}`)
    .attr('type', 'button')
    .attr('data-area', area ?? 'all')
    .attr('aria-pressed', on ? 'true' : 'false')
    .on('click', () => Message.TeamChanged({ message: TeamMessage.AreaPicked({ area }) }))
    .class(
      cx(
        css({
          display: 'flex',
          height: '7',
          alignItems: 'center',
          gap: '1.5',
          borderRadius: 'md',
          paddingInline: '2.5',
          fontSize: 'type.12',
          color: 'mutedForeground',
          cursor: 'pointer',
          _hover: { backgroundColor: 'well', color: 'foreground' },
          '&[aria-pressed="true"]': {
            backgroundColor: 'well',
            boxShadow: 'well',
            fontWeight: 'medium',
            color: 'foreground',
          },
        }),
        'press',
      ),
    )
    .children(
      area === null
        ? undefined
        : icon(h, AREA_ICONS[area], css({ width: '3.5', height: '3.5', flexShrink: '0' })),
      area === null ? t.team.allAreas : t.team.areas[area],
    )
}

/* One item of the Features or Engineering list: what it does on the left, its cost over its key on the right. */
const featureCard = (
  key: string,
  code: string,
  name: string,
  notes: ReadonlyArray<Child>,
  cost: Child,
  action: Child,
  queued: boolean,
  h: H<Message>,
): Content =>
  h.li
    .key(key)
    .class(
      cx(
        css({
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 7.5rem',
          columnGap: '3',
          padding: '3',
          borderRadius: 'xl',
          boxShadow: 'raised',
        }),
        queued ? css({ backgroundColor: 'nested' }) : css({ layerStyle: 'raised' }),
      ),
    )
    .children(
      h.div
        .class(css({ display: 'flex', minWidth: '0', flexDirection: 'column', gap: '1' }))
        .children(itemTitle(name, code, h), ...notes),
      h.div
        .class(
          css({
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '2',
          }),
        )
        .children(cost, h.div.class(css({ display: 'flex' })).children(action)),
    )

type Wait = 'feature' | 'research' | 'board' | 'era'

const featureShelf = (model: Model, plan: Plan, h: H<Message>): ReadonlyArray<Child> => {
  const t = copy(h)
  const game = model.board.game
  const buildIn = model.board.team.service.buildIn ?? undefined
  const review = has(game, 'code-review')
  const left = FEATURE_IDS.filter(
    (id) => FEATURES[id].era <= game.stage + 1 && !isBuilt(game, id) && !isFeatureLive(game, id),
  )
  const cost = (id: FeatureId) => featureHoursOf(game, id, buildIn)
  const order = (id: FeatureId) => (plan.building.has(id) ? 0 : (plan.line.get(id) ?? Infinity))
  const open = left
    .filter((id) => plan.items.has(id) || featureRefusal(game, id) === null)
    .toSorted((a, b) => order(a) - order(b) || cost(a) - cost(b))
  const waitOf = (id: FeatureId): Wait => {
    const def = FEATURES[id]
    if (def.era > game.stage) return 'era'
    if (def.research && !has(game, def.research)) return 'research'
    if (def.requires.some((needed) => !planned(game, needed))) return 'feature'
    return 'board'
  }
  const locked = left.filter((id) => !open.includes(id))
  /* A Product lever sits with the Feature that brought its kind, once that Feature is live. */
  const levers = game.fixedMix
    ? []
    : LEVER_KINDS.filter(
        (kind) =>
          isFeatureLive(game, LEVER_OWNER[kind]) &&
          (plan.items.has(kind) || leverRefusal(game, kind) === null),
      )
  const leverRow = (kind: LeverKind) => {
    const queued = plan.items.get(kind)
    const next = queued?.step ?? (game.levers[kind] ?? 0) + 1
    const name = t.catalog.pools[kind].label
    const share = mixOf({ ...game, levers: { ...game.levers, [kind]: next } })[kind] ?? 0
    return featureCard(
      `lever-${kind}`,
      codeOf('lever', kind),
      t.levers.item(name, next),
      [
        h.span
          .class(NOTE)
          .children(t.levers.what(name, t.catalog.features[LEVER_OWNER[kind]].name)),
        h.span
          .class(NOTE)
          .children(
            t.levers.reaches(sharePercent(share), Math.round((1 - leverGrowthTotal(next)) * 100)),
          ),
      ],
      costCell(t, plan, kind, leverDh(next), h),
      shelfAction(
        t,
        plan,
        kind,
        t.team.build,
        Message.ResearchChanged({ message: ResearchMessage.LeverBuilt({ kind }) }),
        h,
      ),
      queued !== undefined,
      h,
    )
  }
  const reasonOf = (id: FeatureId, wait: Wait): Child => {
    const def = FEATURES[id]
    if (wait === 'era')
      return h.span
        .class(css({ display: 'flex', flex: '1', justifyContent: 'space-between', gap: '2' }))
        .children(
          t.team.inEra(t.catalog.eras[def.era]?.name ?? ''),
          h.span.class(FIGURE).children(dh(t, cost(id))),
        )
    if (wait === 'research' && def.research)
      return button(
        h,
        {
          onClick: Message.ResearchShown({ id: def.research }),
          variant: 'outline',
          size: 'xs',
          attributes: { title: t.team.waitingOnResearch },
        },
        t.catalog.research[def.research].name,
      )
    if (wait === 'feature')
      return t.team.after(
        def.requires
          .filter((needed) => !planned(game, needed))
          .map((needed) => t.catalog.features[needed].name)
          .join(t.team.refusal.and),
      )
    const refusal = featureRefusal(game, id)
    return refusal ? refusalIn(t, refusal) : null
  }
  const waits: ReadonlyArray<Wait> = ['feature', 'research', 'board', 'era']
  const featureRow = (id: FeatureId) => {
    const def = localized(FEATURES[id], t.catalog.features[id])
    const opens = FEATURE_IDS.filter((next) => FEATURES[next].requires.includes(id))
      .map((next) => t.catalog.features[next].name)
      .join(', ')
    return featureCard(
      id,
      codeOf('feature', id),
      def.name,
      [
        h.span.class(NOTE).children(def.effect),
        opens === ''
          ? undefined
          : h.span
              .attr('title', t.team.opens(opens))
              .class(cx(NOTE, css({ display: 'flex', alignItems: 'center', gap: '1' })))
              .children(
                icon(h, ArrowRight, css({ width: '3', height: '3', flexShrink: '0' })),
                h.span.class(css({ minWidth: '0', truncate: true })).children(t.team.opens(opens)),
              ),
        review && def.hidden ? h.span.class(NOTE_WARN).children(def.hidden) : undefined,
      ],
      costCell(t, plan, id, cost(id), h),
      shelfAction(
        t,
        plan,
        id,
        t.team.build,
        Message.TeamChanged({ message: TeamMessage.FeatureQueued({ id }) }),
        h,
      ),
      plan.items.has(id),
      h,
    )
  }
  const sections = FEATURE_AREAS.map((area) => {
    const inArea = (id: FeatureId) => FEATURES[id].area === area
    const all = FEATURE_IDS.filter((id) => inArea(id) && FEATURES[id].era <= game.stage + 1)
    return {
      area,
      live: all.filter((id) => isFeatureLive(game, id)).length,
      total: all.length,
      open: open.filter(inArea),
      levers: levers.filter((kind) => inArea(LEVER_OWNER[kind])),
      locked: locked
        .filter(inArea)
        .toSorted((a, b) => waits.indexOf(waitOf(a)) - waits.indexOf(waitOf(b))),
    }
  }).filter((section) => section.open.length + section.levers.length + section.locked.length > 0)
  /* An area with nothing left to build leaves the list, and the list shows every area again. */
  const picked = sections.find((section) => section.area === model.board.team.area)?.area ?? null
  return [
    sections.length > 1
      ? h.div
          .key('areas')
          .attr('role', 'group')
          .attr('aria-label', t.team.features)
          .class(css({ display: 'flex', flexWrap: 'wrap', gap: '1', paddingBlock: '2' }))
          .children(
            areaTab(null, picked === null, h),
            ...sections.map(({ area }) => areaTab(area, picked === area, h)),
          )
      : undefined,
    ...sections
      .filter(({ area }) => picked === null || picked === area)
      .map((section) =>
        h.section
          .key(`area-${section.area}`)
          .attr('data-feature-area', section.area)
          .attr('aria-label', t.team.areas[section.area])
          .class(css({ display: 'flex', flexDirection: 'column', gap: '2', paddingBottom: '4' }))
          .children(
            h.div
              .class(css({ display: 'flex', alignItems: 'center', gap: '2', paddingInline: '1' }))
              .children(
                icon(
                  h,
                  AREA_ICONS[section.area],
                  css({ width: '4', height: '4', flexShrink: '0', color: 'mutedForeground' }),
                ),
                h.span
                  .class(css({ fontSize: 'type.13', fontWeight: 'semibold' }))
                  .children(t.team.areas[section.area]),
                h.span
                  .class(cx(FIGURE, css({ fontSize: 'type.10-5', color: 'mutedForeground' })))
                  .children(`${section.live}/${section.total}`),
              ),
            section.open.length + section.levers.length === 0
              ? undefined
              : h.ul
                  .class(FEATURE_GRID)
                  .children(...section.open.map(featureRow), ...section.levers.map(leverRow)),
            section.locked.length === 0
              ? undefined
              : fold(
                  `locked-${section.area}`,
                  css({
                    '& > summary': {
                      width: 'fit-content',
                      alignItems: 'center',
                      paddingInline: '1',
                      borderRadius: 'md',
                      fontSize: 'type.12',
                      color: 'mutedForeground',
                      _hover: { color: 'foreground' },
                    },
                  }),
                  [t.team.lockedCount(section.locked.length)],
                  h.div
                    .class(cx(FEATURE_GRID, css({ paddingTop: '2' })))
                    .children(
                      ...section.locked.map((id) =>
                        shelfLine(
                          `locked-${id}`,
                          Lock,
                          t.catalog.features[id].name,
                          reasonOf(id, waitOf(id)),
                          h,
                        ),
                      ),
                    ),
                  h,
                ),
          ),
      ),
  ]
}

const incidentTask = (id: TaskId): boolean => TASKS[id].ends.length > 0

/* A recurring task repairs something that wears again, so it keeps its place in the list. A leak
   fix is one of the Service's fixes, but the next deploy takes it away. */
const recurs = (id: TaskId): boolean =>
  !incidentTask(id) && (id === 'fix-leak' || !FIXES.some((fix) => fix === id))

/* How worn the thing a recurring task repairs is, from 0 to 1, and whether it needs the task now. */
type Wear = Readonly<{ share: number; text: string; needed: boolean }>

const wearOf = (t: Messages, game: Game, id: TaskId): Wear => {
  const service = serviceOf(game)
  const incident = activeIncident(game)?.kind
  const refusal = taskRefusal(game, id)
  const rest = (text: string): Wear => ({ share: 0, text, needed: false })
  if (id === 'refactor' && service.debt > 0)
    return {
      share: service.debt,
      text: t.team.debtIs(Math.round(service.debt * 100)),
      needed: service.debt >= DEBT_NEEDED,
    }
  if (id === 'fix-leak') {
    const held = game.nodes
      .filter((node) => ramOf(node) > 0)
      .map((node) => clamp(node.leak / ramOf(node)))
    const share = Math.max(0, ...held)
    const low = held.filter((part) => part >= LEAK_NEEDED).length
    if (low > 0 || incident === 'leak')
      return { share, text: t.team.leaking(Math.max(1, low)), needed: true }
    return share >= 0.01
      ? { share, text: t.team.leakHolds(sharePercent(share)), needed: false }
      : rest(t.team.noLeak)
  }
  if (id === 'add-index') {
    const share = clamp(service.shapes / Math.max(1, service.shapes + service.indexes))
    if (incident === 'slow-query') return { share, text: t.team.slowQuery, needed: true }
    if (service.shapes > 0) return { share, text: t.team.unindexed(service.shapes), needed: true }
  }
  if (id === 'upgrade-cluster') {
    const ages = game.nodes
      .filter((node) => node.type === 'cluster')
      .map((node) => (game.time - node.upgradedAt) / quarterSeconds() / SUPPORTED_QUARTERS)
    if (ages.length > 0) {
      const share = clamp(Math.max(...ages))
      return share >= 1
        ? { share, text: t.team.supportOver, needed: true }
        : {
            share,
            text: t.team.supportLeft(Math.ceil((1 - share) * SUPPORTED_QUARTERS * QUARTER_DAYS)),
            needed: false,
          }
    }
  }
  if (id === 'timeouts-retries') {
    const { open, total } = linkPolicyOf(game)
    if (open > 0) return { share: open / total, text: t.team.linksOpen(open), needed: false }
  }
  if (id === 'runbook') {
    const open = runbookKinds(game).length
    return open > 0
      ? {
          share: open / (open + game.runbooks.length),
          text: t.team.runbookGaps(open),
          needed: false,
        }
      : rest(t.team.handleIncidentFirst)
  }
  if (id === 'load-test') {
    const day = (LOAD_TEST_DAYS * quarterSeconds()) / QUARTER_DAYS
    return game.time < game.loadTestUntil && refusal
      ? {
          share: clamp((game.loadTestUntil - game.time) / day),
          text: refusalIn(t, refusal),
          needed: false,
        }
      : rest(t.team.noLoadTest)
  }
  return rest(refusal ? refusalIn(t, refusal) : '')
}

/* One recurring task: what it does, a meter of the wear it repairs, its cost, and its key. */
const recurringRow = (
  id: TaskId,
  name: string,
  notes: ReadonlyArray<Child>,
  wear: Wear,
  cost: Child,
  action: Child,
  h: H<Message>,
): Content =>
  h.li
    .key(id)
    .attr('data-recurring', id)
    .class(
      css({
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 11rem 6.5rem 7.5rem',
        alignItems: 'center',
        columnGap: '4',
        rowGap: '2',
        padding: '3',
        '&:not(:first-child)': { boxShadow: 'inset 0 1px 0 {colors.hairlineSoft}' },
        /* The name and cost share the first line, the meter and key the second. */
        '@media (max-width: 1199px)': {
          gridTemplateColumns: 'minmax(0, 1fr) 7.5rem',
          columnGap: '3',
          '& > :nth-child(2)': { order: '1' },
          '& > :nth-child(3)': { alignSelf: 'start' },
          '& > :nth-child(4)': { order: '2' },
        },
      }),
    )
    .children(
      h.div
        .class(css({ display: 'flex', minWidth: '0', flexDirection: 'column', gap: '1' }))
        .children(itemTitle(name, codeOf('task', id), h), ...notes),
      h.div
        .class(css({ display: 'flex', minWidth: '0', flexDirection: 'column', gap: '1.5' }))
        .children(
          h.span.class(wear.needed ? NOTE_WARN : NOTE).children(wear.text),
          h.div
            .attr('aria-hidden', 'true')
            .class(
              css({
                height: '1',
                overflow: 'hidden',
                borderRadius: 'full',
                backgroundColor: 'color-mix(in oklab, var(--foreground) 10%, transparent)',
              }),
            )
            .children(
              h.div.style({ width: `${wear.share * 100}%` }).class(
                cx(
                  css({
                    height: '100%',
                    borderRadius: 'full',
                    transitionProperty: 'width',
                    transitionDuration: 'normal',
                    transitionTimingFunction: 'out',
                  }),
                  wear.needed
                    ? css({ backgroundColor: 'warn' })
                    : css({ backgroundColor: 'mutedForeground' }),
                ),
              ),
            ),
        ),
      h.div.class(css({ textAlign: 'right' })).children(cost),
      h.div.class(css({ display: 'flex' })).children(action),
    )

const engineeringShelf = (
  model: Model,
  plan: Plan,
  tasks: ReadonlyArray<TaskId>,
  h: H<Message>,
): Readonly<{ needed: number; children: ReadonlyArray<Child> }> => {
  const t = copy(h)
  const game = model.board.game
  const service = serviceOf(game)
  const isDone = (id: TaskId) => service.fixes.some((fix) => fix === id)
  const urgent = tasks.filter(incidentTask)
  const recurring = tasks
    .filter(recurs)
    .map((id) => ({ id, wear: wearOf(t, game, id), text: t.catalog.tasks[id] }))
  const fixes = tasks.filter((id) => !incidentTask(id) && !recurs(id))
  const done = fixes.filter(isDone)
  const refusalOf = (id: TaskId) => (plan.items.has(id) ? null : taskRefusal(game, id))
  const left = fixes.filter((id) => !isDone(id))
  const order = (id: TaskId) => (plan.building.has(id) ? 0 : (plan.line.get(id) ?? Infinity))
  const ready = left
    .filter((id) => refusalOf(id) === null)
    .toSorted((a, b) => order(a) - order(b) || TASKS[a].dh - TASKS[b].dh)
  const blocked = left.filter((id) => refusalOf(id) !== null)
  const cost = (id: TaskId) => costCell(t, plan, id, TASKS[id].dh, h)
  const key = (id: TaskId) => shelfAction(t, plan, id, t.team.queue, Message.TaskQueued({ id }), h)
  const row = (id: TaskId) => {
    const incident = activeIncident(game)?.kind
    return featureCard(
      id,
      codeOf('task', id),
      t.catalog.tasks[id].name,
      [
        h.span.class(NOTE).children(t.catalog.tasks[id].effect),
        incident && TASKS[id].ends.includes(incident)
          ? h.span.class(NOTE_WARN).children(t.team.incidentOn(t.catalog.incidents[incident].name))
          : undefined,
      ],
      cost(id),
      key(id),
      plan.items.has(id),
      h,
    )
  }
  return {
    needed: urgent.length + recurring.filter(({ wear }) => wear.needed).length,
    children: [
      urgent.length > 0 ? h.p.key('needed').class(SUBHEAD).children(t.team.neededNow) : undefined,
      urgent.length > 0
        ? h.ul
            .key('needed-shelf')
            .class(FEATURE_GRID)
            .children(...urgent.map(row))
        : undefined,
      recurring.length > 0
        ? h.p.key('recurring').class(SUBHEAD).children(t.team.recurring)
        : undefined,
      recurring.length > 0
        ? h.ul
            .key('recurring-shelf')
            .class(
              css({
                margin: '0',
                padding: '0',
                listStyle: 'none',
                borderRadius: 'xl',
                layerStyle: 'raised',
                boxShadow: 'raised',
              }),
            )
            .children(
              ...recurring.map(({ id, wear, text }) => {
                const picks = id === 'runbook' && runbookKinds(game).length > 0
                const open = id === 'runbook' ? picks : refusalOf(id) === null
                return recurringRow(
                  id,
                  text.name,
                  [
                    h.span
                      .class(NOTE)
                      .children(
                        id === 'runbook' && game.runbooks.length > 0
                          ? t.team.runbooksWritten(text.effect, game.runbooks.length)
                          : text.effect,
                      ),
                    picks ? runbookPicker(game, h) : undefined,
                  ],
                  wear,
                  open ? cost(id) : undefined,
                  open
                    ? id === 'runbook'
                      ? undefined
                      : key(id)
                    : h.span
                        .class(
                          css({
                            display: 'grid',
                            flex: '1',
                            height: '8',
                            placeItems: 'center end',
                            paddingInline: '3',
                            color: 'mutedForeground',
                          }),
                        )
                        .children(
                          id === 'runbook'
                            ? undefined
                            : icon(
                                h,
                                id === 'load-test' ? Hourglass : Check,
                                css({ width: '3.5', height: '3.5' }),
                              ),
                        ),
                  h,
                )
              }),
            )
        : undefined,
      fixes.length > 0
        ? h.p
            .key('one-time')
            .class(cx(SUBHEAD, css({ display: 'flex', gap: '2' })))
            .children(
              t.team.oneTime,
              h.span.class(FIGURE).children(`${done.length}/${fixes.length}`),
            )
        : undefined,
      ready.length > 0
        ? h.ul
            .key('one-time-shelf')
            .class(FEATURE_GRID)
            .children(...ready.map(row))
        : undefined,
      blocked.length > 0
        ? h.div
            .key('blocked-lines')
            .class(FEATURE_GRID)
            .children(
              ...blocked.map((id) => {
                const refusal = refusalOf(id)
                return shelfLine(
                  `blocked-${id}`,
                  Minus,
                  t.catalog.tasks[id].name,
                  refusal ? refusalIn(t, refusal) : null,
                  h,
                )
              }),
            )
        : undefined,
      done.length > 0
        ? shelfLine(
            'done',
            Check,
            t.team.doneList(done.map((id) => t.catalog.tasks[id].name).join(', ')),
            null,
            h,
          )
        : undefined,
    ],
  }
}

const runbookPicker = (game: Game, h: H<Message>): Content => {
  const t = copy(h)

  const kinds = runbookKinds(game)
  return h.div
    .class(
      css({
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1',
      }),
    )
    .children(
      ...kinds.map((kind) => {
        const refusal = runbookRefusal(game, kind)
        const queued = game.backlog.some(
          (item) => item.kind === 'task' && item.ref === 'runbook' && item.target === kind,
        )
        return h.button
          .key(`runbook-${kind}`)
          .attr('type', 'button')
          .on('click', () => Message.RunbookQueued({ kind }))
          .disabled(refusal !== null)
          .attr(
            'title',
            refusal
              ? refusalIn(t, refusal)
              : t.team.writeRunbookFor(t.catalog.incidents[kind].name),
          )
          .class(
            css({
              display: 'flex',
              height: '6',
              alignItems: 'center',
              gap: '1',
              borderRadius: 'md',
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: 'hairline',
              paddingInline: '1.5',
              fontSize: 'type.11',
              fontWeight: 'medium',
              color: 'mutedForeground',
              transitionProperty:
                'color, background-color, border-color, text-decoration-color, fill, stroke',
              transitionDuration: 'fast',
              transitionTimingFunction: 'out',
              _hover: {
                color: 'foreground',
              },
              _disabled: {
                opacity: 0.5,
              },
            }),
          )
          .children(
            icon(
              h,
              queued ? Hourglass : Plus,
              css({
                width: '3',
                height: '3',
              }),
            ),
            h.span
              .class(
                css({
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }),
              )
              .children(t.catalog.incidents[kind].name),
          )
      }),
    )
}

const work = (model: Model, h: H<Message>): Content => {
  const t = copy(h)

  const game = model.board.game
  const queuedTask = (id: TaskId) => game.backlog.some((item) => item.ref === id)
  /* A condition task shows only while its condition holds: its incident is on, or the Company
     serves its kind. */
  const incident = activeIncident(game)?.kind
  const tasks = TASK_IDS.filter((id) => {
    const def = localized(TASKS[id], t.catalog.tasks[id])
    if (def.ends.length > 0 && !(incident && def.ends.includes(incident)) && !queuedTask(id))
      return false
    if (def.kind !== null && (mixOf(game)[def.kind] ?? 0) <= 0) return false
    return !def.internal && (def.research === null || has(game, def.research))
  })
  const features = FEATURE_IDS.filter((id) => FEATURES[id].era <= game.stage + 1)
  const live = features.filter((id) => isFeatureLive(game, id)).length
  const plan = planOf(game, devHoursRate(game, ledgerOf(model)))
  const engineering = tasks.length > 0 && shown(model, 'engineering')
  const eng = engineering ? engineeringShelf(model, plan, tasks, h) : null
  return h.div
    .class(
      cx(
        css({
          display: 'flex',
          minHeight: '0',
          flexDirection: 'column',
          gap: '3',
          padding: '4',
        }),
        SCROLL,
      ),
    )
    .children(
      ...migrationCards(game, h),
      heading(
        t.team.board,
        h.div
          .class(
            css({
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: '2',
            }),
          )
          .children(...(has(game, 'chaos-engineering') ? [chaos(model, h)] : [])),
        h,
      ),
      board(model, h),
      heading(
        t.team.features,
        h.span
          .class(
            cx(
              FIGURE,
              css({
                fontSize: 'type.11',
                color: 'mutedForeground',
              }),
            ),
          )
          .children(t.team.live2(live, features.length)),
        h,
      ),
      game.services.length > 1
        ? h.select
            .attr('aria-label', t.team.buildIn)
            .on('change', ({ value }) =>
              Message.TeamChanged({
                message: TeamMessage.BuildInChosen({ serviceId: value === '' ? null : value }),
              }),
            )
            .class(SERVICE_SELECT)
            .children(
              ...game.services.map((service, index) => {
                const value = index === 0 ? '' : service.id
                return h.option
                  .attr('value', value)
                  .selected((model.board.team.service.buildIn ?? '') === value)
                  .children(t.team.buildInService(serviceName(t, service)))
              }),
            )
        : undefined,
      belt(t, game, plan, h),
      h.div
        .class(css({ display: 'flex', flexDirection: 'column', gap: '1' }))
        .children(...featureShelf(model, plan, h)),
      eng
        ? h.div
            .class(
              cx(
                /* The glow rings this box, so the box reaches past the cards by its padding. */
                css({
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2',
                  margin: '-2',
                  padding: '2',
                  borderRadius: '2xl',
                }),
                'enter-pop',
                glowing(model, 'engineering') && 'cue-glow',
              ),
            )
            .children(
              heading(
                t.team.engineering,
                eng.needed > 0
                  ? h.span
                      .class(css({ fontSize: 'type.11', color: 'warn' }))
                      .children(t.team.needed(eng.needed))
                  : undefined,
                h,
              ),
              ...eng.children,
            )
        : undefined,
    )
}

/* Below this size the two columns do not fit side by side, so tabs show one at a time. */
const ONE_PANE = '@media (max-width: 859px), (max-height: 499px)'

/* The work sits in a rounded frame, as the board does. The dialog's title and its left column are
   one surface around it, so no line splits the two columns. */
const WORK_FRAME = css({
  position: 'relative',
  display: 'flex',
  minWidth: '0',
  minHeight: '0',
  flexDirection: 'column',
  overflow: 'hidden',
  marginRight: 'var(--frame-inset)',
  marginBottom: 'var(--frame-inset)',
  borderRadius: 'var(--frame-radius)',
  backgroundColor: 'canvas',
  /* The outline sits over the work, so a card that scrolls past does not cover it. */
  _after: {
    content: '""',
    position: 'absolute',
    inset: '0',
    zIndex: '20',
    pointerEvents: 'none',
    borderRadius: 'inherit',
    boxShadow: 'inset var(--frame-outline)',
  },
  [ONE_PANE]: { marginLeft: 'var(--frame-inset)' },
  _compact: {
    margin: '0 !important',
    borderRadius: '0',
    _after: { display: 'none' },
  },
})

const paneTab = (model: Model, pane: TeamPane, label: string, h: H<Message>): Content => {
  const on = model.board.team.pane === pane
  /* A cue inside the hidden work rings its tab instead. */
  const cue = pane === 'work' && !on && glowing(model, 'engineering')
  return h.button
    .key(pane)
    .attr('type', 'button')
    .attr('data-pane-tab', pane)
    .attr('aria-pressed', on ? 'true' : 'false')
    .on('click', () => Message.TeamChanged({ message: TeamMessage.PanePicked({ pane }) }))
    .class(
      cx(
        css({
          position: 'relative',
          height: '7',
          borderRadius: 'full',
          paddingInline: '3.5',
          fontSize: 'type.14',
          fontWeight: 'medium',
          whiteSpace: 'nowrap',
          /* A finger needs more height than the tab draws. */
          _after: { content: '""', position: 'absolute', insetInline: '0', insetBlock: '-8px' },
        }),
        on
          ? css({ layerStyle: 'raised', boxShadow: 'raised', color: 'foreground' })
          : css({ color: 'mutedForeground', _hover: { color: 'foreground' } }),
        cue && 'cue-glow',
      ),
    )
    .children(label)
}

export const teamPanel = (h: H<Message>, model: Model): View.Content<Message> | undefined => {
  if (model.panel !== 'team') return undefined
  const t = copy(h)

  const game = model.board.game
  const rate = devHoursRate(game, ledgerOf(model))
  const payroll = payrollOf(game)
  return shell(
    h,
    t,
    t.team.team,
    [
      payroll > 0
        ? h.span
            .class(
              cx(
                FIGURE,
                css({
                  fontSize: 'type.12',
                  whiteSpace: 'nowrap',
                  color: 'mutedForeground',
                  _compact: {
                    display: 'none',
                  },
                }),
              ),
            )
            .children(t.team.sPayroll(money(payroll)))
        : undefined,
      h.span
        .class(
          cx(
            FIGURE,
            css({
              display: 'flex',
              alignItems: 'baseline',
              gap: '1.5',
              borderRadius: 'full',
              backgroundColor: 'well',
              paddingInline: '3',
              paddingBlock: '1',
              [ONE_PANE]: { paddingBlock: '1.5' },
              fontSize: 'type.15',
              whiteSpace: 'nowrap',
              boxShadow: 'well',
            }),
          ),
        )
        .children(
          dh(t, game.devHours),
          h.span
            .class(
              css({
                fontSize: 'type.11',
                color: 'ok',
                /* A phone has no room for it beside the tabs, and each team shows its own rate. */
                '@media (max-width: 419px)': { display: 'none' },
              }),
            )
            .children(t.team.min(perMinute(rate))),
        ),
    ],
    [
      h.div
        .key('body')
        .attr('data-pane', model.board.team.pane)
        .class(
          css({
            display: 'grid',
            minHeight: '0',
            flex: '1 1 0%',
            gridTemplateColumns: '348px minmax(0, 1fr)',
            [ONE_PANE]: {
              gridTemplateColumns: 'minmax(0, 1fr)',
              '&[data-pane="work"] > :first-child, &[data-pane="team"] > :last-child': {
                display: 'none',
              },
            },
            _compact: {
              borderTopWidth: '1px',
              borderTopStyle: 'solid',
              borderColor: 'hairline',
            },
          }),
        )
        .children(floor(model, h), h.div.class(WORK_FRAME).children(work(model, h))),
    ],
    css({
      maxWidth: '1360px',
      height: 'min(820px, 100%)',
      /* The tabs and the close key line up with the frame below them. */
      '@media (min-width: 640px) and (max-width: 859px) and (min-height: 500px)': {
        '& > :first-child': { padding: 'var(--frame-inset)' },
      },
    }),
    h.div.children(
      h.span
        .key('title')
        .class(cx(SHELL_TITLE, css({ [ONE_PANE]: { display: 'none' } })))
        .children(t.team.team),
      h.div
        .key('panes')
        .attr('role', 'group')
        .attr('aria-label', t.team.team)
        .class(
          css({
            display: 'none',
            gap: '0.75',
            padding: '0.75',
            borderRadius: 'full',
            backgroundColor: 'well',
            boxShadow: 'well',
            [ONE_PANE]: { display: 'flex' },
          }),
        )
        .children(paneTab(model, 'work', t.team.work, h), paneTab(model, 'team', t.team.team, h)),
    ),
  )
}
