import { fnv } from '@quorum/simulation/hash'
import type { NodeSample } from './node-metrics.ts'
import {
  UPLOAD_MAX_BYTES,
  type Ack,
  type AgentHead,
  type AgentSnapshot,
  type Upload,
} from './snapshot.ts'
import { INBOX_KEPT, NODE_SAMPLES_KEPT, SAMPLES_KEPT } from './store.ts'

export type SyncState = Readonly<{
  epoch: string
  rev: number
  acked: Ack | null
  headJson: string | null
}>

const hashOf = (value: unknown): string => fnv(JSON.stringify(value)).toString(16).padStart(8, '0')

const bytesOf = (value: unknown): number => new TextEncoder().encode(JSON.stringify(value)).length

/* The newest items whose JSON fits in `budget` bytes. */
const newestWithin = <T>(items: ReadonlyArray<T>, budget: number): ReadonlyArray<T> => {
  let left = budget
  let kept = 0
  for (const item of items.toReversed()) {
    left -= bytesOf(item) + 1
    if (left < 0) break
    kept += 1
  }
  return items.slice(items.length - kept)
}

export const headOf = (snapshot: AgentSnapshot): AgentHead => ({
  game:
    snapshot.mode === 'challenge' || snapshot.game === null
      ? null
      : { ...snapshot.game, history: [] },
  mode: snapshot.mode,
  screen: snapshot.screen,
  paused: snapshot.paused,
  speed: snapshot.speed,
  bottleneck: snapshot.bottleneck,
  whatIfs: snapshot.whatIfs,
  inboxHash: hashOf(snapshot.inbox),
})

export const uploadOf = (snapshot: AgentSnapshot, state: SyncState): Upload | null => {
  const head = headOf(snapshot)
  const headJson = JSON.stringify(head)
  const seq =
    snapshot.game === null ? (state.acked?.sampleSeq ?? 0) : Math.floor(snapshot.game.time)
  const from = state.acked?.sampleSeq ?? 0
  const nodeTime = state.acked?.nodeTime ?? 0
  const reset = state.acked === null || seq < from

  const count = Math.max(0, seq - from)
  const samples = reset
    ? snapshot.samples.slice(-SAMPLES_KEPT)
    : count === 0
      ? []
      : snapshot.samples.slice(-Math.min(count, snapshot.samples.length))

  const nodeItems: Record<string, NodeSample[]> = {}
  for (const [id, history] of Object.entries(snapshot.nodeSamples)) {
    const items = reset ? history : history.filter((sample) => sample.time > nodeTime)
    if (items.length > 0) nodeItems[id] = items.slice(-NODE_SAMPLES_KEPT)
  }

  const inbox =
    reset || head.inboxHash !== (state.acked?.inboxHash ?? '')
      ? snapshot.inbox.slice(-INBOX_KEPT)
      : null

  const empty: Upload = {
    v: 1,
    epoch: state.epoch,
    rev: state.rev + 1,
    reset,
    head,
    samples: { from, to: seq, items: [] },
    nodes: {
      from: nodeTime,
      items: Object.fromEntries(Object.keys(nodeItems).map((id) => [id, []])),
    },
    inbox: inbox === null ? null : [],
  }
  const forMail = UPLOAD_MAX_BYTES - bytesOf(empty)
  if (forMail < 0) return null
  const mail = newestWithin(inbox ?? [], forMail)
  const forSamples = forMail - bytesOf(mail)
  const company = newestWithin(samples, forSamples)

  /* The server keeps one time cursor for all Nodes, so every Node sends equally many samples. */
  const longest = Math.max(0, ...Object.values(nodeItems).map((items) => items.length))
  const layers = Array.from({ length: longest }, (_, index) =>
    Object.values(nodeItems).flatMap((items) => items.at(index - longest) ?? []),
  )
  const kept = newestWithin(layers, forSamples - bytesOf(company)).length

  if (!reset && headJson === state.headJson && inbox === null && samples.length === 0 && kept === 0)
    return null

  /* Node samples that do not fit at all wait for a later upload. A partial cut after the server's
     cursor would leave a gap in the stream, so the streams start over. */
  const gap = company.length < samples.length || (nodeTime > 0 && kept > 0 && kept < longest)
  if (!reset && gap) return uploadOf(snapshot, { ...state, acked: null })

  return {
    ...empty,
    samples: { ...empty.samples, items: company },
    nodes: {
      ...empty.nodes,
      items:
        kept === 0
          ? {}
          : Object.fromEntries(
              Object.entries(nodeItems).map(([id, items]) => [id, items.slice(-kept)]),
            ),
    },
    inbox: inbox === null ? null : mail,
  }
}
