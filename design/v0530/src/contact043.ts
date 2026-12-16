import type {Run} from './run'
import {line,poly,type Pen} from './pixels'
export type Trace={x:number,y:number,angle:number,at:number,kind:'ice'|'fire'|'stone'|'wood'|'hurt'|'shield'|'armor'}
const hues={ice:'#8af7ff',fire:'#ff9133',stone:'#cbdbef',wood:'#ebae66',hurt:'#ff5153',shield:'#63ffff',armor:'#ffdb83'}
export function traces(p:Pen,g:Run){
 for(const a of g.traces){
  const u=(g.time-a.at)/.19
  if(u<0||u>=1)continue
  const color=hues[a.kind],shell=a.kind==='armor'||a.kind==='shield',wall=a.kind==='stone'||a.kind==='wood'
  p.save();p.translate(a.x,a.y);p.rotate(a.angle);p.globalAlpha*=1-u*u
  for(let i=-3;i<=3;i++){
   const k=i*(shell?.88:wall?.45:.27),s=Math.sin(k),c=Math.cos(k)
   const r=(shell?10:3)+(12+((i+3)*13%17))*u,l=(1-u)*(i%2?6:11)
   const x=c*r,y=s*r+(wall?14*u*u*Math.cos(a.angle):0)
   if(shell||a.kind==='ice'||wall)poly(p,color,[x-s*2,y+c*2,x+c*l,y+s*l,x+s*2,y-c*2])
   line(p,i%2?color:'#fff5d9',x,y,x+c*l,y+s*l,1.3)
  }
  p.restore()
 }
}
