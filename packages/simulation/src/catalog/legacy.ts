export {
  EXIT_IDS,
  EXITS,
  STREAK_BONUS,
  STREAK_BONUS_CAP,
  PERK_IDS,
  POLICY_LEVEL,
  AUTOPILOT_PAYROLL,
  AUTOPILOT_HIRES,
  AUTOPILOT_LOAD,
  DILATION_SPEEDS,
} from '../generated/legacy.ts'
import type { PerkId } from '../generated/ids.ts'
import type { PerkDef } from '../generated/types.ts'

export type { ExitId } from '../generated/legacy.ts'
export type { PerkId } from '../generated/ids.ts'
export type { ExitDef, PerkDef } from '../generated/types.ts'

const geometric = (first: number, levels: number, factor: number): ReadonlyArray<number> => {
  const costs: Array<number> = []
  let cost = first
  for (let level = 0; level < levels; level += 1) {
    costs.push(cost)
    cost *= factor
  }
  return costs
}

const shopPrice = (costs: ReadonlyArray<number>): ReadonlyArray<number> =>
  costs.map((cost) => Math.round(cost * 1.125))

export const PERKS: Record<PerkId, PerkDef> = {
  'angel-network': {
    id: 'angel-network',
    name: 'Angel network',
    costs: shopPrice(geometric(2, 5, 2)),
    effect: 'Starting Cash ×2',
  },
  'alumni-network': {
    id: 'alumni-network',
    name: 'Alumni network',
    costs: shopPrice(geometric(3, 5, 2)),
    effect: '+1 engineer at Pre-seed',
  },
  'institutional-knowledge': {
    id: 'institutional-knowledge',
    name: 'Institutional knowledge',
    costs: shopPrice(Array.from({ length: 10 }, () => 5)),
    effect: 'Keep 1 research through an Exit',
  },
  'pattern-recognition': {
    id: 'pattern-recognition',
    name: 'Pattern recognition',
    costs: shopPrice(geometric(4, 5, 2)),
    effect: 'Insight +20%',
  },
  'founders-reputation': {
    id: 'founders-reputation',
    name: 'Founder’s reputation',
    costs: shopPrice(geometric(4, 5, 2)),
    effect: 'User growth +10%',
  },
  'better-terms': {
    id: 'better-terms',
    name: 'Better terms',
    costs: shopPrice(geometric(6, 5, 2)),
    effect: 'Dilution per round −2 points',
  },
  'night-shift': {
    id: 'night-shift',
    name: 'Night shift',
    costs: shopPrice(geometric(5, 3, 3)),
    effect: 'Dev Hours +10%',
  },
  'time-dilation': {
    id: 'time-dilation',
    name: 'Time dilation',
    costs: shopPrice([20, 80]),
    effect: 'Unlocks 20×, then 40× speed',
  },
  'war-stories': {
    id: 'war-stories',
    name: 'War stories',
    costs: shopPrice(geometric(8, 3, 3)),
    effect: 'Open action items raise odds half as much',
  },
  'head-start': {
    id: 'head-start',
    name: 'Head start',
    costs: shopPrice([25, 75, 225]),
    effect: 'Start in Pre-seed, then Seed, then Series A',
  },
  autopilot: {
    id: 'autopilot',
    name: 'Autopilot',
    costs: shopPrice(geometric(10, 3, 3)),
    effect: 'Policies: queue the cheapest Study, hire, keep App Servers cool',
  },
}
