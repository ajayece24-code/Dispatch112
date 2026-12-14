import test from 'node:test'
import assert from 'node:assert/strict'
import {toggleFoot,spawn,simulate,canAct,road} from './drive.mjs'
const run=(p,keys,n)=>{for(let i=0;i<n;i++)simulate(p,new Set(keys),1/60)}
test('drive to scene and brake before interaction',()=>{
 const p=spawn()
 assert.ok(!canAct(p))
 while(p.x<1390&&p.t<12)run(p,'w',1)
 assert.ok(!canAct(p))
 run(p,' ',40)
 assert.ok(canAct(p))
})
test('turn, hit curb and reverse',()=>{
 const p=spawn()
 run(p,'w',60);run(p,'a',36);run(p,'w',90)
 assert.ok(p.y>=1372&&p.hits===1)
 const y=p.y
 run(p,'s',20);assert.ok(p.y>y)
 assert.ok(!road(960,720))
})

test('exit, walk and return only near the van',()=>{
 const p=spawn()
 toggleFoot(p)
 run(p,'d',45);toggleFoot(p);assert.ok(p.van)
 run(p,'a',45);toggleFoot(p);assert.equal(p.van,null)
 assert.equal(p.x,480)
})
