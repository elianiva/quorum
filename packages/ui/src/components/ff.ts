import { money, percent } from '../game/format.ts'
import { burnOf } from '@quorum/simulation/lookups'
import { rolloutOf } from '@quorum/simulation/features'
import { badDeployShare } from '@quorum/simulation/team'
import { type ComponentView } from './shared.ts'

export const ff: ComponentView = {
  rows: ({ game, node }) => {
    const service = game.services[0]
    const batch = service?.lastDeploy ?? []
    const rolled = batch.filter((feature) => rolloutOf(game, feature) < 1)
    return [
      {
        glyph: 'policy',
        name: 'Flags',
        value: `${rolled.length} of ${batch.length}`,
        tone: rolled.length > 0 ? 'ok' : 'plain',
      },
      {
        glyph: 'apdex',
        name: 'Blast',
        value: `up to ${percent(badDeployShare(game))}`,
        tone: badDeployShare(game) <= 0.1 ? 'ok' : badDeployShare(game) >= 0.4 ? 'warn' : 'plain',
      },
      { glyph: 'cost', name: 'Cost', value: `${money(burnOf(game, node))}/s` },
    ]
  },
}
