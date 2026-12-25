import { Base64Url } from 'effect/encoding'

export const newWriteKey = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return Base64Url.encode(bytes)
}

export const roomIdOf = async (writeKey: string): Promise<string> => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(writeKey))
  return Base64Url.encode(new Uint8Array(digest)).slice(0, 22)
}

export const isWriteKey = (value: string): boolean => /^[A-Za-z0-9_-]{43}$/.test(value)

export const isRoomId = (value: string): boolean => /^[A-Za-z0-9_-]{22}$/.test(value)
