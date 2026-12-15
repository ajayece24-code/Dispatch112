import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,advance,action,near,points,sites} from './rescue.mjs'
const run=(p,seconds,keys='')=>{
 for(let i=0;i<seconds*60;i++)advance(p,1/60,new Set(keys))
}
test('no rescue at spawn, parked outside bay, or at speed',()=>{
 const p={...fresh(),phase:'drive'}
 action(p,'f');assert.equal(p.phase,'drive')
 Object.assign(p,{s:158,v:5});action(p,'f');assert.equal(p.phase,'drive')
 p.v=0;action(p,'f');assert.equal(p.phase,'witness')
 assert.equal(points(p),0)
})
test('barrier collision and time expiry',()=>{
 const p={...fresh(),phase:'drive',s:53,x:-4,v:14}
 run(p,.3,'w')
 assert.equal(p.damage,1)
 assert.ok(p.s<55)
 const hitX=p.x
 run(p,.1,'wd')
 assert.equal(p.x,hitX)
 p.left=.2;run(p,1)
 assert.equal(p.phase,'failed')
})
test('continuous interaction and clinic handover required',()=>{
 const p={...fresh(),phase:'deploy',...sites.deploy,van:{x:-3,s:158}}
 run(p,1,'e');run(p,.2);assert.equal(p.hold,0)
 run(p,2.1,'e');assert.equal(p.phase,'descend')
 run(p,4.1);action(p,'e')
 assert.equal(p.phase,'escort')
 Object.assign(p,sites.escort);assert.ok(near(p));action(p,'e')
 assert.equal(p.phase,'safe');assert.ok(points(p)>700)
})
