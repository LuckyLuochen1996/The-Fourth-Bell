import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const code=buildSync({stdin:{contents:"export {Run} from './run';export {plans,spring} from './skyways'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'esm',write:false})
const {Run,plans,spring}=await import('data:text/javascript;base64,'+Buffer.from(code.outputFiles[0].contents).toString('base64'))
for(const id of process.argv.length>2?process.argv.slice(2):Object.keys(plans)){
 const g=new Run(),{path,spurs}=plans[id]
 g.playValley(false,false,undefined,+id)
 const a=g.player,items=g.valley.route.items
 g.invincible=true
 // Isolate traversal from stagger. Spawn and enemy logic remain live.
 const at=([x,y])=>Object.assign(a,{x,y,vy:0,floor:true,airJump:true})
 const jump=([x,y])=>{
  const from=[a.x,a.y]
  let extra=false
  for(let i=0;i<260;i++){
   const dx=x-a.x
   const boost=!extra&&i>20&&a.vy>=0&&a.y>y-12
   g.tick({axis:Math.abs(dx)<1?0:Math.sign(dx),jump:i===0||boost,holdingJump:from[1]>y})
   if(boost)extra=true
   if(a.floor){
    if(a.y<y&&Math.abs(a.x-x)<105){g.tick({axis:Math.sign(dx),down:true,jump:true});continue}
    if(a.y!==y)throw Error(id+' from '+from+' to '+[x,y]+' landed '+[a.x,a.y])
    if(Math.abs(a.x-x)<3){assert(a.y-g.cameraY>=80&&a.y-g.cameraY<=290);return}
   }
  }
  throw Error('timeout '+x)
 }
 for(const item of items){
  at(item);jump(path.find(p=>p[0]===item[0]))
  g.tick({axis:0,jump:true,down:true})
  for(let t=0;!a.floor&&t<200;t++)g.tick({axis:0})
  assert.equal(a.y,item[1])
 }
 if(+id===9)for(const row of [[[1674,146],[1566,65],[1660,-18]],[[3270,147],[3338,66],[3230,-16]]]){
  at(row[0]);jump(row[1]);jump(row[2])
 }
 at(items[0])
 for(const point of path)jump(point)
 for(const point of path.slice(0,-1).reverse())jump(point)
 for(const [i,[index,branch]] of spurs.entries()){
  at(path[index])
  for(const point of branch)jump(point)
  g.tick({axis:0,down:true})
  assert(g.loot.at(-2+i).taken)
  assert(g.skyPort)
  g.tick({axis:0,secret:true});assert.equal(a.y,+id===8?[-80,-94][i]:items[i+1][1])
  for(let t=0;t<185;t++)g.tick({axis:0})
  assert(g.skyPort)
  g.tick({axis:0,secret:true});assert.equal(a.y,branch.at(-1)[1])
  g.tick({axis:0,down:true,jump:true})
  assert(!a.floor)
  for(let t=0;t<180&&!a.floor;t++)g.tick({axis:0})
  assert(a.floor&&a.y>branch.at(-1)[1])
  at(items[i]);assert(spring(g))
  g.tick({axis:0,jump:true,holdingJump:true});assert(a.vy< -750)
  for(let t=0;t<260&&!a.floor;t++)g.tick({axis:0,holdingJump:true})
  assert(a.floor&&a.y<35)
 }

 g.markPass()
 g.playValley(false,true)
 assert(g.loot.at(-2).taken&&g.loot.at(-1).taken)
 console.log(id,path.length,'both ways, caches, drop-through, springs')
}
