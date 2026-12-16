import {eliteMove,flightLane,flank} from './tactics'
import {orb} from './metamorph'
import {watchLedge,commitLedge,rainOrigin,rainHeight} from './highGround'
import type {Block,MapData} from './maps'
import type {Run,Enemy} from './run'
export const shrines=[1510,3030,4740]
export const knots=[[882,118],[2360,121],[4000,119]]
export const drums=[513,1940,2820,3590]
export const wheels=[735,1605,1760,2220,2500,3305,3870,4200]
export const hubs=[...wheels.map(x=>[x,207]),[1150,-102],[1850,-164],[2270,-105],[2680,-103],[3485,-177],[3890,-103]]
export function spindle(i:number,t:number,d:number){
 const a=(i%2?-1:1)*t*2.1+i*1.27
 return {x:hubs[i][0]+d*53*Math.cos(a),y:hubs[i][1]+d*53*Math.sin(a)}
}
export function market(arena:boolean):MapData{
 const blocks:Block[]=[]
 const street=arena?[[0,640,276]]:[[0,1040,276],[1040,1250,236],[1250,1780,276],[1780,1870,241],[1870,2590,276],[2590,2760,228],[2760,3390,276],[3390,3510,231],[3510,4320,276],[4320,4510,234],[4510,4970,276]]
 const roofs=arena?[]:[[235,416,198],[582,716,144],[807,1000,118],[1046,1215,164],[1294,1440,203],[1550,1800,131],[2022,2170,135],[2270,2440,121],[2570,2710,145],[2864,3000,136],[3085,3230,158],[3390,3512,152],[3655,3836,140],[3920,4120,119],[4264,4390,155],[4460,4630,182]]
 for(const [left,right,top] of street)blocks.push({left,right,top,ledge:false})
 for(const [left,right,top] of roofs)blocks.push({left,right,top,ledge:true})
 return {name:arena?'裁云台':'绯灯云市',number:'08',width:arena?640:4970,blocks,boards:[],spikes:[],required:0,
 boxes:arena?[[32,276],[608,276]]:[[342,198],[927,276],[1140,236],[2020,276],[2410,121],[2910,136],[3470,231],[3960,276],[4700,276]],
 foes:arena?[['wolf',470,276]]:[
 ['hound',396,276],['owl',645,144],['hound',970,118],['mantis',1090,236],['owl',1390,203],
 ['hound',1700,131],['owl',2118,135],['hound',2335,276],['mantis',2720,228],
 ['hound',2966,136],['owl',3155,158],['mantis',3422,231],['hound',3765,140],['owl',4084,119],['mantis',4370,234],['hound',4592,182]]}
}
export function spin(g:Run,hurt:()=>void){
 const a=g.player
 if(a.roll)return
 for(let i=0;i<hubs.length;i++){
   if(Math.abs(hubs[i][0]-a.x)>81)continue
   for(const d of [-1,1]){
     const b=spindle(i,g.time,d),h=a.crouch?19:32
     if(Math.hypot(Math.max(0,Math.abs(a.x-b.x)-7),Math.max(0,b.y-a.y,a.y-h-b.y))<=11)hurt()
   }
 }
}
const dt=1/120
export function cloudAI(g:Run,e:Enemy,hit:(damage:number)=>void){
 const a=g.player,s=g.valley!,fox=e.kind==='wolf',moth=e.kind==='owl',drummer=e.kind==='mantis'
 const dx=a.x-e.x,d=Math.abs(dx),b=g.budget
 e.flash=Math.max(0,e.flash-dt);e.clock+=dt
 if(fox&&s.arena)watchLedge(g,e)
 if(fox)while(s.wake.length&&g.time-s.wake[0].t>.23)s.wake.shift()
 if(!fox&&d>450&&e.phase==='idle')return
 e.time=Math.max(0,e.time-dt)
 const aim=()=>{
   e.face=dx<0?-1:1
   const beyond=e.attack===0?(fox?99:26):0
   e.target={x:Math.max(fox?66:e.min,Math.min(fox?574:e.maxX,a.x+e.face*beyond)),y:a.y-18}
   if(e.kind==='hound')e.target.x=flank(g,e,e.target.x,183)
 }
 const shot=(x:number,y:number,vx:number,vy:number,wave?:number)=>g.bullets.push({x,y,vx,vy,wave,style:'silk',hostile:true,radius:5,life:3.4,fxTier:e.fxTier})
 const petals=(n:number,tilt=0)=>{
   const y=e.y-(fox?34:17),angle=Math.atan2(e.target.y-y,e.target.x-e.x)+tilt
   for(let j=-n;j<=n;j++){
     if(e.high){
       const x=rainOrigin(e.high.x,n,j,!!tilt)
       const theta=Math.atan2(rainHeight,(e.high.x-x)*.4)
       shot(x,e.high.y-rainHeight,229*Math.cos(theta),229*Math.sin(theta))
       continue
     }
     const u=angle+j*(fox?.255:.21),speed=fox?229:181
     shot(e.x,y,speed*Math.cos(u),speed*Math.sin(u),fox&&tilt&&j?Math.sign(j)*12:undefined)
   }
   if(fox)g.sound('silk')
 }
 if(e.phase==='rest'){
   if(!e.time){e.phase='idle';e.time=e.recoveryHold??.2;e.recoveryHold=undefined}
   return
 }
 if(e.phase==='idle'){
   aim()
   if(moth)e.y=flightLane(g,e,e.home-56,22,Math.sin(e.clock*3.4))
   if(!fox&&!moth&&d>82)e.x=Math.max(e.min,Math.min(e.maxX,e.x+e.face*dt*(drummer?42:74)))
   if(e.time||!fox&&d>(moth?312:drummer?214:157))return
   const pattern=e.awake?[2,1,0,3,1]:[0,1,3,2]
   e.attack=fox?pattern[e.round++%pattern.length]:moth?1:drummer?eliteMove(g,e,3,0,82):0
   e.launchX=e.x;e.launchY=e.y;aim()
   if(fox)commitLedge(g,e,e.attack===1)
   e.phase='warn';e.time=e.windup=fox?(e.awake?.7:.87):drummer?.78:.54
   if(fox)g.sound(e.attack===0?'rushFox':e.attack===3?'drum':'silk')
   return
 }
 if(e.phase==='warn'){
   if(!e.high&&e.time>.32)aim()
   if(fox&&e.attack===1)e.y=e.home-84*Math.sin((1-e.time/e.windup!)*Math.PI/2)
   if(e.time)return
   e.phase='strike';e.time=[.54,.68,.93,.64][e.attack]
   if(e.attack===1)petals(fox?3:1)
   if(e.attack===2){
     g.sound('rushFox')
     if(e.awake){
       const x=640-e.x,k=Math.atan2(e.target.y-221,e.target.x-x)
       for(const a of [k-.21,k,k+.21])orb(g,'mirror',x,221,254*Math.cos(a),254*Math.sin(a),5)
     }
   }
   if(e.attack===3){
     g.sound('drum');g.shake=fox?.11:.05
     s.impact={x:e.x,y:e.y,t:g.time,kind:fox?1:0}
     for(const dir of [-1,1])shot(e.x,e.y-13,dir*(fox?289:181),0)
     if(d<48&&Math.abs(a.y-e.y)<35&&!a.roll)hit(fox?b.heavy:b.elite)
   }
   return
 }
 if(e.attack===0||e.attack===2){
   const arc=e.attack===2,u=1-e.time/(arc?.93:.54)
   const k=arc?Math.min(1,u*1.34):u
   e.x=e.launchX!+(e.target.x-e.launchX!)*(.5-.5*Math.cos(k*Math.PI))
   e.y=e.home-(arc?132:fox?17:34)*Math.sin(k*Math.PI)
   if(fox&&k<1&&(!s.wake.length||g.time-s.wake[s.wake.length-1].t>.024))s.wake.push({x:e.x,y:e.y,t:g.time})
   if(!a.roll&&Math.abs(a.x-e.x)<(fox?38:22)&&a.y>e.y-(fox?47:25)&&a.y<e.y+28)hit(fox?b.heavy:b.melee)
   if(arc&&u>=1/1.34&&u-dt/.93<1/1.34){
     s.impact={x:e.x,y:276,t:g.time,kind:1};g.sound('drum');g.shake=.1
     if(e.awake)for(const dir of [-1,1])shot(e.x,261,241*dir,0)
   }
 }else if(e.attack===1){
   if(fox)e.y=e.home-84*Math.sin(e.time/.68*Math.PI/2)
   if((e.awake||moth)&&e.time<=.33&&e.time+dt>.33)petals(fox?2:0,.13)
 }else if(e.attack===3&&fox&&e.time<=.31&&e.time+dt>.31){
   for(const dir of [-1,1])shot(e.x,e.y-(e.awake?61:48),dir*222,0)
   g.sound('drum')
 }
 if(e.time)return
 e.y=fox?e.home:e.launchY!
 e.phase='rest';e.time=fox?e.awake?.7:.93:moth?1.48:1.05
}
