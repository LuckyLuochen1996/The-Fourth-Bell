import type {Block,BoardSpec} from './maps'

export type Board=Block & {
  bottom:number, hp:number, flash:number, reward:BoardSpec[3], marks:{x:number,y:number,blade:boolean}[]
}
export type Surface=Block|Board
export const isBoard=(block:Surface):block is Board=>'hp' in block
export function makeBoard([left,bottom,height,reward]:BoardSpec):Board{
  return {left,right:left+32,top:bottom-height,bottom,ledge:false,hp:3,flash:0,reward,marks:[]}
}

type Point={x:number,y:number}
export function obstacle(surfaces:Surface[],from:Point,to:Point){
  const dx=to.x-from.x,dy=to.y-from.y
  let first:Surface|undefined
  let fraction=Infinity
  for(const block of surfaces){
    const bottom=isBoard(block)?block.bottom:block.ledge?block.top+12:Infinity
    if(Math.max(from.x,to.x)<block.left||Math.min(from.x,to.x)>block.right||
       Math.max(from.y,to.y)<block.top||Math.min(from.y,to.y)>bottom)continue
    const nearX=dx?((dx>0?block.left:block.right)-from.x)/dx:0
    const farX=dx?((dx>0?block.right:block.left)-from.x)/dx:1
    const nearY=dy?((dy>0?block.top:bottom)-from.y)/dy:0
    const farY=dy?((dy>0?bottom:block.top)-from.y)/dy:1
    const entry=Math.max(0,nearX,nearY)
    if(entry<=Math.min(1,farX,farY) && entry<fraction){
      first=block
      fraction=entry
    }
  }
  if(first)return {block:first,x:from.x+dx*fraction,y:from.y+dy*fraction}
}

export function shotFan(kind:string,attack:number,angry:boolean,origin:Point,target:Point){
  if(attack===2)return [0,Math.PI]
  const center=Math.atan2(target.y-origin.y,target.x-origin.x)
  const spread=kind==='wolf'?(angry?3:2):kind==='sentry'||kind==='owl'?1:0
  const gap=kind==='sentry'?.32:kind==='owl'?.19:.25
  return Array.from({length:2*spread+1},(_,index)=>center+(index-spread)*gap)
}
