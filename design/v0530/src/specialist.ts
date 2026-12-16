import type {Run,Enemy} from './run'
import {obstacle} from './terrain'
import {aimPoint,bodyHeight} from './targeting'
const dt=1/120
export function jetLength(e:Enemy){
 const edge=e.face>0?e.maxX+14-e.x:e.x-e.min+14
 return Math.max(0,Math.min(edge,148*Math.min(1,(.55-e.time)*7,e.time*9)))
}
export function specialist(g:Run,e:Enemy,hurt:()=>void){
 const glider=e.form==='glider',snail=e.form==='snail',light=e.form==='lantern'
 if(!glider&&!snail&&!light&&e.form!=='warden')return false
 const a=g.player,dx=a.x-e.x,dy=a.y-e.y
 e.clock+=dt;e.flash=Math.max(0,e.flash-dt);e.time=Math.max(0,e.time-dt)
 const visible=(x:number,y:number)=>x>=g.camera+12&&x<=g.camera+628&&y>=g.cameraY+25&&y<=g.cameraY+343
 if(e.phase==='idle'){
  if(!visible(e.x,e.y))return true
  if(light)e.y=e.home-15+6*Math.sin(3*e.clock)
  const base=g.map.width-1380
  e.face=glider?(e.x>base+700?-1:1):dx<0?-1:1
  if(!glider&&!light&&Math.abs(dx)>44&&Math.abs(dy)<100)
   e.x=Math.max(e.min,Math.min(e.maxX,e.x+e.face*(snail?31:49)*dt))
  const goal=e.face===1?{x:base+824,y:-136}:{x:base+620,y:-109}
  if(e.time||g.journey?.ride||Math.hypot(dx,dy)>(glider?258:light?277:snail?155:90)||
    (glider?(!visible(goal.x,goal.y)||Math.abs(dy)>110||dx*e.face<0):obstacle(g.surfaces,aimPoint(e),{x:a.x,y:a.y-14})))return true
  if(g.enemies.some(other=>other!==e&&other.hp>0&&other.phase==='warn'&&Math.abs(other.x-e.x)<240&&Math.abs(other.y-e.y)<94))return true
  e.target=glider?goal:{x:a.x,y:a.y-16}
  e.time=glider?.52:snail?.8:light?.72:.57
  e.phase='warn';g.sound(glider?'bell':light?'coil':snail?'furnace':'bronze')
 }else if(e.phase==='warn'&&!e.time){
  e.launchX=e.x;e.launchY=e.y;e.braced=0
  e.phase='strike';e.time=glider?.68:snail?.55:light?.32:.28
  g.sound(glider?'gust':snail?'flare':light?'bolt':'slam')
  if(light){
   const angle=Math.atan2(e.target.y-e.y+13,e.target.x-e.x)
   for(const k of [-.23,0,.23])g.bullets.push({x:e.x,y:e.y-13,vx:184*Math.cos(angle+k),vy:184*Math.sin(angle+k),life:2.5,style:'ice',hostile:true,radius:4})
  }
 }else if(e.phase==='strike'){
  if(glider){
   const u=1-e.time/.68
   e.x=e.launchX!+(e.target.x-e.launchX!)*u
   e.y=e.launchY!+(e.target.y-e.launchY!)*u-40*Math.sin(Math.PI*u)
   if(Math.abs(a.x-e.x)<20&&a.y>e.y-23&&a.y-bodyHeight(a)<e.y)hurt()
  }else if(!light){
   if(!snail)e.x=Math.max(e.min,Math.min(e.maxX,e.x+e.face*202*dt))
   const d=(a.x-e.x)*e.face,reach=snail?jetLength(e):32
   if(d>=0&&d<reach&&a.y>e.y-(snail?19:32)&&a.y-bodyHeight(a)<e.y&&
      !obstacle(g.surfaces,aimPoint(e),{x:a.x,y:a.y-10}))hurt()
  }
  if(!e.time){e.phase='rest';e.time=glider?.75:snail?.9:1.13}
 }else if(e.phase==='rest'&&!e.time){e.phase='idle';e.time=.36}
 return true
}
