import { Machine } from '@typeonce/effect-machine'
import { Effect } from 'effect'

export const snapshotOf = (state: Readonly<{ _tag: string }>): unknown => ({
  path: '',
  value: undefined,
  state: { path: state._tag, value: state },
})

/** Whether a decoded state has the tag. A schema's own `guards` parse the whole value on every
    call, and the Step asks this of every Node, Link, and Feature. */
export const hasTag =
  <Tag extends string>(tag: Tag) =>
  <State extends Readonly<{ _tag: string }>>(
    state: State,
  ): state is Extract<State, Readonly<{ _tag: Tag }>> =>
    state._tag === tag

export const planState = <State extends Readonly<{ _tag: string }>>(
  machine: unknown,
  state: State,
  event: unknown,
): State => {
  const plan = Effect.runSync(
    Machine.plan(machine as never, snapshotOf(state) as never, event as never),
  )
  const transitions = plan.microsteps as ReadonlyArray<{ transitions: ReadonlyArray<unknown> }>
  if (transitions.every((step) => step.transitions.length === 0)) return state
  return (plan.next as unknown as Readonly<{ state: { value: State } }>).state.value
}

export const initialState = <State>(machine: unknown): State => {
  const plan = Effect.runSync(Machine.planInitial(machine as never))
  return (plan.state as unknown as Readonly<{ state: { value: State } }>).state.value
}
