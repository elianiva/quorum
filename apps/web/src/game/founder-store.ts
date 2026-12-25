import { Founder, refunded } from '@quorum/simulation/founder'
import { Option, Schema } from 'effect'

const decode = Schema.decodeUnknownOption(Schema.fromJsonString(Founder))

export const decodeFounder = (json: string): Option.Option<Founder> =>
  Option.map(decode(json), refunded)

export const today = (): string => new Date().toISOString().slice(0, 10)

export const newDeviceId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
