import {post,detail} from './filigree'
import {glow,ink,line,mint,poly,rect,type Pen} from './pixels'
import type {Run} from './run'

function lantern(p:Pen,x:number,y:number,t:number,lit:boolean,age:number){
  const pulse=.5+.5*Math.sin(t*3.4)
  const flare=age>=0&&age<1?Math.sin(Math.PI*age):0
  p.save();p.translate(x,y)
  if(lit)glow(p,0,-31,46+4*pulse+flare*30,'#39ffd991')
  if(detail.on)post(p,lit)
  else{rect(p,ink,-12,-6,24,7)
  rect(p,'#375365',-10,-5,20,3)
  rect(p,'#90b8a7',-9,-6,18,1)
  rect(p,ink,-5,-26,10,21)
  rect(p,'#32616c',-3,-25,5,18)
  rect(p,'#d08d53',-6,-13,12,2)
  rect(p,'#362740',-8,-40,16,20)
  rect(p,lit?'#188d86':'#294554',-6,-38,12,15)
  for(const s of [-1,1]){
    rect(p,'#d49955',s*7-1,-39,2,18)
    line(p,'#ffd98c',s*6,-38,s*6,-31)
    line(p,'#356752',s*5,-10,s*12,-16,2)
    for(let i=0;i<4;i++)rect(p,i%2?'#6da15b':'#9ec76a',s*(7+i*2)-2,-12-i,4,2)
  }
  poly(p,ink,[-15,-39,0,-50,15,-39,11,-37,-11,-37])
  poly(p,'#39707b',[-12,-40,0,-48,12,-40])
  line(p,'#fee09a',-13,-40,0,-48);line(p,'#84baa6',0,-48,13,-40)
  rect(p,'#eeab5e',-2,-51,4,4)
  rect(p,'#db924e',-10,-22,20,2)
  }
  const v=lit?pulse*2:0
  poly(p,lit?mint:'#ad9366',[0,-37-v,4,-30,0,-24,-4,-30])
  if(lit){
    rect(p,'#f6fff2',-1,-34-v,2,8)
    glow(p,0,-30,15+flare*16,'#adfffebd')
    for(let i=0;i<15;i++){
      const f=(t*.55+i*.31)%1
      p.globalAlpha=Math.sin(Math.PI*f)
      rect(p,i%3?mint:'#ffd572',Math.sin(i*9+f*4)*(10+f*13),-10-f*56,1,2)
    }
    p.globalAlpha=.55
    for(let j=0;j<6;j++)rect(p,mint,-6+Math.sin(t*4+j)*3,6+j*2,12-j,1)
  }
  p.restore()
}
export function lights(p:Pen,g:Run,t:number){
  if(g.inSideRoom)return
  if(g.camera<110)lantern(p,48,276,t,true,10)
  const l=g.lamp
  if(l&&Math.abs(l.x-g.camera-320)<380)lantern(p,l.x,l.y,t,!!g.checkpoint?.mid,t-g.litAt)
}
export function fade(p:Pen,g:Run){
  const dying=g.mode==='dying'
  if(!dying&&g.mode!=='waking')return
  p.save()
  p.globalAlpha=dying?Math.min(1,.36*g.stage/2.4+.64*Math.max(0,(g.stage-1.55)/.8)):Math.max(0,1-g.stage/.51)
  rect(p,'#030917',0,0,640,360)
  p.restore()
}
