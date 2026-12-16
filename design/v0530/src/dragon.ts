import {iceHalf,iceTip} from './rites'
import {sheet} from './riteArt'
import {labArt} from './rig'
import {bladePose} from './strikes'
import {canvas,glow,line,poly,rect,type Pen} from './pixels'
import {beats,ringLife} from './dragonStrike'
import type {Run} from './run'

const ramps=[
 ['#151c61','#2959b5','#3ab7f2','#7cfff8','#eeffff'],
 ['#510d35','#b12139','#ff6428','#ffcb54','#fff9ce']
]
function crest(c:string[]){
 const g=canvas(100,74)
 g.translate(66,39)
 const shape=(i:number,...a:number[])=>poly(g,c[i],a)
 // Antlers, fan of gills, forehead, split jaw and hooked fangs.
 shape(0,-55,-34,-25,-26,-31,-36,-12,-24,-5,-15,6,-9,10,-3,21,-5,27,2,24,8,13,9,4,7,12,14,22,12,16,19,0,18,-14,12,-34,24,-28,12,-53,16,-33,0,-54,-11,-30,-10)
 shape(1,-50,-9,-24,-7,-35,-17,-11,-12,-14,9,-42,16,-33,6,-58,7,-27,-1)
 shape(2,-52,-32,-24,-23,-28,-32,-13,-23,-4,-12,-17,-10)
 shape(4,-52,-32,-20,-20,-24,-28,-12,-20,-6,-13,-16,-17)
 shape(2,-47,-8,-21,-4,-29,-14,-8,-8,-14,7,-36,13,-25,4,-49,6,-23,-1)
 shape(3,-31,-16,-13,-16,1,-9,7,0,20,-3,24,2,23,6,7,5,-2,3,-19,6,-11,1)
 shape(1,-24,-12,-5,-9,6,2,-7,0)
 shape(4,-16,-9,-2,-5,2,-1,-7,-3)
 shape(0,-4,-5,-2,-5,-3,-2)
 shape(4,-24,-15,-8,-14,3,-7,-12,-11)
 shape(4,8,0,17,-7,23,-4,18,-4,15,0)
 shape(0,17,1,22,0,20,3)
 shape(2,-18,7,0,5,11,15,21,12,15,18,1,16,-9,11,-29,22)
 shape(4,0,6,10,14,16,14,9,16)
 for(const x of [7,12,19])shape(4,x,5,x+3,5,x+1,x===19?12:9)
 shape(3,-21,-3,-9,0,-15,5,-25,7,-18,2)
 return g.canvas
}
const heads=ramps.map(crest)
function stroke(p:Pen,color:string,width:number){
 p.lineWidth=width;p.strokeStyle=color;p.stroke()
}
// Move the original scales forward in dragon-local space. At each beat the
// next marked scale reaches the nose plane. Only the part behind it is visible.
const nose=26
const joints=[0,4,9,14,19,23]
function advance(t:number){
 if(t<0)return 0
 const next=beats.findIndex(b=>b>t)
 if(next<0)return nose+7*joints[joints.length-1]
 const u=(t-beats[next-1])/(beats[next]-beats[next-1])
 const from=next===1?0:nose+7*joints[next-1]
 return from+(nose+7*joints[next]-from)*u
}
function dragon(p:Pen,c:string[],age:number,fire:boolean,lite:boolean,elapsed=-1,royal=false){
 const colliding=elapsed>=0
 if(elapsed>=beats[beats.length-1])return
 const count=Math.min(23,Math.ceil(age*.51))
 const shift=advance(elapsed)
 if(colliding){
   p.save()
   p.beginPath();p.rect(-230,-96,230+nose,192);p.clip()
   p.translate(shift,0)
 }
 const y=(i:number)=>{
   const amplitude=Math.min(i*2.4,15)
   if(!colliding)return Math.sin(i*.46-age*.14)*amplitude
   const distance=nose+i*7-shift
   return Math.sin(i*.46-age*.14+elapsed*.10)*amplitude*Math.min(1,Math.max(0,distance/32))
 }
 const h=y(0)
 // Fine strands follow the spine. A hot wake rises, frost crystals settle.
 for(const side of [-1,1]){
   p.beginPath()
   for(let i=0;i<=count;i++){
     const radius=(1-i/26)*(18+4*Math.sin(i*.54-age*.16))
     p.lineTo(-i*7,y(i)+side*radius)
   }
   stroke(p,c[2]+'73',lite?2:4);stroke(p,c[3]+'c0',1)
 }
 if(royal)for(const side of [-1,1]){
   p.beginPath()
   for(let i=0;i<=count;i++){
     const x=-7*i,v=y(i)+side*(12+10*Math.sin(i*.46-age*.13))
     p.lineTo(x,v)
     if((i+Math.floor(age/3))%6===0){
       stroke(p,fire?'#fff291':'#a9faff',1);p.beginPath();poly(p,'#fff4b9',[x-6,v,x,v-3,x+4,v,x,v+3])
       p.beginPath();p.moveTo(x,v)
     }
   }
   stroke(p,fire?'#fff291':'#a9faff',1)
 }
 if(!lite)for(let i=4;i<=count;i+=3){
   const x=-i*7,v=y(i),f=Math.sin(age*.23+i)
   if(fire)poly(p,c[2]+'bc',[x,v-6,x-20,v-25+f*7,x-16,v-14,x-31,v-17+6*f,x-9,v-1])
   else poly(p,c[3]+'cf',[x-4,v-9,x-11,v-30+f*4,x+1,v-16,x+3,v-7])
 }
 for(let i=count;i>=1;i--){
   const u=1-i/25,r=3+10*u,x=-i*7,v=y(i),a=Math.atan2(y(i-1)-v,7)
   p.save();p.translate(x,v);p.rotate(a)
   poly(p,c[1],[-10,-r*.25,-17,-r*1.8,3,-r,7,0,0,r,-8,r*.7])
   poly(p,c[2],[-6,-r*.6,-13,-r*1.55,4,-r,7,r*.2,0,r,-7,r*.45])
   poly(p,c[3],[-8,-r*.3,2,-r*.74,6,-r*.55,-1,r*.12])
   poly(p,c[4],[-6,r*.32,8,r*.45,1,r*.8,-4,r*.68])
   if(!lite&&i%2===0)poly(p,c[4],[-4,-r,-10,-r*1.65,0,-r])
   p.restore()
 }
 if(colliding){
   // Small moving glints make the individual arrivals readable even on lite.
   for(const i of joints){
     if(!i||i>count)continue
     const remaining=nose+i*7-shift
     if(remaining<0)continue
     const size=(i===23?6:9)+Math.max(0,1-remaining/30)*7
     glow(p,-i*7,y(i),size,c[3]+'cd')
     poly(p,c[4],[-i*7-6,y(i),-i*7,y(i)-3,-i*7+3,y(i),-i*7,y(i)+3])
   }
   p.restore()
   // The crest and whiskers are gone on the first impact. Scales keep flying.
   return
 }
 for(const sign of [-1,1]){
   p.beginPath();p.moveTo(12,3)
   p.bezierCurveTo(32,sign*18,-26,sign*(30+5*Math.sin(age*.2)),-59,sign*17)
   p.quadraticCurveTo(-83,sign*11,-102,sign*29)
   stroke(p,c[3],1.2)
 }
 p.translate(0,h);p.rotate(Math.sin(age*.14)*.08)
 glow(p,-10,0,48,c[2]+'8c')
 p.drawImage(heads[+fire],-66,-39)
}
export function statusArt(p:Pen,g:Run){
 for(const e of g.enemies){
   if(!e.frozen&&!e.barrier)continue
   const r=e.kind==='wolf'?35:e.fxTier==='elite'?23:16
   p.save();p.translate(e.x,e.y-r*.9)
   if(e.barrier){
     p.beginPath();p.ellipse(0,0,r*1.38,r*1.19,0,0,Math.PI*2)
     const open=e.phase==='rest'
     stroke(p,open?'#fff5b8df':'#ffc97999',open?2.2:1.4)
     for(let i=0;i<Math.ceil(6*e.barrier/g.budget.barrier);i++){
       const t=g.time*1.7+i*Math.PI/3,x=Math.cos(t)*r*1.38,y=Math.sin(t)*r*1.19
       poly(p,'#fff1b1',[x-2,y,x,y-4,x+2,y,x,y+4])
     }
   }
   if(e.frozen){
     for(const side of [-1,1]){
       p.save();p.scale(side,1)
       poly(p,'#63deff66',[-2,r,r*.58,-r*1.26,r,-r*.48,r*.7,r])
       poly(p,'#c0ffffbf',[r*.6,-r*1.26,r,-r*.48,r*.74,r*.77,r*.79,-r*.46])
       p.restore()
     }
   }
   p.restore()
 }
}

export function magicArt(p:Pen,g:Run,lite:boolean){
 if(g.wind){
   const a=g.player,b=bladePose(a),reach=labArt.on?b.handX+17*Math.cos(b.angle):32
     const x=a.x+reach*a.face,y=a.y-(a.crouch?10:20)+(labArt.on?b.handY+17*Math.sin(b.angle):0)
   glow(p,x,y,31-g.wind,'#9defffaa')
 }
 for(let j=0;j<=g.shotsFX.length;j++){
   const s=g.shotsFX[j]??g.spell
   if(!s)continue
   const c=ramps[+s.fire],t=s.age
   p.save()
   // Mask foreground solids, including low ceilings and one-way platforms.
   for(const b of g.surfaces){
     const bottom='bottom' in b?b.bottom:b.ledge?b.top+12:b.top+640
     if(s.x<b.left-220||s.x>b.right+220||s.y<b.top-220||s.y>bottom+220)continue
     p.beginPath();p.rect(s.x-235,s.y-235,470,470)
     p.rect(b.left,b.top,b.right-b.left,bottom-b.top);p.clip('evenodd')
   }
   p.translate(s.x,s.y)
   const face=s.vx<0?-1:1
   p.scale(face,1);p.rotate(Math.atan2(s.vy,Math.abs(s.vx)))
   if(s.fire&&!s.end&&(s.rank??0)>=4){
    const high=(s.rank??0)>=7
    for(const side of [-1,1]){
      p.beginPath();p.moveTo(-9,side*6);p.quadraticCurveTo(-23,side*(13+Math.sin(t*.2)*3),high?-54:-32,side*4)
      p.strokeStyle=high?'#ffdb81cf':'#ff843dac';p.lineWidth=high?1.8:1.1;p.stroke()
      if(high)glow(p,-22,side*10,6,'#ffb45999')
    }
   }
   p.translate(s.dragon?-nose:s.fire?-8:-4,0)
   if(s.end){
     const u=(t-s.end)/28
     p.globalAlpha=Math.max(0,1-u)
     p.scale(1-u*.76,1-u*.28)
   }
   if(s.dragon)dragon(p,c,s.end??t,s.fire,lite,s.lock?t-s.lock.at:-1,true)
   else if(s.fire){
     if(!s.end){
       
       const flick=t*.34
       glow(p,0,0,17,'#ff6529ac')
       for(let j=0;j<5;j++){
         const y=(j-2)*2.6,b=Math.sin(j*5+flick),x=-23+Math.abs(j-2)*3+4*b
         poly(p,j%2?'#ff8526':'#fa3520',[-1,y-3,-11,y-1+b,x,y*1.45+b*2,-12,y+2+b,-1,y+3])
         line(p,'#ffbf44',-3,y,x*.73,y+b)
         const u=(t*.041+j*.42)%1
         rect(p,j%2?'#ffcf59':'#ff6a22',-9-u*21,y*1.62+b,2,1)
       }
       poly(p,'#ff3916',[-8,-5,-4,-8,3,-8,7,-4,8,2,5,7,-2,8,-8,5,-14,0])
       poly(p,'#ffb629',[-13,2,-6,-3,-8,-6,-2,-5,3,-7,7,-2,6,4,1,7,-5,4])
       poly(p,'#fffbaf',[-7,1,-2,-2,-3,-4,3,-3,5,1,2,4,-1,4])
       line(p,'#ffffff',3,-6,7,-2)
       rect(p,'#fffdeb',7,-1,1,4)
     }
   }else {
     p.save()
     // The bright edge of the 112x96 atlas is at (100,48) and spans 80px.
     p.translate(iceTip-8,0);p.scale(1,iceHalf/40)
     sheet(p,false,'bolt',Math.floor(t/4)%12)
     p.restore()
     for(let j=0;j<6;j++){
       const f=(j*.38+t*.021)%1,x=-6-26*f,y=Math.sin(j*17+t*.09)*14
       poly(p,'#adf7ffbf',[x-4,y,x,y-1,x+3,y,x,y+1])
     }
   }
   if(s.dragon&&!s.lock)for(let i=0;i<(lite?9:26);i++){
     const d=(i*43+t*3)%Math.min(156,28+t*3.6),v=Math.sin(i*17+t*.1)*(s.dragon?31:17)
     if(s.fire)rect(p,c[i%3+2],-d,v-d*.10,2+i%5,1+i%2)
     else poly(p,c[i%3+2],[-d-3,v,-d,v-2,-d+2,v,-d,v+2])
   }
   p.restore()
 }
}
function fracture(p:Pen,c:string[],fire:boolean,beat:number,angle:number,time:number,lite:boolean){
 const last=beat===5,head=beat===0
 const u=Math.min(1,time/(last?.35:head?.245:.18))
 if(u>=1)return
 const weight=head?1.55:last?1.32:.91
 const dist=(1-(1-u)**3)*weight
 p.save()
 p.rotate(angle);p.globalAlpha=(1-u)**1.42
 glow(p,0,0,weight*(32+12*u),c[2]+'cf')
 // At the instant of contact the head splits outward from the jaws.
 if(head&&u<.46){
   const f=u/.46
   p.save()
   p.globalAlpha*=1-f
   if(Math.cos(angle)<0)p.scale(1,-1)
   for(const side of [-1,1]){
     p.save()
     p.translate(-nose+18*f,side*(3+f*23))
     p.rotate(side*f*.53)
     p.drawImage(heads[+fire],0,side<0?0:39,100,side<0?39:35,-66,side<0?-39:0,100,side<0?39:35)
     p.restore()
   }
   p.restore()
 }
 // A short local flash leaves hostile projectiles and the rest of the frame readable.
 if(u<.52){
   const k=weight*(1-u/.52)
   poly(p,c[4],[-36*k,0,-6,-5,-4,-25*k,3,-6,17*k,0,4,4,-2,28*k,-7,4])
 }
 p.beginPath();p.ellipse(0,0,3+dist*13,6+dist*35,0,0,Math.PI*2)
 stroke(p,c[3],(1-u)*3+.5)
 const n=lite?7:head||last?21:13
 for(let i=0;i<n;i++){
   const a=1.23+((i*2.399+beat*.94)%3.8)
   const radius=dist*(22+(i*19%39))
   const size=(1-u)*weight*(5+i%6)
   p.save()
   p.translate(Math.cos(a)*radius,Math.sin(a)*radius+(fire?-1:1)*u*u*22)
   p.rotate(a+(fire?0:u*(i%2?3:-3)))
   if(fire){
     poly(p,c[i%2+2],[-size*1.6,0,0,-size*.34,size,0,0,size*.32])
     rect(p,c[4],0,-1,size*.6,2)
   }else{
     poly(p,c[2],[-size,0,0,-size*.52,size,0,0,size*.48])
     poly(p,c[4],[-size,0,0,-size*.52,size,0])
   }
   p.restore()
 }
 if(last){
   p.beginPath();p.arc(0,0,6+54*Math.sqrt(u),0,Math.PI*2)
   stroke(p,c[4],3*(1-u))
 }
 p.restore()
}
// Residual sparks lift in world space. The heavier ice chips fall and tumble.
function residue(p:Pen,c:string[],fire:boolean,u:number,lite:boolean){
 if(u<.08)return
 p.save()
 const heat=1-u
 if(fire){
   glow(p,0,-12,35*heat,c[2]+'93')
   for(let i=-2;i<=2;i++){
     const x=i*8*heat,y=-(29+11*Math.sin(u*29+i*7))*heat
     const lean=7*Math.sin(i*5+u*19)
     p.globalAlpha=.86*heat
     poly(p,c[2],[x-9*heat,2,x+lean,y*.63,x+lean-5,y,x+10*heat,y*.3,x+8*heat,1])
     poly(p,c[3],[x-5*heat,0,x+lean,y*.61,x+6*heat,1])
   }
 }
 for(let i=0;i<(lite?8:19);i++){
   const t=(u-.08-(i*13%17)*.014)*1.42
   if(t<0||t>1)continue
   const x=((i*37%47)-23)*(fire?.72:1.68)*Math.sqrt(t)
   const y=fire?-t*(43+i%7*8):t*t*89-t*(56+i%5*11)
   p.globalAlpha=(1-t*t)*heat*1.08
   if(fire)rect(p,c[2+i%3],x+Math.sin(t*17+i)*5,y,2,2+i%4)
   else{
     p.save();p.translate(x,y);p.rotate(i+t*8)
     poly(p,c[2],[-6,0,1,-3,5,1,0,3])
     poly(p,c[4],[-6,0,1,-3,5,1])
     p.restore()
   }
 }
 p.restore()
}
export function clashArt(p:Pen,g:Run,lite:boolean){
 for(const r of g.rings){
   const u=Math.max(0,(g.time-r.at)/ringLife(r.beat))
   if(u>=1)continue
   const c=ramps[+r.fire],size=(r.wall?26:31)*Math.sqrt(u)
   p.save();p.translate(r.x,r.y)
   if(r.front){
     const f=r.front
     p.beginPath()
     for(let i=0;i<f.length;i++){
       const a=i*Math.PI*2/f.length
       p.lineTo(f[i]*Math.cos(a),f[i]*Math.sin(a))
     }
     p.closePath();p.clip()
     if(u<.56){
       const fade=1-u/.56
       p.globalAlpha=fade
       for(let i=0;i<f.length;i++){
         const a=i*Math.PI*2/f.length,d=f[i]
         if(d<3)continue
         const x=Math.cos(a),y=Math.sin(a),inner=d*(.76-.32*fade*(.5+.5*Math.sin(37*i+u*11)))
         const curl=6*fade*Math.cos(17*i+u*14)
         poly(p,i%3?'#ff6b178c':'#ffdc75c0',[x*d,y*d,x*inner-y*(curl+4),y*inner+x*(curl+4),x*(inner-3)-y*curl,y*(inner-3)+x*curl,x*inner-y*(curl-4),y*inner+x*(curl-4)])
         if(i%2)line(p,'#fff5b2',x*inner-y*curl,y*inner+x*curl,x*d,y*d,1)
       }
     }
   }
   if(r.shatter){
     p.globalAlpha=(1-u)**1.45
     glow(p,0,0,42-16*u,'#8bfaffcc')
     const spread=1-(1-u)**3
     for(let i=0;i<16;i++){
       const a=i*2.4,d=(12+i%6*5)*spread
       p.save();p.translate(Math.cos(a)*d,Math.sin(a)*d+10*u*u);p.rotate(a+u*(i%2?3:-3))
       const w=(1-u)*7+1
       poly(p,i%2?'#48ceff':'#d1fcff',[-w,0,w*.3,-2,w,0,w*.2,3])
       poly(p,'#ffffff',[-w,0,w*.3,-2,w,0])
       p.restore()
     }
   }
   if(r.beat!==undefined){
     if(r.beat===beats.length-1)residue(p,c,r.fire,u,lite)
     fracture(p,c,r.fire,r.beat,r.angle??0,g.time-r.at,lite)
     p.restore();continue
   }
   p.globalAlpha=(1-u)**1.5
   glow(p,0,0,30,c[2]+'99')
   p.beginPath();p.arc(0,0,size,0,Math.PI*2);stroke(p,c[3],2.5*(1-u))
   if(!lite){
     p.beginPath();p.ellipse(0,0,size*1.35,size*.42,r.fire?-.37:.48,0,Math.PI*2)
     stroke(p,c[4],1.7*(1-u))
   }
   for(let i=0;i<(lite?6:12);i++){
     p.rotate(2.4)
     const x=size*(.6+i%4*.18)
     poly(p,c[2+i%3],r.fire?[x,0,x+8,-2,x+17*(1-u),0,x+7,1]:[x-4,0,x+6,-3,x+16*(1-u),0,x+4,3])
   }
   p.restore()
 }
}


