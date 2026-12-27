import type { View } from 'effect/ui'
import type { Message } from '@/game/message.ts'
import { spokenBy } from '@/i18n/messages.ts'

type Content = View.Content<Message>

type LazyView = Readonly<{ inputs: ReadonlyArray<unknown>; view: Content }>

/* Effect UI builds a new helper for each render, and a view reads only its copy from it. A kept
   view therefore compares the helper by its copy. */
const inputOf = (arg: unknown): unknown => spokenBy(arg) ?? arg

export const keyedLazy = (): (<A extends ReadonlyArray<unknown>>(
  key: string,
  view: (...args: A) => Content,
  args: A,
) => Content) => {
  const kept = new Map<string, LazyView>()
  return (key, view, args) => {
    const inputs = args.map(inputOf)
    const last = kept.get(key)
    if (
      last !== undefined &&
      last.inputs.length === inputs.length &&
      last.inputs.every((value, index) => value === inputs[index])
    )
      return last.view
    const built = view(...args)
    kept.set(key, { inputs, view: built })
    return built
  }
}
