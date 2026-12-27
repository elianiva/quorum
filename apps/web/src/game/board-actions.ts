import * as Simulation from '@quorum/simulation/actions'
import * as RunwayActions from '@quorum/simulation/runway'
import * as WorkActions from '@quorum/simulation/work'
import * as MirrorActions from '@quorum/simulation/mirror'
import { planOf, type Intent } from '@quorum/simulation/room'

const plans = new WeakMap<object, Intent>()

export const planIn = (value: unknown): Intent | null =>
  typeof value === 'object' && value !== null ? (plans.get(value) ?? null) : null

const planned = <T extends object>(module: T): T => {
  const base = { ...module } as Record<string, unknown>
  const calls = new Map<string, unknown>()
  return new Proxy(base, {
    get(target, named) {
      const value = target[named as string]
      if (typeof named !== 'string' || typeof value !== 'function') return value
      const known = calls.get(named)
      if (known !== undefined) return known
      const call = (...args: ReadonlyArray<unknown>) => {
        const outcome = (value as (...params: ReadonlyArray<unknown>) => unknown)(...args)
        if (typeof outcome === 'object' && outcome !== null) {
          /* Every move a Seat may make takes the Game first, and an Intent leaves it out. */
          const plan = planOf(named, args.slice(1))
          if (plan !== null) plans.set(outcome, plan)
        }
        return outcome
      }
      calls.set(named, call)
      return call
    },
  }) as T
}

export const Actions = planned(Simulation)
export const Work = planned(WorkActions)
export const Mirrors = planned(MirrorActions)
export const Runway = planned(RunwayActions)
