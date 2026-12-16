import type {Run,Enemy} from './run'
import {bodyHeight} from './targeting'
const dt=1/120
const inside=(x:number)=>Math.max(44,Math.min(596,x))
const tick=(t:number)=>t<=dt+1e-9?0:t-dt

export function breathReach(e:Enemy){
 if(e.phase!=='strike'||e.attack!==1||e.form!=='kiln')return 0
 return (e.awake?296:226)*Math.min(1,(.52-e.time)/.21,e.time/.10)
}
export function arenaStep(g:Run,e:Enemy,hurt:()=>void){
 const a=g.player,stag=e.form==='bell',hot=e.awake
 e.clock+=dt;e.flash=tick(e.flash);e.time=tick(e.time)
 const recover=(time:number)=>{
   e.phase='rest';e.time=time;e.speed=0;e.echo=e.followUp=false
 }
 const prepare=(time:number)=>{
   e.phase='warn';e.time=e.windup=time
   g.sound(stag?(e.attack===0?'snarl':'bell'):e.attack===1?'furnace':e.attack===2?'forge':'lift')
 }
 const wave=(dir:number,height:number,speed:number)=>{
   g.bullets.push({x:e.x,y:e.home-height,vx:dir*speed,vy:0,life:3,radius:stag?5:7,
     hostile:true,wave:hot&&stag&&height>40?12:undefined,note:stag?(height>40?'high':'low'):undefined,style:stag?'blade':'quake',fxTier:'boss'})
 }
 if(e.phase==='idle'){
   e.face=a.x<e.x?-1:1
   if(e.time)return
   const pattern=stag?(hot?[0,2,1]:[0,1,2]):(hot?[1,0,2]:[2,0,1])
   // After the first awakened cycle, close a long gap or drive a close pursuer away.
   // Choose only at the start of a tell. Never redirect an attack already in flight.
   const index=e.round++%pattern.length
   if(hot&&e.round>3&&!index){
     const near=Math.abs(a.x-e.x)<155
     e.rotation=pattern.indexOf(near?(stag?2:1):0)
   }
   e.attack=pattern[(index+(e.rotation??0))%pattern.length]
   e.target={x:inside(a.x+(stag?58*e.face:0)),y:e.home}
   prepare(stag?(hot?.78:.92):e.attack===1?1.04:.92)
   return
 }
 if(e.phase==='rest'){
   if(!e.time){e.phase='idle';e.time=.24}
   return
 }
 if(e.phase==='warn'){
   if(e.time)return
   if(!e.attack){
     e.phase='strike';e.time=stag?.58:.84
     e.speed=(e.target.x-e.x)/e.time
     g.sound(stag?'gust':'furnace')
   }else if(stag){
     // Raised crown sends a high note, lowered crown a low note.
     const high=e.attack===1?!e.echo:!!e.echo
     for(const d of [-1,1])wave(d,high?67:14,hot?256:226)
     g.sound('gust')
     if(!e.echo&&(e.attack===1||hot)){
       e.echo=true;prepare(high?.65:1.02)
     }else recover(1.18)
   }else if(e.attack===2){
     for(const d of [-1,1])wave(d,hot&&e.echo?19:7,244)
     g.sound('slam')
     if(hot&&!e.echo){e.echo=true;prepare(1.15)}
     else recover(1.26)
   }else{
     e.phase='strike';e.time=.52;g.sound('flare')
   }
   return
 }
 if(e.attack===1){
   const reach=breathReach(e),ahead=(a.x-e.x)*e.face
   if(reach>0&&ahead>=0&&ahead<reach+6&&a.y>e.home-35&&a.y-bodyHeight(a)<e.home-7)hurt()
   if(!e.time){
     if(hot&&!e.echo){e.echo=true;e.face=a.x<e.x?-1:1;prepare(.93)}
     else recover(1.32)
   }
   return
 }
 const u=1-e.time/(stag?.58:.84)
 e.x=e.target.x-e.speed*e.time
 e.y=e.home-(stag?12:133)*4*u*(1-u)
 if(Math.abs(a.x-e.x)<34&&a.y>e.y-(stag?43:54)&&a.y-bodyHeight(a)<e.y)hurt()
 if(!e.time){
   e.speed=0;e.y=e.home
   if(stag&&hot&&!e.followUp){
     e.followUp=true;e.face=a.x<e.x?-1:1
     e.target.x=inside(a.x+e.face*46)
     prepare(.84)
   }else{
     if(!stag){
       g.sound('slam')
       for(const d of [-1,1])wave(d,7,189)
     }
     recover(stag?1.08:1.32)
   }
 }
}
