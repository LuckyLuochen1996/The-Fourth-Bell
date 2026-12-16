import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
const mod={}
const code=buildSync({stdin:{contents:"export {Run} from './run';export {initial} from './crossing'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false})
Function('module','require',code.outputFiles[0].text)(mod,createRequire(import.meta.url))
const {Run,initial}=mod.exports
function arena(id){
 const g=new Run()
 if(id===1){g.start(0);g.enter('tower')}
 else if(id<4){g.beginTrip(initial(id-2));g.visit(2,82)}
 else if(id===4){g.playTheatre();g.openStage()}
 else g.playValley(true,false,undefined,id)
 return g
}
const roster=[],damage=[]
for(let id=1;id<=10;id++)assert.deepEqual(arena(id).map.blocks.map(b=>[b.left,b.right,b.top,b.ledge]),[[0,640,276,false]])
for(const id of [4,5,6,9]){
 const g=arena(id),p=g.player
 p.immune=0;g.shield=0;p.hp=1000
 g.bullets.push({x:p.x,y:p.y-18,vx:0,vy:0,hostile:true,fxTier:'boss',light:true,radius:4,life:1})
 g.projectiles()
 assert.equal(1000-p.hp,g.budget.boss/2)
}
for(const id of [3]){
 const g=arena(id),e=g.boss
 e.awake=true;e.hp=e.max/2;e.barrier=100000
 const strike=()=>g.hitEnemy(e,10,{x:e.x,y:e.y-20},'#fff',true)
 strike();assert.equal(g.impacts.at(-1).shell,1)
 e.barrier=1;strike();assert.equal(g.impacts.at(-1).shell,2)
 strike();assert.equal(g.impacts.at(-1).shell,undefined)
}
console.log('Ten open arenas, light damage and armor states passed')
for(let id=1;id<=10;id++){
 const moves=new Set(), phases=[]
 let cover=0
 for(const awake of [false,true]){
   const g=arena(id),e=g.boss,seen=new Set()
   assert(e)
   Object.assign(e,{hp:awake?e.max*.45:e.max,awake,round:0,time:0})
   for(let t=0;t<120*34;t++){
     g.player.immune=2
     g.tick({axis:0})
     if(e.phase==='warn'||e.phase==='strike'){seen.add(e.attack);moves.add(e.attack)}
     cover=Math.max(cover,g.surfaces.filter(b=>b.ledge||b.top<276).length)
     assert.equal(cover,0)
   }
   phases.push([...seen])
 }
 console.log(id,cover,phases)
 assert(moves.size>=[3,3,3,4,3,3,3,4,4,5][id-1])
 roster.push({id,cover,phases})
}
for(const x of [152,488]){
 const g=arena(10)
 const shelf=g.map.blocks.find(b=>b.ledge&&x>=b.left&&x<=b.right)
 assert(!shelf)
 for(const y of [276]){
   Object.assign(g.boss,{attack:3,phase:'warn',time:.001,windup:1.58})
   Object.assign(g.player,{immune:0,roll:0,ward:-1,x,y})
   g.shield=0
   const before=g.player.hp
   g.tick({axis:0})
   assert.equal(g.player.hp,before)
   assert.equal(g.boss.phase,'strike')
 }
}
// Observe spawn ticks before projectile movement and collisions with cover.
for(const [id,round,expected,light] of [[4,1,[2],2],[5,0,[11,11,11,11,11],55],[6,0,[1,5],5],[9,3,[5,5,3],8],[10,3,[5,5,5],0],[10,7,[5,5,5],0]]){
 const g=arena(id),e=g.boss
 Object.assign(e,{awake:id!==4,round,time:0,hp:id===4?e.max:e.max*.4})
 g.player.x=258
 const seen=new Set(),salvos=[]
 let secondary=0
 const move=g.projectiles.bind(g)
 g.projectiles=()=>{
   const shots=g.bullets.filter(b=>b.hostile&&!seen.has(b))
   if(shots.length){
     salvos.push(shots.length)
     secondary+=shots.filter(b=>b.light).length
     if(id===10&&salvos.length===1)assert.equal(e.y,round===3?195:276)
     for(const b of shots)seen.add(b)
   }
   move()
 }
 for(let t=0;t<420&&e.phase!=='rest';t++){g.player.immune=2;g.tick({axis:0})}
 assert.deepEqual(salvos,expected,'salvos '+id)
 assert.equal(secondary,light)
}
for(let lv=0;lv<=90;lv+=10){
 const row={lv}
 for(const melee of [false,true])for(const skill of [false,true]){
   const g=arena(1),e=g.boss
   g.forge={gun:lv,blade:lv};g.stats.skills={gun:[lv/10,0,0],blade:[lv/10,0,0]}
   Object.assign(g.stats,{attack:lv,life:lv})
   Object.assign(g.player,{x:265,melee,face:1})
   Object.assign(e,{x:318,hp:1000000,max:1000000,time:30})
   g.rhythm.gun.next=g.rhythm.blade.next=()=>false
   const tool=melee?'blade':'gun'
   const key=tool+(skill?'Skill':'Hit')
   let hits=0,burn=0,fx=false
   const hit=g.hitEnemy.bind(g)
   g.hitEnemy=(...args)=>{
     const prev=e.hp
     hit(...args)
     if(args[5])burn+=prev-e.hp
     else hits++
   }
   for(let t=0;t<(skill?365:190);t++){
     g.tick({axis:0,slot:1,skill:skill&&!t,fire:!skill&&!t})
     if(g.impacts.length||g.rings.length||g.spell||g.wind)fx=true
   }
   const total=1e6-e.hp
   assert.equal(hits,!skill?1:melee&&lv?4:Math.min(3,lv/10),key+lv)
   assert.equal(fx,hits>0)
   const expected=g.skillPower(tool,0)/g.base(tool);const mult=skill?expected*(melee?1:.84):melee?lv>=30?1.85:1.5:1
   assert(Math.abs(total-burn-g.base(tool)*mult)<.01,key+lv+' '+[total,burn,g.base(tool)*mult])
   const dot=melee?0:skill?expected*.16:lv>=30?.54:0
   assert(Math.abs(burn-g.base(tool)*dot)<.01)
   row[key]=[+(total-burn).toFixed(3),+burn.toFixed(3)]
 }
 console.log(row)
 damage.push(row)
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({roster,damage},null,2))

