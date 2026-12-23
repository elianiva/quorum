import { newGame, preseedGame } from '@quorum/simulation/company'
import { designGame } from '@quorum/simulation/sandbox'
import type { Game } from '@quorum/simulation/state'
import { newSaveJson } from '../app/title/commands.ts'
import { loadSaves } from '../app/title/data.ts'
import { companyDb, writeCompany } from './company-files.ts'
import { DEFAULT_LOGO } from './logos.ts'
import { fileFor, withFile } from './saves.ts'
import { SAVE_INDEX_KEY, writeStored } from './storage.ts'

const PREPARED_ID = 'prepared'

/* A funded Company on the food delivery Design. Its teams and services are a new Company's. */
const lateGame = (): Game => {
  const { stage, users, nodes, links, boxes, nextId, researched } = designGame('delivery')
  return {
    ...preseedGame(),
    stage,
    users,
    nodes,
    links,
    boxes,
    nextId,
    researched,
    cash: 1_000_000_000,
  }
}

const GAMES: Readonly<Record<string, () => Game>> = { new: () => newGame(), late: lateGame }

/** Replaces the prepared Company with a fresh one and makes it the Company that `/company` opens. */
export const prepareCompany = async (name: string): Promise<void> => {
  const game = GAMES[name]?.()
  if (game === undefined) return
  const file = fileFor({
    id: PREPARED_ID,
    name: 'Prepared',
    logo: DEFAULT_LOGO,
    founding: game.founding,
    game,
    now: Date.now(),
  })
  await writeCompany(companyDb(), file.id, newSaveJson(game))
  writeStored(
    SAVE_INDEX_KEY,
    JSON.stringify({ ...withFile(loadSaves(), file), lastPlayed: file.id }),
  )
}
