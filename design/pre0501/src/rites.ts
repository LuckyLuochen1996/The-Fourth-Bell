import type {Run,Enemy} from './run'
import {aimPoint,firingHeight} from './targeting'
import {obstacle,isBoard} from './terrain'
export type Rite={target?:Enemy,fire:boolean,rank:number,sword:boolean,x:number,y:number,left:number,right:number,top:number,r:number,age:number,power:number}
export const iceHalf=36,iceTip=15,fireRadius=58
export const swordHeight=(a:Rite,secondary:boolean)=>secondary?(a.fire?75:107):(a.rank>=8?172:142)
export const hold=240,fade=48,impact=48,echo=110,spike=96
export const names=(fire:boolean,n:number)=>[
 n<1?'未解锁':(fire?'火球':'寒冰刀气')+' ×'+Math.min(n,3),
 n<4?'四阶开启':(fire?['火龙','火龙 · 火地','火龙 · 炎柱']:['冰龙','冰龙 · 霜地','冰龙 · 冰锥'])[Math.min(n-4,2)],
 n<7?'七阶开启':(fire?'焰':'冰')+['圣剑','圣剑 · 扩','圣剑 · 阵'][n-7]]
export function decree(g:Run){
 const a=g.player,o={x:a.x,y:a.y-firingHeight(a)}
 let dst={x:o.x+a.face*180,y:o.y},best=Infinity,target:Enemy|undefined
 for(const e of g.enemies){
  const q=aimPoint(e),d=(q.x-o.x)*a.face
  const score=Math.hypot(q.x-o.x,q.y-o.y)+(d<0?640:0)-(e===g.target?25:0)
  if(e.hp>0&&score<best&&q.x>=g.camera&&q.x<=g.camera+640&&q.y>=g.cameraY&&q.y<=g.cameraY+360&&!obstacle(g.surfaces,o,q)){dst=q;best=score;target=e}
 }
 const stop=obstacle(g.surfaces,o,dst)
 return stop?{x:stop.x-a.face*2,y:o.y,target:undefined}:{...dst,target}
}
export function field(g:Run,x:number,y:number,fire:boolean,rank:number,sword:boolean):Rite|undefined{
 const r=sword?(rank>=8?100:68):76
 x=Math.min(g.map.width-1,Math.max(1,x))
 const floor=obstacle(g.surfaces,{x,y},{x,y:y+420})
 if(!floor||isBoard(floor.block))return
 const bottom=floor.y
 if(bottom<y+.01)return
 const pos={x,y:bottom-1}
 const edge=(s:number)=>{
  const end=Math.min(g.map.width,Math.max(0,x+s*r))
  const wall=obstacle(g.surfaces,pos,{x:end,y:pos.y})
  const bound=s>0?Math.min(end,floor.block.right):Math.max(end,floor.block.left)
  return wall?(s>0?Math.min(wall.x,bound):Math.max(wall.x,bound)):bound
 }
 const top=obstacle(g.surfaces,pos,{x,y:bottom-295})?.y??bottom-295
 return {x,y:bottom,fire,rank,r,sword,top,left:edge(-1),right:edge(1),power:g.base(fire?'gun':'blade'),age:0}
}
export function stepRites(g:Run,damage:(e:Enemy,value:number,fire:boolean)=>void){
 for(const a of g.rites){
  const t=++a.age
  if(a.target&&t<=impact){
   const e=a.target
   if(e.hp>0&&g.enemies.includes(e)){
    const q=aimPoint(e)
    const follow=field(g,q.x,q.y,a.fire,a.rank,true)
    if(follow)Object.assign(a,{x:follow.x,y:follow.y,top:follow.top,left:follow.left,right:follow.right})
   }
   if(t===impact||e.hp<=0)a.target=undefined
  }
  const main=a.sword&&t===impact,second=a.sword&&a.rank===9&&t===echo
  const column=!a.sword&&a.rank>=6&&t===spike
  const tick=!a.sword&&t%48===12&&t<=204
  if(!(main||second||column||tick))continue
  if(!tick)g.sound(a.fire?'fireBreak':'iceBreak',main?5:3)
  const height=tick?21:column?106:swordHeight(a,second)
  const radius=column?24:a.r
  for(const e of g.enemies){
   if(!e.hp)continue
   const q=aimPoint(e)
   const body=e.kind==='wolf'?25:e.fxTier==='elite'?14:8
   const near=Math.max(q.x-body,Math.min(q.x+body,a.x))
   if(near<a.left||near>a.right||Math.abs(near-a.x)>radius||e.y<a.y-height||q.y>=a.y||q.y<a.top)continue
   if(obstacle(g.surfaces,{x:a.x,y:a.y-1},q))continue
   damage(e,a.power*(main?5.5:second?2.2:column?1.6:.29),a.fire)
  }
 }
 g.rites=g.rites.filter(a=>a.age<(a.sword?impact+hold+fade:260))
}
