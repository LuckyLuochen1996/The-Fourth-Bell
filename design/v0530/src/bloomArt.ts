import {sprite} from './roster'
import {lamp,gem,eruption} from './mechanisms'
import {rect,line,poly,glow,canvas,type Pen} from './pixels'
import type {Run} from './run'
import {buds,lanterns,vents,fountain,canopy} from './bloom'
const ink='#381f39',gold='#ffce50',cream='#fff7b1',scarlet='#da4231'
function oval(p:Pen,c:string,x:number,y:number,w:number,h=w){
 p.beginPath();p.ellipse(x,y,w,h,0,0,Math.PI*2);p.fillStyle=c;p.fill()
}
function ray(p:Pen,r:number,w:number,c:string){
 poly(p,c,[0,-w*.3,r*.56,-w,r,0,r*.45,w])
}
function flower(p:Pen,x:number,y:number,r:number){
 line(p,'#587033',x,y,x,y+r*3,2)
 poly(p,'#868d37',[x,y+2*r,x-r*1.7,y+r,x-r*.4,y+r])
 for(let j=0;j<7;j++)oval(p,j%2?'#ffbc25':'#ffe553',x+r*Math.cos(.9*j),y+r*Math.sin(.9*j),r*.56)
 oval(p,'#793f38',x,y,r*.8);oval(p,'#bb6726',x-1,y-1,r*.5)
}
function field(){
 const p=canvas(1750,360),sky=p.createLinearGradient(0,0,0,230)
 sky.addColorStop(0,'#69c8d7');sky.addColorStop(.43,'#ffdfa2');sky.addColorStop(1,'#ffac65')
 p.fillStyle=sky;p.fillRect(0,0,1750,360)
 for(let j=0;j<15;j++){
   const x=j*125,y=34+Math.sin(3.7*j)*25
   for(let i=0;i<6;i++)oval(p,'#fff1ccad',x+i*13,y+Math.sin(i*2)*4,19,4+(i%3)*3)
   rect(p,'#fff7ce',x-27,y+8,122,2)
 }
 for(let k=0;k<3;k++){
   for(let x=0;x<1750;x+=2){
     const y=146+35*k+Math.sin(x*.012+k*3)*30+Math.sin(x*.038)*5
     rect(p,['#e89e75','#c8876a','#aa775d'][k],x,y,2,190)
     rect(p,['#ffcb82','#ffb350','#ffda62'][k],x,y,2,8+5*Math.cos(x*.02))
     if(x%18===0)poly(p,['#e99b68','#b57b53','#987046'][k],[x-3,y,x,y-x%13-9,x+4,y])
   }
 }
 for(let j=0;j<6;j++){
   const x=50+j*314,y=163+Math.sin(j)*15
   for(let i=0;i<7;i++){
     const u=x+i*18,v=y+Math.sin(i)*6
     rect(p,'#ffe1a3',u,v,21,24);rect(p,'#d99055',u+14,v,7,24)
     poly(p,'#bc5843',[u-3,v,u+8,v-12,u+16,v-12,u+25,v])
     rect(p,'#985545',u+4,v+6,4,7)
   }
 }
 for(let x=0;x<1750;x+=2){
   const y=210+20*Math.sin(x*.016)
   rect(p,'#c59945',x,y,2,160)
   for(let j=0;j<4;j++){
     const v=y+j*19+Math.sin(x*.008)*j*5
     rect(p,j%2?'#df832c':'#8c943a',x,v,2,13)
     rect(p,j%2?'#ffcd42':'#ffad32',x,v,2,8+x%5)
     if(x%8===0)rect(p,'#ffdd70',x,v+(x*37)%7,2,2)
   }
 }
 return p.canvas
}
let hills:HTMLCanvasElement|undefined
function mill(p:Pen,x:number,y:number,t:number){
 poly(p,'#be7452',[x-22,y+93,x-13,y,x+13,y,x+23,y+93])
 poly(p,'#ffe0a0',[x-22,y+93,x-13,y,x+5,y,x+10,y+93])
 poly(p,'#ae5140',[x-19,y+1,x-8,y-16,x+6,y-21,x+19,y+1])
 for(let i=0;i<3;i++)rect(p,'#97564b',x-6,y+15+i*22,5,10)
 p.save();p.translate(x,y);p.rotate(t*.46)
 for(let j=0;j<4;j++){
   p.rotate(Math.PI/2)
   poly(p,'#fff0bd',[10,-1,56,-1,56,13,16,7])
   rect(p,'#a65f42',0,-2,58,3)
   for(let i=0;i<5;i++)rect(p,'#db9862',20+i*8,0,1,7+i)
 }
 oval(p,'#9d4c42',0,0,6);oval(p,'#ffdd83',0,0,3);p.restore()
}
import {painted,vista,surface} from './chapters'
export function bloomArt(p:Pen,g:Run,lite:boolean){
 const s=g.valley!,t=g.time,c=Math.round(g.camera)
 if(painted(g))vista(p,g);else{
 hills??=field()
 p.drawImage(hills,c-Math.floor(c*.24),0)
 const sun=c+(s.arena?320:467),sy=s.arena?100:74
 glow(p,sun,sy,110,'#fffba1e8');oval(p,'#fffbc9',sun,sy,s.arena?42:28)
 for(let x=132-Math.floor(c*.44)%410;x<730;x+=410)if(x>-70)mill(p,c+x,130,t)}
 if(!s.arena){
   // Bee yards give way to the pennants of the sun court.
   if(!painted(g))for(const x of [1310,1590,1970,2320,2700]){
     if(x<c-90||x>c+720)continue
     for(let j=0;j<3;j++){
       const u=x+j*34,y=216+j%2*12
       rect(p,'#834538',u-14,y,28,52)
       for(let k=0;k<4;k++)rect(p,'#f3ad44',u-12,y+1+k*10,24,8)
       poly(p,'#b14530',[u-20,y,u,y-18,u+20,y])
       rect(p,'#7c4035',u-6,y+25,12,4)
     }
   }
   for(let x=2930;x<4420;x+=252){
     if(x<c-255||x>c+652)continue
     rect(p,'#995737',x,91,5,185)
     oval(p,gold,x+2,90,6)
     for(let j=0;j<14;j++){
       const u=x+j*18,y=97+Math.sin(Math.PI*j/14)*29,v=y+Math.sin(Math.PI*(j+1)/14)*29
       line(p,'#985035',u,y,u+18,v)
       poly(p,j%3?'#d55235':'#ffb337',[u+1,y,u+16,v,u+10+4*Math.sin(t*3+j),y+14+j%2*6])
     }
   }
 }
 if(!painted(g))for(let i=0;i<34;i++){
   const x=c+(i*53-Math.floor(c*.66)%720+720)%720-30
   flower(p,x,259+Math.sin(i*4)*9,4+i%4)
 }
 const haze=p.createLinearGradient(0,155,0,276)
 haze.addColorStop(0,'#ffe3a600');haze.addColorStop(1,s.arena?'#a85342a3':'#b268458c')
 p.fillStyle=haze;p.fillRect(c,155,640,121)
 if(s.arena){
   for(const d of [-1,1]){
     p.save();p.translate(320+d*275,276);p.scale(d,1)
     rect(p,'#9d5341',-11,-197,22,197);rect(p,'#ffe580',-6,-197,7,197)
     for(const y of [-200,-186,-65])rect(p,'#914039',-21,y,42,8)
     poly(p,'#b83a30',[-48,-183,-16,-183,-16,-82,-32,-99,-48,-85])
     poly(p,gold,[-42,-152,-32,-173,-22,-152,-32,-133])
     p.restore()
   }
 }
 for(const {left:l,right:r,top:y,ledge} of g.map.blocks){
   if(r<c||l>c+640)continue
   if(painted(g)){surface(p,g,{left:l,right:r,top:y,ledge});continue}
   const w=r-l
   rect(p,'#63353b',l,y,w,ledge?12:360-y)
   rect(p,'#b95835',l,y+4,w,ledge?4:15)
   if(!ledge)for(let j=0;y+j*16<360;j++)for(let x=l;x<r;x+=44){
     if(x<c-44||x>c+640)continue
     const u=x+j%2*19
     if(u<r)rect(p,['#ad5336','#8d4337','#78373a','#663138','#55293c'][Math.min(4,j)],u,y+11+j*16,Math.min(r-u,42),14)
     if(j===0&&x+22<r&&x%3===0){
       const h=14+x%19
       line(p,'#64632c',x+10,y+5,x+11,y+h,2)
       for(let k=9;k<h;k+=6){
         const d=k%4===1?-1:1
         poly(p,k%4===1?'#ac9828':'#deae30',[x+11,y+k,x+11+7*d,y+k-3,x+11+4*d,y+k+4])
       }
     }
     if(j===0&&x+6<r)flower(p,x+4,y-5,2)
   }
   rect(p,'#492536',l,y,w,4);rect(p,cream,l,y,w,2)
   for(let x=l+5;x<r-5;x+=14)rect(p,'#ffb634',x,y+4,7,2+x%5)
 }
 if(!s.arena){
   for(const [i,[x,y]] of canopy.entries()){
     if(Math.abs(c+320-x)>370)continue
     const h=fountain(t,i+2)
     if(h>0)eruption(p,x,y,14,h,t,6)
     if(h<0)glow(p,x,y-14,26,'#ff8527c0')
     sprite(p,42,x,y+6,37,24-Math.min(0,h),0,1)
   }
   for(const [i,x] of vents.entries()){
     const h=fountain(t,i)
     if(painted(g)){sprite(p,42,x,284,46,26-Math.min(0,h),0,1);if(h<0)glow(p,x,262,28,"#ff7c28bb")}else{ rect(p,ink,x-19,270,38,7)
     for(const d of [-1,1])poly(p,'#b92342',[x,275,x+d*22,258+Math.min(0,h),x+d*15,275]) }
     if(painted(g)&&h>0){eruption(p,x,276,17,h,t,6);sprite(p,42,x,284,46,24,0,1)}else if(h>0){
       for(let i=0;i<6;i++){
         const v=(t*3+i/6)%1,u=x+Math.sin(i*5+t*6)*10
         line(p,'#b62739',x,274,u,275-h*v,7);line(p,'#ff661d',x,274,u,275-h*v,4)
         oval(p,cream,u,275-h*v,2)
       }
       line(p,'#fff589',x,274,x,276-h,3)
     }
   }
   for(const x of lanterns){
     if(painted(g)){lamp(p,g,x,276,s.flag>=x);continue}
     rect(p,ink,x-2,214,5,62)
     const lit=s.flag>=x
     if(lit)glow(p,x,214,34,'#fffcccbd')
     poly(p,ink,[x-11,210,x,199,x+11,210,x+7,228,x-7,228])
     rect(p,lit?cream:'#ff7829',x-6,211,13,13)
     rect(p,gold,x-9,207,19,3)
   }
   buds.forEach(([x,y],i)=>{
     if(s.plumes&1<<i)return
     const v=y-19+3*Math.sin(t*4)
     if(painted(g))return gem(p,g,x,v)
     glow(p,x,v,22,'#fff6b3ef');poly(p,ink,[x-9,v,x,v-13,x+9,v,x,v+13])
     poly(p,'#55ffe2',[x-6,v,x,v-10,x+6,v,x,v+10]);rect(p,'#fff',x-2,v-5,3,7)
   })
 }
 if(!lite)for(let i=0;i<29;i++){
   const x=c+(i*79+t*19)%657,y=(i*73+t*12+8*Math.sin(i+t))%284
   rect(p,i%2?'#fff7ab':'#ff9d31',x,y,3,2)
 }
 const h=s.impact
 if(h&&t-h.t<.42){
   const k=(t-h.t)/.42
   p.save();p.translate(h.x,h.y);p.globalAlpha=1-k
   for(let j=0;j<11;j++){
     p.save();p.rotate(-Math.PI*j/10)
     ray(p,(h.kind?95:48)*Math.sqrt(k)*(1-j%2*.36),8,scarlet)
     ray(p,(h.kind?77:37)*Math.sqrt(k)*(1-j%2*.36),4,cream);p.restore()
   }
   p.restore()
 }
}

