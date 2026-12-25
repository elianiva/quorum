import { formats } from '@/i18n/format.ts'
import { copy, nodeTitle } from '@/i18n/messages.ts'
import type { H } from 'effect/ui/html/Html'
import { burnOf } from '@quorum/simulation/lookups'
import type { Game, GameNode } from '@quorum/simulation/state'
import { money, rate, percent } from '@quorum/ui/game/format'
import { Message } from '@/game/message.ts'
import { type Content, type Panel, caption, row, section, prose } from './shared.ts'

const streamOf = (game: Game, node: GameNode): GameNode | undefined =>
  game.nodes.find(
    (entry) =>
      entry.type === 'log' &&
      game.links.some((link) => link.from === node.id && link.to === entry.id),
  )

const changes = (game: Game, node: GameNode, h: H<Message>): ReadonlyArray<Content> => {
  const t = copy(h)

  const source = game.nodes.find(
    (entry) =>
      entry.type === 'database' &&
      game.links.some((link) => link.from === entry.id && link.to === node.id),
  )
  const stream = streamOf(game, node)
  return [
    section(
      h,
      t.inspectorCdc.changeStream,
      [
        prose(h, t.inspectorCdc.itReadsEveryWriteOffThe),
        caption(
          h,
          source === undefined || stream === undefined
            ? t.inspectorCdc.linkADatabaseIntoItAnd
            : t.inspectorCdc.readingPublishingTo(
                nodeTitle(t, game, source),
                nodeTitle(t, game, stream),
              ),
        ),
        prose(h, t.inspectorCdc.itAddsLagAConsumerReads),
        caption(h, t.inspectorCdc.notBuiltTheDualWriteInconsistency),
      ],
      true,
    ),
  ]
}

export const cdcPanel: Panel = {
  stats: ({ game, node, ledger, own, h }) => {
    const t = copy(h)

    const stream = streamOf(game, node)
    const backlog = stream?.depth ?? 0
    const read = stream ? (ledger.nodes[stream.id]?.out.task ?? 0) : 0
    const behind = read > 0 ? backlog / read : 0
    return [
      row(h, t.inspectorCdc.changes, t.units.perSecond(rate(own.inbound)), 'plain'),
      row(
        h,
        t.inspectorCdc.load,
        own.inbound > 0
          ? t.inspectorCdc.ofS(percent(Math.min(own.utilization, 9.99)), rate(own.capacity))
          : t.inspectorCdc.idle,
        own.utilization >= 0.9 ? 'danger' : own.utilization >= 0.7 ? 'warn' : 'plain',
      ),
      row(
        h,
        t.inspectorCdc.lag,
        stream
          ? backlog < 1
            ? t.inspectorCdc.caughtUp
            : t.inspectorCdc.sBehind(Math.round(behind))
          : t.inspectorCdc.noStream,
        stream === undefined ? 'warn' : behind > stream.retain ? 'danger' : 'plain',
      ),
      row(h, t.inspectorCdc.published, t.units.perSecond(rate(own.out.task ?? 0)), 'plain'),
      row(h, t.inspectorCdc.latency, formats(t).ms(own.latency), 'plain'),
      row(h, t.inspectorCdc.burn, t.units.perSecond(money(burnOf(game, node))), 'plain'),
    ]
  },
  body: ({ game, node, h }) => [...changes(game, node, h)],
}
