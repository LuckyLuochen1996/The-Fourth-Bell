import type {Run} from './run'
import type {Pen} from './pixels'

type Kind='hit'|'crit'|'hurt'|'tick'|'guard'|'armor'
export type DamageFloat={x:number,y:number,age:number,life:number,side:number,kind:Kind,label:string,size:number,contact?:{x:number,y:number}}

export function feedback(g:Run,x:number,y:number,n:number,kind:Kind,side:number,boss=false,contact?:{x:number,y:number}){
  const big=kind==='crit'||kind==='hurt'
  // Preserve fractional HP. Never show 0 for a damaging tick.
  const value=String(Math.round(n*1000)/1000)
  const label=kind==='guard'?(g.shield===1?'破盾':'抵挡'):kind==='armor'?'盾 '+value:kind==='hurt'?'−'+value:value
  const size=kind==='crit'?20:kind==='hurt'?17:kind==='tick'?10:boss?14:12
  g.numbers.push({x,y,side,kind,label,size,contact,age:0,life:big?.84:kind==='tick'?.55:.68})
}
export function advanceFeedback(g:Run,dt:number){
  let n=0
  for(const f of g.numbers)if((f.age+=dt)<f.life)g.numbers[n++]=f
  g.numbers.length=n
}

export function wound(g:Run){
  return g.numbers.find(f=>f.kind==='hurt'&&f.age<.25)
}

// A short, directional glint at the target survives a killing blow.
export function hitGlints(p:Pen,g:Run){
  for(const f of g.numbers){
    if(!f.contact||f.age>.14)continue
    const crit=f.kind==='crit',tick=f.kind==='tick',t=f.age/.14
    p.save()
    p.translate(f.contact.x,f.contact.y)
    p.scale(f.side,1);p.rotate(-.54)
    p.globalAlpha=(1-t)**1.5
    for(let j=0;j<(tick?3:crit?8:5);j++){
      p.rotate(Math.PI*2/(tick?3:crit?8:5))
      const r=(tick?7:crit?18:11)*(.43+Math.sqrt(t)),w=crit?2.3:1.3
      p.beginPath();p.moveTo(r*.55,0);p.lineTo(r,-w)
      p.lineTo(r*(j%2?1.25:1.88),0);p.lineTo(r,w);p.closePath()
      p.fillStyle=j%2?'#fff2c0':crit?'#ff343e':'#ff9270';p.fill()
    }
    p.restore()
  }
}

// Tint just the painted silhouette. Leave the scenery, weapon trails and hostile shots readable.
export function paintHero(p:Pen,layer:Pen,g:Run,draw:(p:Pen)=>void){
  const hit=wound(g)
  if(!hit||hit.age>=.155){draw(p);return}
  const x=Math.round(g.player.x)-80,y=Math.round(g.player.y)-95
  layer.save()
  layer.clearRect(0,0,320,320)
  layer.scale(2,2);layer.translate(-x,-y)
  draw(layer)
  layer.globalCompositeOperation='source-atop'
  layer.fillStyle=hit.age<.065?'#ff203b':'#fff4df'
  layer.globalAlpha=hit.age<.065?.78:.72*(.155-hit.age)/.09
  layer.fillRect(x,y,160,160)
  layer.restore()
  p.drawImage(layer.canvas,x,y,160,160)
}

type Box={x:number,y:number,w:number,h:number}

// Keep the nearest free row. At the screen edge, try another column before overlapping.
export function placeLabel(boxes:Box[],x:number,start:number,w:number,h:number):Box{
  const fits=(cx:number,y:number)=>!boxes.some(b=>Math.abs(b.x-cx)<w+b.w&&Math.abs(b.y-y)<h+b.h-.01)
  if(fits(x,start))return {x,y:start,w,h}
  const columns=[x]
  for(const b of boxes)columns.push(b.x+b.w+w+1,b.x-b.w-w-1)
  let best:Box|undefined,score=Infinity
  for(const cx of columns){
    const dx=Math.abs(cx-x)
    if(cx<w+3||cx>637-w||dx>=score)continue
    const tryRow=(y:number)=>{
      const distance=dx+Math.abs(y-start)
      if(y>=46+h&&y<=333-h&&distance<score&&fits(cx,y)){
        best={x:cx,y,w,h};score=distance
      }
    }
    tryRow(start)
    for(const b of boxes){
      if(Math.abs(b.x-cx)>=w+b.w)continue
      tryRow(b.y-b.h-h);tryRow(b.y+b.h+h)
    }
  }
  return best??{x,y:start,w,h}
}

export function damageArt(p:Pen,g:Run,lite:boolean){
  if(!g.numbers.length)return
  const hit=wound(g)
  if(hit&&!lite){
    p.save()
    const side=hit.side
    const x=side<0?0:640
    const v=side?p.createLinearGradient(x,0,x-side*125,0):p.createLinearGradient(0,360,0,272)
    v.addColorStop(0,'#ed173b');v.addColorStop(1,'#9b001900')
    p.globalAlpha=.35*(1-hit.age/.25)**2
    p.fillStyle=v;p.fillRect(0,0,640,360);p.restore()
  }
  const boxes:Box[]=[]
  const a=g.player
  boxes.push({x:a.x-g.camera,y:a.y-g.cameraY-20,w:14,h:22})
  // Newest hit stays closest to the target. Move older labels out of its path.
  for(let i=g.numbers.length-1;i>=0;i--){
    const f=g.numbers[i],t=f.age/f.life,crit=f.kind==='crit',hurt=f.kind==='hurt'
    const cool=f.kind==='armor'||f.kind==='guard'
    const u=Math.min(1,f.age/(crit?.17:.12))
    const pop=1+(crit?.48:.21)*Math.sin(Math.PI*u)
    const px=f.x-g.camera,py=f.y-g.cameraY
    if(px< -32||px>672||py< -100||py>375)continue
    const lift=(crit?51:37)*(1-(1-t)**3)
    const dx=(hurt?-1:1)*f.side*(6+15*t)
    p.save()
    p.textAlign='center';p.textBaseline='middle';p.lineJoin='round'
    p.font=(crit?'italic 900 ':'bold ')+f.size+'px "Arial Black",Arial,"Microsoft YaHei",sans-serif'
    const label=/^[-−]?\d+\.\d+$/.test(f.label)&&Number(f.label.replace('−',''))>=10
      ?(hurt?'−':'')+Math.round(Number(f.label.replace('−',''))):f.label
    const w=p.measureText(label).width*pop/2+(crit?10:4),h=f.size*pop/2+3
    const anchor=Math.max(w+3,Math.min(637-w,px+dx))
    const start=Math.max(46+h,Math.min(327-h,py-lift))
    const box=placeLabel(boxes,anchor,start,w,h)
    boxes.push(box)
    const {x,y}=box
    p.translate(x,y);p.scale(pop,pop)
    p.globalAlpha=Math.min(1,(1-t)*3.6)
    const half=(w-10)/pop
    if(crit){
      // Paired cut marks survive small displays and distinguish crits without relying on hue.
      for(const sign of [-1,1]){
        p.save();p.scale(sign,1)
        p.beginPath();p.moveTo(half+1,2);p.lineTo(half+9,-9);p.lineTo(half+5,2);p.lineTo(half+9,4);p.lineTo(half+2,6)
        p.closePath();p.lineWidth=2;p.strokeStyle='#3a0b22';p.stroke()
        p.fillStyle='#ffe29b';p.fill();p.restore()
      }
    }
    p.strokeStyle=cool?'#07172c':'#26081a'
    p.lineWidth=crit?4.4:3
    p.strokeText(label,0,1)
    p.lineWidth=crit?3.6:2.2;p.strokeText(label,0,0)
    if(crit||hurt){
      p.strokeStyle=crit?'#ffdb8d':'#ffede1';p.lineWidth=crit?1.8:1.3;p.strokeText(label,0,0)
    }
    p.fillStyle=cool?'#8bffff':crit?'#ff2234':hurt?'#ff3348':'#ff5353'
    p.fillText(label,0,0)
    p.restore()
  }
}
