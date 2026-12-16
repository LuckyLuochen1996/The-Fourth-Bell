import {mainRoute} from '../../../tests/routes.mjs'
import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'

const bundled=buildSync({stdin:{contents:"export {Rhythm} from './forge';export {Run} from './run';export {obstacle} from './terrain'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,obstacle,Rhythm}=await import('data:text/javascript;base64,'+Buffer.from(bundled.outputFiles[0].contents).toString('base64'))
const game=new Run()
// Deterministic non-critical damage for frame assertions. Live routes use the real rhythm.
const next=Rhythm.prototype.next
Rhythm.prototype.next=()=>false
const step=(input={},count=1)=>{for(let frame=0;frame<count;frame++)game.tick({axis:0,...input})}
for(const layout of [0,7]){
 game.start(layout)
 for(const area of ['street','roof','drain']){
  game.enter(area)
  assert.equal(game.enemies.filter(enemy=>enemy.kind==='owl').length,1)
  assert.equal(game.enemies.length,{street:15,roof:16,drain:18}[area])
  const supports=([left,top])=>game.map.blocks.some(block=>block.left<=left&&left<=block.right&&top===block.top)
  for(const item of [game.map.relay,...game.map.boards,...game.map.boxes])assert(supports(item),area+item)
  for(const [left,right,top] of game.map.spikes)assert(supports([left,top])&&supports([right,top]))
 }
}
game.start(0)
game.player.x=184
const dog=game.enemies[0]
dog.x=285
game.bullets=[150,300].map(x=>({x,y:250,vx:0,vy:0,hostile:true,radius:4,life:1}))
step({pulse:true})
assert.equal(game.pulse.targets.length,0)
assert.equal(dog.hp,125)
assert.equal(game.bullets.length,1)
assert.equal(game.planks[0].hp,3)
assert.equal(game.pulseWait,8)
step({pulse:true})
assert(game.pulseWait<8)
game.enter('tower')
game.player.x=154
game.boss.x=154
game.boss.y=211
assert(!game.map.blocks.some(b=>b.ledge))
game.surfaces=[...game.surfaces,{left:72,right:196,top:211,ledge:true}] // synthetic cover fixture
game.pulseWait=0
step({pulse:true})
assert.equal(game.boss.hp,3600)
game.start(1)
game.owned=['slide','surge']
game.player.cooldown=.46
game.enemies=Array.from({length:4},(_,index)=>({...game.enemies[0],hp:35,x:127+index*20}))
step({pulse:true})
assert.equal(game.pulse.targets.length,3)
assert.equal(game.kills,3)
assert.equal(game.player.cooldown,0)
assert.equal(game.enemies.length,1)
console.log('All maps supported, cover, cooldown, targets and synergy passed')
game.start(7)
for(let index=0;index<3;index++){step({fire:true});step({},48)}
assert(game.hatchOpen)
for(let frame=0;frame<125&&game.player.x<244;frame++)step({axis:1})
step({down:true})
assert(game.nearHatch)
const {map,planks,enemies,loot,cleared}=game
game.reroll=game.relayTaken=true
step({secret:true})
assert(game.inVault)
game.player.x=176
game.player.y=211;game.player.floor=true
step({down:true})
assert(game.loot[0].taken)
Object.assign(game.player,{x:62,y:276})
step({secret:true})
assert(!game.inVault&&!game.vaultDone)
step({secret:true})
assert(game.loot[0].taken)
assert.equal(game.enemies[0].hp,250)
let first=false,second=false
for(let index=0;index<245;index++){
 step({axis:game.player.x<267?1:0})
 if(game.enemies[0].followUp)first=true
 if(game.enemies[0].phase==='rest'&&game.bullets.some(shot=>shot.style==='feather'))second=true
}
assert(first&&second)
for(let frame=0;frame<1200&&game.inVault;frame++){
 const owl=game.enemies[0]
 const range=owl?owl.x-game.player.x:500
 step({axis:Math.abs(range)>117?Math.sign(range):0,pulse:Math.abs(range)<125,fire:!!owl&&frame%19===0&&!!game.target})
}
assert(game.vaultDone&&game.pulseTime===6&&!game.pulseWait&&!game.inVault)
assert(game.reroll&&game.relayTaken)
for(const [key,value] of Object.entries({map,planks,enemies,loot,cleared}))assert.equal(game[key],value)
assert.equal(game.kills,1)
assert(!game.hatchOpen)
assert.equal(game.player.reserve,60)
step({pulse:true})
assert.equal(game.pulseWait,6)
game.start()
assert(!game.vaultDone&&game.pulseTime===8&&!game.pulseWait&&!game.inVault)
console.log('Two volleys, vault clear, no farming, reward, resume and restart passed')

game.start(0)
game.player.x=220
game.enemies=game.enemies.slice(0,1)
game.enemies[0].x=276
step({swap:true,fire:true})
step({},20)
assert.equal(game.player.ammo,12)
assert.equal(game.enemies[0].hp,125)
assert.equal(game.planks[0].hp,1.5)
assert.equal(game.target,undefined)
step({fire:true})
step({},35)
assert(game.hatchOpen)
assert.equal(game.enemies[0].hp,125)
assert.equal(game.player.ammo,12)
game.start(0)
game.player.x=220
game.enemies=game.enemies.slice(0,1)
game.enemies[0].x=276
step({swap:true})
step({swap:true})
step({},24)
assert(!game.player.melee)
for(let shot=0;shot<3;shot++){
 step({fire:true})
 step({},25)
 assert.equal(game.planks.find(board=>board.left===232)?.hp??0,2-shot)
}
assert.equal(game.enemies[0].hp,125)

game.start(0)
game.enter('tower')
game.player.x=260
game.boss.x=319
game.boss.time=3
step({swap:true,fire:true})
step({},15)
assert.equal(game.boss.hp,3577.5)
step({fire:true})
step({},40)
assert.equal(game.player.cut,1)
assert.equal(game.boss.hp,3555)
step({fire:true})
step({},51)
assert.equal(game.player.cut,2)
assert.equal(game.boss.hp,3510)
step({},60)
assert.equal(game.boss.hp,3510)
step({jump:true,fire:true})
assert.equal(game.player.cut,3)
step({},16)
assert.equal(game.boss.hp,3487.5)
step({roll:true})
assert.equal(game.player.swing,0)
assert.equal(game.player.ammo,12)
game.start(1)
assert(!game.player.melee&&!game.player.swing)
game.player.x=350
game.player.y=218
game.enemies=game.enemies.slice(0,1)
game.enemies[0].x=372
game.enemies[0].y=248
game.enemies[0].phase='rest'
step({swap:true,fire:true})
step({},15)
assert.equal(game.enemies[0].hp,125)
game.start(0)
game.player.x=276
game.enemies=game.enemies.slice(0,1)
step()
assert.equal(game.target,game.enemies[0])
step({fire:true})
step({},18)
assert.equal(game.enemies[0].hp,110)
game.start(0)
game.enter('tower')
game.player.x=225
game.boss.x=270
game.boss.awake=true;game.boss.hp=1
step({swap:true,fire:true})
step({},14)
assert.equal(game.mode,'won')
assert(game.fallen.length)
const elapsed=game.elapsed
step({},140)
assert.equal(game.fallen.length,0)
assert.equal(game.elapsed,elapsed)
console.log('Blocked strikes, three hits, combo, jump, roll cancel, boss finish and restart passed')

// Switch requests own a separate one-tap buffer. A previous combo tap cannot fire a shot.
function duel(owned=[]){
 game.start(0)
 game.enter('tower')
 game.player.x=265
 game.boss.x=318
 game.boss.time=30
 game.owned=owned
 return game.player
}
let p=duel(['weave','slide'])
step({fire:true})
step({},6)
assert.equal(game.boss.hp,3585)
step({swap:true,fire:true})
step({},1)
p.cooldown=.8
step({swap:true})
step({fire:true})
step({},3)
assert.equal(game.boss.hp,3555)
assert(p.melee&&p.cooldown<.5)
step({},6)
assert(!p.melee&&p.draw>0&&p.ammo===11)
step({},19)
assert.equal(p.ammo,10)
assert.equal(game.boss.hp,3532.5)
assert.equal(game.hitCount,2)
assert.equal(game.combo.name,'疾行')
step({},150)
step({swap:true,fire:true})
step({},14)
assert.equal(game.boss.hp,3510)
step({fire:true})
step({swap:true})
step({},50)
assert.equal(p.ammo,10)
p=duel()
game.autoAim=false
step({swap:true,fire:true})
step({swap:true,fire:true,axis:-1})
step({},30)
assert(game.bullets.some(shot=>!shot.hostile&&shot.vx<0))
assert.equal(p.ammo,11)
game.autoAim=true
p=duel()
step({roll:true,swap:true,fire:true})
step({},31)
assert(!p.melee&&!p.swing)
step({},4)
assert(p.melee&&p.swing)
step({swap:true,fire:true})
step({swap:true})
step({},55)
assert(p.melee&&!p.swing&&p.ammo===12)
p=duel()
p.ammo=5
step({reload:true})
step({},20)
step({swap:true})
assert(!p.reload)
step({swap:true,fire:true})
step({},20)
assert.equal(p.ammo,4)
assert.equal(p.reserve,36)
p=duel(['moon','tide'])
p.cooldown=.75
game.pulseWait=5
game.bullets=[315,320,312,235,312].map((x,i)=>({x,y:256,vx:0,vy:0,hostile:i!==4,radius:4,life:1,style:i===2?'quake':undefined}))
Object.assign(game.bullets[4],{x:284,y:266})
step({swap:true,fire:true})
step({},11)
assert.equal(game.bullets.length,3)
assert(game.bullets.some(shot=>shot.style==='quake')&&game.bullets.some(shot=>!shot.hostile))
assert(game.pulseWait>3.8&&game.pulseWait<4)
assert.equal(p.cooldown,0)
assert.equal(game.combo.name,'回澜')
p=duel(['moon','repair'])
p.hp=4
game.repairHits=7
game.enemies.push({...game.boss,x:309})
p.y=272;p.floor=false;p.cooldown=.8
step({swap:true,fire:true})
step({},15)
assert(game.enemies.every(enemy=>enemy.hp===3570))
assert.equal(p.hp,8)
assert.equal(game.repairHits,8)
assert(p.cooldown>.3&&p.cooldown<.4)
assert.equal(game.hitCount,0)
game.start(0)
game.owned=['tide']
game.player.x=214
game.bullets=[{x:270,y:256,vx:0,vy:0,hostile:true,radius:4,life:1}]
step({swap:true,fire:true})
step({},14)
assert.equal(game.bullets.length,1)
assert.equal(game.planks[0].hp,1.5)
for(const key of [undefined,'moon','tide','weave','guard','vault','repair','surge','counter','slide']){
 game.start(0)
 if(key)game.owned=[key]
 game.mode='choice'
 game.choose('drain')
 const previous=game.offers
 game.reroll=true
 game.refreshTraits()
 assert.equal(new Set([...previous,...game.offers]).size,6)
 for(const hand of [previous,game.offers]){
  assert(!hand.includes(key)&&!hand.includes(undefined))
  assert.equal(hand.filter(card=>['moon','tide','weave','counter','slide','vault'].includes(card)).length,0)
 }
}
console.log('Switch timing, directional fire, roll buffer, no free ammo, blade perks, cover and rerolls passed')

function visitFoundry(area){
 game.start(7)
 game.enter(area)
 for(let i=0;i<3;i++){step({fire:true});step({},30)}
 assert(game.hatchOpen)
 for(let i=0;i<80&&!game.nearHatch;i++)step({axis:1})
 assert(game.nearHatch)
 const route=game.map
 game.cleared=2
 game.reroll=game.relayTaken=true
 step({secret:true})
 assert(game.inBelfry&&game.nearReturn)
 return route
}
for(const area of ['roof','drain']){
 const route=visitFoundry(area)
 step({},30)
 const elite=game.enemies[0]
 assert(elite.x<430&&elite.phase==='idle')
 game.player.x=226
 step({},34)
 assert.equal(elite.phase,'warn')
 const landing=elite.target.x
 step({axis:-1},30)
 assert.equal(elite.target.x,landing)
 step({},90)
 assert(elite.phase==='strike'&&elite.y<214)
 step({},40)
 assert.equal(elite.phase,'warn')
 assert.equal(elite.attack,1)
 assert.equal(elite.x,landing)
 assert.equal(game.player.hp,100)
 step({},63)
 assert.equal(game.player.hp,71)
 step({},50)
 assert.equal(elite.phase,'rest')
 game.player.x=62
 step({secret:true})
 assert(!game.inSideRoom&&!game.belfryDone&&game.reroll&&game.cleared===2)
 assert.equal(game.map,route)
 step({secret:true})
 assert.equal(game.enemies[0].hp,250)
 const melee=area==='roof'
 const ammo=game.player.ammo
 if(melee)step({swap:true})
 for(let frame=0;frame<1500&&game.inBelfry;frame++){
   const foe=game.enemies[0],dx=foe?foe.x-game.player.x:300
   const axis=!foe?1:Math.abs(dx)>(melee?48:155)||dx*game.player.face<0?Math.sign(dx):0
   step({axis,fire:!!foe&&frame%18===0&&Math.abs(dx)<(melee?66:225)})
 }
 assert(!game.inSideRoom&&game.belfryDone&&game.shield===1)
 if(melee)assert.equal(game.player.ammo,ammo)
 assert(game.kills===1&&game.cleared===2&&game.map===route&&game.reroll)
 assert(!game.hatchOpen&&!game.vaultDone)
 step({secret:true})
 assert(!game.inSideRoom&&game.shield===1)
}
visitFoundry('roof')
game.player.x=205
step({},201)
assert.equal(game.player.hp,71)
step({},90)
assert.equal(game.player.hp,71)
game.start()
assert(!game.belfryDone&&!game.inSideRoom&&!game.shield)
console.log('Belfry patrol, leap lock, sweep, withdrawal, blade and gun clears, route restore and reset passed')

p=duel()
game.boss.awake=true;game.boss.hp=1
step({swap:true,fire:true})
step({},3)
step({pulse:true})
assert.equal(game.kills,1)
assert.equal(game.fallen.length,1)
assert.equal(game.mode,'won')
// Measure hits against each actual spawn at fixed range, with pursuit disabled only here.
// The independent traversal trials below use the full enemy logic.
function countCuts(kind,room,expectedHP,expectedHits,expectedFrame,perks=[]){
 const trial=new Run()
 trial.start(0)
 if(room==='tower')trial.enter('tower')
 if(room==='vault'||room==='belfry'){
   if(room==='belfry')trial.enter('roof')
   trial.planks.shift()
   trial.player.x=trial.hatchX
   trial.tick({axis:0,secret:true})
   assert(trial.inSideRoom)
 }
 const foe=trial.enemies.find(e=>e.kind===kind)
 assert.equal(foe.hp,expectedHP)
 trial.owned=perks
 trial.enemies=[foe]
 Object.assign(foe,{x:137,y:276})
 trial.enemyStep=()=>{}
 trial.player.x=82
 let hits=0,frame=0
 for(;frame<6000&&foe.hp;frame++){
   const before=foe.hp+(foe.barrier??0)
   trial.tick({axis:0,swap:frame===0,holdingFire:true,fire:frame%108===0})
   if(foe.hp+(foe.barrier??0)<before)hits++
 }
 assert.equal(foe.hp,0)
 assert.equal(hits,expectedHits,kind)
 assert.equal(frame-1,expectedFrame,kind)
 assert.equal(trial.kills,1)
}
for(const k of ['eye','hound','sentry','owl'])countCuts(k,'street',125,5,151)
countCuts('owl','vault',250,9,298)
countCuts('mantis','belfry',250,9,298)
countCuts('wolf','tower',3600,120,4510)
countCuts('wolf','tower',3600,111,4186,['moon'])
console.log('Unupgraded hit counts and lethal frames verified for seven encounters, plus Moon bonus')


// Timed cuts, hold/release, airborne redirects, mixed damage and obstruction.
p=duel()
const contacts=[]
let oldHp=3600
for(let i=0;i<210;i++){
 step({swap:i===0,holdingFire:true})
 if(game.boss.hp!==oldHp){contacts.push(i);oldHp=game.boss.hp}
}
assert.deepEqual(contacts,[4,43,82])
assert.equal(oldHp,3510)
step({},35)
assert(!p.swing&&game.boss.hp===3510)
assert.deepEqual(game.impacts,[])
step({fire:true})
assert.equal(p.cut,0)
assert(p.swing>0)
const arc=[]
for(const attack of [false,true]){
 game.start(0)
 game.enemies=[]
 const player=game.player,track=[],directions=[]
 let previous=false
 for(let i=0;i<110;i++){
   step({swap:i===0,jump:i===0,holdingJump:true,holdingFire:attack})
   track.push([player.x,player.y,player.vy])
   if(!player.floor&&player.connected&&!previous)directions.push(player.airUp)
   previous=player.connected
 }
 arc.push(track)
 if(attack)assert.deepEqual(directions,[true,false,true,false,true,false])
}
assert.deepEqual(arc[0],arc[1])
step({holdingFire:true},100)
assert(game.player.floor&&!game.player.swing)
p=duel()
const mash=[]
for(let i=0;i<250;i++){
 const hp=game.boss.hp
 step({swap:i===0,fire:i%6===0,holdingFire:i%6<3})
 if(game.boss.hp!==hp){
   const f=game.impacts.at(-1)
   mash.push([i,f.up,f.horizontal])
 }
}
assert.deepEqual(mash,[[4,true,false],[43,false,false],[82,false,true],[112,true,false],[151,false,false],[190,false,true],[220,true,false]])
p=duel()
step({swap:true,fire:true})
step({},8)
step({jump:true,fire:true})
assert.equal(p.cut,3)
step({roll:true})
assert.equal(p.swing,0)
game.start(0)
game.player.x=189
step({fire:true})
step({},15)
step({swap:true,fire:true})
step({},9)
assert.equal(game.planks[0].hp,.5)
step({fire:true})
step({},47)
assert(game.hatchOpen&&game.broken===1)
assert.equal(game.hitCount,0)
console.log('Bounded ground combo, hold/release, six aerial swings, unchanged jump physics, jump cancel and mixed door damage passed')
Rhythm.prototype.next=next
const rng=Math.random
let retries=0, runs=0, discoveries=0
for(const pass of [-1,0,1,2])for(const style of ['gun + pulse','gun','blade'])for(const layout of [0,1,6,7])for(const route of ['roof','drain']){

 if(pass>=0){
   let seed=120000+pass*300+layout
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 }
 const game=new Run()
 // Path regression at standard growth. Separate balance tests use all levels.
 Object.assign(game.stats,{life:30,attack:30,crit:5,clears:1})
 Object.assign(game.forge,{gun:30,blade:30})
 if(process.env.FERNFALL_MAX==='1')game.forge={gun:30,blade:30}
 const blade=style==='blade'
 const revives=mainRoute(game,obstacle,style,layout,route,pass)
 if(pass>=0){
   assert(game.owned.length>0)
   if(game.mode!=="won")console.log(pass,style,route,layout,game.area,game.player.x,game.player.y,game.player.hp,game.cleared)
   assert(game.bag.secured>=8&&game.bag.secured===game.bag.stash.ore&&!game.bag.pending)
   if(game.bag.stash.archive.length)discoveries++
   runs++
   if(revives)retries++
 }
 if(pass===-1&&blade)assert(game.hitCount===0&&game.player.ammo===game.capacity&&game.player.melee)
 if(game.mode!=='won')console.log({pass,revives,hp:game.player.hp,cleared:game.cleared,alive:game.enemies.map(e=>Math.round(e.x))})
 assert.equal(game.mode,'won',style+' '+route+' layout '+layout+' stopped at '+game.area+' '+game.player.x)
}
Math.random=rng
console.log(runs,'live draft routes passed;',retries,'used respawn;',discoveries,'found artifacts')
console.log('All eight paths passed with fixed traits, blade alone, gun alone and gun + pulse')

