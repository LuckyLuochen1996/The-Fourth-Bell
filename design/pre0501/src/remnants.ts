import {body as phaseBody} from './phaseArt'
import {ensemble,painted} from './chapters'
import {labArt} from './rig'
import {titan} from './titans'
import {valleyCreature} from './valleyArt'
import {puppetArt} from './theatreArt'
import {canvas,glow,rect,poly,line,type Pen} from './pixels'
import {drawBody} from './actors'
import type {Enemy,Run} from './run'


const colors={eye:'#88dfff',owl:'#ff8a3a',hound:'#66e0e8',sentry:'#ffb054',mantis:'#ffda80',wolf:'#a4dfff'}
const sat=(v:number)=>Math.min(1,Math.max(0,v))
const ease=(v:number)=>1-(1-sat(v))**3

export function contact(p:Pen,e:Enemy,seconds:number){
  if(seconds<0||seconds>.15||!e.impact||e.impact.direct)return
  const {side,x,y,strength}=e.impact
  const t=seconds/.15
  const color=colors[e.kind]
  p.save()
  p.translate(Math.round(e.x+x),Math.round(e.y+y))
  p.scale(side,1)
  p.globalAlpha=(1-t)**1.45
  glow(p,0,0,19*strength,color+'d0')
  if(t<.56){
    const w=(1-t/.56)*strength
    const s=e.slice?side*e.slice*.7:.18
    for(const sign of [-1,1]){
      const reach=(sign===1?19:9)*w*sign
      poly(p,'#ffffdf',[0,-3,reach,reach*s,0,3,2,0])
      poly(p,color,[-2,0,sign*3,-sign*w*13,2,0])
    }
  }
  for(let i=0;i<8;i++){
    const a=i*.62-2.08
    const r=(5+ease(t)*(11+i%4*5))*strength
    const dx=Math.cos(a),dy=Math.sin(a)
    const u=dx*r,v=dy*r+8*t*t
    const length=(1-t)*(4+i%3*2)
    poly(p,i%3?color:'#fffde7',[u,v,u-dx*length+dy,v-dy*length-dx,u-dx*length-dy,v-dy*length+dx])
  }
  p.restore()
}

// Each remnant owns one small local surface. Only the joint pose is sampled at
// 30 Hz. Translation, fading, collision-free debris and lighting run every frame.
const stills=new WeakMap<Enemy,{p:Pen,frame:number}>()
function portrait(e:Enemy,age:number,max:number){
  const frame=Math.floor(Math.min(age,max*.55)*30)
  let entry=stills.get(e)
  if(!entry){
    const wide=e.kind==='wolf'||e.kind==='mantis'
    entry={p:wide?canvas(256,160):canvas(144,112),frame:-1}
    stills.set(e,entry)
  }
  const {p}=entry
  if(entry.frame!==frame){
    entry.frame=frame
    p.clearRect(0,0,p.canvas.width,p.canvas.height)
    p.save()
    p.translate(p.canvas.width/2,p.canvas.height-40)
    p.scale(e.face,1)
    const t=frame/30/max,fold=sat((t-.06)/.44)
    const body={...e,clock:e.clock+frame/90}
    // No airborne strike ribbons after the creature has lost its hitbox.
    if(e.phase==='strike'&&(e.kind==='wolf'||e.kind==='hound'))body.phase='idle'
    if(t>.12){
      body.phase='idle'
      body.speed=0
      body.time=0
    }
    drawBody(p,body,Math.sin(Math.PI*sat(t/.28))*.7,fold*fold*(3-2*fold))
    p.restore()
  }
  return p.canvas
}

function pieces(p:Pen,e:Enemy,t:number,dir:number){
  const giant=e.kind==='wolf',bird=e.kind==='owl',metal=e.kind==='mantis'||e.kind==='sentry'
  const ice=e.kind==='eye',color=colors[e.kind]
  const n=giant?36:metal?9:bird?14:ice?13:7
  for(let i=0;i<n;i++){
    const a=sat((t-.09-(i*11%17)*.014)/.68)
    if(a===0||a===1)continue
    const k=i%2?-1:1
    const v=(i*31%19)/19
    const spread=giant?74:bird?34:metal?27:14
    const x=k*(spread*v+(5+v*19)*ease(a))+dir*a*(8+i%6)
    const h=giant?62:e.kind==='mantis'?40:20
    const y=-h*(.38+(i*23%13)*.053)-(10+v*35)*a+(metal?54:ice?34:giant?-38:-8)*a*a
    if(metal&&y>2)continue
    p.globalAlpha=Math.min(1,(1-a)*2.1)
    if(bird){
      const tilt=Math.sin(i*7+6*a)
      poly(p,i%2?color:'#ff5539',[x,y,x+k*3,y+4,x+k*(4+tilt*5),y+10,x-2,y+4])
      line(p,'#ffe896',x,y,x+k*(2+tilt*2),y+6)
    }else if(ice||metal||giant){
      const size=(giant?7:5)*(1-a*.7)*(1+i%3*.21)
      const theta=i*1.3+a*(metal?7:3)
      const u=Math.cos(theta)*size,w=Math.sin(theta)*size
      poly(p,metal?'#a1633e':ice?'#6773df':'#548ed0',[x-u,y-w,x+w*.55,y-u*.55,x+u,y+w,x-w*.33,y+u*.33])
      poly(p,i%4?color:'#fffedc',[x-u,y-w,x+w*.53,y-u*.53,x+u,y+w])
    }else{
      line(p,i%4?color:'#fff4bd',x,y,x-dir*7*(1-a),y+3)
    }
  }
  p.globalAlpha=1
}

function finish(p:Pen,body:Enemy,t:number,max:number){
  const kind=body.kind,giant=kind==='wolf',bird=kind==='owl',ice=kind==='eye'
  const metal=kind==='mantis'||kind==='sentry',dog=kind==='hound'
  const dir=body.impact?.side??-body.face
  const kick=Math.sin(Math.PI*sat(t/.33)),age=t*max
  const slide=ease(t/.64)*(dog?12:metal?2:giant?3:7)*(body.slice?.66:1)
  const depth=Math.max(0,body.home-body.y)
  const fall=Math.min(Math.max(0,depth-(bird?17:ice?8:0)),(bird?140:ice?265:610)*age*age)
  const lift=(body.impact?.vertical??0)*kick*(bird||ice?6:3)
  const y=fall-kick*(dog?6:giant?1:3)+Math.min(0,lift)
  const fade=sat((t-(giant?.41:ice?.16:.32))/(giant?.43:ice?.29:.39))
  const tint=colors[kind]
  p.save()
  p.translate(Math.round(body.x+dir*(slide+kick*2)),Math.round(body.y+y))
  // Keep articulated limbs and heavy fragments behind the supporting floor.
  p.beginPath()
  p.rect(-152,-170,304,171+depth-y)
  p.clip()
  if(fade<1){
    const image=portrait(body,age,max)
    p.save()
    p.globalAlpha=1-fade
    if(giant){
      // Paws disappear into the rooftop first, then the mane lifts away.
      for(let i=0;i<25;i++){
        const k=sat((t-.32-i*.009)/.30)
        if(k===1)continue
        p.globalAlpha=(1-k)*(1-fade)
        p.drawImage(image,4,116-i*4,248,4,-124+Math.round(dir*k*(9+i%6)),-4*i-4-Math.round(k*k*(12+i%5*3)),248,4)
      }
    }else if(ice){
      const split=ease((t-.13)/.43)
      for(const s of [-1,1])for(const v of [-1,1]){
        p.save()
        p.translate(s*split*12,-14+v*split*9)
        p.rotate(s*v*split*.86)
        const x=s<0?-40:0,row=v<0?-38:0
        p.drawImage(image,image.width/2+x,image.height-54+row,40,38,x,row,40,38)
        p.restore()
      }
    }else{
      if(dog){
        p.translate(0,Math.round(ease(t/.54)))
        p.rotate(dir*kick*.2)
      }else if(bird){
        p.translate(0,-15)
        p.rotate(dir*(kick*.12+.38*ease(t/.7)))
        p.translate(0,15)
      }
      p.drawImage(image,-image.width/2,40-image.height)
    }
    p.restore()
  }
  if(giant){
    const u=sat((t-.28)/.56),w=Math.sin(Math.PI*u)
    if(w>0){
      const y=-71*u
      p.globalAlpha=w
      glow(p,0,y,42,'#6fbeff99')
      poly(p,'#a4edff',[-49*w,y,0,y-2,49*w,y,0,y+2])
      line(p,'#f0ffff',0,y-10,0,y+10)
    }
  }else if(metal){
    const z=sat((t-.14)/.78)
    const n=kind==='mantis'?3:2
    for(let i=0;i<n&&z>0;i++)for(const s of [-1,1]){
      const h=13+i*6
      const dx=s*(9+z*(18+i*6)),a=z*(4+i*2)*s
      const raw=h+z*(18+i*9)-z*z*75
      const dy=-Math.max(2,raw,6-100*(z-.85)**2)
      p.save()
      p.globalAlpha=Math.min(1,(1-z)*3)
      p.translate(dx,dy);p.rotate(a)
      rect(p,'#573c3b',-4,-2,9,4)
      rect(p,tint,-4,-2,8,1)
      rect(p,'#e08749',-3,0,6,1)
      p.restore()
    }
  }else if(dog){
    const u=sat((t-.28)/.65)
    if(fall>=depth&&u>0)for(let i=0;i<5;i++){
      const x=-dir*(4+i*6)*u
      p.globalAlpha=1-u
      rect(p,i%2?'#9ce7e3':'#467997',x,-2-i%3*5*u,6,1)
    }
  }else if(bird){
    const u=sat((t-.17)/.64)
    p.globalAlpha=1-u
    glow(p,0,-14,25,tint+'ac')
    for(let i=0;i<5;i++)rect(p,'#ffd893',Math.sin(i*5+u*6)*12,-16-i*9*u,2,3)
  }
  p.globalAlpha=1
  pieces(p,body,t,dir)
  p.restore()
}

// Freeze the hit pose once. The fragments keep their texture and separate on impact.
const remains=new WeakMap<Enemy,HTMLCanvasElement>()
function scatter(p:Pen,g:Run,e:Enemy,t:number){
 const boss=e.kind==='wolf',n=g.chapter+1
 const size=boss?252:92,half=size/2,base=size-14
 let image=remains.get(e)
 if(!image){
   const q=canvas(size*2,size*2);q.scale(2,2);q.translate(half-e.x,base-e.y)
   const still={...e,phase:'rest' as const,flash:0,time:0}
   phaseBody(q,g,still,ctx=>{if(!ensemble(ctx,g,still))titan(ctx,g,still,0)})
   image=q.canvas;remains.set(e,image)
 }
 const d=e.impact?.side||-e.face,span=boss?86:26
 const color=n===10&&e.awake?'#a5edff':['','','','#ffaf55','#ffd995','#89ffdb','#ffdf65','#83eeff','#ff97ad','#ffdd90','#ff6832'][n]
 const ground=g.map.blocks.reduce((a,b)=>e.x>=b.left&&e.x<b.right&&b.top>=e.y-2?Math.min(a,b.top):a,440)
 const split=boss?.24:.1
 p.save();p.translate(e.x,e.y)
 if(t<split){
   p.translate(d*4*t/split,-3*t/split)
   p.drawImage(image,-half,-base,size,size)
   glow(p,0,-span*.62,span*.98,color+'92')
 }else{
   const u=(t-split)/(1-split),cols=boss?6:4,rows=boss?6:3
   const coord=(i:number,j:number)=>{
     const x=(i/cols-.5)*size,y=j/rows*size-base
     return [x+(i&&i<cols?Math.sin(i*71+j*21)*size/cols*.23:0),y+(j&&j<rows?Math.cos(i*39-j*53)*size/rows*.25:0)]
   }
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
     const k=i+j*cols,r=(k*31+e.spawn*13)%23/23
     const a=sat((u-(boss?.14:0)*(1-j/rows))/(.74+r*.25))
     if(a>=1)continue
     const x=((i+.5)/cols-.5)*size,y=(j+.5)/rows*size-base
     const vx=(x*.94+d*span*(.22+r*.65)),vy=span*(.5+r*1.4)
     const limit=ground-e.y-y-4
     const dy=span*4.2*a*a-vy*a
     const drop=dy<limit?dy:limit-Math.abs(Math.sin((dy-limit)/span*3))*span*.21*(1-a)
     p.save();p.translate(x+d*4+vx*a,y-3+drop)
     const shrink=1-sat((a-.46)/.54)**2
     p.rotate((k%2?1:-1)*a*(.85+r*2.8));p.scale(shrink,shrink);p.translate(-x,-y)
     p.beginPath()
     for(const [sx,sy] of [coord(i,j),coord(i+1,j),coord(i+1,j+1),coord(i,j+1)])p.lineTo(sx,sy)
     p.closePath();p.clip();p.drawImage(image,-half,-base,size,size);p.restore()
   }
   for(let i=0;i<(boss?32:12);i++){
     const r=(i*17%29)/29,a=sat(u*(1+r*.52)),dx=span*(Math.cos(i*2.4)*(1+r)+d*.4),dy=span*(r+1)
     const x=dx*a,y=-span*.5-dy*a+span*a*a*(n===10?.1:1.4)
     if(a<1&&y<ground-e.y)line(p,i%3?color:'#fff3cb',x,y,x-dx*.1*(1-a),y+4*(1-a),2*(1-a))
   }
 }
 p.restore()
}


export function dissolve(p:Pen,run:Run){
  for(const {body,life,max} of run.fallen){
    if(body.x<run.camera-140||body.x>run.camera+780)continue
    if(painted(run))scatter(p,run,body,1-life/max)
    else if(labArt.on&&body.kind==='wolf'&&(run.valley?.id===10||!run.valley&&!body.form&&!run.theatre))phaseBody(p,run,body,q=>titan(q,run,body,1-life/max))
    else if(run.valley||run.theatre){
      const u=1-life/max
      p.save();p.translate(body.x,body.y)
      p.rotate(body.face*u*1.38);p.scale(1,1-.8*u);p.globalAlpha=1-u
      const paint=run.valley?valleyCreature:puppetArt
      paint(p,{...body,x:0,y:0,phase:'rest',flash:0})
      p.restore()
    }else finish(p,body,1-life/max,max)
    contact(p,body,max-life)
  }
}
