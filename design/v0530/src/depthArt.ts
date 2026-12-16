import {detail} from './filigree'
import {icon} from './grove'
import {canvas,rect as r,line as l,poly as f,glow,wire,seed,ink,gold,mint,type Pen} from './pixels'
import {latch,passageOpen,cofferKey,type Site} from './expedition'
import type {Run} from './run'
import type {Block} from './maps'

const backdrops=new Map<number,HTMLCanvasElement>()
function backdrop(hot:number){
 if(backdrops.has(hot))return backdrops.get(hot)!
 const p=canvas(1260,360),rand=seed(hot+189)
 const wash=p.createLinearGradient(0,0,0,285)
 const tones=hot?['#24162e','#a64d45','#ffac53']:['#0b1b36','#2e858c','#b5edbe']
 tones.forEach((c,i)=>wash.addColorStop(i/2,c))
 p.fillStyle=wash;p.fillRect(0,0,1260,360)
 for(let i=0;i<86;i++){
  const x=rand()*1260,y=rand()*160+87,w=rand()*20+12
  if(hot){
   r(p,'#5f2d4266',x,y,w,288)
   r(p,'#5f2d4288',x+4,y-45,5,45)
   for(let k=0;k<4;k++)r(p,'#ffb06988',x+k*6,y+6,3,7)
  }else{
   f(p,'#194d6066',[x,0,x+w,0,x+4,258,x-10,277])
   l(p,'#194d6055',x,y,x-47,y-75,8)
  }
 }
 for(let i=0;i<6;i++){
  const x=i*224+45
  if(hot){
   // Riveted hull ribs, staggered windows and oil lines.
   for(const h of [26,47,190]){
    r(p,'#25182d',x-84,h,232,19);r(p,'#633444',x-84,h+2,232,12)
    r(p,'#bb6550',x-84,h+2,232,2)
    for(let n=-84;n<144;n+=44){
     r(p,'#321c2d',x+n,h-2,9,22);r(p,'#97534c',x+n+1,h,2,17)
    }
   }
   f(p,'#261729',[x-42,0,x+148,0,x+148,36,x+66,55,x+33,113,x+31,240,x+98,274,x+98,313,x-40,313])
   for(const dx of [-23,8]){
    r(p,'#532f40',x+dx,0,14,278);r(p,'#884747',x+dx,0,3,278)
    for(let n=8;n<275;n+=22)r(p,'#ca7756',x+dx+6,n,3,3)
   }
   r(p,'#23172d',x+29,212,145,73)
   for(let u=40;u<149;u+=23){
    r(p,'#6d3541',x+u,224,18,36);r(p,'#e17040',x+u+3,226,10,24)
   }
  }else{
   // Bark follows the hollow instead of repeating a flat wall texture.
   for(const d of [-1,1]){
    f(p,'#102b40',[x,0,x+d*150,0,x+d*139,32,x+d*74,66,x+d*39,149,x+d*49,212,x+d*130,282,x,290])
    for(let k=0;k<24;k++){
     const u=x+d*rand()*40,h=27+rand()*55
     f(p,k%2?'#1a4450':'#113643',[u,0,u+72*d,0,u+10*d,h,u,165,u+28*d,255,u,227,u-6*d,147,u-5*d,43])
    }
    for(let k=0;k<90;k++){
     const u=x+d*rand()*142,y=rand()*36+Math.max(0,85-Math.abs(x-u))*.58
     r(p,k%3?'#16434a':'#216352',u,y,rand()*23+9,rand()*7+3)
     if(k%8===0)r(p,'#286655',u,y,2,rand()*63)
    }
   }
   for(let k=0;k<33;k++){
    const u=x-40+rand()*158,y=215+rand()*60
    f(p,'#174350',[u-18,283,u,y,u+9,273])
    l(p,'#388473',u,y,u-5,y+21,2)
   }
  }
 }
 if(!hot)for(let i=0;i<8;i++){
  const x=120+i*163
  f(p,'#b2ffeb14',[x,0,x+43,0,x-66,276,x-162,276])
 }
 backdrops.set(hot,p.canvas)
 return p.canvas
}
function wheel(p:Pen,x:number,y:number,size:number,t:number){
 p.save();p.translate(x,y);p.rotate(t);p.scale(size/88,size/88)
 for(let i=0;i<20;i++){
  p.rotate(Math.PI/10)
  r(p,'#311c30',-8,-96,16,24);r(p,'#9c5348',-7,-94,14,13)
  r(p,'#d47c4e',-7,-94,14,3)
  if(i%2===0){
   r(p,'#311c30',-8,-80,16,68);r(p,'#733a40',-5,-65,9,47)
  }
 }
 for(const [radius,c,w] of [[76,'#301c2c',20],[79,'#bc6847',3],[72,'#704142',6],[20,'#25172b',16],[19,'#b25c40',3]] as const){
  p.strokeStyle=c;p.lineWidth=w;p.beginPath();p.arc(0,0,radius,0,Math.PI*2);p.stroke()
 }
 r(p,'#492337',-10,-10,20,20);r(p,'#df9354',-4,-4,8,8)
 p.restore()
}
function bell(p:Pen,x:number,y:number,t:number,scale:number){
 p.save();p.translate(x,y);p.rotate(.09*Math.sin(t*1.7+x));p.scale(scale,scale)
 l(p,'#68423e',0,-92,0,-32,4)
 f(p,'#302239',[-28,0,-22,-8,-19,-37,-10,-47,9,-47,20,-36,22,-8,28,0])
 f(p,'#945844',[-22,-5,-16,-35,-8,-42,8,-42,16,-35,20,-5])
 for(const h of [-31,-29,-11,-6])r(p,'#d59959',-19,h,38,2)
 r(p,'#ecbd73',-13,-27,4,14)
 for(const dx of [-8,1,10]){
  f(p,'#5b393a',[dx-4,-20,dx,-26,dx+4,-20,dx,-13])
  r(p,'#87ae87',dx-1,-22,2,5)
 }
 r(p,'#e0ac67',-26,-3,52,2)
 r(p,'#b8804e',-2,0,4,16)
 r(p,'#632f39',-7,10,14,9);r(p,'#f1b659',-5,12,10,3)
 for(let i=-5;i<=5;i+=2){
  const shift=Math.sin(t*2.5+x)*6
  l(p,i<0?'#f07652':'#ab4143',i,18,i+shift,36+i%3*2,2)
 }
 p.restore()
}
export function chamber(p:Pen,g:Run,t:number,cam:number){
 const hot=g.journey!.world
 p.drawImage(backdrop(hot),cam-Math.floor(cam*.68),0)
 if(hot){
  for(const x of [153,621,1064]){
   if(x<cam-245||x>cam+800)continue
   glow(p,x,149,166,'#ff843990')
   wheel(p,x,149,106,t*.16)
   wheel(p,x+156,193,52,-t*.32)
   for(const d of [-1,1])for(let h=-16;h<290;h+=15){
    const y=h+(t*12*d%15)
    r(p,'#28192c',x+116*d,y,8,13);r(p,'#884644',x+116*d+2,y+2,4,8)
   }
  }
  r(p,'#281b34',cam,249,640,40)
  for(let k=0;k<92;k++)r(p,k%3?'#593044':'#b45840',cam+(k*67+t*9)%650-10,249+k*9%24,k%15+4,1)
 }else{
  for(const x of [135,540,967]){
   glow(p,x,169,141,'#a4ffcf68')
   bell(p,x,188,t,1.72)
   for(const d of [-1,1])bell(p,x+d*85,129,t,.65)
   wire(p,x-154,24,x+154,24,48,'#563c37')
   for(let i=1;i<13;i++){
    const u=i/13,h=24+192*u*(1-u)
    r(p,'#d4a96c',x-157+308*u,h,5,11)
    r(p,'#a34242',x-157+308*u,h+9,5,7+i%4*3)
   }
  }
  for(let i=0;i<50;i++){
   const y=100+(i*37+t*22)%190
   r(p,'#c0efa68c',cam+(i*49+t*13)%645+9*Math.sin(i+t),y,4,2)
  }
 }
 r(p,hot?'#1f102f55':'#06192e55',cam,0,640,305)
}
// The cutaway below the walking surface scrolls at the same speed as the feet.
export function foundations(p:Pen,hot:number,cam:number,t:number){
 r(p,ink,cam,287,640,73)
 for(let x=Math.floor(cam/112)*112;x<=cam+752;x+=112){
  if(hot){
   for(const y of [299,335]){
    r(p,'#542b3c',x,y,112,22);r(p,'#874044',x,y+2,112,4)
    r(p,'#281b30',x,y+16,112,5)
    r(p,'#371f32',x+22,y-2,14,25);r(p,'#ac6151',x+24,y,2,18)
   }
   r(p,'#3b2133',x,287,14,75);r(p,'#744045',x,287,3,75)
   for(let i=0;i<4;i++)r(p,'#ad7052',x+5,292+19*i,4,3)
   r(p,ink,x+55,300,34,19)
   glow(p,x+72,308,39,'#fb4e2450')
   for(let i=0;i<4;i++)r(p,Math.sin(t*3-x+i)>.3?'#f49551':'#a7483b',x+59+7*i,303,4,12)
  }else{
   f(p,'#112e3c',[x-10,287,x+112,287,x+82,309,x+36,314,x+14,355])
   for(let i=0;i<8;i++){
    const u=x+i*14,h=(x*5+i*23)%43
    r(p,'#175049',u,287,4,11+h);r(p,'#23745c',u,287,2,7+h)
    r(p,'#499971',u-2,296+h,6,3)
   }
   glow(p,x+50,359,51,'#2bb6ac59')
   for(let i=0;i<4;i++){
    const a=x+31+i*11,h=351-(i*17+x)%28
    f(p,'#1d646b',[a-8,360,a+4,h,a+8,360]);l(p,'#4faf9a',a+4,h,a-1,h+13,2)
   }
  }
 }
}
export function frail(p:Pen,g:Run,b:Block){
 const {left:x,right,top:y}=b
 const since=g.fractures.get(b)
 const age=since===undefined?0:g.time-since
 if(age>=.48){
  for(const u of [x,right])r(p,'#e2ae72',u,y,3,7)
  return
 }
 wire(p,x,y-16,right,y-16,14,'#c3915a')
 for(const dx of [x,right-4]){
  r(p,ink,dx-1,y-19,6,22);r(p,'#ac683e',dx,y-18,4,19)
  r(p,gold,dx,y-17,4,3)
 }
 for(let i=x;i<right-4;i+=10){
  const h=y+(age?Math.sin(age*55+i)*2:0)
  r(p,ink,i,h,10,11);r(p,'#ad633a',i+1,h,8,8)
  r(p,age?'#ff8356':'#eaca89',i+1,h,8,2)
  if(detail.on){
   l(p,'#673320',i+1,h+6,i+7,h+3)
   r(p,gold,i+1,h+1,2,2);r(p,'#321d24',i+6,h+6,2,2)
  }
  if(age)r(p,gold,i+4,h+5+age*32,2,3)
 }
}
export function portal(p:Pen,g:Run,s:Site,t:number){
 const j=g.journey!,{x,y}=s
 if(s.kind==='coffer'){
  const open=j.spent.includes(cofferKey(s))
  if(!open)glow(p,x,y-15,50,'#ffca54b0')
  r(p,ink,x-18,y-20,36,20);r(p,'#ae5739',x-15,y-15,30,11)
  for(const d of [-1,1])r(p,gold,x+11*d-1,y-16,3,14)
  r(p,ink,x-18,y-(open?32:24),36,10)
  r(p,open?'#82543d':gold,x-16,y-(open?30:22),32,4)
  if(!open){r(p,ink,x-5,y-17,10,10);r(p,mint,x-2,y-15,4,5)}
  return
 }
 const locked=j.layer===3&&s.id&&j.depth<2
 const open=passageOpen(j,s)&&!locked
 const c=open?'#ffc3ea':gold
 if(detail.on){icon(p,'door',x,y,66,67,0,.5,1);icon(p,'bell',x,y-64,13,18,.18*Math.sin(t*4))}else{
 r(p,ink,x-24,y-55,48,55)
 f(p,ink,[x-32,y-50,x,y-70,x+32,y-50])
 r(p,open?'#442c51':'#283646',x-17,y-48,34,48)
 for(const d of [-1,1]){
  l(p,c,x,y-65,x+d*26,y-50,2)
  r(p,j.world?'#ad5b42':'#38705c',x+20*d-2,y-51,4,49)
  r(p,c,x+20*d-2,y-47,4,3)
 }
 }
 if(open){
  glow(p,x,y-23,36,'#e897e77e')
  for(const d of [-1,1])l(p,c,x,y-34,x+d*6,y-34+(s.id?-6:6),2)
  for(let i=0;i<7;i++)r(p,c,x+((i*11)%27)-13,y-(t*17+i*6)%32,2,2)
  return
 }
 for(let i=-15;i<=15;i+=6)r(p,j.world?'#6b4240':'#52383a',x+i,y-46,4,45)
 if(locked||s.id){
  r(p,ink,x-26,y-28,52,10);r(p,'#996444',x-23,y-26,46,5)
  r(p,gold,x-6,y-28,12,13);r(p,ink,x-2,y-24,4,6)
 }else if(!j.world){
  for(const d of [-1,1]){
   l(p,'#e7a454',x+d*22,y-46,x-d*21,y-4,4)
   l(p,'#ffde89',x+d*22,y-43,x-d*21,y-1,1)
  }
  glow(p,x,y-20,29,'#ff693f99')
  r(p,'#d64435',x-7,y-28,14,14);l(p,'#fff8bb',x-6,y-14,x+7,y-28,3)
 }else{
  const q=latch(j)!
  wire(p,x,y-46,q.x,q.y,16,'#db9753')
  r(p,ink,q.x-13,q.y-13,26,26)
  glow(p,q.x,q.y,36,'#ff704dcc')
  for(const w of [10,7,4])r(p,w===7?ink:w===4?'#fff9b0':'#ff9244',q.x-w,q.y-w,w*2,w*2)
  for(let i=0;i<6;i++)r(p,gold,x-14+i*5,y-26,3,5)
 }
}
export function steam(p:Pen,x:number,y:number,h:number,wind:boolean,t:number){
 r(p,ink,x-19,y-7,38,9)
 for(let i=-15;i<=15;i+=5)r(p,wind?gold:'#7ba4b9',x+i,y-5,3,4)
 if(!h&&!wind)return
 const high=h||14
 glow(p,x,y-10,high*.6+12,wind?'#ffc65b6e':'#92edff88')
 for(let i=0;i<20;i++){
  const u=(t*2.9+i*.17)%1
  r(p,wind?'#fff1ba99':i%2?'#beecff99':'#f5ffffcb',x-13+(i*7)%23,y-high*u,3+u*6,4+u*5)
 }
 if(h)for(let i=-10;i<=10;i+=5)r(p,'#b0ecff99',x+i,y-h,3,h)
}
