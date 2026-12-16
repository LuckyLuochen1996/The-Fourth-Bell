import {eliteMove,flightLane,flank} from './tactics'
import {orb} from './metamorph'
import type {Block,MapData} from './maps'
import type {Enemy,Run} from './run'

export const buoys=[1340,2840,4560]
export const pearls=[[910,126],[2290,118],[3890,128]]
export const hoists=[688,1690,2118,2400,3192,3720,4095]
export const floats=[540,1930,3540]
export const waterline=(t:number,i:number)=>188+36*Math.cos(t*1.93+i*2)
export function loadAt(x:number,t:number,i:number){
 const theta=.43*Math.sin(t*2.28+i*2.34)
 return {x:x+192*Math.sin(theta),y:52+192*Math.cos(theta)}
}
export function harbor(arena:boolean):MapData{
 const blocks:Block[]=[]
 const stone=arena?[[0,640,276]]:[[0,1040,276],[1040,1190,234],[1190,1770,276],[1770,1880,244],[1880,2560,276],[2560,2720,226],[2720,3310,276],[3310,3460,239],[3460,4230,276],[4230,4370,230],[4370,4780,276]]
 const dock=arena?[]:[[254,432,211],[631,790,155],[839,1005,126],[1050,1246,156],[1404,1620,191],[1662,1826,137],[2030,2190,162],[2225,2375,118],[2442,2580,151],[2642,2808,146],[2940,3120,196],[3180,3350,157],[3640,3780,158],[3840,3990,128],[4030,4190,161],[4310,4490,151]]
 for(const [left,right,top] of stone)blocks.push({left,right,top,ledge:false})
 for(const [left,right,top] of dock)blocks.push({left,right,top,ledge:true})
 if(!arena)floats.forEach((x,i)=>blocks.push({left:x-61,right:x+61,top:waterline(0,i),ledge:true}))
 return {number:'07',name:arena?'虹贝湾':'霞帆盐港',width:arena?640:4780,blocks,required:0,boards:[],spikes:[],
   boxes:arena?[[35,276],[605,276]]:[[350,211],[1115,234],[1460,191],[2130,162],[2630,226],[3050,276],[3730,158],[4500,276]],
   foes:arena?[['wolf',475,276]]:[
   ['hound',404,276],['owl',748,155],['hound',835,276],['mantis',1172,234],
   ['owl',1578,191],['hound',1740,137],['hound',2024,276],['owl',2350,118],['mantis',2674,226],
   ['hound',3002,196],['owl',3296,157],['mantis',3360,239],['owl',3672,158],['hound',3944,128],['mantis',4282,230]]}
}
export const rigging=[[1387,-275],[2010,-242],[2802,-304],[3592,-308]]
export function cargo(t:number,i:number){
 const [u,v]=rigging[i],angle=.54*Math.sin(t*2.05+i*2.24)
 return {u,v,x:u+120*Math.sin(angle),y:v+120*Math.cos(angle)}
}
export function docks(g:Run,hurt:()=>void){
 const a=g.player,blocks=g.map.blocks
 for(let i=0;i<rigging.length;i++){
  const b=cargo(g.time,i)
  if(!a.roll&&Math.abs(b.x-a.x)<25&&a.y>b.y-19&&a.y-(a.crouch?18:34)<b.y+19)hurt()
 }
 floats.forEach((x,i)=>{
   const b=blocks.find(b=>b.left===x-61&&b.right===x+61)!,top=waterline(g.time,i)
   if(a.floor&&Math.abs(a.y-b.top)<.01&&Math.abs(a.x-x)<=67)a.y=top
   if(a.tapWindow&&a.tapFloor===b.top)a.tapFloor=top
   if(a.drop&&a.dropFloor===b.top)a.dropFloor=top
   b.top=top
 })
 hoists.forEach((x,i)=>{
   if(Math.abs(x-a.x)>340)return
   const b=loadAt(x,g.time,i)
   if(!a.roll&&Math.abs(b.x-a.x)<24&&Math.abs(b.y-(a.y-(a.crouch?10:17)))<(a.crouch?25:32))hurt()
 })
}
const dt=1/120
export const armHeight=(u:number)=>Math.max(0,Math.sin(Math.PI*Math.min(1,u*1.34)))*126
export function arms(e:Enemy){
 const all=[e.target.x]
 if(e.awake)all.push(e.target.x+(e.target.x<320?112:-112))
 return all
}
export function harborAI(g:Run,e:Enemy,hit:(damage:number)=>void){
 const a=g.player,s=g.valley!,boss=e.kind==='wolf',jelly=e.kind==='owl',hermit=e.kind==='mantis'
 const dx=a.x-e.x,d=Math.abs(dx),b=g.budget
 e.flash=Math.max(0,e.flash-dt);e.clock+=dt
 if(!boss&&d>450&&e.phase==='idle')return
 e.time=Math.max(0,e.time-dt)
 const aim=()=>{
   e.face=dx<0?-1:1
   if(boss&&e.attack===0&&((e.x<=55&&e.face<0)||(e.x>=585&&e.face>0)))e.face*=-1
   e.target={x:Math.max(boss?24:e.min,Math.min(boss?616:e.maxX,a.x)),y:a.y-17}
   if(e.kind==='hound')e.target.x=flank(g,e,e.target.x,150)
 }
 const jet=(x:number,y:number,vx:number,vy:number,arc=0)=>{
   g.bullets.push({x,y,vx,vy,life:3,radius:5,hostile:true,style:'pearl',gravity:arc,fxTier:e.fxTier})
 }
 if(e.phase==='rest'){
   if(!e.time){e.phase='idle';e.time=e.recoveryHold??.18;e.recoveryHold=undefined}
   return
 }
 if(e.phase==='idle'){
   aim()
   if(jelly)e.y=flightLane(g,e,e.home-54,16,Math.sin(e.clock*3))
   if(!boss&&!jelly&&d>108)e.x=Math.max(e.min,Math.min(e.maxX,e.x+e.face*dt*(hermit?41:63)))
   if(e.time||!boss&&d>(jelly?294:hermit?205:150))return
   const cycle=e.awake?[2,0,1,2,1]:[0,1,2]
   e.attack=boss?cycle[e.round++%cycle.length]:jelly?1:hermit?eliteMove(g,e,0,1,205):3
   e.phase='warn';e.time=e.windup=boss?(e.attack===2?1:e.awake?.69:.84):hermit?.76:.59
   aim();e.launchX=e.x;e.launchY=e.y
   if(boss)g.sound(e.attack===2?'undertow':e.attack===1?'peal':'shell')
   return
 }
 if(e.phase==='warn'){
   if(e.time>.36)aim()
   if(e.attack===1)e.y=e.launchY!-(boss?54:17)*Math.sin((1-e.time/e.windup!)*Math.PI/2)
   if(e.time)return
   e.phase='strike';e.time=e.attack===0?(boss?.91:.6):e.attack===1?.67:e.attack===2?.75:.68
   if(e.attack===0){
     e.target.x=boss?(e.face>0?585:55):Math.max(e.min,Math.min(e.maxX,e.target.x+e.face*35))
     g.sound('shell')
   }
   if(e.attack===1){
     const y=e.y-(boss?34:17)
     if(boss){
       // The awakened volley lands from the outer lanes inward.
       const n=e.awake?3:2
       for(let i=-n;i<=n;i++){
         const flight=.86+(e.awake?3-Math.abs(i):Math.abs(i))*.12
         jet(e.x,y,(e.target.x+i*64-e.x)/flight,(e.target.y-y)/flight-296*flight,592)
       }
     }else{
       const angle=Math.atan2(e.target.y-y,e.target.x-e.x)
       for(const v of [-.13,.13])jet(e.x,y,195*Math.cos(angle+v),195*Math.sin(angle+v))
     }
     g.sound('peal')
   }
   if(e.attack===2){g.shake=.09;g.sound('surgeSea')}
   return
 }
 if(e.attack===0){
   const u=1-e.time/(boss?.91:.6)
   e.x=e.launchX!+(e.target.x-e.launchX!)*(.5-.5*Math.cos(Math.PI*u))
   e.rotation=(e.x-e.launchX!)/(boss?31:17)
   if(!a.roll&&Math.abs(a.x-e.x)<(boss?40:22)&&a.y>e.y-(boss?54:32)&&a.y<=e.y+28)hit(boss?b.heavy:b.elite)
 }else if(e.attack===1){
   e.y=e.launchY!-(boss?54:17)*Math.sin(e.time/.67*Math.PI/2)
   if(boss&&e.awake&&e.time<=.22&&e.time+dt>.22){
     jet(e.x,e.home-16,-250,0);jet(e.x,e.home-16,250,0);g.sound('peal')
   }
 }else if(e.attack===2){
   if(e.awake&&e.time<=.48&&e.time+dt>.48){
     for(const d of [-1,1])orb(g,'tide',320+d*310,262,-d*214,0,10)
   }
   const h=armHeight(1-e.time/.75)
   for(const x of arms(e))if(h>0&&!a.roll&&Math.abs(x-a.x)<21&&a.y>276-h)hit(b.heavy)
 }else{
   const u=1-e.time/.68
   e.x=e.launchX!+(e.target.x-e.launchX!)*u
   e.y=e.home-83*Math.sin(u*Math.PI)
   if(!a.roll&&Math.abs(a.x-e.x)<22&&Math.abs(a.y-e.y)<25)hit(b.melee)
 }
 if(e.time)return
 if(e.attack===0||e.attack===3){
   s.impact={x:e.x,y:e.y,t:g.time,kind:boss?1:0}
   if(boss){g.shake=.1;g.sound('surgeSea')}
 }
 e.rotation=0;e.phase='rest';e.time=boss?(e.awake?.72:.92):jelly?1.6:1.1
}
