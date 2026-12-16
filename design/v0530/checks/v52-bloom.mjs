import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const output=buildSync({stdin:{contents:"export {stageOf,levelLabel} from './forge';export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,stageOf,levelLabel}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))

const frames=(g,n)=>{while(n--)g.tick({axis:0})}
const slots=new Map(),storage=()=>({getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)})
const j=new Journal(storage),p=j.data.profile,g=new Run()
g.stats=p.stats;g.bag.stash=p;g.forge=p.forge
Object.assign(g.stats,{life:40,attack:40,defeated:31,clears:5,moons:15})
Object.assign(p.forge,{gun:40,blade:40})
g.onValley=s=>{p.valley=s;assert(j.sync())}
g.onBank=()=>{if(g.mode==='won')p.valley=undefined;assert(j.sync())}
g.owned=['repair'];g.upgrades=['mag'];g.boons.force=2;g.boons.revived=true
const read=()=>{const r=new Journal(storage);assert(!r.warning);return r.data.profile}
g.playValley(false,false,g.passEntry(true,6))
assert.equal(g.boons.bonusHp,0);assert.equal(g.boons.bonusAtk,0)
const at=(x,y=276)=>{Object.assign(g.player,{x,y,floor:true});frames(g,1)}
at(864,146)
const first=g.enemies[0];g.hitEnemy(first,99999,first,'#fff')
g.loot[0].taken=true
at(1280)
const snap=read().valley
assert.equal(snap.plumes,1);assert.equal(snap.shield,1);assert.equal(read().ore,9)
assert(snap.slain.includes(0))
g.playValley(false,false,snap)
assert(g.loot[0].taken)
assert.equal(g.boons.force,2);assert(g.boons.revived);assert.equal(g.player.x,1280)
assert.equal(g.boons.bonusHp,0);assert.deepEqual(g.owned,['repair']);assert.equal(g.capacity,19)
const n=g.enemies[0]
g.hitEnemy(n,99999,n,'#fff')
g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
assert.equal(read().ore,15)
assert.equal(g.player.x,1280)
const again=g.enemies.find(v=>v.spawn===n.spawn)
assert(again.counted);g.hitEnemy(again,99999,again,'#fff');assert.equal(g.bag.pending,0)
at(4454)
assert(g.valley.arena)
g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
assert.equal(g.player.x,4280);assert.equal(g.shield,1)
at(4454)
g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240);assert(g.boss.awake);g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240)
assert.equal(g.mode,'won')
assert.equal(read().ore,280);assert.equal(read().stats.moons,21)
assert.equal(read().stats.clears,6);assert.equal(read().stats.defeated,63)
assert.equal(read().valley,undefined)
console.log('Honey lamps, traits, shield, paid kills, boss death and one-time settlement passed')
