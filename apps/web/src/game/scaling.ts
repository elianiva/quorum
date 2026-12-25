import type { AutoscalerView, ScaleState } from '@quorum/simulation/scaling'
import type { ScaleSignal } from '@quorum/simulation/state'
import type { Messages } from '@/i18n/messages.ts'
import { percent } from '@quorum/ui/game/format'

export const signalLabelOf = (t: Messages, signal: ScaleSignal): string =>
  signal === 'cpu'
    ? t.inspectorAutoscaler.cpu
    : signal === 'load'
      ? t.inspectorAutoscaler.load
      : signal === 'rps'
        ? t.inspectorAutoscaler.requests
        : t.inspectorAutoscaler.queueDepth

export const hintOf = (t: Messages, signal: ScaleSignal): string =>
  signal === 'cpu'
    ? t.inspectorAutoscaler.hintCpu
    : signal === 'load'
      ? t.inspectorAutoscaler.hintLoad
      : signal === 'rps'
        ? t.inspectorAutoscaler.hintRequests
        : t.inspectorAutoscaler.hintQueue

export const readingOf = (
  t: Messages,
  state: Pick<ScaleState, 'signal' | 'reading' | 'target'>,
): string =>
  t.inspectorAutoscaler.readingTarget(
    signalLabelOf(t, state.signal),
    percent(state.reading),
    percent(state.target),
  )

const scalingOf = (
  t: Messages,
  { phase, wanted, copies, cooldown }: AutoscalerView | ScaleState,
): string | null =>
  phase === 'up'
    ? cooldown > 0
      ? t.inspectorAutoscaler.addCopies(wanted - copies, Math.ceil(cooldown))
      : t.inspectorAutoscaler.addNow(wanted - copies)
    : phase === 'down'
      ? cooldown > 0
        ? t.inspectorAutoscaler.removeCopies(1, Math.ceil(cooldown))
        : t.inspectorAutoscaler.removeNow(1)
      : null

export const nextOf = (t: Messages, state: ScaleState): string => {
  if (state.phase === 'booting') return t.inspectorAutoscaler.readyIn(Math.ceil(state.readyIn))
  const scaling = scalingOf(t, state)
  if (scaling !== null) return scaling
  if (state.phase === 'paused') return t.inspectorAutoscaler.paused
  if (state.atLimit === 'max') return t.inspectorAutoscaler.atMax
  if (state.atLimit === 'min') return t.inspectorAutoscaler.atMin
  return t.inspectorAutoscaler.holding
}

export const viewNextOf = (t: Messages, view: AutoscalerView): string => {
  if (view.members.length === 0) return '—'
  if (view.phase === 'paused') return t.inspectorAutoscaler.paused
  if (view.phase === 'booting') return t.inspectorAutoscaler.scalingTo(view.wanted)
  const scaling = scalingOf(t, view)
  if (scaling !== null) return scaling
  if (view.members.some((member) => member.atLimit === 'max')) return t.inspectorAutoscaler.atMax
  return view.members.every((member) => member.atLimit === 'min')
    ? t.inspectorAutoscaler.atMin
    : t.inspectorAutoscaler.holding
}

export const toneOf = (
  state: Pick<ScaleState, 'reading' | 'target'>,
): 'danger' | 'warn' | 'plain' =>
  state.reading >= 1.2 ? 'danger' : state.reading >= state.target ? 'warn' : 'plain'

export const copiesOf = (t: Messages, state: Pick<ScaleState, 'copies' | 'booting'>): string =>
  state.booting > 0
    ? t.inspectorAutoscaler.copiesBooting(state.copies, state.booting)
    : t.inspectorAutoscaler.copiesNow(state.copies)
