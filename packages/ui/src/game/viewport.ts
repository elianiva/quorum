export const isPhone = (): boolean =>
  typeof globalThis.matchMedia === 'function' &&
  globalThis.matchMedia('(max-width: 639px), (max-height: 499px)').matches
