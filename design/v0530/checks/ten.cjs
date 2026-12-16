const assert=require('assert/strict'),fs=require('fs'),es=require('esbuild')
const mod={}
Function('module',es.buildSync({stdin:{contents:"export {Run} from './run';export {initial} from './crossing'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'cjs',write:false}).outputFiles[0].text)(mod)
const {Run,initial}=mod.exports
function start(id,boss){
 const g=new Run();g.forge={blade:70,gun:70};g.stats.life=g.stats.attack=70;g.stats.skills={gun:[7,7,7],blade:[7,7,7]}
 if(id===1){g.start(0);if(boss)g.enter('tower')}
 else if(id<4){g.beginTrip(initial(id-2));if(boss)g.visit(2,82)}
 else if(id===4){g.playTheatre();if(boss)g.openStage()}
 else g.playValley(boss,false,undefined,id)
 g.player.melee=true
 return g
}
let n=0
for(let id=1;id<=10;id++){
 for(const phase of ['rest','warn','awake']){
  const g=start(id,true),e=g.boss
  assert.equal(g.chapter,id-1)
  Object.assign(e,{phase:phase==='awake'?'rest':phase,time:2,windup:2,launchX:328,launchY:276,awake:phase==='awake',hp:1e6,max:1e6,x:328,y:276,home:276})
  Object.assign(g.player,{x:220,y:276,floor:true,face:1})
  g.tick({axis:0,skill:true,slot:2})
  let lift=false
  for(let j=0;j<165;j++){
   g.tick({axis:0})
   if(g.lab.lifted.has(e))lift=true
  }
  if(e.hp===1e6)console.log(id,phase,e.x,e.y,e.phase,g.player.x,g.mode,g.skillWait);assert(e.hp<1e6||e.barrier,'contact '+id)
  assert.equal(lift,phase==='rest'&&[2,6,8].includes(id),id+' '+phase)
  assert(!g.lab.lifted.size&&!g.lab.cast);n++
 }
 for(let slot=1;slot<=3;slot++){
  const g=start(id,false)
  const b=g.map.blocks.filter(b=>b.right-b.left>65&&!g.map.spikes.some(([l,r])=>b.left+31>=l-6&&b.left+31<=r+6)).at(-1)
  const x=b.left+31
  Object.assign(g.player,{x,y:b.top,face:1,floor:true})
  g.tick({skill:true,axis:0,slot})
  if(!g.lab.cast)console.log(g.mode,slot,x,b,g.player.floor,g.player.y,g.forge,g.player.melee,g.skillWait);assert(g.lab.cast,'cast '+id)
  assert.equal(g.skillWait,(slot+1)*240)
  for(let j=0;j<225;j++){
   g.tick({axis:0})
   if(!g.lab.cast)break
  }
  assert(!g.lab.cast)
  if(slot!==2)assert.equal(g.player.x,x,id+' return')
  assert.equal(g.player.y,b.top,id+' floor');n++
 }
 console.log(id,'OK')
}
console.log(n,'cases')




// Each encounter runs its actual AI, including initial altitude and travel.
let tests=0
for(let id=1;id<=10;id++)for(const melee of [true,false])for(let slot=1;slot<=3;slot++){
 const g=start(id,true),e=g.boss,p=g.player
 Object.assign(p,{x:e.x-120,melee,face:1,floor:true})
 const startX=p.x,startHP=e.hp,armor=e.barrier||0
 g.tick({axis:0,skill:true,slot})
 const cd=(slot+1)*240
 assert.equal(g.skillWait,cd)
 for(let f=0;f<260;f++){
  if(g.mode!=='play')break
  g.tick({axis:0,swap:f===60})
  assert(Number.isFinite(p.x+p.y+e.x+e.y+e.hp+g.camera))
  if(g.lab.lifted.has(e))assert([2,6,8].includes(id)&&e.phase==='rest')
 }
 if(g.mode==='play'){
  assert.equal(p.melee,!melee,'swap '+[id,melee,slot])
  assert.equal(g.skillWait,cd-260)
  if(melee&&slot===1)assert(Math.abs(startX-p.x)<1)
 }
 assert(e.hp<startHP||(e.barrier||0)<armor,'no contact '+[id,melee,slot])
 tests++
}
console.log(tests,'live AI sequences')
