import { Founder, emptyFounder } from '@quorum/simulation/founder'
import { Option, Schema } from 'effect'
import { decodeFounder, newDeviceId } from '../../game/founder-store.ts'
import { EMPTY_SAVE_INDEX, parseIndex } from '../../game/saves.ts'
import { SandboxId as SandboxIdSchema } from '../../game/session-machine.ts'
import { FOUNDER_KEY, SANDBOX_KEY, SAVE_INDEX_KEY, readStored } from '../../game/storage.ts'

type SandboxId = typeof SandboxIdSchema.Type

const decodeSandbox = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Struct({ passed: Schema.Array(SandboxIdSchema) })),
)

export const loadSaves = () =>
  Option.getOrElse(
    Option.map(parseIndex(readStored(SAVE_INDEX_KEY) ?? ''), (read) => read.index),
    () => EMPTY_SAVE_INDEX,
  )

export const loadFounder = (): Founder => {
  const stored = readStored(FOUNDER_KEY)
  const founder = Option.getOrElse(
    stored === null ? Option.none() : decodeFounder(stored),
    emptyFounder,
  )
  return founder.deviceId === '' ? { ...founder, deviceId: newDeviceId() } : founder
}

export const loadPassed = (): ReadonlyArray<SandboxId> => {
  const stored = readStored(SANDBOX_KEY)
  const decoded =
    stored === null ? Option.none<{ passed: ReadonlyArray<SandboxId> }>() : decodeSandbox(stored)
  return Option.getOrElse(
    Option.map(decoded, (value) => value.passed),
    () => [] as ReadonlyArray<SandboxId>,
  )
}
