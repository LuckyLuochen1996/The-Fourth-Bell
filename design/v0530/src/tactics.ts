import type {Enemy,Run} from './run'
import {obstacle} from './terrain'

function eligible(g:Run,e:Enemy){
  return g.chapter!==3&&g.chapter!==8&&!g.dummy&&e.kind!=='wolf'&&!e.summon
}
function clear(g:Run,e:Enemy,x:number,y=e.y){
  return !obstacle(g.surfaces,{x:e.x,y:e.y-16},{x,y:y-16})
}

// Commit to the free flank at takeoff. Never extend the original maximum reach.
export function flank(g:Run,e:Enemy,normal:number,reach:number){
  const a=g.player
  if(!eligible(g,e)||e.kind!=='hound'||Math.abs(a.y-e.home)>40)return normal
  const ally=g.enemies.find(b=>b!==e&&b.hp>0&&!b.frozen&&b.kind!=='wolf'&&
    Math.abs(b.x-a.x)<240&&Math.abs(b.y-e.home)<90&&clear(g,e,b.x,b.y))
  if(!ally)return normal
  const dir=Math.sign(a.x-e.x)
  if(!dir)return normal
  // A partner ahead already owns the far side, so stop on the near edge.
  const goal=a.x+dir*((ally.x-a.x)*dir>0?-12:54)
  const x=Math.max(e.min,Math.min(e.maxX,e.x+dir*Math.min(reach,Math.max(0,(goal-e.x)*dir))))
  return clear(g,e,x)?x:normal
}

// Give ground during recovery only, never while winding up or firing.
export function disengage(g:Run,e:Enemy,from:number){
  if(e.phase!=='rest'||!eligible(g,e)||e.frozen||e.paired||
     !['eye','owl','sentry'].includes(e.kind)||e.form||e.kind==='sentry'&&e.attack===3)return
  const dx=from-g.player.x
  if(!dx||Math.abs(dx)>=108||Math.abs(g.player.y-e.y)>96||!clear(g,e,g.player.x,g.player.y))return
  const speed=e.kind==='sentry'?41:e.kind==='owl'?71:53
  const x=Math.max(e.min,Math.min(e.maxX,from+Math.sign(dx)*speed/120))
  if(!clear(g,e,x+Math.sign(dx)*12))return
  e.x=x
  e.face=-Math.sign(dx)
}

// Stay inside the species' usual vertical band. Committed attack paths are untouched.
export function flightLane(g:Run,e:Enemy,centre:number,swing:number,wave:number){
  const base=centre+swing*wave
  const a=g.player,d=Math.abs(a.x-e.x)
  if(!eligible(g,e)||d>300||Math.abs(a.y-e.home)>150||swing<=0)return base
  const high=centre-swing,low=centre+swing
  const preferred=a.y<centre||d<108?high:low
  const visible=(y:number)=>!obstacle(g.surfaces,{x:e.x,y:y-16},{x:a.x,y:a.y-16})
  const other=preferred===high?low:high
  const goal=visible(preferred)?preferred:visible(other)?other:base
  const y=Math.max(high,Math.min(low,e.y))
  const next=y+Math.sign(goal-y)*Math.min(Math.abs(goal-y),swing*3/120)
  return clear(g,e,e.x,next)?next:e.y
}

// Alternate only between moves already supported by the local combat controller.
export function eliteMove(g:Run,e:Enemy,usual:number,alternate:number,range:number){
  if(e.fxTier!=='elite'||!eligible(g,e))return usual
  const a=g.player
  const available=Math.abs(e.x-a.x)<=range&&Math.abs(e.y-a.y)<57&&clear(g,e,a.x,a.y)
  if(!available){e.round=0;return usual}
  return e.round++%2?alternate:usual
}
