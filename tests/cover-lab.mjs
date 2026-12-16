import {buildSync} from 'esbuild'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
export const dir='design/V0.39-tests/'
mkdirSync(dir,{recursive:true})
const mod={}
Function('module','require',buildSync({entryPoints:['src/run.ts'],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text)(mod,createRequire(import.meta.url))
const {Run}=mod.exports
const ledger=JSON.parse(readFileSync('design/V0.38-tests/earned.json')).ledger
export function init(id,max=false,seed=3817,mask=0){
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const g=new Run(),[attack,life,gun,blade,crit]=max?[90,90,90,90,20]:ledger[id-1].levels
 Object.assign(g.stats,{attack,life,crit})
 Object.assign(g.forge,{gun,blade})
 if(id===4){g.playTheatre();g.openStage()}
 else if(!mask)g.playValley(true,false,undefined,id)
 else g.playValley(true,false,{...g.passEntry(false,id),relics:mask},id)
 g.shield=0
 Object.assign(g.player,{immune:0,ward:-1,melee:false})
 assert(g.mode==='play'&&g.boss&&g.boss.hp===g.boss.max)
 return g
}
export const save=(name,o)=>writeFileSync(dir+name+'.json',JSON.stringify(o))
export const snapshot=(name,g)=>writeFileSync(dir+name+'-frame.json',JSON.stringify(g,(_,v)=>v instanceof Set?{$set:[...v]}:v instanceof Map?{$map:[...v]}:v))
export const read=name=>JSON.parse(readFileSync(dir+name+'.json'))
export const shelves=g=>g.map.blocks.filter(b=>b.ledge)
export const sec=t=>+(t/120).toFixed(3)
export function place(g,x,y,blade=false){
 Object.assign(g.player,{x,y,vy:0,vx:0,floor:true,face:g.boss.x<x?-1:1,melee:blade})
}
export function station({id,side,x,pos,max=false,phase='start',aim=true,turn=false,mask=0,seed=3817,rate=14,offset=0,round=0,cap=7200}){
 const g=init(id,max,seed,mask),p=g.player,e=g.boss,b=shelves(g)[side]
 place(g,x,pos==='top'?b.top:276)
 if(phase==='awake')Object.assign(e,{y:id===4?276:e.y,hp:e.max/2,awake:true,round,barrier:g.budget.barrier})
 else if(round)e.round=round
 g.autoAim=aim
 const hp=p.hp,base=e.hp,initialBarrier=e.barrier||0
 let t=0,hits=0,first=-1,last=-1,shots=0,off=0,breakAt=-1,changed=false
 const hit=g.hitEnemy.bind(g)
 g.hitEnemy=(...args)=>{
   if(args[6]){hits++;if(first<0)first=t;last=t}
   hit(...args)
 }
 for(;t<cap;t++){
   const dx=e.x-p.x
   const axis=turn&&dx*p.face< -4?Math.sign(dx):0
   const ammo=p.ammo
   g.tick({axis,down:pos==='duck',tapDown:false,fire:t%rate===offset})
   if(p.ammo<ammo)shots++
   if(Math.abs(p.x-x)>4||pos==='top'&&p.y!==b.top||pos!=='top'&&p.y!==276)off++
   if(e.hp<=e.max/2&&breakAt<0)breakAt=t
   if(e.awake)changed=true
   if(p.hp<hp||g.mode!=='play'||e.hp<=0||off)break
 }
 const end=off?'left':p.hp<hp?'hurt':e.hp<=0?'won':t===cap?'timeout':'other'
 return {id,side,x,pos,max,phase,aim,turn,mask,rate,offset,round,seed,end,seconds:sec(Math.min(t+1,cap)),shots,hits,first:first<0?null:sec(first),last:last<0?null:sec(last),loss:+(base-e.hp).toFixed(3),pct:+(100*(base-e.hp)/base).toFixed(2),shieldDelta:initialBarrier-(e.barrier||0),changed,half:breakAt<0?null:sec(breakAt),attack:e.attack}
}
