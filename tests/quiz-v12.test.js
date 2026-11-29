import test from 'node:test'
import assert from 'node:assert/strict'
import {sharedResult,scoreQuiz,questions} from '../src/data/quiz.js'
test('missing and malformed result never show Regina',()=>{for(const value of [null,undefined,'',' ','4','-1','0.0','abc']) assert.equal(sharedResult(value),null); for(let i=0;i<4;i++) assert.equal(sharedResult(String(i)),i)})
test('all four personality results can be reached and ties follow recent choice',()=>{for(let i=0;i<4;i++) assert.equal(scoreQuiz(Array(questions.length).fill(i)),i);assert.equal(scoreQuiz([0,1,2,0,1]),1)})
