import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const output=buildSync({stdin:{contents:"export {stageOf,levelLabel} from './forge';export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,stageOf,levelLabel}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))

const frames=(g,n)=>{while(n--)g.tick({axis:0})}
const slots=new Map(),storage=()=>({getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)})
const j=new Journal(storage),p=j.data.profile,g=new Run()
g.stats=p.stats;g.stats.skills.gun=[9,9,9];g.stats.gifts.fill(2,0,9);g.bag.stash=p;g.forge=p.forge
Object.assign(g.stats,{life:90,attack:90,defeated:511,clears:9,moons:45})
Object.assign(p.forge,{gun:90,blade:90})
g.onValley=s=>{p.valley=s;assert(j.sync())}
g.onBank=()=>{if(g.mode==='won')p.valley=undefined;assert(j.sync())}
g.owned=['repair'];g.upgrades=['mag'];g.boons.force=2;g.boons.revived=true
const read=()=>{const r=new Journal(storage);assert(!r.warning);return r.data.profile}

const at=(x,secret=false)=>{Object.assign(g.player,{x,y:276,floor:true});g.tick({axis:0,secret})}
const retry=()=>{g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)}
let reference
for(const order of [[],[1],[2],[2,1],[1,2]]){
 let ore=read().ore,moons=g.stats.moons
 g.playValley(false,false,g.passEntry(true,10))
 let mask=0
 assert.equal(g.valley.relics,0)
 at(1190,true);assert.equal(g.valley.side,1);at(570,true);assert.equal(g.valley.side,1)
 at(62,true);assert.equal(g.valley.side,0);assert.equal(g.player.x,1190)
 for(const side of order){
   const x=side===1?1190:3710
   at(x,true);assert.equal(g.valley.side,side)
   assert.equal(g.enemies.length,side===1?2:7)
   assert(g.enemies.every(e=>e.hp===(side===1?26800:13400)))
   assert.equal(g.budget.boss,320)
   for(let i=0;i<2400&&g.enemies.length;i++){
     const a=g.player,e=g.enemies[0],dx=e.x-a.x
     g.tick({jump:a.floor&&(e.kind==="owl"||a.y>e.y+28)||!a.floor&&a.airJump&&a.vy>0&&a.y>e.y+24,down:a.floor&&a.y<e.home-30&&i%12===0,holdingJump:true,axis:Math.abs(dx)>70||Math.sign(dx)!==a.face?Math.sign(dx):0,holdingFire:true,fire:i%14===0,pulse:i%500===50,skill:i%640===65})
   }
   if(g.enemies.length)console.log(g.mode,g.player.x,g.player.hp,g.player.ammo,g.player.reserve,g.enemies.map(e=>[e.kind,e.hp,e.x,e.y]))
   assert.equal(g.enemies.length,0)
   ore+=side===1?480:560;at(570,true);mask|=side
   assert.equal(g.valley.side,0);assert.equal(g.player.x,x)
   assert.equal(read().valley.relics,mask);assert.equal(read().ore,ore)
   g.playValley(false,false,read().valley)
   at(x,true);assert.equal(g.valley.side,0)
   assert.equal(g.budget.durability,450000);assert.equal(g.budget.trap,153)
 }
 at(5010);at(5244)
 const f=[1,.9,.9,.8][mask]
 assert(g.valley.arena);assert.equal(g.boss.max,450000*f)
 assert.equal(g.budget.heavy,456*f);assert.equal(g.budget.boss,320*f)
 const e=g.boss
 const trace=[]
 for(let i=0;i<1400;i++){
   g.tick({axis:0})
   trace.push([e.phase,e.attack,e.time,e.x,e.y,...g.bullets.filter(b=>b.hostile).map(b=>Math.round(Math.hypot(b.vx,b.vy)))])
 }
 assert(trace.some(x=>x.includes(283))&&trace.some(x=>x.includes(311)))
 reference??=trace
 assert.deepEqual(trace,reference)
 g.hitEnemy(e,e.max/2,e,'#fff')
 assert(!e.barrier);frames(g,240);assert.equal(e.hp,450000*f)
 retry();assert.equal(g.player.x,5010);assert.equal(g.valley.relics,mask)
 at(5244);assert.equal(g.boss.hp,450000*f)
 for(const x of [152,488,320]){
   const h=g.player.hp
   Object.assign(g.boss,{attack:3,phase:'warn',time:.001,windup:1.58})
   Object.assign(g.player,{immune:0,x,roll:0,ward:-1})
   frames(g,1)
   assert.equal(g.player.hp,x===320?h-456*f:h)
 }
 g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240);assert(g.boss.awake);g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240)
 assert.equal(g.mode,'won');assert.equal(read().ore,ore+1650+(order.length?0:650))
 assert.equal(read().stats.moons,moons+10);assert.equal(read().stats.defeated,1023)
 assert.equal(read().stats.clears,10);assert.equal(read().valley,undefined)
 g.playValley(true,false,undefined,9);assert.equal(g.boss.hp,306000)
 console.log('Dragon, vault order',order,'factor',f,'passed')
}
