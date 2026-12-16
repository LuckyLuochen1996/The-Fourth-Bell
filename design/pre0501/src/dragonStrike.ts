import type {Enemy} from './run'
import {aimPoint} from './targeting'
import {obstacle,type Surface} from './terrain'

// Absolute simulation ticks from the first contact. All six impulses share the same clock.
export const beats=[0,15,28,40,51,66]
export const ringLife=(beat?:number)=>beat===beats.length-1?.76:.36
export const portions=[.20,.12,.12,.12,.12,.32]
export type DragonLock={
  target:Enemy,dx:number,dy:number,at:number,next:number,power:number,lost:boolean
}
export type Spell={rank?:number,x:number,y:number,vx:number,vy:number,fire:boolean,dragon:boolean,age:number,
  hit:Set<Enemy>,end?:number,lock?:DragonLock}

// Sweep the leading edge, including the longer launch frame. Test cover before
// ranking candidates so that list order cannot select a target behind another.
export function intercept(s:Spell,travel:number,enemies:Enemy[],surfaces:Surface[],power:number){
  let first=Infinity
  let target:Enemy|undefined
  for(const e of enemies){
    if(e.hp<=0)continue
    const q=aimPoint(e),dx=q.x-s.x,dy=q.y-s.y
    const ahead=(dx*s.vx+dy*s.vy)/3.6,side=(dx*s.vy-dy*s.vx)/3.6
    const huge=e.kind==='wolf'
    const radius=huge?35:e.fxTier==='elite'?20:15
    if(ahead< -radius||Math.abs(side)>=(huge?45:25))continue
    const entry=ahead-radius
    if(entry>travel*3.6||entry>=first||obstacle(surfaces,s,q))continue
    target=e;first=entry
  }
  if(!target)return
  s.x+=s.vx*Math.max(0,first)/3.6
  s.y+=s.vy*Math.max(0,first)/3.6
  s.lock={target,dx:s.x-target.x,dy:s.y-target.y,at:s.age,next:0,power,lost:false}
  return s.lock
}
