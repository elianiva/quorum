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

test('the canvas sits in the newest board on screen and goes back to the one before it', () => {
  const canvas = new Item()
  const shown: Array<string> = []
  const screen = new Screen(canvas, (holder: ReturnType<typeof board>) => shown.push(holder.name))
  const [a, b, c] = [board('a'), board('b'), board('c')]
  const at = () => [a, b, c].find((entry) => entry.surface === canvas.parentNode)?.name ?? null

  screen.enter(a)
  screen.enter(b)
  screen.enter(c)
  expect(at()).toBe('c')
  /* A board under the top leaves: the top keeps the canvas and draws nothing new. */
  screen.leave(b)
  expect(at()).toBe('c')
  expect(shown).toEqual(['a', 'b', 'c'])
  /* The top leaves: the canvas skips the board that already left. */
  screen.leave(c)
  expect(at()).toBe('a')
  expect(screen.holder()).toBe(a)
  expect(shown).toEqual(['a', 'b', 'c', 'a'])
  screen.leave(c)
  expect(shown).toHaveLength(4)
  screen.leave(a)
  expect(canvas.parentNode).toBeNull()
  expect(screen.holder()).toBeNull()
})
