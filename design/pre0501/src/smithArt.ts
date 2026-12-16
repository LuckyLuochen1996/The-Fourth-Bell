import {paintProjectileStudy} from './dot/projectile-visual'
import {glow,rect,line,poly,ink,type Pen} from './pixels'
import {paint} from './wardrobe'
import type {Run} from './run'
import type {Tool} from './forge'

export function hearth(p:Pen,x:number,y:number,t:number){
  p.save();p.translate(x,y)
  glow(p,0,-30,60,'#fa762b55')
  rect(p,ink,-15,-70,30,64)
  for(let j=0;j<7;j++){
    rect(p,j%2?'#4d3941':'#614039',-13,-68+j*7,26,6)
    rect(p,ink,j%2?-5:7,-68+j*7,2,6)
  }
  rect(p,ink,-20,-72,40,6);rect(p,'#ba7751',-20,-72,40,2)
  rect(p,ink,-24,-44,48,44)
  for(let i=0;i<5;i++)for(const s of [-1,1]){
    rect(p,'#734439',s<0?-22:14,-39+i*8,8,7)
    rect(p,'#e88545',s<0?-16:14,-39+i*8,2,6)
  }
  rect(p,'#742c21',-13,-36,26,31)
  for(let i=0;i<9;i++){
    const h=13+8*Math.sin(t*7+i*4)+7*Math.sin(i*.4)
    rect(p,'#fe6429',-13+i*3,-6-h,3,h)
    rect(p,'#ffcf56',-13+i*3,-6-h*.62,3,h*.62)
  }
  rect(p,'#fff69a',-14,-12,28,6)
  glow(p,0,-17,35,'#ff8e35bc')
  rect(p,ink,-28,-47,56,7);rect(p,'#fbad5d',-28,-47,56,2)
  rect(p,ink,-28,-5,56,5)
  for(let i=0;i<14;i++){
    const k=(i*.23+t*.55)%1
    rect(p,i%2?'#ffe584':'#ff8049',Math.sin(i*5+t*2)*11,-73-k*32,1,2)
  }
  p.restore()
}
const ranks=['#c4ecff','#6ffff3','#97aaff','#ff834c','#83f7af','#ffcf67','#ff6588','#bca1ff','#56e9ff','#fff397']
const flecks={eye:'#96f7ff',owl:'#ff8e48',hound:'#64e4ca',sentry:'#ffaf52',mantis:'#ffda80',wolf:'#a8ceff'}
export function impactArt(p:Pen,g:Run){
  if(g.mode==='dying')return
  let visible=0
  for(let i=g.impacts.length-1;i>=0&&visible<8;i--){
    const f=g.impacts[i]
    const k=(g.time-f.at)/(f.blade?.18:.15)
    if(k<0||k>=1||Math.abs(f.x-g.camera-320)>379)continue
    const c=f.moon===9?'#ffca51':f.moon===6?'#ff5363':f.look==='fracture'?'#ff6749':f.look==='lance'?'#8ffbf3':f.special?(f.blade?'#ddaaff':'#72efff'):f.blade?'#77fcf1':'#ffbf62'
    p.save()
    p.translate(Math.round(f.x),Math.round(f.y))
    if(f.blade){p.scale(f.side,f.up?-1:1);if(f.horizontal)p.rotate(-Math.atan(.63))}
    else p.rotate(f.angle)
    const full=visible++<3
    const alpha=(1-k)*(full?1:.52)
    p.globalAlpha=alpha
    const size=f.kind==='wolf'||f.kind==='mantis'?1.15:f.kind==='eye'?.81:1
    const reach=size*(f.special?31:f.heavy?24:17)
    if(full&&f.shell){
      const broken=f.shell===2
      const radius=8+Math.sqrt(k)*(broken?27:10)
      for(let j=0;j<(broken?7:3);j++){
        const a=broken?j*.898:Math.PI+(j-1)*.65
        const x=radius*Math.cos(a),y=radius*Math.sin(a)
        if(broken)poly(p,j%2?'#ffbf62':'#fff5ce',[x-3,y-2,x+4,y,x-1,y+6])
        else {
          p.beginPath();p.arc(0,0,radius,a-.23,a+.23)
          p.strokeStyle='#94ebff';p.lineWidth=2;p.stroke()
        }
      }
    }
    if(full&&f.rank&&k<.85){
      const tint=ranks[f.rank]
      const n=2+Math.floor(f.rank/2)
      for(let j=0;j<n;j++){
        const a=(f.blade?.55:Math.PI)+(j-(n-1)/2)*.61
        const r=(8+f.rank)*(.4+Math.sqrt(k))
        const x=r*Math.cos(a),y=r*Math.sin(a)
        line(p,tint,x,y,x*1.36,y*1.36,2)
        if(f.rank>=7)rect(p,'#fffde4',x*1.36,y*1.36,2,2)
      }
    }
    if(k<.42&&full)glow(p,0,0,reach*.86,c+'a8')
    if(f.blade){
      // The bright edge crosses the target. Its heel fades before the tip.
      const tip=reach*(.26+.8*Math.sin(Math.min(1,k*2.9)*Math.PI/2))
      const heel=reach*(-.92+1.93*k*k)
      const w=(1-k)*(f.special?4:2.7)
      poly(p,c,[heel,heel*.63,tip*.26,tip*.16-w,tip,tip*.63,tip*.26,tip*.16+w])
      line(p,'#ffffef',heel,heel*.63,tip,tip*.63)
      if(f.horizontal&&full&&k<.62){
        const t=k/.62,spread=2+10*(1-(1-t)**2)
        p.save()
        p.rotate(Math.atan(.63))
        p.globalAlpha=alpha*(1-t*t)
        for(const sign of [-1,1]){
          const y=sign*spread
          poly(p,'#ffe09b',[1,y,6+t*6,y+sign*2,2,y+sign*(5-4*t)])
          line(p,'#fffdea',-1,y,3,y+sign*2)
        }
        p.restore()
      }
      if(f.special&&full){
        const r=reach*(.53+.5*Math.sqrt(k))
        p.beginPath()
        p.moveTo(-r*.82,-r*.9)
        p.quadraticCurveTo(r*1.7,-r*.44,r*.31,r*.92)
        p.quadraticCurveTo(r*1.25,-r*.32,-r*.82,-r*.9)
        p.fillStyle='#bb7fff';p.fill()
        p.beginPath()
        p.moveTo(-r*.82,-r*.9)
        p.quadraticCurveTo(r*1.56,-r*.44,r*.31,r*.92)
        p.quadraticCurveTo(r*1.4,-r*.44,-r*.82,-r*.9)
        p.fillStyle='#fff2ff';p.fill()
      }
    }else{
      const front=reach*(.48+.58*Math.sqrt(k))
      if(f.look)paintProjectileStudy(p,{style:f.look,stage:f.tint,paletteKey:f.ritual?'night-rite':undefined,phase:'impact',age:k})
      else{
        const w=(1-k)*(f.heavy?4:2.5)
        poly(p,c,[-9,0,1,-w,front,0,1,w])
        rect(p,'#fffce6',-5,-1,front*.9,2)
        if(k<.5)rect(p,'#fffbe5',-1,-w*2,2,w*4)
      }
      if(f.special&&full){
        for(const s of [-1,1]){
          const y=s*(10+11*k)
          const x=front*.45+Math.sin(21*k)*3
          const points=[0,0,x*.6,y*.45,x*.45,y*.81,x*1.44,y,x*1.1,y*1.25,front*1.25,y*1.51]
          for(const width of [2,1])for(let j=0;j<10;j+=2)
            line(p,width===2?'#2887ed':'#cbffff',points[j],points[j+1],points[j+2],points[j+3],width)
        }
      }
    }
    if(full){
      // Flecks belong to the struck surface, not the selected skin.
      for(let j=0;j<5;j++){
        const d=reach*(.2+.85*Math.sqrt(k))*(.6+j%3*.24)
        const x=f.blade?d*(j%2?-.58:.47):d
        const y=f.blade?d*(j%2?.64:-.7)+j-2:d*(j-2)*.39
        const color=j===2?'#fffee6':flecks[f.kind]
        if(f.kind==='sentry'||f.kind==='mantis')rect(p,color,x,y,3,2)
        else if(f.kind==='eye'||f.kind==='wolf')poly(p,color,[x-2,y,x,y-3,x+1,y,x,y+2])
        else line(p,color,x,y,x-4,y+(f.blade?-2:1))
      }
    }
    p.restore()
  }
}
export function showcase(p:Pen,item:Tool,lv:number,t:number,burst:number){
  const gun=item==='gun',color=gun?'#74eeff':'#d9a4ff'
  p.save()
  rect(p,'#081627',0,0,272,164)
  for(let i=0;i<272;i+=16)rect(p,'#102337',i,0,1,164)
  for(let i=0;i<164;i+=16)rect(p,'#102337',0,i,272,1)
  glow(p,136,78,102,color+'44')
  for(const s of [-1,1]){
    line(p,color+'88',136,12,136+s*69,81)
    line(p,color+'88',136,150,136+s*69,81)
    for(let i=0;i<8;i++)rect(p,color+'88',136+s*(81+i*6),79,1,i%3?3:6)
  }
  for(let i=0;i<30;i++){
    const k=(t*.17+i*.374)%1
    rect(p,i%3?'#ef984f':'#fff09e',i*79%270+Math.sin(k*6)*5,165-k*165,1,2)
  }
  p.save()
  p.translate(136,80+Math.round(2*Math.sin(t*2)))
  p.rotate(gun?-.19:-.27)
  const scale=gun?6:4.45
  p.scale(scale,scale)
  p.translate(gun?-11:-14,gun?0:1)
  const base={tier:'base' as const,draw:0,airborne:false,crouch:false,time:t}
  paint(p,gun?{...base,layer:'gun',loading:0,shotAge:-1}:
    {...base,layer:'blade',move:'idle',elapsed:0,duration:0,contact:0,reach:0,length:39,drive:0,angle:0,sweep:0,start:0,end:0,handX:0,handY:0},lv)
  p.restore()
  if(burst<1){
    p.globalAlpha=1-burst
    glow(p,136,80,105,'#ffcd76ee')
    for(let i=0;i<36;i++){
      const a=i*2.4,r=(60+i%7*17)*burst
      const x=136+Math.cos(a)*r,y=80+Math.sin(a)*r+50*burst*burst
      line(p,i%2?'#fff9d1':'#ffb649',x,y,x+6*Math.cos(a),y+5*Math.sin(a))
    }
  }
  p.restore()
}
