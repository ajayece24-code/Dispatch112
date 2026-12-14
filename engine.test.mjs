import test from 'node:test'
import assert from 'node:assert/strict'
import missions from './missions.json' with {type:'json'}
import {act,start,stats,pending} from './engine.mjs'
test('fleet lock and expiry',()=>{
 let s=act(start(missions[1]),4,'dispatch')
 assert.equal(act(s,5,'dispatch'),s)
 while(s.time<60)s=act(s,5,'hold')
 assert.equal(stats(s).missed,1)
 assert.equal(stats(s).waste,1)
})
for(const m of missions)test(m.name,()=>{
 let s=start(m)
 for(let i=0;i<30&&pending(s).length;i++){
  const c=pending(s)[0]
  s=act(s,c.id,!c.verify?'verify':c.people?s.fleet.some(t=>t<=s.time)?'dispatch':'hold':'dismiss')
 }
 assert.ok(s.calls.every(c=>c.result))
 assert.ok(stats(s).verified)
})
