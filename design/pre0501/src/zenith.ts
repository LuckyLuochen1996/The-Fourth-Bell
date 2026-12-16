import {eliteMove,flightLane,flank} from './tactics'
import {orb} from './metamorph'
import type {Run,Enemy} from './run'
import type {MapData,Block} from './maps'
export const rayHalf=19
export const dials=[1460,3060,4780],stars=[[900,120],[2430,128],[3990,124]]
export const columns=[635,1595,1750,2188,2278,3168,3390,3820,4100,4230]
export function sunColumn(t:number,i:number){
 const u=(t+i*.97)%4
 return u<2.5?0:u<3.34?-(u-2.5)/.84:Math.sin((u-3.34)*Math.PI/.66)**.4
}
export function steps(stone:number[][],shelves:number[][]){
 const blocks:Block[]=[]
 for(const row of [stone,shelves])for(const [left,right,top] of row)blocks.push({left,right,top,ledge:row===shelves})
 return blocks
}
export function zenith(arena:boolean):MapData{
 const blocks=arena?steps([[0,640,276]],[]):steps(
 [[0,1030,276],[1030,1240,239],[1240,1800,276],[1800,1970,225],[1970,2580,276],[2580,2770,231],[2770,3400,276],[3400,3550,237],[3550,4300,276],[4300,4550,228],[4550,5050,276]],
 [[243,436,207],[492,590,157],[684,779,157],[825,993,120],[1056,1220,164],[1280,1400,199],[1632,1714,146],[1810,1956,158],[1990,2148,195],[2340,2522,128],[2600,2800,158],[2882,3004,197],[3212,3348,147],[3430,3550,164],[3600,3768,201],[3892,4045,124],[4134,4196,143],[4270,4410,165],[4492,4680,196]])
 return {name:arena?'天衡殿':'金曜星台',number:'09',width:arena?640:5050,blocks,required:0,boards:[],spikes:[],
 boxes:arena?[[30,276],[610,276]]:[[380,207],[940,276],[1160,239],[2020,195],[2520,276],[2720,158],[3490,237],[3990,276],[4750,276]],
 foes:arena?[['wolf',463,276]]:[
 ['hound',459,276],['owl',730,157],['hound',950,120],['mantis',1100,239],['owl',1330,199],['hound',1674,146],
 ['mantis',1935,225],['owl',2105,195],['hound',2490,128],['mantis',2722,231],['hound',2930,197],
 ['owl',3280,147],['hound',3448,237],['owl',3728,201],['hound',4165,143],['mantis',4470,228],['owl',4610,196]]}
}
export function solarStep(g:Run,hurt:()=>void){
 const a=g.player
 for(const [i,x] of columns.entries()){
   if(Math.abs(x-a.x)>345)continue
   const h=sunColumn(g.time,i)
   if(h>0&&sunColumn(g.time-1/120,i)<=0)g.sound('sunRay')
   if(!a.roll&&h>0&&Math.abs(x-a.x)<16&&a.y>276-111*h)hurt()
 }
}
const dt=1/120
export function rayXs(e:Enemy){
 return (e.awake?[-140,0,140]:[0]).map(x=>e.target.x+x).filter(x=>x>=10&&x<=630)
}
export function fire(g:Run,e:Enemy,x:number,y:number,vx:number,vy:number,life=3.6,light=false){
 g.bullets.push({x,y,vx,vy,life,light,radius:light?4:5,style:'orb',hostile:true,fxTier:e.fxTier})
}
export function zenithAI(g:Run,e:Enemy,hit:(n:number)=>void){
 const a=g.player,b=g.budget,boss=e.kind==='wolf',drone=e.kind==='owl',giant=e.kind==='mantis'
 const dx=a.x-e.x,d=Math.abs(dx),s=g.valley!
 e.clock+=dt;e.flash=Math.max(0,e.flash-dt)
 if(!boss&&e.phase==='idle'&&d>437)return
 const prior=e.time
 e.time=Math.max(0,e.time-dt)
 const aim=()=>{
   e.face=dx<0?-1:1
   e.target={x:Math.min(boss?575:e.maxX,Math.max(boss?65:e.min,a.x+(e.attack===0?e.face*46:0))),y:a.y-18}
   if(e.kind==='hound')e.target.x=flank(g,e,e.target.x,209)
 }
 const fan=(n:number,offset:number)=>{
   const y=e.y-(boss?34:17),angle=Math.atan2(e.target.y-y,e.target.x-e.x)+offset
   for(let i=-n;i<=n;i++){
     const k=angle+i*.31,v=boss?244:199
     fire(g,e,e.x+(boss&&offset?Math.sign(offset)*e.face*26:0),y,Math.cos(k)*v,Math.sin(k)*v,3.6,boss&&offset!==0)
   }
   g.sound('tickStar')
 }
 if(e.phase==='rest'){
   if(!e.time){e.phase='idle';e.time=e.recoveryHold??.19;e.recoveryHold=undefined}
   return
 }
 if(e.phase==='idle'){
   aim()
   if(drone)e.y=flightLane(g,e,e.home-57,24,Math.cos(e.clock*3.3))
   if(!boss&&!drone&&d>90)e.x=Math.min(e.maxX,Math.max(e.min,e.x+e.face*dt*(giant?52:77)))
   if(e.time||!boss&&d>(drone?285:giant?208:163))return
   const cycle=e.awake?[2,0,3,1,0,1]:[0,1,2,3]
   e.attack=boss?cycle[e.round++%cycle.length]:drone?1:giant?eliteMove(g,e,3,0,90):0
   e.phase='warn';e.time=e.windup=boss?(e.awake?.72:.89):giant?.77:.58
   e.launchX=e.x;e.launchY=e.y;aim()
   if(boss)g.sound(e.attack===2?'zenith':'tickStar')
   return
 }
 if(e.phase==='warn'){
   if(e.time>.35)aim()
   if(boss&&e.attack===1)e.y=e.home-88*Math.sin(Math.PI*.5*(1-e.time/e.windup!))
   if(e.time)return
   e.phase='strike';e.time=[.59,.78,.48,.69][e.attack]
   if(e.attack===1)fan(boss?2:0,0)
   if(e.attack===2){
     g.sound('sunRay')
     if(e.awake)for(const d of [-1,1])orb(g,'reverse',320+d*260,206,-d*246,0,6)
   }
   if(e.attack===3){
     g.sound('slam');g.shake=.09;s.impact={x:e.x,y:e.y,t:g.time,kind:3}
     for(const side of [-1,1])fire(g,e,e.x,e.y-13,side*(boss?288:195),0)
     if(!a.roll&&d<55&&Math.abs(a.y-e.y)<47)hit(boss?b.heavy:b.elite)
   }
   return
 }
 if(e.attack===0){
   const k=1-e.time/.59
   e.x=e.launchX!+(e.target.x-e.launchX!)*(.5-.5*Math.cos(k*Math.PI))
   e.y=e.home-(boss?44:16)*Math.sin(k*Math.PI)
   if(!a.roll&&Math.abs(e.x-a.x)<(boss?43:22)&&Math.abs(a.y-e.y+9)<(boss?39:22))hit(boss?b.heavy:b.melee)
 }else if(e.attack===1){
   if(boss)e.y=e.home-88*Math.sin(Math.PI*.5*e.time/.78)
   if(prior>.48&&e.time<=.48)fan(boss?2:0,.155)
   if(e.awake&&prior>.22&&e.time<=.22)fan(1,-.155)
 }else if(e.attack===2){
   // The low pair arrives after the columns fade.
   if(e.awake&&prior>.09&&e.time<=.09)for(const d of [-1,1])orb(g,'reverse',320+d*302,262,-d*320,0,6)
   if(!a.roll&&rayXs(e).some(x=>Math.abs(x-a.x)<rayHalf))hit(b.heavy)
 }else if(boss&&prior>.36&&e.time<=.36){
   for(const side of [-1,1])fire(g,e,e.x,e.y-55,side*235,0)
 }
 if(!e.time){
   if(boss&&e.awake&&e.attack===0)for(const d of [-1,1])orb(g,'reverse',e.launchX!,260,d*275,0,5)
   e.phase='rest';e.time=boss?e.awake?.51:.86:1.24
 }
}
