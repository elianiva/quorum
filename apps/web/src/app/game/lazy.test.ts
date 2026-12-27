import { expect, test } from 'vitest'
import { copy, loadLocale, speak } from '@/i18n/messages.ts'
import { keyedLazy } from './lazy.ts'

test('a kept view outlives the helper of its render, and a new language builds it again', async () => {
  await loadLocale('fr')
  const lazy = keyedLazy()
  const users = (count: number, h: object) => ({
    _tag: 'Text' as const,
    text: `${count} ${copy(h).dashboard.users}`,
  })
  const english = lazy('users', users, [1, speak('en', {})])
  expect(lazy('users', users, [1, speak('en', {})])).toBe(english)
  expect(lazy('users', users, [2, speak('en', {})])).not.toBe(english)
  expect(lazy('users', users, [1, speak('fr', {})])).toEqual(users(1, speak('fr', {})))
})
