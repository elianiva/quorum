import { newGame } from '@quorum/simulation/company'
import { describe, expect, test } from 'vitest'
import { mail, nodeSample, sample } from './fixtures.ts'
import { UPLOAD_MAX_BYTES, type AgentSnapshot } from './snapshot.ts'
import { applyUpload, emptyStore } from './store.ts'
import { uploadOf, type SyncState } from './sync.ts'

const snap = (overrides: Partial<AgentSnapshot> = {}): AgentSnapshot => {
  const base = newGame()
  return {
    game: { ...base, time: 10, history: [sample(1), sample(2)] },
    mode: 'company',
    screen: { route: 'Board', panel: 'none', region: 'na', selectedNode: null },
    paused: false,
    speed: 1,
    bottleneck: null,
    whatIfs: null,
    samples: [sample(1), sample(2)],
    nodeSamples: { database: [nodeSample(5)] },
    inbox: [mail(1)],
    updatedAt: 0,
    ...overrides,
  }
}

const fresh: SyncState = { epoch: 'e', rev: 0, acked: null, headJson: null }

const settled = (upload: NonNullable<ReturnType<typeof uploadOf>>): SyncState => ({
  epoch: 'e',
  rev: upload.rev,
  acked: {
    epoch: 'e',
    rev: upload.rev,
    sampleSeq: upload.samples.to,
    nodeTime: 5,
    inboxHash: upload.head.inboxHash,
    at: 1,
  },
  headJson: JSON.stringify(upload.head),
})

describe('what the browser uploads', () => {
  test('the first upload is a baseline with the head and both streams', () => {
    const upload = uploadOf(snap(), fresh)
    expect(upload).not.toBeNull()
    expect(upload?.reset).toBe(true)
    expect(upload?.samples.items).toHaveLength(2)
    expect(upload?.nodes.items['database']).toHaveLength(1)
    expect(upload?.inbox).toHaveLength(1)
    expect(upload?.head.game?.history).toEqual([])
  })

  test('an unchanged snapshot makes no upload', () => {
    const upload = uploadOf(snap(), fresh)
    expect(upload).not.toBeNull()
    expect(uploadOf(snap(), settled(upload!))).toBeNull()
  })

  test('new seconds go by cursor, not as the whole history', () => {
    const first = uploadOf(snap(), fresh)!
    const state = settled(first)
    const history = [sample(1), sample(2), sample(3), sample(4)]
    const next = uploadOf(
      snap({ game: { ...snap().game!, time: 12, history }, samples: history }),
      state,
    )
    expect(next?.reset).toBe(false)
    expect(next?.samples).toMatchObject({ from: 10, to: 12 })
    expect(next?.samples.items.map((entry) => entry.users)).toEqual([3, 4])
  })

  test('a rewound game resets the streams', () => {
    const first = uploadOf(snap(), fresh)!
    const state = settled(first)
    const next = uploadOf(
      snap({ game: { ...snap().game!, time: 4, history: [sample(1)] }, samples: [sample(1)] }),
      state,
    )
    expect(next?.reset).toBe(true)
    expect(next?.samples.to).toBe(4)
  })

  test('a changed Inbox is sent whole, and a changed head alone is still a send', () => {
    const first = uploadOf(snap(), fresh)!
    const state = settled(first)
    const inbox = uploadOf(snap({ inbox: [mail(2)] }), state)
    expect(inbox?.reset).toBe(false)
    expect(inbox?.inbox?.map((entry) => entry.id)).toEqual([2])

    const paused = uploadOf(snap({ paused: true }), state)
    expect(paused?.samples.items).toHaveLength(0)
    expect(paused?.inbox).toBeNull()
    expect(paused?.head.paused).toBe(true)
  })

  test('a new node sample is sent by time', () => {
    const first = uploadOf(snap(), fresh)!
    const state = settled(first)
    const next = uploadOf(
      snap({ nodeSamples: { database: [nodeSample(5), nodeSample(6)] } }),
      state,
    )
    expect(next?.nodes.items['database']?.map((entry) => entry.time)).toEqual([6])
  })

  test('a large board stays within the byte limit, and the Room holds no gap or duplicate', () => {
    const sources = Array.from({ length: 20 }, (_, index) => ({
      id: `server-${index}`,
      name: 'ロードバランサー',
      ordinal: index,
      rate: 1,
    }))
    const at = (ticks: number): AgentSnapshot => {
      const history = Array.from({ length: ticks }, (_, index) => ({
        ...nodeSample((index + 1) * 10),
        sources,
      }))
      return snap({
        game: { ...newGame(), time: ticks * 10, history: [] },
        nodeSamples: Object.fromEntries(
          Array.from({ length: 100 }, (_, index) => [`node-${index}`, history]),
        ),
      })
    }

    let state = fresh
    let store = emptyStore()
    const send = (ticks: number) => {
      const upload = uploadOf(at(ticks), state)!
      const body = new TextEncoder().encode(JSON.stringify(upload))
      expect(body.length).toBeLessThanOrEqual(UPLOAD_MAX_BYTES)
      const applied = applyUpload(store, upload, ticks)
      store = applied.store
      state = {
        epoch: 'e',
        rev: applied.ack.rev,
        acked: applied.ack,
        headJson: JSON.stringify(upload.head),
      }
      const times = store.nodes['node-0']!.map((entry) => entry.time)
      expect(times).toEqual(times.map((_, index) => (ticks - times.length + 1 + index) * 10))
      return upload
    }

    expect(send(30).reset).toBe(true)
    expect(send(31).reset).toBe(false)
    // Too many samples for one upload after an outage: the streams start over.
    expect(send(60).reset).toBe(true)
    expect(uploadOf(at(60), state)).toBeNull()
  })
})
