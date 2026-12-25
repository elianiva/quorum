import { ERAS } from '@quorum/simulation/catalog'

export const eraName = (era: number): string => ERAS[era]?.name ?? ''
