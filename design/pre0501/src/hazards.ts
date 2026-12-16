import type {Enemy} from './run'
import {obstacle,type Surface} from './terrain'
import type {MapData} from './maps'

// Simulation and painting use the same extents, including the leading and dying frames.
export type Heat = {left:number,right:number,y:number,life:number,span:number}
export const flameHeight=(f:Heat)=>Math.min(1,f.life/.19,(f.span-f.life)/.07)*19

export function ignite(surfaces:Surface[],x:number,y:number,width:number,span:number):Heat|undefined{
  const floor=obstacle(surfaces,{x,y:y-1},{x,y:y+1})?.block
  if(!floor||floor.top!==y||'hp' in floor)return
  const origin={x,y:y-3}
  const bound=(dir:number)=>{
    const end={x:dir>0?Math.min(floor.right,x+width):Math.max(floor.left,x-width),y:y-3}
    return (obstacle(surfaces,origin,end)??end).x
  }
  const left=bound(-1),right=bound(1)
  if(right-left>3)return {left,right,y,life:span,span}
}

export const jetTime=.58
export function jet(enemy:Enemy,surfaces:Surface[]){
  if(enemy.kind!=='sentry'||enemy.phase!=='strike'||enemy.hp<=0)return
  const face=enemy.face,y=enemy.y-16
  const age=jetTime-enemy.time
  const reach=124*Math.min(1,age/.18,enemy.time/.14)
  if(reach<=12)return
  const to={x:enemy.x+face*reach,y}
  const end=obstacle(surfaces,{x:enemy.x,y},to)??to
  const x=enemy.x+face*12
  const width=(end.x-x)*face
  if(width>0)return {x,y,width,face}
}

export type Device=
  | {kind:'coil'|'vent', x:number,y:number,offset:number}
  | {kind:'mud',x:number,y:number,width:number}
export function inMud(map:MapData,actor:{x:number,y:number,floor:boolean}){
  return actor.floor&&!!map.devices?.some(d=>d.kind==='mud'&&d.y===actor.y&&Math.abs(actor.x-d.x)<d.width/2)
}

export function deviceFrame(d:Device,time:number){
  if(d.kind==='mud')return
  const coil=d.kind==='coil'
  const cycle=coil?3.25:3.8
  const t=(time+d.offset)%cycle
  const span=coil?1.65:.94
  const active=t<span
  const charge=active?0:Math.max(0,1-(cycle-t)/.68)
  if(coil){
    const lift=active?Math.sin(Math.PI*t/span):0
    return {kind:d.kind,x:d.x,y:d.y-7-87*lift,radius:Math.min(1,lift*6)*10,charge,active}
  }
  return {kind:d.kind,x:d.x,y:d.y,radius:active?Math.min(1,t/.15,(span-t)/.24)*53:0,charge,active}
}
