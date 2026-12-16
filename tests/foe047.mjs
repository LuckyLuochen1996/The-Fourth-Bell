import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const code=buildSync({stdin:{contents:"export {foePose,observeFoe,windSpan} from './foePose';export {Run} from './run';export {initial} from './crossing';export {orb} from './metamorph'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false})
const mod={};Function('module',code.outputFiles[0].text)(mod)
const {foePose,observeFoe,windSpan,Run,initial,orb}=mod.exports
const hit=(g,e,damage)=>g.hitEnemy(e,damage,e,'#fff')
const ticks=(g,n)=>{for(let i=0;i<n;i++)g.tick({axis:0})}
function arena(n){
 const g=new Run()
 g.invincible=true
 if(n===1){g.start(0);g.enter('tower')}
 else if(n<=3){const p=initial(n-2);p.trip.keys=3;p.trip.layer=2;g.beginTrip(p)}
 else if(n===4){g.playTheatre();g.openStage()}
 else g.playValley(true,false,undefined,n)
 return g
}

const r=new Run();r.start(0)
const [dog,eye,sentry]=r.enemies
for(const e of [dog,eye,sentry]){
 e.face=1;e.speed=57
 observeFoe(e,e.x)
 assert.equal(foePose(e).speed,0)
 e.face=-1;e.speed=0
 observeFoe(e,e.x+.5)
 assert.equal(foePose(e).speed,-60)
 assert.equal(foePose(e).face,e.kind==='hound'?-1:1)
 e.phase='warn'
 assert.equal(foePose(e).face,-1)
 assert.equal(e.speed,0)
}
eye.phase='warn'
for(const time of [.9,.01,.55]){eye.time=time;observeFoe(eye,eye.x)}
assert.equal(windSpan(eye),.55)
console.log('Idle edge, movement, rapid turn and immediate locked tell OK')

for(const count of [1,2,3]){
 const g=new Run();g.start(0);g.player.x=278
 const [h,e,s]=g.enemies
 Object.assign(h,{x:359,time:.23})
 Object.assign(e,{x:398,y:248,home:276,min:300,maxX:413,time:.23})
 Object.assign(s,{x:329,y:276,home:276,min:300,maxX:413,time:.23})
 g.enemies=[h,e,s].slice(0,count)
 const starts=new Map(),releases=new Map()
 for(let i=0;i<310;i++){
  ticks(g,1)
  for(const b of g.enemies){
   if(b.phase==='warn'&&!starts.has(b)){
    starts.set(b,i);assert.equal(windSpan(b),b===s?.83:.57)
   }
   if(b.phase!=='warn'&&starts.has(b)&&!releases.has(b))releases.set(b,i)
  }
 }
 const beats=[...releases.values()]
 assert.equal(beats.length,count)
 for(let i=1;i<count;i++)assert(beats[i]>beats[i-1])
 console.log('pack',count,'first releases',beats)
}
{
 const g=new Run();g.start(0)
 const e=g.enemies[0];e.form='warden';e.face=-1
 g.player.x=e.x-20
 const hp=e.hp
 const cut=()=>g.hitEnemy(e,10,e,'#fff',true)
 cut();assert.equal(e.hp,hp);cut();assert.equal(e.phase,'rest')
 cut();assert(e.hp<hp)
 console.log('Frontal brace and existing opening OK')
}
