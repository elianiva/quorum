import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { newGame } from '@quorum/simulation/company'
import { Message } from './message.ts'
import { initialModel, update } from './update.ts'
import { pruneAgentRooms, setAgentAccess, syncAgent } from './agent-room.ts'
import type { Model } from './model.ts'
import { SAVE_FORMAT } from './save-file.ts'
import { fileFor } from './saves.ts'

type Call = Readonly<{ method: string; key: string }>

const playing = (id: string): Model => {
  const game = newGame()
  const file = fileFor({
    id,
    name: id,
    logo: 'bolt',
    founding: game.founding,
    game,
    now: 1,
  })
  const index = JSON.stringify({ lastPlayed: id, companies: [file] })
  const waiting = update(initialModel(), Message.SavesLoaded({ index, now: 0 })).model
  const json = JSON.stringify({ format: SAVE_FORMAT, ...game })
  const loaded = update(waiting, Message.CompanyLoaded({ id, open: true, json })).model
  return { ...loaded, prefs: { ...loaded.prefs, agentAccess: true } }
}

const PATIENT = { timeout: 10_000 }

describe('agent room sync', { timeout: 30_000 }, () => {
  const calls: Array<Call> = []

  const sent = (method: string): ReadonlyArray<Call> =>
    calls.filter((call) => call.method === method)

  /* Creating the write key hashes it, which takes longer on a loaded runner, so advance the sync
     interval until the first upload goes out. */
  const firstPut = (): Promise<string> =>
    vi.waitFor(() => {
      vi.advanceTimersByTime(5_000)
      const put = sent('PUT')[0]
      if (put === undefined) return expect.fail('no upload yet')
      return put.key
    }, PATIENT)

  const deletes = (): ReadonlyArray<string> => sent('DELETE').map((call) => call.key)

  let putReply: 'lost' | 'ok' = 'ok'
  let lose: () => void = () => {}

  beforeEach(() => {
    calls.length = 0
    putReply = 'ok'
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: { method: string; headers: { Authorization: string } }) => {
        calls.push({ method: init.method, key: init.headers.Authorization })
        if (init.method === 'PUT' && putReply === 'lost')
          return new Promise<Response>((_, reject) => {
            lose = () => reject(new Error('offline'))
          })
        return new Response(JSON.stringify({ epoch: 'e', rev: 1 }), { status: 200 })
      }),
    )
  })
  afterEach(() => {
    setAgentAccess(false)
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  test('a Model update before the access setting still starts and stops the sync', async () => {
    const model = playing('c-sync')
    syncAgent(model)
    setAgentAccess(true)
    const key = await firstPut()
    syncAgent({ ...model, prefs: { ...model.prefs, agentAccess: false } })
    setAgentAccess(false)
    await vi.waitFor(() => expect(deletes()).toContain(key), PATIENT)
  })

  test('a PUT that fails after access went off still deletes the Room', async () => {
    putReply = 'lost'
    const model = playing('c-lost')
    setAgentAccess(true)
    syncAgent(model)
    const key = await firstPut()
    setAgentAccess(false)
    lose()
    // clearAll's DELETE, then the one `send` makes after the lost reply.
    await vi.waitFor(
      () => expect(deletes().filter((deleted) => deleted === key)).toHaveLength(2),
      PATIENT,
    )
  })

  test('pruning a Company deletes its Room before the key is dropped', async () => {
    const model = playing('c-prune')
    setAgentAccess(true)
    syncAgent(model)
    const key = await firstPut()
    pruneAgentRooms(new Set())
    await vi.waitFor(() => expect(deletes()).toContain(key), PATIENT)
  })
})
