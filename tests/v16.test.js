import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chapters, spreads, resolvePage } from '../src/components/book/chapters.js'
test('seasonal chapters occupy one spread and their former second spread resolves safely',()=>{
 for(const id of ['halloween','winter-show']){
  assert.equal(chapters.find(c=>c.id===id).leaves,2)
  assert.equal(spreads.filter(c=>c.id===id).length,1)
  assert.equal(spreads[resolvePage(new URLSearchParams({chapter:id,part:'1'}))-1].id,id)
 }
})
test('spring crown stays inside the book and supports two separate leaves',()=>{
 assert.match(readFileSync('src/components/field/Spring.jsx','utf8'),/PopupStage/)
 assert.equal((readFileSync('src/components/field/PopupStage.jsx','utf8').match(/<SceneLeaf /g) || []).length, 2)
 assert.doesNotMatch(readFileSync('src/components/field/popup-stage.css','utf8'),/preserve-3d|perspective/)
})
