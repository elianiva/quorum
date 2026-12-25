import type { View } from 'effect/ui'
import type { H } from 'effect/ui/html/Html'
import { css, cx } from '@quorum/styled-system/css'
import type { BurnLines } from '@quorum/simulation/ledger'
import { REQUEST_KINDS } from '@quorum/simulation/catalog'
import { has } from '@quorum/simulation/lookups'
import { goToMarketOpen } from '@quorum/simulation/features'
import { money } from '@quorum/ui/game/format'
import { copy, speak, type Messages } from '@/i18n/messages.ts'
import { Message } from '@/game/message.ts'
import { ledgerOf, type Model } from '@/game/model.ts'
import { FIGURE, WELL } from '@quorum/ui/game/bits'
import { shell } from './shell.ts'

/* The view content and children these helpers pass around. */
type Content = View.Content<Message>

type Line = Readonly<{ key: keyof BurnLines; label: string; note: string }>

const linesOf = (t: Messages): ReadonlyArray<Line> => [
  { key: 'compute', label: t.cost.compute, note: t.cost.notes.compute },
  { key: 'data', label: t.cost.data, note: t.cost.notes.data },
  { key: 'storage', label: t.cost.storage, note: t.cost.notes.storage },
  { key: 'egress', label: t.cost.egress, note: t.cost.notes.egress },
  { key: 'thirdParty', label: t.cost.thirdParties, note: t.cost.notes.thirdParty },
  {
    key: 'requests',
    label: t.cost.requests,
    note: t.cost.notes.requests,
  },
  { key: 'observability', label: t.cost.observability, note: t.cost.notes.observability },
  { key: 'salaries', label: t.cost.salaries, note: t.cost.notes.salaries },
  { key: 'goToMarket', label: t.cost.goToMarket, note: t.cost.notes.goToMarket },
]

const row = (h: H<Message>, line: Line, value: number, total: number): Content => {
  const t = copy(h)
  return h.div
    .class(
      css({
        display: 'grid',
        gridTemplateColumns: '1fr auto 64px',
        alignItems: 'baseline',
        gap: '4',
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
        borderColor: 'border',
        paddingBlock: '2',
        '&:last-child': {
          borderBottomWidth: '0px',
        },
      }),
    )
    .children(
      h.div.class(css({ minWidth: '0' })).children(
        h.div
          .class(
            css({
              fontSize: 'type.13-5',
              color: 'foreground',
            }),
          )
          .children(line.label),
        h.div
          .class(
            css({
              fontSize: 'type.12',
              lineHeight: 'snug',
              color: 'mutedForeground',
            }),
          )
          .children(line.note),
      ),
      h.span
        .class(
          cx(
            FIGURE,
            css({
              fontSize: 'type.13-5',
              color: 'foreground',
            }),
          ),
        )
        .children(t.units.perSecond(money(value))),
      h.span
        .class(
          cx(
            FIGURE,
            css({
              textAlign: 'right',
              fontSize: 'type.12',
              color: 'mutedForeground',
            }),
          ),
        )
        .children(total > 0 ? `${Math.round((value / total) * 100)}%` : '—'),
    )
}

const spendRow = (h: H<Message>, chosen: number): Content => {
  const t = copy(h)
  const steps = [t.cost.lean, t.cost.standard, t.cost.aggressive]
  return h.div
    .class(
      css({
        display: 'flex',
        alignItems: 'center',
        gap: '1',
        marginInline: '5',
        marginBottom: '3',
      }),
    )
    .children(
      h.span
        .class(
          css({
            marginRight: 'auto',
            fontSize: 'type.13-5',
            color: 'foreground',
          }),
        )
        .children(t.cost.goToMarketSpend),
      ...steps.map((label, step) =>
        h.button
          .key(label)
          .attr('type', 'button')
          .attr('aria-pressed', step === chosen ? 'true' : 'false')
          .on('click', () => Message.GoToMarketChosen({ step }))
          .class(
            cx(
              css({
                height: '7',
                borderRadius: 'md',
                paddingInline: '2.5',
                fontSize: 'type.12-5',
              }),
              step === chosen
                ? css({
                    backgroundColor: 'foreground',
                    color: 'background',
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
          .children(label),
      ),
    )
}

const figureRow = (h: H<Message>, label: string, value: string): Content =>
  h.div
    .class(
      css({
        display: 'flex',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: '4',
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
        borderColor: 'border',
        paddingBlock: '1.5',
        '&:last-child': {
          borderBottomWidth: '0px',
        },
      }),
    )
    .children(
      h.span
        .class(
          css({
            fontSize: 'type.12-5',
            color: 'foreground',
          }),
        )
        .children(label),
      h.span
        .class(
          cx(
            FIGURE,
            css({
              fontSize: 'type.12-5',
              color: 'mutedForeground',
            }),
          ),
        )
        .children(value),
    )

export const costPanel = (h: H<Message>, model: Model): View.Input<Message> => {
  if (model.panel !== 'cost') return undefined
  const localized = speak(model.prefs.locale, h)
  const t = copy(localized)

  const game = model.board.game
  const ledger = ledgerOf(model)
  const lines = ledger.burnLines
  const total = ledger.burn
  const revenue = ledger.revenue
  const margin = revenue > 0 ? (revenue - total) / revenue : null
  const unitEconomics = has(game, 'unit-economics')
    ? REQUEST_KINDS.filter((kind) => (ledger.costPerKind[kind] ?? 0) > 0)
    : []
  const costAllocation = has(game, 'cost-allocation')
    ? (Object.entries(ledger.costPerService) as ReadonlyArray<[string, number]>).filter(
        ([, cost]) => cost > 0,
      )
    : []
  return shell(
    localized,
    t,
    t.cost.cloudBill,
    [],
    [
      localized.div
        .class(
          css({
            display: 'flex',
            alignItems: 'baseline',
            gap: '6',
            paddingInline: '5',
            paddingBottom: '2',
          }),
        )
        .children(
          localized.div
            .class(
              css({
                display: 'flex',
                flexDirection: 'column',
              }),
            )
            .children(
              localized.span
                .class(
                  cx(
                    FIGURE,
                    css({
                      fontSize: 'type.20',
                      lineHeight: 'none',
                      fontWeight: 'medium',
                    }),
                  ),
                )
                .children(t.units.perSecond(money(total))),
              localized.span
                .class(
                  css({
                    fontSize: 'type.12',
                    color: 'mutedForeground',
                  }),
                )
                .children(t.cost.burn),
            ),
          localized.div
            .class(
              css({
                display: 'flex',
                flexDirection: 'column',
              }),
            )
            .children(
              localized.span
                .class(
                  cx(
                    FIGURE,
                    css({
                      fontSize: 'type.20',
                      lineHeight: 'none',
                      fontWeight: 'medium',
                    }),
                  ),
                )
                .children(t.units.perSecond(money(revenue))),
              localized.span
                .class(
                  css({
                    fontSize: 'type.12',
                    color: 'mutedForeground',
                  }),
                )
                .children(t.cost.revenue),
            ),
          localized.div
            .class(
              css({
                display: 'flex',
                flexDirection: 'column',
              }),
            )
            .children(
              localized.span
                .class(
                  cx(
                    FIGURE,
                    css({
                      fontSize: 'type.20',
                      lineHeight: 'none',
                      fontWeight: 'medium',
                    }),
                  ),
                )
                .children(margin === null ? '—' : `${Math.round(margin * 100)}%`),
              localized.span
                .class(
                  css({
                    fontSize: 'type.12',
                    color: 'mutedForeground',
                  }),
                )
                .children(t.cost.margin),
            ),
        ),
      ...(goToMarketOpen(game) ? [spendRow(localized, game.goToMarket)] : []),
      localized.div
        .class(
          cx(
            WELL,
            css({
              marginInline: '5',
              marginBottom: '4',
              paddingInline: '4',
              paddingBlock: '2',
            }),
          ),
        )
        .children(...linesOf(t).map((line) => row(localized, line, lines[line.key], total))),
      ...(unitEconomics.length > 0
        ? [
            localized.div
              .class(
                css({
                  paddingInline: '5',
                  paddingBottom: '1',
                  fontSize: 'type.12',
                  color: 'mutedForeground',
                }),
              )
              .children('Unit economics · cost per served request'),
            localized.div
              .class(
                cx(
                  WELL,
                  css({
                    marginInline: '5',
                    marginBottom: '4',
                    paddingInline: '4',
                    paddingBlock: '2',
                  }),
                ),
              )
              .children(
                ...unitEconomics.map((kind) =>
                  figureRow(
                    localized,
                    t.catalog.kinds[kind].label,
                    `${money(ledger.costPerKind[kind] ?? 0)}/req`,
                  ),
                ),
              ),
          ]
        : []),
      ...(costAllocation.length > 0
        ? [
            localized.div
              .class(
                css({
                  paddingInline: '5',
                  paddingBottom: '1',
                  fontSize: 'type.12',
                  color: 'mutedForeground',
                }),
              )
              .children('Cost allocation · by Service'),
            localized.div
              .class(
                cx(
                  WELL,
                  css({
                    marginInline: '5',
                    marginBottom: '4',
                    paddingInline: '4',
                    paddingBlock: '2',
                  }),
                ),
              )
              .children(
                ...costAllocation.map(([id, cost]) => {
                  const service = game.services.find((entry) => entry.id === id)
                  const team = game.teams.find((entry) => entry.id === service?.owner)
                  return figureRow(
                    localized,
                    `${service?.name ?? id} (${team?.name ?? 'core'})`,
                    t.units.perSecond(money(cost)),
                  )
                }),
              ),
          ]
        : []),
      localized.p
        .class(
          css({
            paddingInline: '5',
            paddingBottom: '4',
            fontSize: 'type.12-5',
            lineHeight: 'snug',
            color: 'mutedForeground',
          }),
        )
        .children(t.cost.billExplainer),
    ],
    css({ maxWidth: '560px' }),
  )
}
