import {init} from './cover-lab.mjs'
import assert from 'node:assert/strict'
// Fire across former barriers, land a wave, then verify a dodge and an unguarded hit.
for(let n=4;n<=10;n++)for(const direction of [1,-1])for(const dodge of [false,true]){
 const g=init(n,true),p=g.player,health=p.hp
 assert.equal(g.surfaces.length,1)
 const x=direction>0?97:543
 Object.assign(p,{x:640-x,y:276,immune:0,roll:0})
 const shot={hostile:true,x,y:115,vx:direction*250,vy:231,life:4,radius:6,fxTier:'boss'}
 g.boss.time=5;g.bullets.push(shot)
 for(let i=0;i<240&&g.bullets.length;i++){
   const roll=dodge&&Math.abs(shot.x-p.x)<42&&!p.cooldown
   g.tick({axis:roll?-direction:0,roll})
 }
 assert(shot.grounded&&shot.y===270)
 assert.equal(p.hp,dodge?health:health-g.budget.boss)
}
console.log('28 arena crossings, floor waves, damage and roll immunity passed')
