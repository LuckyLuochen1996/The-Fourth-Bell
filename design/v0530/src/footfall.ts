import {rect,type Pen} from './pixels'
import type {Run} from './run'

// A contact stays attached to the surface even when the player moves or jumps away.
export function landingTrace(p:Pen,run:Run){
  const hit=run.footfall
  if(!hit)return
  const t=(run.time-hit.at)/.24
  if(t<0||t>=1)return
  const {x,y,left,right,power,ledge}=hit
  const wet=!run.inSideRoom&&run.area!=='drain'
  const color=ledge?'#88ffd4':wet?'#a1e7ff':'#a79b83'
  p.save()
  p.beginPath()
  p.rect(left,y-22,right-left,25)
  p.clip()
  const travel=1-(1-t)**2
  for(const side of [-1,1]){
    const rim=4+(10+power*20)*travel
    const edge=x+side*rim
    p.globalAlpha=(1-t)**1.4
    if(wet||ledge){
      const w=2+rim*.26
      rect(p,color,side>0?edge-w:edge,y-1,w,1)
      if(!ledge)rect(p,'#5494c4',x+side*rim*.6-2,y+1,5,1)
    }
    const count=ledge?3:wet?6:4
    for(let i=0;i<count;i++){
      const s=t*(1+i*.12)
      if(s>=1)continue
      const dx=side*(3+s*(7+i*3)*(1+power*.72))
      const h=(ledge?3:wet?6:2)+(i*7%5)*power*(wet?1.8:.65)
      const lift=4*h*s*(1-s)
      p.globalAlpha=(1-s)*(wet?.94:.62)
      rect(p,i===0&&wet?'#efffff':color,x+dx,y-1-lift,i%2+1,wet&&s<.22?2:1)
    }
  }
  p.restore()
}
