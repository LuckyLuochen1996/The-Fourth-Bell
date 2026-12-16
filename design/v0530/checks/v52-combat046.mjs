import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const code=buildSync({stdin:{contents:"export {recoilPose,bladePose,cuts} from './strikes';export {makeBoard} from './terrain';export {placeLabel} from './damage';export {CastInput} from './castInput';export {Run} from './run';export {initial} from './crossing';export {worlds} from './expedition';export {blocking} from './ward'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false}).outputFiles[0].text
const {recoilPose,bladePose,cuts,makeBoard,placeLabel,CastInput,Run,initial,worlds,blocking}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const g=new Run()
const step=(input={},n=1)=>{while(n--)g.tick({axis:0,...input})}
function reset(){
 g.start(0);g.enter('tower');g.enemies=[g.boss];g.boss.time=99;g.player.x=200
 return g.player
}

let seed=31000
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
g.invincible=false
for(const rank of [0,90])for(const scene of ['wolf','air','wood','wall','miss','gun','metal']){
 const a=reset(),e=g.boss
 g.stats.attack=g.stats.life=g.forge.gun=g.forge.blade=rank
 a.melee=scene!=='gun'
 e.x=a.x+42;e.y=a.y;e.hp=100000
 if(scene==='metal'){g.enemies.push({...e,x:510});e.kind='mantis';e.fxTier='elite'}
 if(scene==='miss'||scene==='wood')e.x=490
 const b=makeBoard([a.x+31,a.y,65])
 if(scene==='wood'){g.planks=[b];g.surfaces=[...g.surfaces,b]}
 if(scene==='wall')g.surfaces=[...g.surfaces,{left:a.x+27,right:a.x+32,top:a.y-70,ledge:false}]
 let sounds=[],hits=0
 g.sound=k=>sounds.push(k)
 for(let i=0;i<110;i++){
  const input={fire:i===0,holdingFire:a.melee,jump:scene==='air'&&i===0,axis:scene==='air'&&i>6?-1:0}
  const hp=e.hp,wood=b.hp
  step(input)
  if(hp>e.hp)hits++
  if(a.swing&&Math.abs(cuts[a.cut].span-a.swing-cuts[a.cut].contact)<1e-6){
   assert.equal(bladePose(a).drive,1)
   assert(Math.abs(bladePose(a).angle)<1e-6)
  }
  if(scene==='wolf'&&[0,36,72].includes(i))assert.equal(a.swing,.30)
  if(scene==='air'&&i===18)assert.equal(a.face,-1)
  if(hp>e.hp||sounds.length||a.swing&&Math.abs(cuts[a.cut].span-a.swing-cuts[a.cut].contact)<1e-6||[13,108].includes(i))
   console.log(rank,scene,i,a.cut,bladePose(a).drive.toFixed(3),a.kick,a.face,hp-e.hp,wood-b.hp,g.numbers.filter(f=>!f.age).map(f=>f.label).join(','),sounds.join(','))
  sounds=[]
 }
 if(scene==='wood')assert.equal(b.hp,0)
 if(scene==='wall'||scene==='miss')assert.equal(hits,0)
 if(scene==='wolf'&&!rank)assert.equal(hits,3)
 if(scene==='gun')assert.equal(hits,rank?3:1)
}

{
 const a=reset();a.melee=true
 step({fire:true});step({roll:true})
 assert(a.roll&&!a.swing&&!a.queued)
}

for(const axis of [-1,1]){
 const a=reset(),e=g.boss
 e.x=a.x+axis*55;e.y=a.y
 const hp=e.hp,ammo=a.ammo,reserve=a.reserve
 g.surfaces=[...g.surfaces,{left:a.x+axis*21-3,right:a.x+axis*21+3,top:a.y-120,ledge:false}]
 step({axis,jump:true,fire:true})
 assert.equal(a.face,axis);assert.equal(a.ammo,ammo-1);assert.equal(recoilPose(a.kick),1)
 step({},14);assert.equal(e.hp,hp);assert.equal(recoilPose(a.kick),0)
 step({reload:true});assert(a.reload)
 step({swap:true});assert(!a.reload&&a.melee)
 step({},110);assert.equal(a.ammo+ a.reserve,ammo+reserve-1);assert.equal(a.ammo,ammo-1)
}
{
 const a=reset();a.ammo--
 const total=a.ammo+a.reserve
 step({reload:true});step({},104)
 assert.equal(a.ammo,g.capacity);assert.equal(a.ammo+a.reserve,total)
}

for(const delay of [0,1,21,22,23]){
 const a=reset(),q=new CastInput()
 g.stats.skills.gun=[1,0,0];g.forge.gun=10
 a.reload=delay? .86-(104-delay)/120:0
 let sent=0
 for(let i=0;i<45;i++){
  const skill=q.poll(g,new Set(i?[]:['Digit1']))
  if(skill)sent++
  step({skill,slot:q.slot})
 }
 assert.equal(sent,delay<22?1:0,String(delay))
 assert.equal(!!g.skillWait,delay<22)
}
{
 const a=reset(),q=new CastInput()
 assert(!q.poll(g,new Set(['KeyU','KeyI'])))
 q.clear();assert(!q.poll(g,new Set()))
 step({swap:true,fire:true});step({},20);assert(a.melee&&a.swing)
 step({guard:true});assert(!a.swing&&a.ward>=0)
 step({},36);assert.equal(a.ward,-1)
 step({jump:true});assert(a.vy<0)
}

{
 const a=reset()
 g.stats.life=10;g.stats.revive=true
 g.shield=2
 for(const label of ['抵挡','破盾']){
  a.immune=0
  const hp=a.hp
  g.hurt(false,100)
  assert.equal(a.hp,hp);assert.equal(g.numbers.at(-1).label,label)
 }
 a.immune=0;a.hp=7;g.hurt(false,50)
 assert.equal(g.numbers.at(-1).label,'−7')
 assert.equal(a.hp,Math.ceil(g.maxHp/2));assert(g.boons.revived)
 a.immune=0;g.hurt(false,99999);assert.equal(g.mode,'dying')
 for(let i=0;i<600&&g.mode!=='play';i++)step()
 assert.equal(g.mode,'play');assert(g.player.hp>0&&!g.numbers.length)
}

for(const cx of [68,320,572]){
 const boxes=[{x:cx,y:165,w:14,h:22}]
 for(let i=0;i<12;i++){
  const b=placeLabel(boxes,cx,165,65,18)
  assert(b.x>=68&&b.x<=572&&b.y>=64&&b.y<=315)
  assert(!boxes.some(o=>Math.abs(o.x-b.x)<o.w+b.w&&Math.abs(o.y-b.y)<o.h+b.h-.01))
  boxes.push(b)
 }
}
