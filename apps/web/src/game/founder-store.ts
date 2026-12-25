import { Founder } from '@quorum/simulation/founder'
import { Schema } from 'effect'

export const decodeFounder = Schema.decodeUnknownOption(Schema.fromJsonString(Founder))

export const today = (): string => new Date().toISOString().slice(0, 10)

export const newDeviceId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
