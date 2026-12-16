import {canvas,rect as r,line as l,poly as f,glow,wire,seed,ink,type Pen} from './pixels'

// Draw the scaffold once in world coordinates. The sky behind the windows stays in parallax.
const cache=new Map<number,HTMLCanvasElement>()
function frame(hot:number){
 if(cache.has(hot))return cache.get(hot)!
 const p=canvas(1920,730),rand=seed(77+hot)
 p.translate(192,390)
 for(let i=0;i<6;i++){
  const x=i*(hot?296:247)+66
  if(hot){
   for(const d of [-1,1]){
    const u=x+d*23
    r(p,'#241a30',u-6,-254,13,530);r(p,'#794048',u-3,-250,5,530)
    for(let h=-250;h<255;h+=52){
     l(p,'#362139',u,h,x-23*d,h+52,5)
     r(p,'#b6604a',u-2,h,4,4)
    }
   }
   for(const h of [-269,-244,-42,171]){
    r(p,'#26172b',x-88,h,296,18)
    r(p,'#7e4040',x-88,h+3,296,6)
    for(let k=0;k<12;k++)r(p,'#d67949',x-82+k*24,h+3,3,3)
    for(const d of [-1,1])l(p,'#3d2639',x+d*20,h+61,x+d*79,h+15,8)
   }
   for(const u of [x+68,x+147])r(p,'#28192b',u,-232,3,67+i%2*55)
   const v=-167+i%2*55
   r(p,'#211931',x+53,v,110,42);r(p,'#733948',x+57,v+3,102,34)
   for(let k=0;k<10;k++)r(p,'#472a38',x+60+10*k,v+5,5,30)
   r(p,'#d97b49',x+63,v+9,19,6)
  }else{
   f(p,'#0b2939',[x-68,280,x-24,104,x-40,-192,x-117,-280,x-43,-243,x-38,-380,x+73,-380,x+26,-196,x+58,110,x+100,281])
   for(let k=0;k<30;k++){
    const u=x-35+rand()*56,h=-334+rand()*450
    f(p,k%2?'#19404a':'#103343',[u,h,u+13,h-23,u+27,h+85,u+14,h+142])
   }
   const h=i%2?-209:-270
   f(p,'#102236',[x-113,h,x-52,h-20,x,h-61,x+55,h-22,x+114,h,x+102,h+12,x-105,h+12])
   r(p,'#85463c',x-106,h+10,212,7)
   for(const d of [-1,1]){
    const u=x+d*76
    r(p,'#182531',u-8,h+10,16,270-h);r(p,'#673539',u-5,h+16,9,260-h)
    r(p,'#aa5941',u-4,h+21,2,251-h)
    for(let v=h+24;v<270;v+=42)r(p,'#132236',u-10,v,20,6)
    for(const v of [h+172,133]){
     l(p,'#112b33',u,v,x-d*70,v+86,9)
     r(p,'#0c2532',x-90,v,180,13)
     r(p,'#75433b',x-90,v,180,3)
    }
   }
   for(let k=0;k<94;k++){
    const u=x+rand()*242-121,y=h-21+rand()*24
    r(p,k%3?'#18454c':'#286050',u,y,rand()*26+6,rand()*10+4)
    if(k%8===0)r(p,'#38705b',u,y,2,rand()*55)
   }
   wire(p,x-76,h+33,x+76,h+33,25,'#bd8850')
   for(let k=0;k<7;k++){
    const u=(k+1)/8,v=h+33+100*u*(1-u)
    r(p,'#d89e69',x-81+152*u,v,9,10);r(p,'#c94f49',x-79+152*u,v+10,5,9+rand()*12)
   }
  }
 }
 cache.set(hot,p.canvas);return p.canvas
}
export function heights(p:Pen,hot:number,base:number,cam:number,t:number){
 if(cam+650<base-192)return
 p.drawImage(frame(hot),base-192,-390)
 for(let i=0;i<6;i++){
  const x=base+i*(hot?296:247)+66
  if(x<cam-170||x>cam+750)continue
  if(hot){
   const y=-169+i%2*55
   glow(p,x+103,y,32,'#ff904184')
   r(p,'#ffe59c',x+100,y,7,3)
   for(let k=0;k<8;k++){
    const q=(k*.117+t*.41+i*.16)%1
    r(p,'#ffe3bf33',x+52+28*q+8*Math.cos(i+q*6),-56-82*q,7+18*q,5)
   }
  }else{
   const y=i%2?-207:-268
   for(const d of [-1,1]){
    const u=x+d*54
    r(p,ink,u-1,y+14,2,71)
    glow(p,u,y+86,47,'#ffbe5c77')
    r(p,'#8e3437',u-9,y+76,18,24);r(p,'#ff9156',u-6,y+77,12,20)
    r(p,'#ffe5a0',u-3,y+80,5,15)
    l(p,'#c74b3e',u,y+100,u+6*Math.sin(t*2+x),y+121,3)
   }
  }
 }
}
