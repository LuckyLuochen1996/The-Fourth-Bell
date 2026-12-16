import {watchLedge,commitLedge} from './highGround'
import type {MapData,Block} from './maps'
import type {Run,Enemy} from './run'
type Cue={kind:'rope'|'dust'|'wheel'|'drop'|'break'|'land'|'lamp',x:number,y:number,at:number}
export function cue(g:Run,kind:Cue['kind'],x:number,y:number){
 if(!g.theatre||x<g.camera-100||x>g.camera+740)return
 const list=g.theatre.cues
 if(list.length>=18)list.shift()
 list.push({kind,x,y,at:g.time})
}
export const lampX=1570
export const lamps=[lampX,3260,5350]
export const pits=[[952,98],[2350,110],[3890,126],[4700,112]]
export const presses=[3664,4480,5060]
export function pressY(t:number,i:number){
 const v=(t+i*.87)%3.3
 return 86+(v<1.6?0:v<2?-(v-1.6)*30:v<2.36?-12+202*((v-2)/.36)**2:v<2.61?190:190*(3.3-v)/.69)
}
export const pulls=[{x:555,y:142},{x:2120,y:256},{x:3550,y:155},{x:4580,y:256}]
export function theatre(arena=false){
 const tilt:Block[]=Array.from({length:7},(_,i)=>({left:3710+i*32,right:3742+i*32,top:178,ledge:true}))
 const flats:Block[]=[]
 const ferry:Block={left:4740,right:4860,top:226,ledge:true}
 const lift:Block={left:316,right:455,top:222,ledge:true}
 const decks=[[158,289,207],[477,727,162],[790,1020,133],[1090,1334,174],[1380,1510,211],
 [1665,1845,206],[1906,2140,159],[2282,2484,121],[2542,2740,178],[2810,3000,216],[3050,3180,147],[3320,3446,210],[3490,3618,175],[3968,4136,149],
 [4180,4330,203],[4350,4426,131],[4540,4690,190],[4870,5000,160],[5120,5280,204]]
 const map:MapData={name:'悬丝剧场',number:'04',width:5560,required:0,
   blocks:[{left:0,right:952,top:276,ledge:false},{left:1050,right:2350,top:276,ledge:false},
     {left:2460,right:3890,top:276,ledge:false},{left:4016,right:4700,top:276,ledge:false},
     {left:4812,right:5560,top:276,ledge:false},lift,ferry,...tilt,...decks.map(([left,right,top])=>({left,right,top,ledge:true}))],
   spikes:[],boards:[],boxes:[[440,276],[1260,174],[1640,276],[2350,121],[2760,276],[3260,276],[4090,149],[4380,276],[4900,160],[5350,276]],cache:[942,133],
   foes:[['hound',746,276],['sentry',846,133],['hound',1160,276],['sentry',1310,174],
     ['hound',1770,206],['sentry',2080,159],['hound',2310,276],['sentry',2450,121],
     ['hound',2690,178],['hound',2948,276],['sentry',3110,147],['hound',3460,276],['sentry',3514,175],['mantis',3800,276],
     ['hound',4026,149],['sentry',4230,203],['mantis',4464,276],['hound',4388,131],['sentry',4656,190],
     ['hound',4930,276],['mantis',4970,160],['sentry',5200,204]]}
 if(arena)Object.assign(map,{name:'主舞台',width:640,blocks:[{left:0,right:640,top:276,ledge:false},...flats],
   boxes:[[42,276],[598,276]],cache:undefined,foes:[['wolf',462,276]]})
 return {director:undefined as Enemy|undefined,cues:[] as Cue[],map,lift,arena,tilt,flats,ferry,checkpoint:0,lastSweep:-1,lit:false,release:pulls.map(()=>-1),struck:false}
}
export type Stage=ReturnType<typeof theatre>
export function cut(g:Run,i:number){
 const s=g.theatre!
 if(s.arena||s.release[i]>=0)return
 s.release[i]=g.time
 cue(g,'rope',pulls[i].x,pulls[i].y)
 g.sound('splinter')
}
// The hem is the only damaging edge. One sweep per descent, even after a frame on a ledge.
export function curtainPose(t:number,at:number){
 const elapsed=t-at,phase=elapsed%3.6
 const travel=at<0?0:phase<.4?0:phase<.94?((phase-.4)/.54)**2:phase<1.39?1:
   phase<2.54?.5+.5*Math.cos((phase-1.39)*Math.PI/1.15):0
 return {bottom:22+254*travel,descending:at>=0&&phase>=.4&&phase<.94,cycle:Math.floor(elapsed/3.6)}
}
export function fall(t:number){return Math.min(1,(Math.max(0,t)/.49)**2)}
function moveDeck(g:Run,b:Block,y:number){
 const a=g.player
 if(a.floor&&a.y===b.top&&a.x>=b.left&&a.x<b.right)a.y=y
 if(a.drop&&a.dropFloor===b.top&&a.x>b.left-7&&a.x<b.right+7)a.dropFloor=y
 b.top=y
}
export function rig(g:Run,crush:(e:Enemy)=>void,hurt:()=>void){
 const s=g.theatre!,a=g.player,b=s.lift
 while(s.cues.length&&g.time-s.cues[0].at>.7)s.cues.shift()
 if(s.arena)return
 const angle=s.release[2]<0?Math.sin(g.time*1.6):Math.min(1,(s.tilt[0].top-178)/33+.025)
 s.tilt.forEach((d,i)=>moveDeck(g,d,178+(3-i)*angle*11))
 moveDeck(g,s.ferry,s.release[3]<0?217+42*Math.cos(g.time*2):Math.max(157,s.ferry.top-1.4))
 presses.forEach((x,i)=>{
   if(i===1&&s.release[3]>=0)return
   const y=pressY(g.time,i)
   if(y>=275&&pressY(g.time-1/120,i)<275) {
     cue(g,'dust',x,276)
     if(Math.abs(a.x-x)<335)g.sound('slam')
     for(const e of g.enemies)if(e.y===276&&Math.abs(e.x-x)<40)crush(e)
   }
   if(Math.abs(a.x-x)<39&&a.y>y-62&&a.y<y+31&&!a.roll)hurt()
   if(y<75&&pressY(g.time-1/120,i)>=75&&Math.abs(a.x-x)<330)g.sound('coil')
 })
 const at=s.release[1]
 if(at>=0){
   const now=curtainPose(g.time,at),prev=curtainPose(g.time-1/120,at)
   if(now.bottom>prev.bottom){
     if(now.bottom>=276&&prev.bottom<276){
       cue(g,'dust',2210,276)
       if(Math.abs(a.x-2210)<330)g.sound('slam')
     }
     if(s.lastSweep!==now.cycle&&Math.abs(a.x-2210)<34&&prev.bottom<=a.y&&now.bottom>=a.y-(a.crouch?16:30)){
       s.lastSweep=now.cycle
       if(!a.roll)hurt()
     }
   }
 }
 const old=b.top
 b.top=s.release[0]<0?201+43*Math.cos(g.time*1.83):old+Math.min(3,268-old)
 if(a.floor&&a.y===old&&a.x>b.left-7&&a.x<b.right+7)a.y=b.top
 if(a.drop&&a.dropFloor===old)a.dropFloor=b.top
 if(!s.struck&&s.release[0]>=0&&fall(g.time-s.release[0])===1){
   s.struck=true;cue(g,'dust',659,276);g.sound('slam')
   for(const e of g.enemies)if(e.y===276&&Math.abs(e.x-659)<112)crush(e)
 }

}
export function puppet(g:Run,e:Enemy,hurt:()=>void){
 const a=g.player,dx=a.x-e.x,dist=Math.abs(dx),guard=e.kind==='hound'
 const divided=curtainPose(g.time,g.theatre!.release[1]).bottom>=Math.min(a.y,e.y)-12&&(a.x-2210)*(e.x-2210)<0
 e.time-=1/120;e.clock+=1/120;e.flash=Math.max(0,e.flash-1/120)
 if(e.kind==='mantis'){
   if(e.phase==='idle'){
     if(dist>294||divided||e.time>0)return
     e.face=Math.sign(dx)||1;e.target={x:Math.max(e.min,Math.min(e.maxX,a.x+54*e.face)),y:e.y}
     e.phase='warn';e.time=.62;g.sound('bronze')
   }else if(e.phase==='warn'&&e.time<=0){
     e.phase='strike';e.time=.38;e.speed=(e.target.x-e.x)/46;g.sound('cleave')
   }else if(e.phase==='strike'){
     e.x+=e.speed
     if(Math.abs(e.x-a.x)<37&&Math.abs(a.y-e.y)<34&&!a.roll&&!divided)hurt()
     if(e.time<=0){cue(g,'wheel',e.x,e.y);e.phase='rest';e.time=1.15}
   }else if(e.phase==='rest'&&e.time<=0)e.phase='idle'
   return
 }
 if(e.phase==='idle'){
   if(divided||!e.summon&&dist>326)return
   e.face=dx<0?-1:1
   if(guard&&dist>49){
     e.x=Math.max(e.min,Math.min(e.maxX,e.x+e.face*.57))
     return
   }
   if(e.time>0||guard&&Math.abs(a.y-e.y)>54||!guard&&g.enemies.some(other=>other!==e&&other.kind==='sentry'&&other.phase==='warn'))return
   e.phase='warn';e.time=guard?.44:.84
   e.target={x:a.x,y:a.y}
   g.sound(guard?'clink':'coil')
 }else if(e.phase==='warn'){
   if(!guard&&e.time>.49)e.target={x:a.x,y:a.y}
   if(e.time<=0){
     e.phase='strike';e.time=.19
     if(!guard&&!divided)cue(g,'rope',e.target.x,e.target.y-7)
     g.sound(guard?'cleave':'slam')
     if(!divided&&!a.roll&&(guard?dx*e.face>=-6&&dist<76&&Math.abs(a.y-e.y)<42:
        Math.abs(a.x-e.target.x)<30&&Math.abs(a.y-e.target.y)<39))hurt()
   }
 }else if(e.time<=0){
   if(e.phase==='strike'){e.phase='rest';e.time=guard?.86:1.23}
   else{e.phase='idle';e.time=.22}
 }
}

// Threads strike without creating solid surfaces.
export function conduct(g:Run,e:Enemy,hurt:(heavy:boolean)=>void){
 const a=g.player,dt=1/120
 watchLedge(g,e)
 e.clock+=dt;e.time=Math.max(0,e.time-dt);e.flash=Math.max(0,e.flash-dt)
 const rest=(n:number)=>{e.phase='rest';e.time=n;e.recoveryHold=undefined}
 const blow=(heavy:boolean)=>{if(!a.roll)hurt(heavy)}
 if(e.phase==='idle'){
   e.face=a.x<e.x?-1:1
   if(e.time)return
   const n=e.round++%3
   e.attack=e.awake?(n===0?2:n===1?3:0):(n===1?1:0)
   e.phase='warn';e.time=e.windup=[1.04,.88,.64,.76][e.attack]
   commitLedge(g,e,e.attack===0||e.attack===2)
   e.rotation=a.x<320?0:1
   e.target={x:Math.max(48,Math.min(592,a.x)),y:a.y}
   e.launchX=e.x;e.launchY=e.y
   if(e.attack===2){
     e.target.x=Math.max(44,Math.min(596,a.x+e.face*84))

   }
   g.sound((['winch','coil','snarl','bronze'] as const)[e.attack])
 }else if(e.phase==='warn'){
   const u=1-e.time/e.windup!
   if(e.attack===0){
     if(!e.awake){
       const q=u*u*(3-2*u)
       e.x=e.launchX!+(e.target.x-e.launchX!)*q
       e.y=177-44*Math.sin(Math.PI*u)
     }
   }
   if(e.attack===1&&e.time>.51)e.target={x:a.x,y:a.y}
   if(e.time)return
   e.phase='strike';e.time=e.attack===2?.35:e.attack===3?.46:.22
   g.sound(e.attack===2?'cleave':'slam')
   // A dash pulls the lines taut at launch. A winch closes them on landing.
   if(e.attack===0){
     cue(g,'drop',e.target.x,276)
     if(Math.abs(a.x-e.target.x)<53&&a.y>219)blow(true)
     for(const dir of [-1,1])g.bullets.push({x:e.target.x,y:265,vx:dir*235,vy:0,life:3,radius:6,hostile:true,style:'quake',fxTier:'boss'})
   }
   if(e.attack===1){
     cue(g,'drop',e.target.x,e.target.y)
     // Two severed threads fall outside the locked puppet strike.
     for(const d of [-1,1])g.bullets.push({x:e.target.x,y:e.target.y-76,vx:158*d,vy:150,life:.74,radius:4,hostile:true,light:true,style:'silk',fxTier:'boss'})
   }
   if(e.attack===1&&Math.abs(a.x-e.target.x)<37&&Math.abs(a.y-e.target.y)<49)blow(false)
 }else if(e.phase==='strike'){
   if(e.attack>=2){
     const u=1-e.time/(e.attack===2?.35:.46)
     e.x=e.launchX!+(e.target.x-e.launchX!)*u
     e.y=276-(e.attack===3?119*Math.sin(Math.PI*u):0)
     if(e.attack===2&&Math.abs(a.x-e.x)<44&&a.y>232)blow(true)
     if(e.attack===3&&!e.time){
       cue(g,'land',e.x,276);g.sound('stageFall');g.shake=.12
       if(Math.abs(a.x-e.x)<78&&a.y>226)blow(true)
     }
   }
   if(!e.time){
     if(e.attack===2){
       cue(g,'wheel',e.x+e.face*12,276)
     }
     rest(e.attack===2?1.05:.74)
   }
 }else if(!e.time){
   if(e.recoveryHold){e.time=e.recoveryHold;e.recoveryHold=0;return}
   e.phase='idle';e.time=.19
 }
}
