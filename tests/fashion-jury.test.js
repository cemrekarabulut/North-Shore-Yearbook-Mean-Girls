import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { looks, judgeLook } from '../src/data/fashionJury.js'
test('all fashion looks have local artwork and four independent bounded ratings',()=>{for(const look of looks){assert.ok(existsSync(`public/media/fashion-jury/${look.id}.webp`));const jury=judgeLook(look);assert.equal(jury.length,4);assert.ok(jury.every(j=>j.score>=0&&j.score<=10));assert.equal(jury[1].line==="You can't sit with us!",look.color!=='pink')}})
test('character preferences distinguish comfort, pink and playful styles',()=>{const pink=judgeLook(looks.find(x=>x.id==='pink')),denim=judgeLook(looks.find(x=>x.id==='denim')),neon=judgeLook(looks.find(x=>x.id==='neon'));assert.ok(pink[1].score>denim[1].score);assert.ok(denim[2].score>pink[2].score);assert.equal(neon[3].score,10)})
