import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const code=buildSync({stdin:{contents:"export {foePose,observeFoe,windSpan} from './foePose';export * from './tactics';export {Run} from './run';export {initial} from './crossing';export {orb} from './metamorph'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false})
const mod={};Function('module',code.outputFiles[0].text)(mod)
const {foePose,observeFoe,windSpan,Run,initial,orb}=mod.exports
const hit=(g,e,damage)=>g.hitEnemy(e,damage,e,'#fff')
const ticks=(g,n)=>{for(let i=0;i<n;i++)g.tick({axis:0})}

const api=mod.exports
function setup(){
 const g=new Run();g.start(0)
 g.player.x=350
 const [h,e,s]=g.enemies
 g.enemies=[h,e,s]
 for(const [i,b] of g.enemies.entries())Object.assign(b,{x:300-i*20,y:276,home:276,min:250,maxX:460,time:0})
 return {g,h,e,s}
}
{
 const {g,h,e}=setup()
 g.enemyStep(h);assert.equal(h.target.x,404)
 g.player.x=400;g.enemyStep(h);assert.equal(h.target.x,404)
 g.player.x=350;e.x=430;assert.equal(api.flank(g,h,388,106),338)
 for(const n of [4,9]){Object.defineProperty(g,'chapter',{value:n-1,configurable:true});assert.equal(api.flank(g,h,388,106),388)}
 console.log('Flank, hold near side, lock and exclusions OK')
}

{
 const {g,e}=setup()
 Object.assign(e,{x:310,phase:'rest',time:1,patrol:1})
 ticks(g,12);assert(e.x<310&&e.face===1)
 const x=e.x;e.phase='warn';e.time=.4
 api.disengage(g,e,x);assert.equal(e.x,x)
 e.phase='rest';e.min=x;api.disengage(g,e,x);assert.equal(e.x,x)
 e.min=250;g.surfaces.push({left:x-10,right:x-8,top:199,ledge:false})
 api.disengage(g,e,x);assert.equal(e.x,x)
 console.log('Recovery spacing, no retreat on tell, ledge and wall OK')
}

{
 const {g,e}=setup()
 g.surfaces=[] // open lane, then insert overhead platform
 Object.assign(e,{kind:'owl',y:242})
 const move=()=>{for(let i=0;i<100;i++)e.y=api.flightLane(g,e,242,14,0)}
 move();assert.equal(e.y,228)
 g.player.x=449;move();assert.equal(e.y,256)
 g.player.y=196;move();assert.equal(e.y,228)
 g.player.y=276;g.surfaces.push({left:250,right:310,top:223,ledge:true})
 move();assert(e.y<=239)
 console.log('High, low, raised player and ceiling clearance OK')
}

for(const [n,first,second] of [[6,2,0],[7,0,1],[8,3,0],[9,3,3],[10,3,0]]){
 const g=new Run();g.playValley(false,false,undefined,n)
 const e=g.enemies.find(b=>b.kind==='mantis')
 assert(e,'stage '+n)
 g.enemies=[e];g.player.x=e.x-45;g.player.y=e.y
 const attacks=[]
 for(let j=0;j<3;j++){
  e.phase='idle';e.time=0;g.player.y=e.y;g.player.x=e.x-45
  ticks(g,1)
  assert.equal(e.phase,'warn');attacks.push(e.attack)
 }
 assert.deepEqual(attacks,[first,second,first])
 console.log('elite',n,attacks)
}
