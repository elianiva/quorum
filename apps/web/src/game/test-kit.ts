import { newGame } from '@quorum/simulation/company'
import { Message } from './message.ts'
import type { Model } from './model.ts'
import { AppRoute } from './route.ts'
import { TICK_MS, initialModel, update } from './update.ts'

export const send = (model: Model, ...messages: ReadonlyArray<Message>): Model =>
  messages.reduce((current, message) => update(current, message).model, model)

export const tick = (model: Model, times = 1): Model => {
  let current = model
  for (let index = 0; index < times; index += 1)
    current = update(current, Message.Ticked({ elapsedMs: TICK_MS })).model
  return current
}

export const inLab = (): Model => {
  const model = initialModel()
  return { ...model, route: AppRoute.Company(), board: { ...model.board, game: newGame() } }
}
