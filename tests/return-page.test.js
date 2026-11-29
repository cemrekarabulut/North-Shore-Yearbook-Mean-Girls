import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bookReturn, safeBookReturn } from '../src/utils/returnPage.js'
test('annex visits retain exact chapter and side; cover does not overwrite',()=>{
 const original='/?chapter=forecast&part=0&p=14&side=right'
 assert.equal(bookReturn('/',original.slice(1),14,'/?p=1'),original)
 assert.equal(bookReturn('/burn-book','?stickers=1',0,original),original)
 assert.equal(bookReturn('/','',0,original),original)
 assert.equal(safeBookReturn('https://example.com','/?p=1'),'/?p=1')
})
