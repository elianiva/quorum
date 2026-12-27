import { afterEach, describe, expect, test, vi } from 'vitest'
import { newGame } from '@quorum/simulation/company'
import { ROOM_MAX_SAMPLES } from '@quorum/simulation/room'
import type { Sample } from '@quorum/simulation/state'
import { step } from '@quorum/simulation/step'

vi.mock('cloudflare:workers', () => ({
  DurableObject: class {
    constructor(
      readonly ctx: unknown,
      readonly env: unknown,
    ) {}
  },
}))
vi.mock('@sentry/cloudflare', () => ({
  instrumentDurableObjectWithSentry: (_options: unknown, base: unknown) => base,
}))

const { RoomObject } = await import('./room-object.ts')

class FakeSocket {
  attachment: unknown = null
  readonly sent: Array<{ _tag: string; [key: string]: unknown }> = []
  closed: number | null = null
  serializeAttachment(value: unknown): void {
    this.attachment = value
  }
  deserializeAttachment(): unknown {
    return this.attachment
  }
  send(text: string): void {
    this.sent.push(JSON.parse(text))
  }
  close(code: number): void {
    this.closed = code
  }
}

// What the tests reach into: the handlers and the stored state, which are private on the class.
type TestRoom = {
  publish(input: object): Promise<unknown>
  webSocketMessage(ws: FakeSocket, text: string): Promise<void>
  webSocketClose(ws: FakeSocket): Promise<void>
  alarm(): Promise<void>
  state: {
    samples: ReadonlyArray<Sample>
    seats: ReadonlyArray<{ id: string }>
    ownerSeat: string
    speed: number
  }
}

const roomWith = async (samples: ReadonlyArray<Sample> = []) => {
  const sockets: Array<FakeSocket> = []
  const ctx = {
    blockConcurrencyWhile: (run: () => Promise<void>) => run(),
    getWebSockets: () => sockets,
    storage: {
      get: async () => new Map(),
      put: async () => {},
      delete: async () => {},
      deleteAll: async () => {},
      setAlarm: async () => {},
      deleteAlarm: async () => {},
    },
  }
  const room = new (RoomObject as unknown as new (c: unknown, e: unknown) => TestRoom)(ctx, {})
  await room.publish({
    name: 'Acme',
    game: newGame(),
    samples,
    token: 'secret',
    simVersion: 'test',
  })
  const connect = (): FakeSocket => {
    const ws = new FakeSocket()
    ws.serializeAttachment({ seat: '' })
    sockets.push(ws)
    return ws
  }
  const say = (ws: FakeSocket, message: object) =>
    room.webSocketMessage(ws, JSON.stringify(message))
  return { room, sockets, connect, say }
}

const hello = (seat: string, token?: string) => ({
  _tag: 'Hello',
  seat,
  name: seat,
  ...(token === undefined ? {} : { token }),
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('RoomObject', () => {
  test('a closing socket does not remove the seat its replacement holds', async () => {
    const { room, connect, say } = await roomWith()
    const owner = connect()
    await say(owner, hello('owner', 'secret'))
    const first = connect()
    await say(first, hello('guest'))
    const second = connect()
    await say(second, hello('guest'))
    expect(first.closed).toBe(4000)
    // The runtime may still list `first`; its close event arrives after the move.
    await room.webSocketClose(first)
    expect(room.state.seats).toHaveLength(2)
    const seat = (second.attachment as { seat: string }).seat
    expect(room.state.seats.some((entry) => entry.id === seat)).toBe(true)
  })

  test('a socket that never said Hello cannot kick, speed up, or take an ownerless Room offline', async () => {
    const { room, connect, say, sockets } = await roomWith()
    const stranger = connect()
    const guest = connect()
    await say(guest, hello('guest'))
    expect(room.state.ownerSeat).toBe('')
    const seat = (guest.attachment as { seat: string }).seat
    await say(stranger, { _tag: 'Kick', seat })
    await say(stranger, { _tag: 'Speed', value: 2 })
    await say(stranger, { _tag: 'TakeOffline' })
    expect(room.state.seats.some((entry) => entry.id === seat)).toBe(true)
    expect(room.state.speed).toBe(1)
    expect(room.state).not.toBeNull()
    expect(sockets.every((ws) => ws.closed === null)).toBe(true)
  })

  test('a Room with a full list of samples sends each Seat every new one once', async () => {
    let now = 1_000_000
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    const first = step(newGame(), 1).game.history[0]!
    const full = Array.from({ length: ROOM_MAX_SAMPLES }, (_, users) => ({ ...first, users }))
    const { room, connect, say } = await roomWith(full)
    const owner = connect()
    await say(owner, hello('owner', 'secret'))
    now += 2_000
    // A refused Intent moves the Room on without a Snapshot, so the guest joins two samples ahead.
    await say(owner, {
      _tag: 'Intents',
      id: 1,
      intents: [{ ns: 'actions', name: 'sell', args: ['nope'] }],
    })
    const guest = connect()
    await say(guest, hello('guest'))
    for (let wake = 0; wake < 10; wake += 1) {
      now += 500
      await room.alarm()
    }
    const received = (ws: FakeSocket) => ws.sent.flatMap((frame) => frame['samples'] ?? [])
    const added = room.state.samples.slice(-7)
    expect(received(owner)).toEqual([...full, ...added])
    expect(received(guest)).toEqual([...full.slice(2), ...added])
  })
})
