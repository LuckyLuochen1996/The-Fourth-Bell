import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const code=buildSync({stdin:{contents:"export {Run} from './run';export {initial} from './crossing'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false}).outputFiles[0].text
const {Run,initial}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
function arena(w,d,side){
 const g=new Run()
 if(w<0){g.start(0);g.enter('tower')}
 else {g.beginTrip(initial(w));g.visit(2,82)}
 const e=g.boss,p=g.player
 e.x=side===1?520:120
 Object.assign(p,{x:e.x-side*d,immune:0,cooldown:3,wardCD:120})
 g.shield=0
 return {g,p,e}
}
let passed=0,failed=0
for(const w of [-1,0,1])for(const rage of [false,true])for(const round of [0,1,2])for(const d of [100,225,390])for(const side of [1,-1]){
 const {g,p,e}=arena(w,d,side)
 Object.assign(e,{awake:rage,hp:rage?12:e.max,time:0,round})
 const start=p.hp
 let moved=0,second=false,rest=0
 for(let n=0;n<780;n++){
   let axis=0,jump=false
   const wind=e.phase==='warn',rush=e.phase==='strike',dx=e.x-p.x
   if(w===-1&&e.attack===1&&e.round>round){
     if((rage||d<300)&&dx*side> -48)axis=side
     if(!rage&&d===390&&g.bullets.some(b=>Math.abs(b.x-p.x)<34&&b.y>245))jump=true
     if(!rage&&d===225&&wind&&e.time<.22)jump=true
     if(rage&&dx*side>0&&g.bullets.some(b=>Math.abs(b.x-p.x)<98))jump=true
   }
   if(e.attack===0&&(wind||rush)){
     if((w===-1&&e.followUp)||w===1){
       if((w===1||rush)&&moved<88){axis=side;moved++}
       
     }else{
       const until=wind?e.time+(w===-1?.54:.58)*Math.abs(dx)/(Math.abs(dx)+45):Math.abs(dx)/Math.abs(e.speed)
       if(until<.39&&(p.x-e.x)*e.face>=0)jump=true
     }
   }
   if(w===1&&wind&&e.attack===1&&e.time<.14)jump=true
   if(g.bullets.some(b=>Math.abs(b.vy)<.01&&b.y>240&&Math.abs(b.x-p.x)<(b.style==='blade'&&w===-1?34:w===1?44:74)&&(p.x-b.x)*b.vx>0))jump=true
   g.tick({axis,jump:p.floor&&jump,holdingJump:true})
   if(e.followUp||e.echo)second=true
   if(p.hp!==start||p.immune||g.shield){
     console.log('hit',w,rage,round,d,side,n,e.attack,e.phase,e.time.toFixed(2),p.x|0,p.y|0,e.x|0,e.y|0,second)
     failed++;break
   }
   if(e.phase==='rest')rest++
   // Let outgoing projectiles finish in isolation. The encounters below run at normal cadence.
   if(rest&&e.phase==='idle')e.time=5
   if(rest&&e.phase==='idle'&&!g.bullets.length&&!g.heat.length){passed++;break}
   if(n===779)throw Error('stalled')
 }
}
console.log({passed,failed})
assert.equal(passed,108)
// Full encounters. Only walk, single jump and unmodified shots during recovery.
for(const w of [-1,0,1])for(const side of [1,-1]){
 const {g,p,e}=arena(w,390,side)
 const start=p.hp,seen=new Set()
 // Equip the corresponding tier for long encounters, keep original dodge controller.
 g.forge.gun=w<0?18:w===0?30:45
 g.stats.life=g.stats.attack=g.forge.gun
 let dir=0
 for(let n=0;n<55000&&g.mode==='play';n++){
   let axis=0,jump=false
   const wind=e.phase==='warn',rush=e.phase==='strike',dx=e.x-p.x
   if(wind)seen.add(Number(!!e.awake)*3+e.attack)
   if(e.attack===0&&(wind||rush)){
     if((w===-1&&e.followUp)||w===1){
       if(!dir)dir=w===1?(p.x<320?(p.x<190?1:-1):(p.x>445?-1:1)):(p.x>320?-1:1)
       if(w===-1&&wind&&Math.abs(p.x-320)>205)axis=dir
       if((w===1||rush)&&Math.abs(p.x-e.target.x)<(w===1?114:146)&&!(wind&&w===1&&dx*dir>0&&Math.abs(dx)<86))axis=dir
     }else{
       const until=wind?e.time+(w===-1?.54:.58)*Math.abs(dx)/(Math.abs(dx)+45):Math.abs(dx)/Math.abs(e.speed)
       if(until<.39&&(p.x-e.x)*e.face>=0)jump=true
     }
   }else dir=0
   if(w===-1&&e.attack===1&&wind&&(p.x-e.x)*e.face> -78)axis=-e.face
   if(w===1&&wind&&e.attack===1&&e.time<.14)jump=true
   if(g.bullets.some(b=>b.hostile&&b.style!=='feather'&&Math.abs(b.vy)<.01&&b.y>240&&Math.abs(b.x-p.x)<(w===1?44:74)&&(p.x-b.x)*b.vx>0))jump=true
   if(w===-1&&e.attack===0&&e.phase==='rest'&&Math.abs(dx)>90)axis=Math.sign(dx)
   const fire=e.phase==='rest'&&e.time<.80
   if(fire&&p.face*dx<0)axis=Math.sign(dx)
   g.tick({axis,jump:p.floor&&jump,holdingJump:true,holdingFire:fire,fire:fire&&n%16===0})
   if(start!==p.hp||p.immune||g.shield){
     console.log('damage',g.heat,g.bullets.filter(b=>b.hostile),p.immune,p.floor);console.log('full hit',w,side,n,p.x,p.y,e.x,e.y,e.phase,e.time,e.attack,e.awake,e.followUp)
     break
   }
 }
 assert.equal(g.mode,'won')
 assert.equal(p.hp,start)
 assert.equal(seen.size,6)
 console.log('full',w,side,g.mode,e.hp,p.hp,Array.from(seen))
}
// Transform instantly even during windup. Pause must stop the full two-second timer.
for(const w of [-1,0,1]){
 const {g,e,p}=arena(w,225,1)
 e.time=0;e.round=0
 const tick=()=>g.tick({axis:0})
 tick()
 assert.equal(e.phase,'warn')
 const locked={...e.target}
 g.hitEnemy(e,e.max/2,e,'#fff')
 assert(!e.awake&&e.shift===2&&e.phase==='idle')
 assert.deepEqual(e.target,locked);assert(!e.echo&&!e.followUp)
 const left=e.shift
 g.mode='pause';tick();assert.equal(e.shift,left)
 g.mode='play'
 for(let i=0;i<240&&!e.awake;i++)tick()
 assert(e.awake&&e.phase==='idle'&&!e.shift)
}
// Standing still in the live furnace breath takes damage even through the ward.
{
 const {g,e,p}=arena(1,100,1)
 p.wardCD=0;e.round=2;e.time=0
 for(let i=0;i<180&&p.hp===100;i++)g.tick({axis:0,guard:i===124})
 assert(p.ward>=0&&p.ward<36)
 assert.equal(p.hp,28)
}
console.log('Committed transitions, pause, recovery and non-projectile heat passed')
// Reversing during the windup must change the second pounce, not its flight.
{
 const {g,e,p}=arena(-1,225,1)
 Object.assign(e,{x:320,awake:true,followUp:true,phase:'warn',time:.1,attack:0})
 p.x=170;g.enemyStep(e);assert.equal(e.target.x,128)
 p.x=410;while(e.phase==='warn')g.enemyStep(e)
 assert.equal(e.target.x,452)
 p.x=80;while(e.phase==='strike')g.enemyStep(e)
 assert.equal(e.x,452)
}
for(const [x,offset] of [[316,.28],[543,1.7]]){
 const {g,p,e}=arena(1,225,1)
 assert(g.map.traps.some(t=>t.type==='lava'&&t.x===x&&t.offset===offset))
 p.x=x;e.time=5;g.time=2.65+1.6-offset
 g.tick({axis:0});assert.equal(p.hp,64)
}
console.log('Tracking through windup, committed flight and both independent lava vents passed')
