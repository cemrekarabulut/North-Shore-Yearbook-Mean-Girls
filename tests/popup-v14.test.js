import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,spreads,resolvePage,spreadLink} from '../src/components/book/chapters.js'
import {scoreQuiz,sharedResult} from '../src/data/quiz.js'
test('V14 chapter flow preserves stable chapter links and keeps film reel near the end',()=>{assert.equal(chapters[7].id,'friendship');assert.equal(chapters.at(-3).id,'film-reel');for(const c of chapters){const page=resolvePage(new URLSearchParams(spreadLink(c.id).split('?')[1]));assert.equal(spreads[page-1].id,c.id)}})
test('all four quiz outcomes remain reachable and missing result opens quiz',()=>{assert.equal(sharedResult(null),null);for(let i=0;i<4;i++)assert.equal(scoreQuiz(Array(5).fill(i)),i)})
