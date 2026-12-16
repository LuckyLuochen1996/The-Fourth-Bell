import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const code=buildSync({stdin:{contents:"export {Run} from './run';export {initial} from './crossing';export {orb} from './metamorph'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false})
const mod={};Function('module',code.outputFiles[0].text)(mod)
const {Run,initial,orb}=mod.exports
const hit=(g,e,damage)=>g.hitEnemy(e,damage,e,'#fff')
const ticks=(g,n)=>{for(let i=0;i<n;i++)g.tick({axis:0})}
function arena(n){
 const g=new Run()
 g.invincible=true
 if(n===1){g.start(0);g.enter('tower')}
 else if(n<=3){const p=initial(n-2);p.trip.keys=3;p.trip.layer=2;g.beginTrip(p)}
 else if(n===4){g.playTheatre();g.openStage()}
 else g.playValley(true,false,undefined,n)
 return g
}
for(let n=1;n<=10;n++){
 const g=arena(n),e=g.boss
 assert.equal(g.map.blocks.length,1);assert.equal(g.surfaces.length,1)
 assert.equal(g.chapter,n-1)
 e.phase='strike';e.time=.3;e.frozen=600
 orb(g,'sun',300,230,25,0);hit(g,e,e.max*8)
 assert.equal(e.hp,e.max/2);assert.equal(e.shift,2)
 g.mode='pause';ticks(g,30);assert.equal(e.shift,2);g.mode='play'
 for(let f=1;f<240;f++){
   ticks(g,1);hit(g,e,e.max)
   assert(e.shift>0&&!e.awake);assert.equal(e.hp,e.max/2)
   assert.equal(g.bullets.filter(b=>b.hostile).length,0);assert.equal(e.phase,'idle')
 }
 ticks(g,1);assert(e.awake&&!e.shift);assert.equal(!!e.barrier,n===3)
 assert.equal(e.hp,n===10?e.max:e.max/2)
 if(n===4){
   assert.equal(g.boss,undefined);assert.equal(g.enemies.length,10)
   for(let i=0;i<8;i++){hit(g,g.enemies[0],999999);ticks(g,1);assert.equal(!!g.boss,i===7);assert.equal(g.mode,'play')}
   assert.equal(g.enemies.length,3);assert.equal(g.boss,e)
 }
 if(n===2){ticks(g,599);assert.equal(e.hp,e.max/2);ticks(g,1);assert.equal(e.hp,e.max*.52)}
 if(n===6){assert.equal(e.y,276);g.hitEnemy(e,100,e,'#fff',false,true);assert.equal(e.hp,e.max/2);g.element(e,true,true);assert(!e.burn)}
 const patterns=new Set(),moves=new Set()
 for(let t=0;t<1940;t++){
   ticks(g,1);assert(Number.isFinite(e.x+e.y))
   if(e.phase==='strike'||e.phase==='warn')moves.add(e.attack)
   for(const b of g.bullets)if(b.pattern)patterns.add(b.pattern)
 }
 for(const key of [[],[],[],[],[],['spark'],['sun'],['tide'],['mirror'],['reverse'],['crown','iceArrow','iceFlame']][n])assert(patterns.has(key),key)
 assert(moves.size>=2)
 hit(g,e,1e7);ticks(g,2);assert(!g.boss)
 console.log(n,'OK',...moves,...patterns)
}
const g=arena(10)
g.player.x=580
orb(g,'iceFlame',110,267,125,260,8);ticks(g,20)
assert(g.bullets.some(b=>b.grounded&&b.y===268&&b.x>130))
orb(g,'crown',320,53,0,0,19);ticks(g,84)
assert.equal(g.bullets.filter(b=>b.pattern==='iceArrow').length,24)
console.log('Floor continuity and 24-way crown burst OK')
