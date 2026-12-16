import {detail} from './filigree'
import {glow,rect,line,ink,type Pen} from './pixels'
import type {Run} from './run'

// Draw behind hazards and actors. All edges come from the active collision map.
export function structures(p:Pen,g:Run){
  const a=g.player,t=g.time,c=g.camera
  for(const b of g.map.blocks){
    const {left:x,right:r,top:y}=b
    if(r<c-15||x>c+655)continue
    if(b.ledge){
      const near=a.x>x-12&&a.x<r+12&&a.y>y&&a.y-y<90
      const raised=g.area==='roof'&&!g.inSideRoom
      const depth=raised?11:7
      if(near)glow(p,a.x,a.y-20,46,'#061023b8')
      if(detail.on)continue
      rect(p,'#041324',x,y+depth,r-x,2)
      if(raised){
        for(let u=x+5;u<r-11;u+=16){
          line(p,'#102636',u,y+5,u+6,y+10,2)
          line(p,'#315361',u+6,y+10,u+12,y+5)
        }
      }
      for(const edge of [x,r-5]){
        rect(p,ink,edge,y,5,depth)
        rect(p,near?'#a4ffe2':'#5bb2a1',edge+1,y,3,3)
        rect(p,'#4f7b83',edge+1,y+depth-3,3,2)
      }
      if(near)rect(p,'#8eeccc',x+4,y,r-x-8,1)
    }else if(g.area==='roof'){
      for(const u of [x+2,r-9]){
        rect(p,'#151d2e',u,y+3,7,8)
        for(let i=0;i<2;i++)line(p,'#dfa361',u+1,y+6+i*3,u+5,y+4+i*3,2)
      }
    }
  }
  if(g.inSideRoom||!g.detour)return
  const d=g.detour
  if(g.area==='drain'&&g.lamp&&Math.abs(c+320-d.entry.x)<408){
    const l=g.lamp,lit=g.entryVisible
    const start=l.x-15,y=l.y-52,stop=d.entry.y+6
    const pulse=lit?Math.min(1,Math.max(0,(t-g.litAt)*1.9)):0
    // Split conduit with a turning pump and a water outlet under the deck.
    for(const w of [6,3,1]){
      const color=w===6?ink:w===3?'#354356':'#7399a1'
      line(p,color,start,y+28,start,y,w)
      line(p,color,start,y,d.entry.x,y,w)
      line(p,color,d.entry.x,y,d.entry.x,stop,w)
    }
    const u=d.entry.x
    if(lit){
      line(p,'#59cbb7',start,y,u,y,2)
      line(p,'#70f1c2',u,y,u,y-(y-stop)*pulse,2)
      for(let i=0;i<6;i++){
        const q=(t*1.12+i/6)%1
        if(q<=pulse)rect(p,'#e0ffce',u-2,y-q*(y-stop),4,4)
        const h=(t*2.4+i/6)%1
        rect(p,'#70d9ee97',u+14+i*2,stop+4+h*36,1,3+h*3)
      }
    }
    const color=lit?'#95ffda':'#b47951'
    for(let i=-10;i<=10;i++){
      const w=Math.floor(Math.sqrt(110-i*i))
      rect(p,Math.abs(i)>8?'#6b7d80':ink,u-w,y+i,2*w+1,1)
    }
    for(let i=0;i<4;i++){
      const b=i*Math.PI/2+(lit?t*4:.5)
      line(p,color,u+2*Math.cos(b),y+2*Math.sin(b),u+8*Math.cos(b+.48),y+8*Math.sin(b+.48),3)
    }
    if(lit)glow(p,u,y,19,'#62ffd95e')
  }
  // Paired brass latches turn together only after the far end opens.
  for(const gate of [d.entry,d.exit]){
    if((gate===d.entry?!g.entryVisible:!g.shortcut)||Math.abs(gate.x-c-320)>360)continue
    const {x,y}=gate
    const b=g.shortcut?t*1.5:0
    for(const s of [-1,1]){
      const u=x+s*22,v=y-41
      rect(p,ink,u-4,v-4,9,9)
      line(p,g.shortcut?'#86fdd0':d.hue,u-3*Math.cos(b),v-s*3*Math.sin(b),u+3*Math.cos(b),v+s*3*Math.sin(b),2)
      rect(p,'#ffe7b3',u,v,1,1)
    }
  }
}
