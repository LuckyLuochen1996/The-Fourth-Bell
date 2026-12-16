import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const output=buildSync({stdin:{contents:"export {stageOf,levelLabel} from './forge';export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,stageOf,levelLabel}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))

const frames=(g,n)=>{while(n--)g.tick({axis:0})}
const slots=new Map(),storage=()=>({getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)})
const j=new Journal(storage),p=j.data.profile,g=new Run()
g.stats=p.stats;g.bag.stash=p;g.forge=p.forge
Object.assign(g.stats,{life:40,attack:40,defeated:15,clears:4,moons:10})
Object.assign(p.forge,{gun:40,blade:40})
g.onValley=s=>{p.valley=s;assert(j.sync())}
g.onBank=()=>{if(g.mode==='won')p.valley=undefined;assert(j.sync())}
g.owned=['repair'];g.upgrades=['mag'];g.boons.force=2;g.boons.revived=true
const read=()=>{const r=new Journal(storage);assert(!r.warning);return r.data.profile}
g.playValley(false,false,g.passEntry(true))
assert.equal(g.boons.bonusHp,0);assert.equal(g.boons.bonusAtk,0)
const at=(x,y=276)=>{Object.assign(g.player,{x,y,floor:true});frames(g,1)}
at(1030,119)
const first=g.enemies[0];g.hitEnemy(first,99999,first,'#fff')
g.loot[0].taken=true
at(1390)
const snap=read().valley
assert.equal(snap.plumes,1);assert.equal(snap.shield,1);assert.equal(read().ore,6)
assert(snap.slain.includes(0))
g.playValley(false,false,snap)
assert(g.loot[0].taken)
assert.equal(g.boons.force,2);assert(g.boons.revived);assert.equal(g.player.x,1390)
assert.equal(g.boons.bonusHp,0);assert.deepEqual(g.owned,['repair']);assert.equal(g.capacity,19)
const n=g.enemies[0]
g.hitEnemy(n,99999,n,'#fff')
g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
assert.equal(read().ore,10)
assert.equal(g.player.x,1390)
const again=g.enemies.find(v=>v.spawn===n.spawn)
assert(again.counted);g.hitEnemy(again,99999,again,'#fff');assert.equal(g.bag.pending,0)
at(4564)
assert(g.valley.arena)
g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
assert.equal(g.player.x,4410);assert.equal(g.shield,1)
at(4564)
g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240);assert(g.boss.awake);g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240)
assert.equal(g.mode,'won')
assert.equal(read().ore,185);assert.equal(read().stats.moons,15)
assert.equal(read().stats.clears,5);assert.equal(read().stats.defeated,31)
assert.equal(read().valley,undefined)
console.log('Wind flags, traits, shield, paid kills, boss death and one-time settlement passed')
for(const level of [39,40,49,50,59,60,69,70,79,80]){
 const h=new Run()
 Object.assign(h.stats,{life:level,attack:level})
 h.forge={gun:level,blade:level}
 h.playValley(true)
 const a=h.player,e=h.boss
 a.hp-=50;h.shield=1;a.immune=0;h.hurt(false,50)
 assert.equal(h.maxHp-a.hp,level>=50?30:level>=40?40:50)
 assert.equal(a.immune,level>=60?1.65:1.15)
 h.skillWait=200;h.pulseWait=6;h.weave(e,true);h.weave(e,false)
 assert.equal(h.pulseWait,level>=50?5:level>=40?5.5:6)
 assert.equal(h.skillWait,level>=60?122:200)
 a.x=410
 const reserve=a.reserve
 for(let n=0;n<4;n++){h.tick({axis:0,fire:true});frames(h,15)}
 assert.equal(h.hitCount,4)
 assert.equal(a.reserve,reserve-(level>=60?2:Number(level>=40)));assert.equal(a.ammo,11+(level>=60?2:Number(level>=40)))
 Object.assign(a,{melee:true,cut:2,swing:.09,floor:true,wardCD:88,cooldown:2})
 h.closeCombat({axis:0})
 assert.equal(a.wardCD,level>=60?0:88)
 assert(Math.abs(a.cooldown-(level===80?.9:level>=50?1.5:level>=40?1.7:2))<1e-8)
 console.log(level,'mastery modifiers passed')
}
