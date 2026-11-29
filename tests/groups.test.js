import test from 'node:test'
import assert from 'node:assert/strict'
import { groups, homeGroup } from '../src/data/groups.js'
import { characters } from '../src/data/editorial.js'
import {
  chapters,
  spreadLink,
  bookmarks,
} from '../src/components/book/chapters.js'
test('every character belongs to exactly one linked spread', () => {
  const ids = groups.flatMap((g) => g.members.map(([id]) => id))
  assert.deepEqual(ids.sort(), characters.map((c) => c.id).sort())
  for (const g of groups) {
    const chapter = chapters.find((c) => c.id === g.id)
    assert.equal(chapter.leaves, 2)
    assert.ok(bookmarks.some(([, url]) => url === spreadLink(g.id)))
    for (const [id] of g.members) {
      assert.equal(homeGroup(id), g)
      assert.ok(chapter.media.includes(id + '/portrait'))
    }
  }
})
