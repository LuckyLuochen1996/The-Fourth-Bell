import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const output=buildSync({stdin:{contents:"export {stageOf,levelLabel} from './forge';export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,stageOf,levelLabel}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))

const frames=(g,n)=>{while(n--)g.tick({axis:0})}
const slots=new Map(),storage=()=>({getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)})
const j=new Journal(storage),p=j.data.profile,g=new Run()
g.stats=p.stats;g.bag.stash=p;g.forge=p.forge
Object.assign(g.stats,{life:40,attack:40,defeated:127,clears:7,moons:28})
Object.assign(p.forge,{gun:40,blade:40})
g.onValley=s=>{p.valley=s;assert(j.sync())}
g.onBank=()=>{if(g.mode==='won')p.valley=undefined;assert(j.sync())}
g.owned=['repair'];g.upgrades=['mag'];g.boons.force=2;g.boons.revived=true
const read=()=>{const r=new Journal(storage);assert(!r.warning);return r.data.profile}
g.playValley(false,false,g.passEntry(true,8))
assert.equal(g.boons.bonusHp,0);assert.equal(g.boons.bonusAtk,0)
const at=(x,y=276)=>{Object.assign(g.player,{x,y,floor:true});frames(g,1)}
at(882,118)
const first=g.enemies[0];g.hitEnemy(first,99999,first,'#fff')
g.loot[0].taken=true
at(1510)
const snap=read().valley
assert.equal(snap.plumes,1);assert.equal(snap.shield,1);assert.equal(read().ore,25)
assert(snap.slain.includes(0))
g.playValley(false,false,snap)
assert(g.loot[0].taken)
assert.equal(g.boons.force,2);assert(g.boons.revived);assert.equal(g.player.x,1510)
assert.equal(g.boons.bonusHp,0);assert.deepEqual(g.owned,['repair']);assert.equal(g.capacity,19)
const n=g.enemies[0]
g.hitEnemy(n,99999,n,'#fff')
g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
assert.equal(read().ore,42)
assert.equal(g.player.x,1510)
const again=g.enemies.find(v=>v.spawn===n.spawn)
assert(again.counted);g.hitEnemy(again,99999,again,'#fff');assert.equal(g.bag.pending,0)
at(4914)
assert(g.valley.arena)
g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
assert.equal(g.player.x,4740);assert.equal(g.shield,1)
at(4914)
g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240);assert(g.boss.awake);g.hitEnemy(g.boss,500000,g.boss,'#fff')
 frames(g,240)
assert.equal(g.mode,'won')
assert.equal(read().ore,762);assert.equal(read().stats.moons,36)
assert.equal(read().stats.clears,8);assert.equal(read().stats.defeated,255)
assert.equal(read().valley,undefined)
console.log('Cloud lamps, traits, shield, paid kills, boss death and one-time settlement passed')


for(const level of [79,80]){
 const h=new Run()
 Object.assign(h.stats,{attack:level,life:level});h.forge={gun:level,blade:level}
 h.playValley(true,false,undefined,8)
 const a=h.player,e=h.boss
 a.cooldown=1
 h.weave(e,true);h.weave(e,false)
 assert.equal(a.cooldown,level===80?.4:1)
 const shot={x:a.x+19,y:a.y-18,vx:-210,vy:0,hostile:true,radius:4,life:1}
 h.bullets.push({...shot},{...shot});h.tick({axis:0,guard:true})
 assert.equal(h.shield,Number(level===80))
 h.shield=0;h.bullets.push({...shot});h.projectiles();assert(!h.shield)
 a.ward=-1
 const other={...e,x:e.x-158,spawn:1}
 h.enemies.push(other);h.hitCount=4
 const fire=()=>{h.bullets.push({x:e.x-4,y:e.y-22,vx:400,vy:0,radius:2,life:1,hostile:false});h.projectiles()}
 fire()
 assert(Math.abs(other.max-other.hp-(level===80?h.base('gun')*.8:0))<.001)
 const wall={left:361,right:379,top:210,ledge:false}
 h.surfaces.push(wall);const hp=other.hp;h.hitCount=9;fire();assert.equal(other.hp,hp)
 h.surfaces.pop()
 Object.assign(a,{x:205,melee:true,cut:2,swing:.09,connected:false,floor:true})
 h.closeCombat({axis:0})
 assert(Math.abs(hp-other.hp-(level===80?h.base('blade')*1.2:0))<.001)
 const left=other.hp;a.connected=false;h.surfaces.push({...wall,left:255,right:268})
 h.closeCombat({axis:0});assert.equal(other.hp,left)
 console.log(level,'guard, swap, chain and blade reach including cover passed')
}

// The hub is scenery. Only the moving embers hit.
const road=new Run()
road.stats.life=60;road.playValley(false,false,undefined,8)
road.enemies=[]
Object.assign(road.player,{x:735,y:276,immune:0,floor:true})
frames(road,1)
assert.equal(road.player.hp,road.maxHp)
road.time=Math.PI/4.2-1/120
frames(road,1)
assert.equal(road.player.hp,road.maxHp-road.budget.trap)
Object.assign(road.player,{x:513,y:276,immune:0,floor:true})
road.tick({axis:0,jump:true,holdingJump:true})
assert(road.player.vy< -570&&road.player.airJump)
const block=new Run()
Object.assign(block.stats,{life:80,attack:80})
block.playValley(false,false,undefined,8);block.enemies=[]
function deflect(frame){
 const a=block.player
 a.ward=frame
 block.bullets.push({x:a.x+16,y:a.y-18,vx:-150,vy:0,hostile:true,radius:5,life:1})
 block.projectiles()
 assert.equal(block.bullets.length,0)
}
deflect(12);assert.equal(block.shield,0)
deflect(11);assert.equal(block.shield,1)
block.shield=0;frames(block,959);deflect(0);assert(!block.shield)
frames(block,2);deflect(0);assert.equal(block.shield,1)
const all=new Run()
Object.assign(all.stats,{clears:7,defeated:127})
all.playValley(false,false,all.passEntry(false,8))
for(const e of all.enemies)all.hitEnemy(e,99999,e,'#fff')
frames(all,5);all.player.x=4914;frames(all,1)
all.hitEnemy(all.boss,200000,all.boss,'#fff');frames(all,240)
assert(all.boss.awake);all.hitEnemy(all.boss,200000,all.boss,'#fff');frames(all,240)
assert.equal(all.bag.stash.ore,720+25*16+75*5);assert.equal(all.stats.moons,8)
console.log('Drum, wheel, guard window and cooldown, full rewards passed')
