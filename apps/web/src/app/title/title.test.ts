import { Effect } from 'effect'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_SAVE_INDEX } from '../../game/saves.ts'
import { SAVE_INDEX_KEY } from '../../game/storage.ts'
import { LoadCompany, LoadFounder, LoadPrefs, LoadSandbox, LoadSaves } from './commands.ts'
import { loadPrefs } from '../../game/prefs-store.ts'
import { loadFounder, loadPassed, loadSaves } from './data.ts'

const run = async (command: { effect?: Effect.Effect<unknown> | undefined }) => {
  if (command.effect === undefined) throw new Error('the command has no effect')
  return Effect.runPromise(command.effect)
}

describe('title data', () => {
  it('starts from empty saves, no sandboxes, and default preferences', () => {
    expect(loadSaves()).toEqual(EMPTY_SAVE_INDEX)
    expect(loadPassed()).toEqual([])
    expect(loadPrefs()).toMatchObject({ locale: 'en', volume: 100, theme: 'light' })
  })

  it('gives a new founder a device id', () => {
    expect(loadFounder().deviceId).toMatch(/^[0-9a-f]{32}$/)
  })

  it('reports what each load found', async () => {
    expect(await run(LoadSaves.make())).toMatchObject({
      _tag: 'SavesLoaded',
      index: EMPTY_SAVE_INDEX,
    })
    expect(await run(LoadFounder.make())).toMatchObject({ _tag: 'FounderLoaded' })
    expect(await run(LoadPrefs.make())).toMatchObject({
      _tag: 'PrefsLoaded',
      prefs: { locale: 'en' },
    })
    expect(await run(LoadSandbox.make())).toMatchObject({ _tag: 'SandboxLoaded', passed: [] })
  })
})

describe('a Company the database will not read', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('opens through a full page load, and only when the player asked to open it', async () => {
    const stored = new Map<string, string>()
    const assign = vi.fn()
    vi.stubGlobal('window', {
      location: { assign },
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => void stored.set(key, value),
      },
    })
    vi.stubGlobal('indexedDB', {
      open: () => {
        const request = { error: new Error('Connection lost'), onerror: () => undefined }
        queueMicrotask(() => request.onerror())
        return request
      },
    })
    const load = (open: boolean) =>
      run(LoadCompany.make({ id: 'c-a', open, index: EMPTY_SAVE_INDEX }))

    expect(await load(false)).toMatchObject({ _tag: 'CompanyUnread' })
    expect(assign).not.toHaveBeenCalled()

    await load(true)
    expect(assign).toHaveBeenCalledWith('/company')
    expect(JSON.parse(stored.get(SAVE_INDEX_KEY) ?? '')).toMatchObject({ lastPlayed: 'c-a' })
  })
})
