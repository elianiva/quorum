export const WIKI_ORIGIN = 'https://wiki.playquorum.dev'
export const GAME_ORIGIN = 'https://playquorum.dev'
export const REPOSITORY = 'https://github.com/elianiva/quorum'
export const REPOSITORY_API = 'https://api.github.com/repos/elianiva/quorum'
export const KOFI = 'https://ko-fi.com/elianiva'

export const editUrl = (file: string): string => `${REPOSITORY}/edit/main/${file}`

export const markdownPath = (path: string): string => (path === '/' ? '/index.md' : `${path}.md`)
