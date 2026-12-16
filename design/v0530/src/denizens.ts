import {flightLane,flank} from './tactics'
import type {Run,Enemy} from './run'
import {obstacle} from './terrain'
import {specialist} from './specialist'
import {aimPoint} from './targeting'
const dt=1/120
const limit=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x))
export function advanceFoe(g:Run,e:Enemy,hurt:()=>void){
 if(specialist(g,e,hurt))return
 const a=g.player,kind=e.form!,stag=kind==='stag',crab=kind==='crab'
 const fly=kind==='ray'||kind==='moth'
 const dx=a.x-e.x,dy=a.y-e.y
 e.clock+=dt;e.flash=Math.max(0,e.flash-dt)
 const from=aimPoint(e),to={x:a.x,y:a.y-18}
 if(e.phase==='idle'&&Math.abs(dx)>330)return
 e.time=Math.max(0,e.time-dt)
 const cast=(angle:number,speed:number,style:'ice'|'feather'|'fireball'|'blade'|'quake'|'ember')=>{
   g.bullets.push({x:e.x,y:style==='quake'?e.home-7:from.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:3,radius:style==='quake'?7:4,hostile:true,style,fxTier:e.fxTier})
 }
 if(e.phase==='idle'){
   e.face=dx<0?-1:1
   if(fly){
     e.y=flightLane(g,e,e.home-17,10,Math.sin(e.clock*3.3))
     if(e.x<=e.min+1||e.x>=e.maxX-1)e.patrol=e.x<=e.min+1?1:-1
     e.x=limit(e.x+e.patrol*dt*45,e.min,e.maxX)
   }else if(Math.abs(dx)>70)e.x=limit(e.x+e.face*dt*(crab?37:65),e.min,e.maxX)
   if(e.time||Math.hypot(dx,dy)>(stag?150:crab?182:290)||obstacle(g.surfaces,from,to))return
   e.phase='warn'
   e.attack=stag?0:crab?2:1
   e.round++
   e.time=stag?.49:crab?.85:.74
   e.target={x:limit(a.x+(fly?limit(a.vx*.14,-24,24):0),10,g.map.width-10),y:to.y}
   if(!e.attack)e.target.x=flank(g,e,limit(a.x+e.face*26,e.min,e.maxX),176)
   g.sound(stag?'snarl':crab?'clink':'flick')
 }else if(e.phase==='warn'&&!e.time){
   const angle=Math.atan2(e.target.y-from.y,e.target.x-from.x)
   if(!e.attack){
     e.phase='strike';e.time=.39
     e.speed=(e.target.x-e.x)/e.time
   }else{
     if(e.attack===2){
       cast(e.face===1?0:Math.PI,125,'quake')
       g.sound('slam')
     }else{
       for(const k of (kind==='ray'?[-.19,.19]:[0]))cast(angle+k,kind==='ray'?189:163,kind==='ray'?'ice':'feather')
       g.sound('bolt')
     }
     e.phase='rest';e.time=1.16
   }
 }else if(e.phase==='strike'){
   const u=1-e.time/.39
   e.x=e.target.x-e.speed*e.time
   e.y=e.home-25*4*u*(1-u)
   if(Math.abs(a.x-e.x)<17&&a.y>e.y-25&&a.y-26<e.y)hurt()
   if(!e.time){
     e.speed=0;e.y=e.home
     e.followUp=false;e.phase='rest';e.time=.74
   }
 }else if(e.phase==='rest'){
   if(fly)e.x=limit(e.x-e.face*dt*60,e.min,e.maxX)
   if(!e.time){e.phase='idle';e.time=.42}
 }
}

