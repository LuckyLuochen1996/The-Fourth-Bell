import {blaze,flame,spray} from './combustion'
import {glow,rect,poly,line,ink,type Pen} from './pixels'
import type {Run} from './run'
import {deviceFrame,flameHeight,jet} from './hazards'

// All projectiles have a bright compact head. Thin fading wakes carry no collision.
export function magic(p:Pen,shot:Run['bullets'][number]){
  const t=3-shot.life,s=shot.style
  const travel=t*Math.hypot(shot.vx,shot.vy)
  const length=Math.min(1,travel/37)
  if(s==='quake'){
    if(shot.vx<0)p.scale(1,-1)
    glow(p,0,0,31,'#ff3c19b8')
    flame(p,-4,6,28,32+Math.sin(29*t)*4,t*1.1)
    for(let i=0;i<7;i++){
      const u=cycle(t*3.2+i*.315)
      const x=-u*23+4,y=4-4*u*(1-u)*(19+2*i)
      line(p,i%2?'#ff8240':'#ffeb91',x,y,x+2,y+3)
    }
    return
  }
  if(s==='blade'){
    glow(p,0,0,23,'#389dffab')
    const r=5+Math.min(1,t*1.65)*12
    for(let k=0;k<4;k++){
      const edge:number[]=[],inside:number[]=[]
      const offset=[-5,-2,1,3][k],w=[11,8,4,1.7][k]
      for(let i=-11;i<=11;i++){
        const a=i/11,y=a*r
        const x=offset+2-a*a*15
        edge.push(x,y);inside.unshift(x-(1-a*a)*w,y*.94)
      }
      poly(p,['#563af591','#269cff','#76f9ff','#ffffff'][k],edge.concat(inside))
    }
    for(const side of [-1,1]){
      for(let k=0;k<3;k++){
        const f=cycle(t*4+k*.33)
        const x=-8-f*26*length
        const y=side*(10-f*6+Math.sin(t*22+k)*2)
        line(p,k===1?'#75d9ff':'#f4ffff8a',x,y,x+5,y-side*2)
      }
    }
    return
  }
  if(s==='ice'){
    // Ordinary attacks keep a bright collision core with a single fading tail.
    glow(p,0,0,12,'#57cbff83')
    line(p,'#7cc5ff91',-9-11*length,0,-6,0)
    poly(p,'#4586cc',[-12,0,-5,-5,6,0,-5,5])
    poly(p,'#a0ecff',[-10,0,-5,-4,6,0,-4,2])
    line(p,'#f2ffff',-6,-1,5,0,2)
    return
  }
  if(s==='fireball'){
    glow(p,0,0,13,'#ff6a285e')
    const tail=-8-length*(8+2*Math.sin(t*26))
    poly(p,'#ff602a',[tail,-2,-3,-6,3,-5,6,0,3,5,-4,5])
    poly(p,'#ffba46',[-9,1,-1,-4,4,-2,4,2,-2,4])
    rect(p,'#fffacd',-2,-2,5,4)
    return
  }
  const feather=s==='feather'
  const hot=s==='ember'
  const elite=shot.fxTier==='elite'
  if(shot.fxTier==='ordinary'&&feather){
    // A single dark vane keeps the pale shaft visible over lit windows.
    const tail=-7-length*7
    poly(p,'#521e36',[tail,-4,-3,-5,6,0,-3,5,tail,4,tail+4,0])
    poly(p,'#ff8843',[tail+2,-3,-3,-4,5,0,-3,4,tail+2,3,tail+6,0])
    line(p,'#fff5bd',tail+3,0,4,0,2)
    return
  }
  glow(p,0,0,elite?(hot?23:17):(hot?15:11),'#ff5327aa')
  p.save()
  p.rotate(-Math.PI/2)
  flame(p,0,3,feather?12:hot?27:22,10+length*(elite?(hot?30:24):(hot?14:10)),t*1.32)
  if(elite&&!feather)flame(p,Math.sin(t*31)*3,1,13,10+length*24,t*1.62+.25)
  p.restore()
  for(let i=0;i<(elite?5:2);i++){
    const f=cycle(i*.347+t*3.1)
    rect(p,i%3?'#ff924b':'#ffe484',-length*f*(elite?29:16),(i%2?1:-1)*(4+f*7)*Math.sin(i*2+f),3-f,1)
  }
  if(feather){
    poly(p,'#ff7632',[-18,-5,-8,-4,6,0,-8,5,-15,6,-10,2,-16,2,-12,0])
    for(let i=0;i<3;i++)line(p,'#ffc453',-10+i*4,0,-14+i*4,-5+i)
    line(p,'#fffecc',-16,0,5,0,2)
    line(p,'#ffe065',-13,6,3,1)
  }else{
    for(let i=0;i<4;i++){
      const points:number[]=[]
      for(let j=0;j<12;j++){
        const a=j*tau/12+t*7
        const size=(hot?9:7)*(1-i*.21)*(1+Math.sin(j*5+t*24)*.14)
        points.push(Math.cos(a)*size,Math.sin(a)*size)
      }
      poly(p,fire[i+1],points)
    }
    for(let i=0;i<2;i++){
      const a=t*12+i*Math.PI
      line(p,'#fff6b5',Math.cos(a)*7,Math.sin(a)*7,Math.cos(a+.78)*7,Math.sin(a+.78)*7)
    }
    rect(p,'#ffffff',0,-2,4,4)
    for(let i=0;i<3;i++){
      const a=i*tau/3+t*11
      const x=Math.cos(a)*6,y=Math.sin(a)*6
      poly(p,'#fff393',[x,y,x-3,y+Math.cos(a)*3,x-9,y+2*Math.cos(a+.8)])
    }
  }
}

const tau=Math.PI*2
const fire=['#ec214b9c','#ff4525','#ff8b22','#ffcd41','#fff8b2']
const cycle=(t:number)=>t-Math.floor(t)
const diamond=(p:Pen,x:number,y:number,r:number,c:string)=>
  poly(p,c,[x-r,y,x,y-r*1.55,x+r,y,x,y+r*1.55])

function electricity(p:Pen,x:number,y:number,r:number,t:number){
  const beat=Math.floor(t*19)
  glow(p,x,y,r*3.6,'#6742ffcf')
  glow(p,x,y,r*2.2,'#71deffad')
  for(let k=0;k<3;k++){
    const angle=k*2.09+t*1.6
    const ca=Math.cos(angle),sa=Math.sin(angle)
    p.beginPath()
    for(let i=0;i<=18;i++){
      const a=i*tau/18
      const u=Math.cos(a)*r*(1.13+.14*Math.sin(beat+k+i*1.7))
      const v=Math.sin(a)*r*(.6+.35*ca)
      p.lineTo(Math.round(x+ca*u-sa*v),Math.round(y+sa*u+ca*v))
    }
    p.closePath()
    p.strokeStyle=k===1?'#e2fdff':'#9b87ff'
    p.lineWidth=1;p.stroke()
    const a=t*7+k*2.09
    const dx=Math.cos(a)*r,dy=Math.sin(a)*r
    const u=x+dx*.68+dy*.32,v=y+dy*.68-dx*.32
    line(p,'#a1ecff',x,y,u,v,2)
    line(p,'#fffaff',u,v,x+dx,y+dy)
    diamond(p,x+dx,y+dy,r*.13,'#ffffff')
  }
  diamond(p,x,y,r*.63,'#55caff')
  diamond(p,x,y,r*(.38+.07*Math.sin(t*31)),'#ffffff')
}

function needles(p:Pen,run:Run){
  const t=run.time
  for(const [left,right,y] of run.map.spikes){
    if(right<run.camera-8||left>run.camera+648)continue
    const w=right-left,n=Math.round(w/8)
    const sweep=cycle(t*.54+left*.021)*2.5
    const pulse=.5+.5*Math.sin(t*4+left)
    for(let i=0;i<n;i++){
      const x=left+i*w/n
      const v=y-11-i%3
      const bright=1-Math.abs(sweep-(i+.5)/n)*5
      if(bright>0){
        p.globalAlpha=bright
        line(p,'#fff9d3',x+4,v,x+5,y-1,2)
        rect(p,'#ffefbb',x+1,v+2,7,1)
        rect(p,'#fff7db',x+4,v-2,1,7)
        p.globalAlpha=1
      }
    }
    glow(p,(left+right)/2,y,14+pulse*7,'#ff3e5248')
    for(let i=0;i<3;i++){
      const f=cycle(t*.64+left+i*.34)
      const x=left+(i+.5)*w/3
      if(f<.53)rect(p,'#ff995ca6',x+Math.sin(i+t*5)*2,y-f*31,1,2)
    }
  }
}

function bog(p:Pen,x:number,y:number,width:number,run:Run){
  const t=run.time,left=x-width/2,a=run.player
  const wet=a.floor&&a.y===y&&Math.abs(a.x-x)<width/2
  const movement=wet&&(a.vx||a.landing)
  rect(p,ink,left-3,y-3,width+6,12)
  rect(p,'#122b36',left,y,width,8)
  glow(p,x,y,27,'#8bbb483d')
  for(let i=0;i<width;i+=2){
    const u=left+i,d=Math.abs(u-a.x)
    const wave=Math.sin(t*3.7+u*.28)+.6*Math.cos(u*.43-t*5)
    const h=y-4+wave+(movement?Math.sin(d*.55-t*17)*Math.max(0,2-d*.1):0)
    rect(p,'#285854',u,h,2,y+7-h)
    rect(p,'#769442',u,h,2,3)
    rect(p,'#cbec75',u,h,2,1)
    if(i%6===0)rect(p,'#67b554',u,h+4,2,3+2*Math.sin(i+t*3))
    if(i%10===0)rect(p,'#43683f',u,y+7,2,4+Math.sin(i+t)*3)
  }
  for(let i=0;i<4;i++){
    const u=left+width*(i+.5)/4,f=cycle(t*(.56+i*.07)+i*.38)
    const v=y-4-9*f*f
    if(f<.78){
      const r=1+2.5*f
      rect(p,'#508e49',u-r,v-r,r*2,r*2)
      rect(p,'#a7dd51',u-r+1,v-r,r,1)
      rect(p,'#eeffae',u-r+1,v-r+1,1,1)
    }else{
      const spread=(f-.78)*34
      for(const side of [-1,1]){
        rect(p,'#efff90',u+spread*side,v,1,1)
        rect(p,'#cceb6e',u+spread*side-2,y-3,4,1)
      }
    }
  }
  for(const side of [-1,1]){
    const base=x+side*width/2
    for(let j=0;j<4;j++){
      const foot=base-side*j*2
      const tip=foot+side*(5-j)+Math.sin(t*2+j)*2
      const top=y-6-j*3
      poly(p,j%2?'#679842':'#327057',[foot-2,y,tip,top,foot+2,y])
      line(p,'#a9cd63',foot,y-1,tip,top)
      if(j===2)rect(p,'#df9f46',tip-1,top-3,2,5)
    }
  }
  if(movement){
    const f=cycle(t*3.2)
    const reach=4+f*19
    p.globalAlpha=(1-f)*.8
    for(const side of [-1,1]){
      const ripple=a.x+side*reach
      if(Math.abs(ripple-x)<width/2-3)rect(p,'#e2ff9e',ripple-3,y-3+Math.sin(t*9),6,1)
    }
    p.globalAlpha=1
  }
  if(movement)for(let i=0;i<9;i++){
    const f=cycle(t*3.2+i*.71)
    const u=a.x-(a.vx?Math.sign(a.vx):i%2?1:-1)*f*(8+i*2)
    rect(p,i%2?'#91cf69':'#d8f97c',u,y-3-4*f*(1-f)*(i+6),3-f*2,2)
  }
}

export function environment(p:Pen,run:Run){
  const t=run.time
  needles(p,run)
  for(const d of run.map.devices??[]){
    if(d.x<run.camera-64||d.x>run.camera+704)continue
    const {x,y}=d
    if(d.kind==='mud'){
      bog(p,x,y,d.width,run)
      continue
    }
    const state=deviceFrame(d,t)!
    const coil=d.kind==='coil',tint=coil?'#a69bff':'#ff8954'
    const power=state.active?1:state.charge
    rect(p,ink,x-20,y-4,40,12)
    rect(p,'#46617b',x-18,y-3,36,9)
    rect(p,ink,x-15,y-2,30,5)
    for(let j=-3;j<=3;j++){
      rect(p,'#a6c7c7',x+j*4,y-3,2,5)
      if(Math.abs(j)<=power*3)rect(p,tint,x+j*4,y-3,2,5)
    }
    if(power)glow(p,x,y,23,tint+Math.round(158*power).toString(16).padStart(2,'0'))
    if(coil){
      for(const side of [-1,1]){
        const u=x+side*15
        rect(p,ink,u-4,y-17,8,18)
        for(let j=0;j<4;j++)rect(p,j<3?'#cd8858':'#bcceee',u-3,y-6-j*3,6,2)
        rect(p,tint,u-2,y-18,4,3)
        const phase=cycle(t*2.1+side*.25)
        rect(p,'#dbfaff',u-3,y-4-Math.floor(phase*4)*3,5,1)
        if(power>.02){
          glow(p,u,y-15,6+power*6,'#9164ff9f')
          rect(p,'#efffff',u-1,y-18,2,2)
        }
        if(state.charge>.05){
          const a=phase*4.7
          const k=1-phase
          rect(p,'#b3eaff',u+Math.cos(a)*k*12,y-16-Math.sin(a)*k*13,2,2)
        }
        if(state.charge>.25||state.radius>0&&state.y>y-25){
          const mid=x+side*7
          const v=y-14+Math.sin(45*t+side)*5
          line(p,'#89c5ff',u,y-17,mid,v)
          line(p,'#fafaff',mid,v,x,y-9)
        }
      }
      if(state.radius>0){
        for(let i=0;i<5;i++){
          const a=cycle(t*2+i*.2)
          const u=x+Math.sin(a*9+t*6)*6
          const v=state.y+a*18*Math.sign(Math.cos((t+d.offset)%3.25*Math.PI/1.65))
          diamond(p,u,v,(1-a)*2,'#b97aff')
        }
        p.save()
        electricity(p,x,state.y,state.radius,t)
        p.restore()
        const r=state.radius
        glow(p,x,y+2,14+r,'#734eff78')
        for(let i=0;i<4;i++){
          const u=Math.sin(t*12+i)*4
          rect(p,i%2?'#8684ff76':'#7fe8ff63',x+u-r+i,y+8+i*3,r*2-i*2,1)
        }
      }
    }else{
      for(let j=0;j<6;j++){
        const f=cycle(t*1.34+j*.169)
        rect(p,power>.24?'#ffa94f':'#8a979a96',x-11+j*4+Math.sin(j+t*7)*3,y-4-f*(9+power*20),2,2)
      }
      if(state.active)blaze(p,x-13,x+13,y,state.radius,t)
    }
  }
  for(const f of run.heat)blaze(p,f.left,f.right,f.y,flameHeight(f),t)
  for(const e of run.enemies){
    const stream=jet(e,run.surfaces)
    if(stream){
      p.save();p.translate(stream.x,stream.y);p.scale(stream.face,1)
      spray(p,stream.width,t);p.restore()
    }
  }
}
