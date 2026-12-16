import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const output=buildSync({stdin:{contents:"export {stageOf,levelLabel} from './forge';export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,stageOf,levelLabel}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))

const frames=(g,n)=>{while(n--)g.tick({axis:0})}
const slots=new Map(),storage=()=>({getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)})
const j=new Journal(storage),p=j.data.profile,g=new Run()
g.stats=p.stats;g.bag.stash=p;g.forge=p.forge
Object.assign(g.stats,{life:40,attack:40,defeated:255,clears:8,moons:36})
Object.assign(p.forge,{gun:40,blade:40})
g.onValley=s=>{p.valley=s;assert(j.sync())}
g.onBank=()=>{if(g.mode==='won')p.valley=undefined;assert(j.sync())}
g.owned=['repair'];g.upgrades=['mag'];g.boons.force=2;g.boons.revived=true
const read=()=>{const r=new Journal(storage);assert(!r.warning);return r.data.profile}
g.playValley(false,false,g.passEntry(true,9))
assert.equal(g.boons.bonusHp,0);assert.equal(g.boons.bonusAtk,0)
const at=(x,y=276)=>{Object.assign(g.player,{x,y,floor:true});frames(g,1)}
at(900,120)
const first=g.enemies[0];g.hitEnemy(first,99999,first,'#fff')
g.loot[0].taken=true
at(1460)
const snap=read().valley
assert.equal(snap.plumes,1);assert.equal(snap.shield,1);assert.equal(read().ore,44)
assert(snap.slain.includes(0))
g.playValley(false,false,snap)
assert(g.loot[0].taken)
assert.equal(g.boons.force,2);assert(g.boons.revived);assert.equal(g.player.x,1460)
assert.equal(g.boons.bonusHp,0);assert.deepEqual(g.owned,['repair']);assert.equal(g.capacity,19)
const n=g.enemies[0]
g.hitEnemy(n,99999,n,'#fff')
g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
assert.equal(read().ore,74)
assert.equal(g.player.x,1460)
const again=g.enemies.find(v=>v.spawn===n.spawn)
assert(again.counted);g.hitEnemy(again,99999,again,'#fff');assert.equal(g.bag.pending,0)
at(4994)
assert(g.valley.arena)
g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
assert.equal(g.player.x,4780);assert.equal(g.shield,1)
at(4994)
g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240);assert(g.boss.awake);g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240)
assert.equal(g.mode,'won')
assert.equal(read().ore,1374);assert.equal(read().stats.moons,45)
assert.equal(read().stats.clears,9);assert.equal(read().stats.defeated,511)
assert.equal(read().valley,undefined)
console.log('Sun clocks, traits, shield, paid kills, boss death and one-time settlement passed')



for(const level of [89,90]){
 const h=new Run()
 Object.assign(h.stats,{attack:level,life:level});h.forge={gun:level,blade:level}
 h.playValley(true,false,undefined,9)
 const a=h.player,e=h.boss
 a.x=e.x-62;a.hp-=70
 h.castPulse()
 assert.equal(a.hp,h.maxHp-(level===90?34:70))
 assert(Math.abs(e.max-e.hp-h.base('gun')*(level===90?3:2))<.01)
 const hp=e.hp
 h.hitCount=5;h.rhythm.gun.next=()=>false
 h.bullets.push({x:e.x-4,y:e.y-22,vx:400,vy:0,radius:2,life:1,hostile:false})
 h.projectiles()
 assert(Math.abs(hp-e.hp-h.base('gun')*(level===90?2:1))<.01)
 Object.assign(a,{melee:true,cut:2,swing:.09,connected:false,floor:true})
 h.bullets.push({x:a.x+102,y:a.y-18,vx:-210,vy:0,hostile:true,radius:4,life:1})
 h.closeCombat({axis:0})
 assert.equal(h.bullets.length,Number(level!==90))
 console.log('Tier 9',level,'passed')
}
