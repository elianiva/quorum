import { SIM_VERSION } from '@quorum/simulation/version'
import type { Model } from './model.ts'

/** The Model a game Message arrived at, and that Message. */
export type CrashContext = Readonly<{ model: Model; message: Readonly<{ _tag: string }> }>

export const crashTagsOf = ({ model, message }: CrashContext): Record<string, string | number> => ({
  message: message._tag,
  route: model.route._tag,
  session: model.board.session._tag,
  era: model.board.game.stage,
  sim_version: SIM_VERSION,
})
