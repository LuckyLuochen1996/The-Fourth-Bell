import type {Run} from './run'
import {swordHeight,impact,hold,fade,echo,spike,type Rite} from './rites'
import {glow,poly,type Pen} from './pixels'
import {bladePose} from './strikes'
const {PI,cos,sin}=Math
const sat=(x:number)=>Math.max(0,Math.min(1,x))
const layouts={relic:[336,244,168,226],spire:[144,152,72,130],burst:[232,146,116,113],bolt:[112,96,88,48]}
export function sheet(p:Pen,fire:boolean,kind:keyof typeof layouts,n:number){
 const [w,h,x,y]=layouts[kind]
 const img=document.getElementById((fire?'fire':'ice')+kind) as HTMLImageElement
 const cols=img.naturalWidth/w
 p.drawImage(img,n%cols*w,Math.floor(n/cols)*h,w,h,-x,-y,w,h)
}
const ice=['#5945ed','#2298fb','#87fcff','#edffff'],fire=['#d21e35','#ff6a21','#ffdb57','#fffee1']
function rune(p:Pen,r:number,t:number,c:string[]){
 p.save();p.scale(1,.22)
 for(let i=0;i<12;i++){
  const a=i*PI/6+t*.009,b=i*PI/6-t*.005
  p.beginPath();p.arc(0,0,r, a,a+.46);p.strokeStyle=c[2];p.lineWidth=2;p.stroke()
  p.beginPath();p.arc(0,0,r*.79,b,b+.50);p.strokeStyle='#ffe597';p.stroke()
  p.beginPath();p.moveTo(cos(a)*r,sin(a)*r);p.lineTo(cos(a+.26)*r*.57,sin(a+.26)*r*.57);p.lineTo(cos(a+.48)*r,sin(a+.48)*r);p.strokeStyle=c[1];p.stroke()
  p.fillStyle=c[3];p.fillRect(cos(a)*r-1.4,sin(a)*r-4,3,8)
 }
 p.restore()
}
function bloom(p:Pen,a:Rite,t:number,r:number,h:number){
 if(t<0||t>=72)return
 p.save();p.globalAlpha*=sat((72-t)/44)
 p.scale(r/96,h/100);sheet(p,a.fire,'burst',Math.floor(t/4));p.restore()
}
function carpet(p:Pen,a:Rite,c:string[]){
 const t=a.age
 p.save();p.globalAlpha*=sat((260-t)/56)
 const flash=sat(1-((t+36)%48)/15)
 p.fillStyle=c[1]+'91';p.fillRect(-a.r,-4,a.r*2,5)
 for(let i=-19;i<=19;i++){
  const x=i*4,h=(11+6*sin(i*43.17+t*.09)+flash*7)*(1-.32*Math.abs(i)/19)
  if(i%3===0)glow(p,x,-3,17,c[1]+'88')
  for(let j=0;j<3;j++){
   const k=h*(1-j*.31),b=a.fire?sin(i*4+t*.12)*5:i%3*2
   poly(p,c[j],[x-5,0,x-3,-k*.4,x+b,-k,x+1,-k*.5,x+4,-1])
  }
  if(i%2){p.fillStyle=c[3];p.fillRect(x+sin(i+t*.06)*3,-((t*.34+i*17+400)%30),1,2)}
 }
 p.restore()
}
function pillar(p:Pen,a:Rite,age:number){
 if(age< -12||age>=84)return
 p.save()
 p.globalAlpha*=sat((84-age)/36)
 sheet(p,a.fire,'spire',Math.floor((age+12)/4))
 p.restore()
}
function sword(p:Pen,a:Rite,front:boolean,crowded:boolean){
 const t=a.age,u=t-impact
 const gap=a.y-a.top,k=Math.min(a.rank>=8?.90:.68,gap/224)
 const down=sat((t-12)/36)
 const lift=Math.min(220,gap*.86)*(1-down**3)
 const alpha=Math.min(sat(t/9),sat((hold+fade-u)/fade))
 const c=a.fire?fire:ice
 p.save()
 p.globalAlpha*=alpha
 if(front){
  p.globalAlpha*=crowded?.32:u<0?.96:.68
  if(gap>=170){p.beginPath();p.rect(-18*k,-gap,36*k,gap+2);p.clip()}
 }
 p.translate(0,k*(6+6*sat(u/5))-lift)
 p.scale(k,k)
 if(!front){
  glow(p,0,-124,crowded?53:84,c[1]+(crowded?'42':'86'))
  if(u<0)poly(p,c[2]+'ad',[-9,-15,0,-280,9,-15,0,-3])
  for(let i=0;i<26;i++){
   const x=sin(i*21)*137,y=-204+(t*2.5+i*31)%174
   p.fillStyle=i%2?c[2]+'ba':'#ffde89'
   p.fillRect(x,y,1,u<0?8:2)
  }
 }
 sheet(p,a.fire,'relic',u<0?0:u<24?Math.floor(u/3):8+Math.floor((u-24)/6)%16)
 p.restore()
 if(u>=0&&!front){
  p.save();p.globalAlpha*=alpha
  glow(p,0,-4,35,c[2]+'da')
  p.translate(0,-3);p.scale(1,.56)
  rune(p,a.r*.86,t,c)
  p.restore()
 }
}
export function ritesArt(p:Pen,g:Run,front=false){
 const mark=g.signal
 if(mark&&!front){
  const k=sat((g.time-mark.at)/.24),c=mark.fire?fire:ice
  p.save();p.globalAlpha*=1-k*k
  const dx=mark.x2-mark.x,dy=mark.y2-mark.y
  for(let i=0;i<10;i++){
   const u=sat(k*1.9-i*.042),x=mark.x+u*dx,y=mark.y+u*dy
   glow(p,x,y,12-i*.68,c[1]+'9a')
   p.fillStyle=i%2?c[2]:'#ffe9a8';p.fillRect(x-2,y-2,4,4)
  }
  p.restore()
 }
 for(const a of g.rites){
  const c=a.fire?fire:ice,t=a.age,r=a.r
  p.save()
  const extra=a.sword?65:0
  p.beginPath();p.rect(a.left,a.top,a.right-a.left,a.y-a.top+4)
  if(extra)p.rect(a.left-extra,a.top,a.right-a.left+2*extra,Math.max(0,a.y-a.top-45))
  p.clip()
  for(const b of g.surfaces){
   if(b.top>=a.y||b.right<a.left-extra||b.left>a.right+extra)continue
   const bottom='bottom' in b?b.bottom:b.ledge?b.top+12:a.y
   p.beginPath();p.rect(a.left-2-extra,a.top-2,a.right-a.left+4+2*extra,a.y-a.top+8);p.rect(b.left,b.top,b.right-b.left,bottom-b.top);p.clip('evenodd')
  }
  p.translate(a.x,a.y)
  
  if(a.sword&&front){
   const secondary=a.rank===9&&t>=echo
   const age=t-(secondary?echo:impact)
   if(age>=0&&age<17){
    const h=Math.min(a.y-a.top,swordHeight(a,secondary)),u=age/17
    p.save();p.globalAlpha*=.9*(1-u)
    for(const d of [-1,1]){
     const x=d*Math.min(r,d<0?a.x-a.left:a.right-a.x)
     if(Math.abs(x)<6)continue
     for(let i=0;i<5;i++){
       const y=-h*(i+.13*u)/5,z=Math.max(-h,y-h*(.17-.08*u))
       poly(p,c[2],[x,y,x-d*4,y-5,x,z,x-d*1,y-8])
       p.fillStyle=c[3];p.fillRect(x-d*1.5,z,1,3)
     }
    }
    p.restore()
   }
  }
  if(!front){
   const k=a.sword?t-impact:t
   if(k>=0){
    p.save()
    p.globalAlpha=.68*sat(((a.sword?hold:210)-k)/35)
    for(let i=0;i<17;i++){
     const f=(k*.011+i*.629)%1,x=r*.97*sin(i*31+f*.17),y=-f*(a.sword?125:29)
     const w=sin(f*PI)*(i%3?1:2)
     poly(p,i%4?c[2]:'#ffdc9e',[x-w,y,x,y-w*3,x+w,y,x,y+w*2])
    }
    p.restore()
   }
  }
  if(a.sword)sword(p,a,front,g.chapter===9&&!!g.boss||Math.abs(g.player.x-a.x)<42)
  if(front){
   if(!a.sword&&a.rank>=6)pillar(p,a,t-spike)
   if(a.sword&&a.rank>=9){p.save();if(a.fire)p.scale(1,.70);pillar(p,a,t-echo);p.restore()}
   // Reflected light and secondary blades cross the victim, leaving their silhouette visible.
   p.globalCompositeOperation='lighter'
   const u=t-impact,v=t-echo
   if(a.sword&&a.fire&&a.rank>=4&&u>=0&&u<34){
    p.save();p.globalAlpha=.72*(1-u/34)
    for(const side of [-1,1]){
     p.beginPath();p.moveTo(0,-9);p.quadraticCurveTo(side*r*.45,-8,side*r*.81,-18-u*(a.rank>=7?2.2:1.3))
     p.strokeStyle=a.rank>=7?'#fff3a8':'#ffa84e';p.lineWidth=2;p.stroke()
    }
    p.restore()
   }
   const b=a.sword?u:t
   if(b>=0&&b<33){
    p.globalAlpha=.71*sat(1-b/33)
    glow(p,0,-16,54,c[1]+'cd')
    poly(p,c[2],[-r,-4,-3,-10,0,-47,4,-10,r,-4,0,1])
    for(let j=-6;j<=6;j++){
     const x=j*r/6,y=-(15+23*cos(j*.86)**2)*b/17
     p.fillStyle=c[2];p.fillRect(x,y,1,6)
    }
   }
   if(!a.sword){

    p.globalAlpha=sat(1-((t+36)%48)/16)*sat((214-t)/10)*.68
    glow(p,0,-5,22,c[1]+'ba')
    p.fillStyle=c[2];p.fillRect(-r,-4,r*2,2)
   }else if(a.rank===9&&u>=28&&v<67){
    p.globalAlpha=.9*Math.min(sat((u-28)/15),sat((67-v)/31))
    p.translate(0,-7)
    rune(p,r-1,t,c)
    if(v>=0){
     p.globalAlpha*=.69
     bloom(p,a,v,r,a.fire?76:105)
     if(a.fire)for(let i=0;i<5;i++){
      p.strokeStyle=i%2?'#ff8627':'#ffc939'
      p.lineWidth=2.3
      p.beginPath();p.ellipse(0,-(v*1.6+i*7),r*(1-i*.11),10,-.05,i+v*.18,i+v*.18+4);p.stroke()
     }
    }
   }
   p.restore();continue
  }
  if(!a.sword){carpet(p,a,c);bloom(p,a,t,74,55)}
  else{
   const u=t-impact
   if(u>=0&&u<72){
    p.save();p.globalAlpha*=sat((62-u)/43)
    const k=sat(1-u/20)
    p.fillStyle=c[2]+'a4';p.fillRect(-r,-4-k*4,r*2,4)
    poly(p,c[3],[-r,-3,0,-4-11*k,r,-3,0,0])
    glow(p,0,-16,52*k+1,c[2]+'c7')
    p.restore()
    bloom(p,a,u,r,82)
   }
  }
  p.restore()
 }
}
export function handArt(p:Pen,g:Run){
 const a=g.player
 if(!a.melee||!g.wind)return
 const b=bladePose(a),x=a.x+a.face*(b.handX+cos(b.angle)*b.length),y=a.y-(a.crouch?10:20)+b.handY+sin(b.angle)*b.length
 glow(p,x,y,16,'#9dfbffaf')
 for(let j=0;j<6;j++){
  const ang=j*PI/3+g.time*9,r=g.wind*1.8+3
  p.fillStyle=j%2?'#ffdc91':'#b1ffff';p.fillRect(x+cos(ang)*r,y+sin(ang)*r,2,2)
 }
}


