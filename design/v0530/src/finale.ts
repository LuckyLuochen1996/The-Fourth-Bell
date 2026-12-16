import {orb} from './metamorph'
import type {Run,Enemy} from './run'
import type {MapData} from './maps'
import {steps,fire,zenithAI} from './zenith'
export const torches=[1450,3120,5010],embers=[[840,137],[2410,128],[4300,123]]
export const seals=[1190,3710],treasures=['霜心石','碎冕印'],vents=[572,762,1630,1830,2310,2638,2788,3390,3590,4100,4480,4610]
export const refuge=[152,488]
export const crownScale=(mask:number)=>[1,.9,.9,.8][mask]??1
export const vent=(t:number,i:number)=>Math.max(0,((t+.73*i)%3.7-2.24)/1.46)
export function castle(arena:boolean,side=0):MapData{
 const hall=arena||side!==0
 return {name:arena?'龙冠穹顶':side===1?'禁卫墓室':side===2?'灰翼巢穴':'星烬王城',number:'10',width:hall?640:5300,
 blocks:hall?steps([[0,640,276]],side===1?[[80,212,197],[431,574,197],[256,376,128]]:side===2?[[82,198,209],[225,376,151],[425,580,194]]:[]):steps(
 [[0,920,276],[920,1080,230],[1080,1910,276],[1910,2090,226],[2090,2830,276],[2830,3030,241],[3030,3880,276],[3880,4040,220],[4040,4670,276],[4670,4840,235],[4840,5300,276]],
 [[258,468,207],[502,670,159],[722,906,137],[1050,1144,165],[1280,1412,200],[1550,1690,161],[1766,1888,119],[1924,2094,153],[2130,2290,197],[2340,2490,128],[2560,2710,166],[2764,2860,112],[2920,3050,169],[3204,3360,201],[3450,3620,149],[3800,4010,136],[4096,4230,197],[4250,4408,123],[4460,4640,158],[4720,4900,142]]),
 required:0,boards:[],spikes:[],boxes:side?[]:arena?[[30,276],[610,276]]:[[405,207],[985,230],[1580,276],[2040,226],[2550,276],[2980,241],[3550,276],[4180,197],[4740,235]],
 foes:arena?[['wolf',471,276]]:side===1?[['mantis',308,276],['mantis',512,197]]:
 side===2?[['hound',216,276],['owl',278,276],['hound',332,151],['hound',411,276],['owl',463,194],['hound',547,194],['owl',581,276]]:
 [['hound',478,276],['owl',670,276],['mantis',1048,230],['hound',1342,200],['owl',1728,276],['mantis',1948,226],['owl',2222,197],['hound',2460,128],['mantis',2876,241],['hound',3300,201],['owl',3460,276],['hound',3544,149],['mantis',4004,220],['owl',4184,276],['hound',4370,123],['mantis',4800,235],['owl',4880,142]]}
}
export function castleStep(g:Run,hurt:()=>void){
 const a=g.player
 for(const [i,x] of vents.entries()){
   const u=vent(g.time,i)
   if(u>.5&&Math.abs(x-a.x)<32&&!a.roll&&a.y>276-72*Math.sin((u-.5)*Math.PI*2))hurt()
 }
}
export const duration=[.46,1.04,1.12,.7,.57]
export const planted=(e:Enemy)=>e.attack===2&&e.awake&&e.round%8===0
export function finalAI(g:Run,e:Enemy,hit:(n:number)=>void){
 const s=g.valley!,a=g.player
 if(e.kind!=='wolf'){
   zenithAI(g,e,hit)
   if(e.kind==='owl'&&e.phase==='warn')e.y=e.home-57-36*Math.sin(Math.PI*e.time/e.windup!)
   return
 }
 const dt=1/120,prev=e.time,b=g.budget
 e.clock+=dt;e.flash=Math.max(0,e.flash-1/120);e.time=Math.max(0,e.time-dt)
 const aim=()=>{
   e.face=a.x<e.x?-1:1
   const offset=e.attack===1?72:e.attack===0?-28:0
   e.target={x:Math.max(64,Math.min(576,a.x+offset*e.face)),y:a.y-17}
 }
 const breath=(offset:number)=>{
   const x=e.x+e.face*62,y=e.y-41,angle=Math.atan2(e.target.y-y,e.target.x-x)+offset
   for(let j=-2;j<=2;j++){
     const k=angle+j*(planted(e)?.36:.26)
     if(e.awake){
       const flame=offset!==0
       orb(g,flame?'iceFlame':'iceArrow',x,y,(flame?212:338)*Math.cos(k),(flame?212:338)*Math.sin(k),flame?9:5)
     }else fire(g,e,x,y,283*Math.cos(k),283*Math.sin(k),3)
   }
   g.sound(e.awake?'iceDragon':'fireDragon')
 }
 if(e.phase==='rest'){
   if(!e.time){e.phase='idle';e.time=.15+(e.recoveryHold??0);e.recoveryHold=undefined}
   return
 }
 if(e.phase==='idle'){
   aim()
   if(e.time)return
   const seq=e.awake?[3,1,0,2,4,0,1,2]:[1,0,2,4,3]
   e.attack=seq[e.round++%seq.length];aim()
   e.launchX=e.x;e.phase='warn';e.time=e.windup=e.attack===3?1.58:e.attack===1?.99:e.awake?.62:.78
   g.sound(e.attack===3?'eclipse':e.attack===1?'kiteWing':'snarl')
   return
 }
 if(e.phase==='warn'){
   if(e.time>.34)aim()
   const lift=planted(e)?0:[0,126,81,64,28][e.attack]
   e.y=276-lift*Math.sin((1-e.time/e.windup!)*Math.PI/2)
   if(e.time)return
   e.phase='strike';e.time=duration[e.attack]
   if(e.attack===2)breath(0)
   if(e.attack===3&&e.awake){
     const x=e.x+e.face*57,y=e.y-49
     orb(g,'crown',x,y,(320-x)/.7,(53-y)/.7,19);g.sound('iceDragon')
   }else if(e.attack===3){
     g.shake=.15;g.sound('collapse')
     if(!a.roll&&!refuge.some(x=>Math.abs(x-a.x)<=50))hit(b.heavy)
   }
   if(e.attack===1)g.sound('kiteDive')
   return
 }
 const u=1-e.time/duration[e.attack],sweep=.5-.5*Math.cos(Math.PI*u)
 if(e.attack===0||e.attack===1){
   const dive=e.attack===1
   e.x=e.launchX!+(e.target.x-e.launchX!)*sweep
   e.y=276-(dive?126*(1-Math.min(1,sweep*1.55)):19*Math.sin(u*Math.PI))
   if(!a.roll&&Math.abs(a.x-e.x-34*e.face)<46&&Math.abs(a.y-e.y+18)<40)hit(dive?b.heavy:b.boss)
 }else if(e.attack===2){
   if(prev>.77&&e.time<=.77)breath(.13)
   if(e.awake&&prev>.48&&e.time<=.48)breath(-.13)
   e.y=276-(planted(e)?0:81)*Math.min(1,e.time/.46)
 }else if(e.attack===3)e.y=276-64*(1-sweep)
 else{
   e.y=Math.min(276,248+112*u*u)
   if(prev>.285&&e.time<=.285){
     g.shake=.12;g.sound('slam');s.impact={x:e.x,y:276,t:g.time,kind:4}
     if(!a.roll&&Math.abs(a.x-e.x)<85&&a.y>223)hit(b.heavy)
     for(const d of [-1,1])if(e.awake)orb(g,'iceFlame',e.x,262,311*d,0,9);else fire(g,e,e.x,262,311*d,0)
   }
 }
 if(!e.time){e.phase='rest';e.time=e.awake?.58:.79}
}
