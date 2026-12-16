import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const code=buildSync({stdin:{contents:"export {stone,passStep,cliffs} from './valley';export {sprays,canopy} from './bloom';export {docks,cargo} from './harbor';export {spin,spindle} from './cloud';export {Run} from './run';export {stepRites} from './rites';export {zenithAI,solarStep} from './zenith'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'esm',write:false})
const {stone,passStep,cliffs,sprays,canopy,docks,cargo,spin,spindle,Run,stepRites,zenithAI,solarStep}=await import('data:text/javascript;base64,'+Buffer.from(code.outputFiles[0].contents).toString('base64'))
function make(){
 const g=new Run();g.playValley(true,false,undefined,9);g.player.immune=0;g.shield=0
 assert(!g.invincible);g.player.x=320
 return g
}
function edge(name,values,test){
 console.log(name,values.map(v=>v+'='+Number(test(v))).join(' '))
}
function star(x,y){
 const g=make(),a=g.player,h=a.hp
 g.bullets=[{x:a.x+x,y:a.y-17-y,vx:0,vy:0,radius:6,hostile:true,life:1,pattern:'reverse',age:0,fxTier:'boss'}]
 g.projectiles();return a.hp<h
}

assert(star(13.99,0)&&!star(14,0)&&star(11,22)&&!star(12,22))
for(const t of [0,1.54,1.56,2.29,2.5,2.9,3.6]){
 const g=new Run();g.playValley(false,false,undefined,5);g.time=t
 Object.assign(g.player,{x:cliffs[0],y:stone(t,0),floor:false})
 let hits=0;passStep(g,()=>hits++);assert.equal(hits,Number(t>=2.3&&t<=3.02))
}
for(let id=5;id<=9;id++){
 const g=new Run();g.playValley(false,false,undefined,id)
 const e=g.enemies.find(e=>e.home<30)
 Object.assign(e,{frozen:120,frostLock:200,phase:'idle'})
 for(let i=0;i<121;i++)g.tick({axis:0})
 assert.equal(e.frozen,0);assert.equal(e.frostLock,79)
 if(id===5)for(const owl of g.enemies.filter(x=>x.kind==='owl'&&x.home<0)){
   for(let i=0;i<300;i++){g.enemyStep(owl);assert(Math.abs(owl.y-owl.home)<=48)}
 }
}
console.log('Rock states, cross-layer clocks, owl heights, projectile corners OK')

for(let id=5;id<=9;id++){
 const g=new Run();g.playValley(false,false,undefined,id)
 const a=g.player
 if(id===5){
  const b=g.map.blocks.find(b=>b.fragile&&b.top<0)
  Object.assign(a,{x:b.left+20,y:b.top,floor:true})
  g.fragileFloors();g.time+=.49;g.fragileFloors();assert(!g.surfaces.includes(b))
  g.time+=2.2;g.fragileFloors();assert(g.surfaces.includes(b))
 }else if(id<=8){
  g.time=1.3
  const point=id===6?{x:canopy[0][0],y:canopy[0][1]-30}:id===7?cargo(g.time,0):spindle(8,g.time,1)
  const fn=id===6?sprays:id===7?docks:spin
  Object.assign(a,{x:point.x,y:point.y+12})
  let hits=0;fn(g,()=>hits++);assert.equal(hits,1)
  a.roll=.1;fn(g,()=>hits++);assert.equal(hits,1)
  a.roll=0;a.x=80;fn(g,()=>hits++);assert.equal(hits,1)
 }
}
console.log('High platforms, cycling hazards, dodge and spacing OK')

{
 const g=make()
 g.surfaces.push({left:345,right:380,top:80,ledge:false})
 g.spell={x:320,y:150,vx:3.6,vy:0,fire:true,age:114,hit:new Set()}
 g.advanceSpell()
 const f=g.rings.find(r=>r.front).front
 assert.equal(f.length,64);assert.equal(f[0],24);assert.equal(f[32],58)
}
for(const [fire,age,height] of [[true,47,172],[true,109,75],[false,109,107]]){
 for(const [x,y,expected] of [[108,height,1],[109,height,0],[0,height+1,0]]){
  const g=make(),e=g.boss
  Object.assign(e,{kind:'hound',fxTier:'ordinary',x:320+x,y:276-y})
  const r=g.drop(320,205,fire,9,true);r.age=age
  let hits=0;stepRites(g,()=>hits++);assert.equal(hits,expected)
 }
}
console.log('Wave occlusion and sword edge OK')
