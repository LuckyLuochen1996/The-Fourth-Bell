import {eliteMove,flightLane,flank} from './tactics'
import {orb} from './metamorph'
import {watchLedge,commitLedge,descent} from './highGround'
import type {MapData,Block} from './maps'
import type {Run,Enemy} from './run'
export const lanterns=[1280,2710,4280]
export const buds=[[864,146],[2190,129],[3750,133]]
export const vents=[642,1380,1640,2330,2515,3160,3370,3930,4100]
export function fountain(t:number,i:number){
 const u=(t+i*.93)%3.6
 return u<2.34?0:u<2.77?-(u-2.34)*25:94*Math.sin((u-2.77)*Math.PI/.83)**.57
}
export function meadow(arena:boolean):MapData{
 const blocks:Block[]=[]
 const rows=arena?[[0,640,276]]:[[0,980,276],[980,1160,238],[1160,1780,276],[1780,1960,225],[1960,2810,276],[2810,3020,240],[3020,3500,276],[3500,3650,228],[3650,4510,276]]
 for(const [left,right,top] of rows)blocks.push({left,right,top,ledge:false})
 const shelves=arena?[]:[[264,462,204],[518,706,166],[766,937,146],[995,1174,156],[1400,1605,196],[1680,1866,154],[1916,2075,181],[2110,2270,129],[2358,2486,211],[2566,2760,162],[2860,3050,159],[3202,3330,193],[3418,3610,151],[3666,3840,133],[3958,4068,212],[4140,4260,155]]
 for(const [left,right,top] of shelves)blocks.push({left,right,top,ledge:true})
 return {number:'06',name:arena?'日轮台':'蜜阳花田',width:arena?640:4510,required:0,blocks,boards:[],spikes:[],
 boxes:arena?[[32,276],[608,276]]:[[410,204],[1120,238],[1440,276],[2010,181],[2640,276],[3000,159],[3600,228],[4230,276]],
 foes:arena?[['wolf',469,276]]:[
 ['hound',416,276],['owl',581,166],['mantis',1045,238],['hound',1440,196],['owl',1806,154],['hound',1898,225],
 ['owl',2150,129],['mantis',2420,211],['hound',2960,240],['owl',3006,159],['hound',3264,193],['owl',3510,151],['mantis',3865,276],['hound',4212,155]]}
}
// Edge flowers leave a clear standing pocket on each shelf.
export const canopy=[[1414,-47],[1960,-98],[2628,-124],[3150,-85]]
export function sprays(g:Run,hurt:()=>void){
 for(const [i,[x,y]] of canopy.entries()){
  const a=g.player,h=fountain(g.time,i+2)
  if(h>0&&!a.roll&&Math.abs(a.x-x)<19&&a.y>y-h&&a.y-(a.crouch?18:34)<y)hurt()
 }
 const a=g.player
 for(const [i,x] of vents.entries()){
   if(Math.abs(x-a.x)>360)continue
   const h=fountain(g.time,i)
   if(h>0&&fountain(g.time-1/120,i)<=0){g.sound('bloom');g.burst(x,272,'#ffac32',9)}
   if(h>0&&!a.roll&&Math.abs(a.x-x)<15&&a.y>276-h)hurt()
 }
}
const step=1/120
export function flowerEnemy(g:Run,e:Enemy,hit:(damage:number)=>void){
 const a=g.player,s=g.valley!,lion=e.kind==='wolf',bee=e.kind==='owl',crab=e.kind==='mantis'
 const dx=a.x-e.x,d=Math.abs(dx),b=g.budget
 e.flash=Math.max(0,e.flash-step);e.clock+=step
 if(lion&&s.arena)watchLedge(g,e)
 if(!lion&&d>475&&e.phase==='idle')return
 e.time=Math.max(0,e.time-step)
 const face=()=>e.face=dx<0?-1:1
 const lock=()=>{
   face()
   e.target={x:Math.min(lion?588:e.maxX,Math.max(lion?52:e.min,a.x+e.face*(bee?0:lion?75:25))),y:a.y-18}
   if(e.kind==='hound')e.target.x=flank(g,e,e.target.x,199)
 }
 const volley=(n:number)=>{
   const h=lion?e.high:undefined,y=h?h.y-22:e.y-(lion?39:19)
   const angle=Math.atan2((h?h.y-18:e.target.y)-y,(h?h.x:e.target.x)-e.x)
   for(let i=-n;i<=n;i++){
     const k=angle+i*(lion?.24:.19)-(lion&&n===2?.2*e.face:0),v=lion?237:178
     g.bullets.push({x:e.x,y,vx:Math.cos(k)*v,vy:Math.sin(k)*v,life:2.7,gravity:lion&&n===2?125:0,light:lion&&n===2,radius:lion&&n===2?4:5,hostile:true,style:'feather',fxTier:e.fxTier})
   }
   g.sound('bloom')
 }
 if(e.phase==='rest'){
   if(e.high&&e.attack===2){
     const t=Math.min(1,(e.clock-e.high.at!)/descent)
     e.y=e.high.y+(e.home-e.high.y)*t*t
   }
   if(!e.time){e.phase='idle';e.time=e.recoveryHold??.16;e.recoveryHold=undefined}
   return
 }
 if(e.phase==='idle'){
   face()
   if(bee){
     e.y=flightLane(g,e,e.home-37,9,Math.sin(e.clock*3))
     if(e.home<50)e.x=(e.min+e.maxX)/2+(e.maxX-e.min)*.43*Math.sin(e.clock*1.9)
   }
   if(!lion&&!bee&&d>95)e.x=Math.max(e.min,Math.min(e.maxX,e.x+e.face*step*(crab?38:58)))
   if(e.time||!lion&&d>(bee?295:crab?156:174))return
   e.attack=lion?(e.awake?[1,0,2,0]:[0,1,2])[e.round++%(e.awake?4:3)]:bee?1:crab?eliteMove(g,e,2,0,95):0
   e.phase='warn';e.time=e.windup=lion?(e.awake?.65:.84):crab?.8:.57
   e.launchX=e.x;e.launchY=e.y;lock()
   if(lion)commitLedge(g,e,e.attack===2)
   if(lion)g.sound(e.attack===1?'corona':'prowl')
   return
 }
 if(e.phase==='warn'){
   if(!e.high&&e.time>.28)lock()
   // Raise the corona at the existing aim cutoff. Short visits keep the ground fan.
   if(lion&&e.attack===1&&e.time<=.28&&e.time+step>.28)commitLedge(g,e,true)
   if(e.time)return
   e.phase='strike';e.time=e.attack===1?.38:e.attack===2?.54:.48
   if(lion&&e.awake&&e.attack===1){
     const x=e.x+e.face*31,y=e.y-46,k=Math.atan2(e.target.y-y,e.target.x-x)
     orb(g,'sun',x,y,318*Math.cos(k),318*Math.sin(k),13);g.sound('flare')
   }else if(e.attack===1)volley(lion?3:1)
   else if(lion)g.sound('pounce')
   return
 }
 const slam=e.attack===2
 if(slam&&e.high){
   // The same leap lands on the rim, then drops to floor height for recovery.
   const u=1-e.time/.54,h=e.high
   e.x=e.launchX!+(h.x-e.launchX!)*(.5-.5*Math.cos(Math.PI*u))
   e.y=e.home+(h.y-e.home)*u-73*4*u*(1-u)
   if(!e.time){
     h.at=e.clock
     s.impact={x:h.x,y:h.y,t:g.time,kind:2}
     g.sound('slam');g.shake=.13
     if(!a.roll&&Math.abs(a.x-h.x)<60&&Math.abs(a.y-h.y)<40)hit(b.heavy)
     for(const d of [-1,1])g.bullets.push({x:h.x,y:h.y-11,vx:d*251,vy:0,life:2.6,radius:6,hostile:true,style:'blade',fxTier:e.fxTier})
   }
 }else if(e.attack===1){
   if(lion&&e.awake&&e.time<=.15&&e.time+step>.15)volley(2)
 }else{
   const u=1-e.time/(slam?.54:.48)
   e.x=e.launchX!+(e.target.x-e.launchX!)*(slam?u:1-(1-u)**2)
   e.y=e.home-Math.sin(u*Math.PI)*(slam?lion?111:48:lion?23:15)
   if(!slam&&!a.roll&&Math.abs(a.x-e.x)<(lion?45:23)&&a.y>=e.y-(lion?43:26)&&a.y<e.y+30)hit(lion?b.heavy:b.melee)
 }
 if(e.time)return
 if(slam&&!e.high){
   g.sound('slam');g.shake=lion?.13:.06
   s.impact={x:e.x,y:e.y,t:g.time,kind:lion?2:0}
   if(!a.roll&&Math.abs(a.x-e.x)<(lion?60:36)&&Math.abs(a.y-e.y)<40)hit(lion?b.heavy:b.elite)
   for(const d of [-1,1])g.bullets.push({x:e.x,y:e.y-11,vx:d*(lion?251:165),vy:0,life:lion?2.6:.95,radius:6,hostile:true,style:'blade',fxTier:e.fxTier})
 }
 e.phase='rest';e.time=lion?(e.awake?.72:.94):bee?1.76:1.05
}
