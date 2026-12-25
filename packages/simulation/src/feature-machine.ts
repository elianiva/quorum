import { Machine } from '@typeonce/effect-machine'
import { Schema } from 'effect'
import { hasTag, planState } from './machine.ts'

export const LiftSample = Schema.Struct({
  exposed: Schema.Finite,
  holdout: Schema.Finite,
  step: Schema.Finite,
})
export type LiftSample = typeof LiftSample.Type

export const FeaturePhase = Schema.TaggedUnion({
  Awaiting: {},
  Live: {
    rollout: Schema.Finite,
    target: Schema.optional(Schema.Finite),
    adoption: Schema.Finite,
    lift: Schema.NullOr(LiftSample),
    /** When its code last shipped. */
    since: Schema.optional(Schema.Finite),
    /** The outcome of a finished iteration that waits for a deploy. */
    waiting: Schema.optional(Schema.Finite),
    /** What the last shipped iteration replaced, so a rollback can put it back. */
    undo: Schema.optional(Schema.Struct({ outcome: Schema.Finite, roll: Schema.Finite })),
  },
})
export type FeaturePhase = typeof FeaturePhase.Type

export const FeatureEvent = Schema.TaggedUnion({
  Built: {},
  Deployed: { at: Schema.Finite },
  Iterated: { roll: Schema.Finite },
  IterationDeployed: { at: Schema.Finite, outcome: Schema.Finite },
  IterationRolledBack: {},
  RolloutChanged: { share: Schema.Finite },
  Sampled: { lift: LiftSample },
  RolledBack: {},
})
export type FeatureEvent = typeof FeatureEvent.Type

const States = Machine.state({ states: FeaturePhase.cases })
const Events = Machine.eventsFromSchemas(FeatureEvent)

export const featureMachine = Machine.make({ root: States, events: Events }).handle({
  initial: { target: 'Awaiting' },
  states: {
    Awaiting: {
      on: {
        Built: { target: 'Awaiting', data: () => ({ _tag: 'Awaiting' }) },
        Deployed: {
          target: 'Live',
          data: ({ event }) => ({
            _tag: 'Live',
            rollout: 1,
            target: 1,
            adoption: 0,
            lift: null,
            since: event.at,
          }),
        },
      },
    },
    Live: {
      on: {
        RolloutChanged: {
          target: 'Live',
          data: ({ state, event }) => ({ ...state, target: event.share }),
        },
        Sampled: {
          target: 'Live',
          data: ({ state, event }) => ({ ...state, lift: event.lift }),
        },
        Iterated: {
          target: 'Live',
          data: ({ state, event }) => ({
            ...state,
            waiting: Math.max(event.roll, state.waiting ?? event.roll),
          }),
        },
        IterationDeployed: {
          target: 'Live',
          guard: ({ state }) => state.waiting !== undefined,
          data: ({ state, event }) => ({
            ...state,
            lift: null,
            since: event.at,
            waiting: undefined,
            undo: { outcome: event.outcome, roll: state.waiting ?? event.outcome },
          }),
        },
        IterationRolledBack: {
          target: 'Live',
          guard: ({ state }) => state.undo !== undefined,
          data: ({ state }) => ({
            ...state,
            lift: null,
            waiting: Math.max(state.undo?.roll ?? 0, state.waiting ?? state.undo?.roll ?? 0),
            undo: undefined,
          }),
        },
        RolledBack: { target: 'Awaiting', data: () => ({ _tag: 'Awaiting' }) },
      },
    },
  },
})

export const step = (phase: FeaturePhase, event: FeatureEvent): FeaturePhase =>
  planState(featureMachine, phase, event)

export const isLive = hasTag('Live')

export const iterationWaits = (phase: FeaturePhase): boolean =>
  isLive(phase) && phase.waiting !== undefined

export const targetRolloutOf = (phase: FeaturePhase): number =>
  FeaturePhase.match(phase, {
    Awaiting: () => 0,
    Live: ({ rollout, target }) => (target === undefined || target < 0 ? rollout : target),
  })

export const rolloutOf = (phase: FeaturePhase): number =>
  FeaturePhase.match(phase, {
    Awaiting: () => 0,
    Live: ({ rollout }) => rollout,
  })

export const adoptionOf = (phase: FeaturePhase): number =>
  FeaturePhase.match(phase, {
    Awaiting: () => 0,
    Live: ({ adoption }) => adoption,
  })

export const liftOf = (phase: FeaturePhase): LiftSample | null =>
  FeaturePhase.match(phase, {
    Awaiting: () => null,
    Live: ({ lift }) => lift,
  })
