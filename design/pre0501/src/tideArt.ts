import {rect,line,poly,glow,type Pen} from './pixels'
import {oval} from './portArt'
import {arms,armHeight} from './harbor'
import type {Enemy,Run} from './run'
const ink='#1e1839',red='#fe4356',gold='#ffc45d',white='#fff8ce',aqua='#74fff1',violet='#6340a4'
function spray(p:Pen,x:number,y:number,u:number,size:number){
 p.save();p.globalAlpha=1-u
 for(let j=0;j<14;j++){
   const dx=Math.cos(j*7)*size,dy=size*(.75+j%4*.28)
   const v=x+dx*u,h=y-dy*u*(1-u)*2
   line(p,j%2?aqua:white,v-dx*.067,h+dy*.05,v,h,j%3+1)
 }
 p.restore()
}
function spiral(p:Pen,r:number,t:number,bright:boolean,lit:boolean){
 const hot=lit?white:bright?'#ff486c':'#e95637',cool=bright?'#df89ff':aqua
 p.save();p.rotate(t)
 oval(p,ink,0,0,r+3);oval(p,hot,0,0,r)
 for(let i=0;i<12;i++){
   p.rotate(Math.PI/6)
   poly(p,ink,[r*.39,-r*.09,r*.93,-r*.33,r+4,0,r*.8,r*.17])
   poly(p,i%2?gold:hot,[r*.51,-r*.06,r*.9,-r*.24,r+1,-1,r*.83,r*.09])
   line(p,white,r*.82,-r*.14,r*.92,-r*.1)
 }
 oval(p,ink,0,0,.68*r)
 for(let j=0;j<48;j++){
   const a=j*.205,v=(.08+j*.011)*r
   line(p,j<16?white:cool,Math.cos(a)*v,Math.sin(a)*v,Math.cos(a+.21)*v,Math.sin(a+.21)*v,r*.095)
 }
 oval(p,white,0,0,r*.115);p.restore()
}
export function tideCreature(p:Pen,e:Enemy){
 const t=e.clock,wind=e.phase==='warn'?1-e.time/e.windup!:0,go=e.phase==='strike',boss=e.kind==='wolf',jelly=e.kind==='owl',hermit=e.kind==='mantis'
 const rolling=go&&e.attack===0,charge=e.attack===0?wind:0
 oval(p,'#2016376c',e.x,e.home-1,boss?43:20,4)
 p.save();p.translate(Math.round(e.x),Math.round(e.y));p.scale(e.face,1)
 if(boss){
   const fold=rolling?1:charge
   const rise=e.shift??0
   if(e.awake||rise){
     p.save();p.translate(0,-36)
     p.rotate(-t*.56)
     for(let i=0;i<9;i++){
       p.rotate(Math.PI*2/9)
       const r=46+rise*27+Math.sin(t*5+i)*3
       poly(p,ink,[r-4,0,r+3,-5,r+13,0,r+3,5]);poly(p,aqua,[r-2,0,r+3,-3,r+11,0,r+3,3])
       p.beginPath();p.arc(0,0,r,.13,.55);p.lineWidth=2;p.strokeStyle=white;p.stroke()
     }
     p.restore()
   }
   if(e.attack===1&&(wind||go)){
     const height=e.home-e.y
     for(let j=0;j<5;j++){
       const u=(j*.2+t*2)%1,x=14*Math.sin(j*2+t*4)
       oval(p,aqua,x,height*u-5,2.7*(1-u)+1)
     }
     oval(p,'#83fffe90',0,height-3,22+Math.sin(6*t)*9,3)
   }
   if(rolling){
     for(let j=0;j<6;j++){
       const y=-55+j*9
       poly(p,j%2?'#4eeadaaa':'#ffeb9ec4',[0,y,-60-23*Math.sin(t*15+j),y+5,0,y+8])
     }
     spray(p,-14,-2,(t*4)%1,43)
   }
   if(fold<1){
     for(let j=0;j<6;j++){
       const d=j%2?1:-1,k=Math.floor(j/2)
       let x=2,y=-24
       for(let i=1;i<=9;i++){
         const u=i/9
         const nx=(1-fold)*d*(17+k*17)*u+4
         const ny=-26+u*20+Math.sin(6*u+t*6+k*2)*5-u*fold*21-(e.attack===2?wind*24*u:0)
         line(p,ink,x,y,nx,ny,13-i*.7);line(p,k%2?violet:'#156481',x,y,nx,ny,9-i*.62)
         if(i%2===1)oval(p,i===9?gold:aqua,nx,ny+1.3,1.6)
         x=nx;y=ny
       }
     }
   }
   const bob=rolling?0:Math.sin(t*3)*2
   p.save();p.translate(-6+fold*6,-39+fold*5+bob)
   spiral(p,32,(e.rotation??0)*e.face+wind*(e.attack===1?2:.4),!!e.awake,e.flash>0)
   p.restore()
   if(!rolling){
     if(e.phase==='rest')p.rotate(.16*Math.sin(3*e.time))
     p.translate(19-fold*10,-26+fold*4+bob)
     p.scale(1-fold*.52,1-fold*.5)
     poly(p,ink,[-19,-8,-10,-19,7,-17,22,-29,19,-11,28,-6,21,8,2,15,-14,8])
     poly(p,e.flash?white:'#337eaa',[-13,-8,-7,-15,7,-13,19,-23,14,-6,18,6,0,11,-12,5])
     oval(p,ink,7,-4,11,10);oval(p,wind?gold:aqua,7,-4,8,7);oval(p,ink,9,-4,3,6);oval(p,white,6,-7,2)
     poly(p,gold,[14,4,28,2,19,11,16,8])
     if(wind&&e.attack!==1)poly(p,ink,[-5,-14,19,-11,17,-8,0,-6])
     if(e.attack===1&&wind){
       glow(p,25,6,31*wind,'#ffc361ed');oval(p,red,25,6,10*wind);oval(p,white,24,4,7*wind)
     }
   }
 }else if(jelly){
   for(let i=0;i<5;i++){
     const x=(i-2)*6
     for(let j=0;j<6;j++)oval(p,j===5?gold:ink,x+Math.sin(t*7+j*.6)*3,-15+j*3,2.5)
   }
   p.scale(1+.09*Math.sin(t*7),1-.07*Math.sin(t*7))
   oval(p,ink,0,-20,19,14);oval(p,e.flash?white:'#c14ba1',0,-22,16,10)
   poly(p,'#ffafb0',[-13,-22,-6,-30,5,-30,13,-24,0,-26])
   rect(p,ink,-18,-20,37,7);rect(p,wind?red:aqua,6,-19,8,4)
   if(wind)glow(p,9,-18,wind*21,'#ff375ee6')
 }else if(hermit){
   if(!rolling){
     for(let i=-1;i<3;i++)line(p,ink,i*7,-10,i*9-4,0,4)
     oval(p,ink,11,-11,12,9);rect(p,wind?red:gold,14,-15,7,4)
   }
   p.translate(rolling?0:-5,-18+charge*3);spiral(p,15,(e.rotation??0)*e.face,false,e.flash>0)
 }else{
   p.translate(0,-13+wind*5)
   if(go)p.rotate(-.84*Math.cos(Math.PI*(1-e.time/.68)))
   poly(p,ink,[-9,-3,-28,-14,-24,0,-30,10,-10,4])
   poly(p,red,[-13,0,-25,-9,-21,0,-25,6])
   poly(p,ink,[-11,0,-14,-20,4,-11,18,-8,24,-1,10,9,-7,11])
   poly(p,e.flash?white:'#2289a1',[-10,-3,-8,-14,4,-8,16,-6,20,0,6,6,-7,6])
   poly(p,gold,[-8,2,3,-3,8,0,0,5]);oval(p,ink,11,-3,5);oval(p,wind?red:white,12,-3,2.5)
   poly(p,white,[12,3,21,1,16,6])
 }
 p.restore()
}
export function tides(p:Pen,g:Run){
 const h=g.valley!.impact,t=g.time,e=g.boss
 if(h&&t-h.t<.44)spray(p,h.x,h.y,(t-h.t)/.44,h.kind?92:42)
 if(!e||e.attack!==2||!(e.phase==='warn'||e.phase==='strike'))return
 const warn=e.phase==='warn'
 const u=warn?0:1-e.time/.75,height=armHeight(u)
 for(const x of arms(e)){
   const k=warn?1-e.time/e.windup!:1-u
   for(let j=0;j<8;j++){
     const a=j*2.35+t*9
     oval(p,j%2?aqua:white,x+Math.cos(a)*k*26,273-5*k+Math.sin(a)*6,3,2)
   }
   if(warn||height<1)continue
   let prior=0
   for(let j=0;j<=20;j++){
     const v=j/20,w=15-v*8,xx=x+Math.sin(7*v+t*8)*4,yy=276-v*height
     oval(p,ink,xx,yy,w+2);oval(p,j%2?'#226587':'#283d79',xx,yy,w)
     if(j===20)poly(p,red,[xx-7,yy,xx,yy-10,xx+7,yy])
   }
   for(let j=0;j<=18;j++){
     const v=j/20,w=15-v*8,xx=x+Math.sin(7*v+t*8)*4,yy=276-v*height
     if(j>0)line(p,'#62d5ec',prior,yy+height/20,xx-w*.63,yy,2)
     prior=xx-w*.63
     if(j%3===0){oval(p,ink,xx+w*.4,yy,4);oval(p,gold,xx+w*.4,yy,2.7);oval(p,'#ea5064',xx+w*.4,yy,1.5)}
   }
   spray(p,x,276,u,49)
 }
}
export function brine(p:Pen,b:Run['bullets'][number]){
 p.save();p.translate(b.x,b.y);p.rotate(Math.atan2(b.vy,b.vx))
 poly(p,'#a81556d1',[-24,0,-3,-6,0,6]);oval(p,ink,0,0,8);oval(p,red,0,0,6)
 oval(p,white,1,-1,4);oval(p,'#fff',2,-3,2);p.restore()
}
