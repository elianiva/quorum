import { expect, test } from 'vitest'
import { Screen } from './renderer.ts'

/* The least of the DOM that Screen moves the canvas with. */
class Spot {
  readonly children: Array<Item> = []
  append(child: Item): void {
    child.remove()
    this.children.push(child)
    child.parentNode = this
  }
}

class Item {
  parentNode: Spot | null = null
  remove(): void {
    const parent = this.parentNode
    if (parent) parent.children.splice(parent.children.indexOf(this), 1)
    this.parentNode = null
  }
}

const board = (name: string) => ({ name, surface: new Spot() })

test('a board alone shows the renderer canvas, and boards that share the page each show their own', () => {
  const canvas = new Item()
  const moved: Array<string> = []
  const screen = new Screen(
    canvas,
    () => new Item(),
    (entry: ReturnType<typeof board>) => moved.push(entry.name),
  )
  const [a, b, c] = [board('a'), board('b'), board('c')]

  screen.enter(a)
  expect(a.surface.children).toEqual([canvas])
  expect(moved).toEqual([])

  /* A second board takes nothing from the first: each shows one canvas of its own. */
  screen.enter(b)
  screen.enter(c)
  const shown = [a, b, c].flatMap((entry) => entry.surface.children)
  expect([a, b, c].map((entry) => entry.surface.children.length)).toEqual([1, 1, 1])
  expect(new Set(shown).size).toBe(3)
  expect(shown).not.toContain(canvas)
  /* Only the first board changed canvas after it had drawn. */
  expect(moved).toEqual(['a'])

  screen.leave(a)
  expect([a, b, c].map((entry) => entry.surface.children.length)).toEqual([0, 1, 1])
  expect(moved).toEqual(['a'])
  /* The last board gets the renderer canvas back. */
  screen.leave(c)
  expect(b.surface.children).toEqual([canvas])
  expect(moved).toEqual(['a', 'b'])
  screen.leave(c)
  expect(moved).toHaveLength(2)
  screen.leave(b)
  expect(canvas.parentNode).toBeNull()
})
