import { expect, test } from 'vitest'
import { COMPONENTS } from './catalog/components.ts'
import { COMPONENT_GLOSSARY } from './glossary-links.ts'

test('every term link names a Component', () => {
  expect(Object.keys(COMPONENT_GLOSSARY).every((id) => id in COMPONENTS)).toBe(true)
})
