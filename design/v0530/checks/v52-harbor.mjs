import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const output=buildSync({stdin:{contents:"export {stageOf,levelLabel} from './forge';export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,stageOf,levelLabel}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))

const frames=(g,n)=>{while(n--)g.tick({axis:0})}
const slots=new Map(),storage=()=>({getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)})
const j=new Journal(storage),p=j.data.profile,g=new Run()
g.stats=p.stats;g.bag.stash=p;g.forge=p.forge
Object.assign(g.stats,{life:40,attack:40,defeated:63,clears:6,moons:21})
Object.assign(p.forge,{gun:40,blade:40})
g.onValley=s=>{p.valley=s;assert(j.sync())}
g.onBank=()=>{if(g.mode==='won')p.valley=undefined;assert(j.sync())}
g.owned=['repair'];g.upgrades=['mag'];g.boons.force=2;g.boons.revived=true
const read=()=>{const r=new Journal(storage);assert(!r.warning);return r.data.profile}
g.playValley(false,false,g.passEntry(true,7))
assert.equal(g.boons.bonusHp,0);assert.equal(g.boons.bonusAtk,0)
const at=(x,y=276)=>{Object.assign(g.player,{x,y,floor:true});frames(g,1)}
at(910,126)
const first=g.enemies[0];g.hitEnemy(first,99999,first,'#fff')
g.loot[0].taken=true
at(1340)
const snap=read().valley
assert.equal(snap.plumes,1);assert.equal(snap.shield,1);assert.equal(read().ore,15)
assert(snap.slain.includes(0))
g.playValley(false,false,snap)
assert(g.loot[0].taken)
assert.equal(g.boons.force,2);assert(g.boons.revived);assert.equal(g.player.x,1340)
assert.equal(g.boons.bonusHp,0);assert.deepEqual(g.owned,['repair']);assert.equal(g.capacity,19)
const n=g.enemies[0]
g.hitEnemy(n,99999,n,'#fff')
g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
assert.equal(read().ore,25)
assert.equal(g.player.x,1340)
const again=g.enemies.find(v=>v.spawn===n.spawn)
assert(again.counted);g.hitEnemy(again,99999,again,'#fff');assert.equal(g.bag.pending,0)
at(4724)
assert(g.valley.arena)
g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
assert.equal(g.player.x,4560);assert.equal(g.shield,1)
at(4724)
g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240);assert(g.boss.awake);g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240)
assert.equal(g.mode,'won')
assert.equal(read().ore,455);assert.equal(read().stats.moons,28)
assert.equal(read().stats.clears,7);assert.equal(read().stats.defeated,127)
assert.equal(read().valley,undefined)
console.log('Buoys, traits, shield, paid kills, boss death and one-time settlement passed')

// A V0.33 file had only the bloom tag. A V0.32 save had no route tag.
for(const id of [5,6]){
 const old=g.passEntry(false,id)
 delete old.routeId
 if(id===6)old.bloom=true
 old.checkpoint=id===6?2710:2870
 p.valley=old;assert(j.sync())
 const h=new Run();h.playValley(false,false,read().valley)
 assert.equal(h.valley.id,id);assert.equal(h.player.x,old.checkpoint)
}
const raft=new Run()
raft.playValley(false,false,undefined,7);raft.enemies=[]
const deck=raft.map.blocks.find(b=>b.left===479)
const a=raft.player
Object.assign(a,{x:540,y:deck.top,floor:true})
for(let i=0;i<425;i++){frames(raft,1);assert.equal(a.y,deck.top);assert(a.floor)}
raft.tick({axis:0,tapDown:true});frames(raft,9)
raft.tick({axis:0,tapDown:true});frames(raft,80)
assert.equal(a.y,276)
Object.assign(a,{x:688,y:276,floor:true,immune:0})
raft.time=0
frames(raft,1);assert.equal(a.hp,raft.maxHp-raft.budget.trap)
console.log('Old route tags, moving platform ride, double-down and cargo contact passed')
for(const level of [69,70]){
 const h=new Run()
 Object.assign(h.stats,{attack:level,life:level});h.forge={gun:level,blade:level}
 h.playValley(true,false,undefined,7)
 const a=h.player,e=h.boss
 assert.equal(h.weave(e,true),0)
 assert.equal(h.weave(e,false),level===70?.8:0)
 h.elapsed+=1.21;assert.equal(h.weave(e,true),0)
 a.hp-=70
 const shot={x:a.x+19,y:a.y-18,vx:-210,vy:0,hostile:true,radius:4,life:1}
 h.bullets.push({...shot},{...shot})
 h.tick({axis:0,guard:true})
 assert.equal(h.bullets.length,0);assert.equal(a.hp,h.maxHp-(level===70?46:70))
 h.hitCount=4;h.rhythm.gun.next=()=>false
 e.lastHit=undefined
 h.bullets.push({x:e.x-4,y:e.y-22,vx:400,vy:0,radius:2,life:1,hostile:false})
 h.projectiles()
 assert(Math.abs(e.max-e.hp-h.base('gun')*(level===70?1.75:1))<.01)
 Object.assign(a,{x:e.x-36,y:264,melee:true,airJump:false,floor:false,cut:3,connected:false,swing:.08})
 h.closeCombat({axis:0})
 assert.equal(a.airJump,level===70)
 a.connected=false;a.airJump=false;h.closeCombat({axis:0});assert(!a.airJump)
 Object.assign(a,{y:276,vy:0});frames(h,2);assert(!a.airRestored)
 console.log(level,'guard heal, fifth hit, switching and single extra jump passed')
}
