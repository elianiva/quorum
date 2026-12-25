import type { View } from 'effect/ui'
import type { Message } from '@/game/message.ts'

type Content = View.Content<Message>

export type LazyView = Readonly<{ args: ReadonlyArray<unknown>; view: Content }>

export const keyedLazy = (): (<A extends ReadonlyArray<unknown>>(
  key: string,
  view: (...args: A) => Content,
  args: A,
) => Content) => {
  const kept = new Map<string, LazyView>()
  return (key, view, args) => {
    const last = kept.get(key)
    if (
      last !== undefined &&
      last.args.length === args.length &&
      last.args.every((value, index) => value === args[index])
    )
      return last.view
    const built = view(...args)
    kept.set(key, { args, view: built })
    return built
  }
}
