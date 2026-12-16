import {rigging,cargo} from './harbor'
import {sprite} from './roster'
import {lamp,gem,derrick} from './mechanisms'
import {canvas,rect,line,poly,glow,type Pen} from './pixels'
import type {Run} from './run'
import {buoys,pearls,hoists,loadAt,floats} from './harbor'

const dark='#26233e',sand='#ffe6a3',rust='#c4563b',sea='#48ded1'
export function oval(p:Pen,c:string,x:number,y:number,w:number,h=w){
 p.beginPath();p.ellipse(x,y,w,h,0,0,Math.PI*2);p.fillStyle=c;p.fill()
}
function panorama(){
 const p=canvas(1760,360)
 const sky=p.createLinearGradient(0,0,0,195)
 sky.addColorStop(0,'#817cc0');sky.addColorStop(.26,'#ed97a0');sky.addColorStop(.65,'#ffc485');sky.addColorStop(1,'#fff1b0')
 p.fillStyle=sky;p.fillRect(0,0,1760,200)
 for(let i=0;i<18;i++){
   const x=i*105,y=39+Math.sin(i*4.2)*27
   for(let j=0;j<6;j++){
     const h=5+Math.sin(j*2+i)*4
     oval(p,'#ffdfad9c',x+j*12,y-h*.53,16,h)
   }
   rect(p,'#ffebbe',x-20,y+3,109,2);rect(p,'#fff4bc',x+66,y+9,49,1)
 }
 for(let k=0;k<2;k++)for(let i=0;i<15;i++){
   const x=i*131+k*78,y=129+Math.sin(i*7.4+k)*23+k*28
   poly(p,k?'#ad7384':'#de8e87',[x-112,195,x-37,y+22,x,y,x+34,y+12,x+53,y+32,x+118,195])
   poly(p,k?'#da8e79':'#f8b27f',[x-93,191,x-37,y+22,x,y,x-7,y+17,x-29,y+25,x-39,y+39])
 }
 for(let i=0;i<70;i++){
   const x=i*27,y=158+Math.sin(i*2)*7+Math.cos(i*.41)*14
   rect(p,'#ffdaa3',x,y,25,42);rect(p,'#dc8b70',x+16,y,10,42)
   poly(p,'#a55256',[x-4,y+1,x+7,y-10,x+19,y-10,x+29,y+1])
   for(let j=0;j<6;j++)rect(p,'#9f6062',x+3+j%2*7,y+4+Math.floor(j/2)*9,4,6)
   if(i%6===0){
     rect(p,'#ffdc95',x,y-27,12,32)
     poly(p,'#914f5c',[x-2,y-26,x+5,y-47,x+14,y-26]);rect(p,'#b36355',x+4,y-22,4,9)
   }
 }
 const water=p.createLinearGradient(0,187,0,360)
 water.addColorStop(0,'#ffe698');water.addColorStop(.15,'#ffad77');water.addColorStop(.47,'#6d9faa');water.addColorStop(1,'#285675')
 p.fillStyle=water;p.fillRect(0,187,1760,173)
 for(let i=0;i<530;i++)rect(p,i%3?'#fedea855':'#c7646429',i*67%1760,188+i*19%158,5+i%35,1+i%2)
 return p.canvas
}
let sky:HTMLCanvasElement|undefined
function sail(p:Pen,x:number,y:number,k:number,t:number){
 p.save();p.translate(x,y+1.5*Math.sin(t*1.6+x*.02));p.scale(k,k)
 p.rotate(.03*Math.sin(t*1.3))
 poly(p,'#71394d',[-60,-14,41,-12,66,-21,43,-1,-44,0])
 line(p,'#f9bd76',-56,-11,41,-9,3)
 for(let i=0;i<8;i++)rect(p,'#ffdf94',i*11-44,-7,4,3)
 line(p,'#744050',-10,-12,-10,-118,3)
 line(p,'#844354',-10,-108,55,-16)
 line(p,'#844354',-10,-105,-53,-15)
 poly(p,'#ae304f',[-10,-116,25,-109,-10,-105])
 poly(p,'#fff3c2',[-6,-100,12,-80,30,-53,38,-25,13,-20,-5,-23,1,-52])
 poly(p,'#e6734b',[-3,-80,10,-81,18,-71,0,-68])
 poly(p,'#e6734b',[0,-46,31,-51,36,-36,-2,-31])
 poly(p,'#f2aa72',[-15,-96,-44,-48,-51,-26,-17,-21])
 poly(p,'#bf5051',[-16,-69,-33,-61,-39,-50,-16,-54])
 for(let j=0;j<3;j++)line(p,'#964351',-15,-82+j*28,13+j*14,-86+j*28,2)
 p.restore()
}
function lighthouse(p:Pen,x:number,y:number,t:number){
 p.save();p.translate(x,y)
 poly(p,'#865063',[-82,3,-32,-17,32,-21,79,2])
 poly(p,'#fce4b0',[-22,-10,-12,-118,12,-118,23,-10])
 for(const h of [-100,-61])poly(p,'#d34241',[h===-100?-14:-18,h,17,h,20,h+19,h===-100?-16:-20,h+19])
 poly(p,'#99425a77',[3,-118,13,-118,24,-10,7,-10])
 rect(p,'#64354e',-19,-119,38,6);rect(p,'#64354e',-13,-141,26,22)
 rect(p,'#ffdf72',-9,-138,18,17)
 poly(p,'#972f4c',[-20,-141,0,-159,20,-141])
 rect(p,'#784155',-1,-173,2,18)
 for(let i=0;i<3;i++)rect(p,'#70374c',-6,-102+i*31,6,11)
 const w=190*Math.cos(t*.9)
 poly(p,'#fff8af46',[0,-135,w,-157,w,-111,0,-125])
 glow(p,0,-130,39,'#fff17fd9');p.restore()
}
function dock(p:Pen,x:number,r:number,y:number,ledge:boolean,raft:boolean){
 const w=r-x
 if(!ledge){
   if(y<276){
     rect(p,dark,x,y+10,w,276-y)
     for(let i=x+3;i<r-2;i+=18){
       rect(p,'#773a48',i,y+18,Math.min(r-i-1,15),276-y-8)
       rect(p,'#ba6248',i,y+18,3,276-y-8)
     }
     rect(p,'#392342',x,272,w,10)
     for(const u of [x+3,r-12]){
       rect(p,'#eb8145',u,y+19,9,276-y-16)
       for(let j=y+22;j<272;j+=10)line(p,dark,u-1,j+6,u+9,j,4)
     }
   }
   for(let u=x+9;u<r;u+=65){
     rect(p,'#432942',u,y,13,360-y);rect(p,'#8a4850',u+2,y,5,360-y)
     if(u+65<r){
       line(p,'#49304b',u+7,y+66,u+66,y+15,8);line(p,'#a45846',u+7,y+65,u+66,y+14,3)
       line(p,'#432b40',u+6,y+16,u+61,y+63,7)
     }
     for(let j=0;j<3;j++)rect(p,'#de914e',u-2,y+20+j*4,17,2)
   }
 }
 rect(p,dark,x,y,w,ledge?12:21)
 rect(p,raft?sea:sand,x,y,w,3)
 for(let u=x+2;u<r-2;u+=29){
   const v=Math.min(27,r-u-1)
   rect(p,raft?'#177887':u%2?'#9a4542':'#b75f3c',u,y+4,v,ledge?5:10)
   rect(p,raft?'#81fff6':'#ffa05c',u,y+4,v,2)
   rect(p,dark,u+1,y+7,2,2)
 }
 if(raft)for(let i=0;i<3;i++){
   const u=x+21+i*40
   oval(p,dark,u,y+12,13,7);oval(p,'#ff7641',u,y+12,10,5)
   rect(p,cream,u-2,y+8,5,8)
 }
}
const cream='#fff8ce'
import {painted,vista,surface} from './chapters'
export function portArt(p:Pen,g:Run,lite:boolean){
 const s=g.valley!,c=Math.round(g.camera),t=g.time
 if(painted(g))vista(p,g);else{
 sky??=panorama()
 p.drawImage(sky,c-Math.round(c*.248),0)
 const sun=c+(s.arena?320:416),sy=s.arena?89:80
 glow(p,sun,sy,108,'#fffca7eb');oval(p,'#fff6bd',sun,sy,s.arena?42:32)
 for(let i=0;i<44;i++){
   const u=(i*17+t*11)%117
   rect(p,'#ffedada6',sun+Math.sin(i*51)*(.5*u+6)-13,188+u,6+i%26,2)
 }
 }
 if(!lite)for(let i=0;i<8;i++){
   const x=c+(29*t+i*77)%690-24,y=56+Math.sin(i*3.54+t*.43)*17+i*5
   const h=3*Math.cos(4*t+i)
   line(p,'#6a3c59',x-6,y+h,x,y+2,1);line(p,'#6a3c59',x,y+2,x+6,y+h)
 }
 if(s.arena){
   if(!painted(g)){
   sail(p,122,212,1.11,t);sail(p,557,203,.59,t)
   lighthouse(p,454,211,t)}
   for(const d of [-1,1]){
     p.save();p.translate(d===1?16:624,276);p.scale(d,1)
     rect(p,'#63304c',-9,-202,18,201);rect(p,'#ca6346',-5,-201,7,193)
     for(const y of [-198,-181,-85,-57]){
       rect(p,'#412441',-14,y,28,10);rect(p,'#ffb252',-14,y,28,3)
     }
     poly(p,'#7e3144',[-16,-199,0,-224,17,-199])
     oval(p,'#fca743',0,-207,6);oval(p,cream,0,-208,3)
     line(p,'#753e54',0,-184,85,-223,2)
     for(let i=0;i<4;i++){
       const u=15+i*18,v=-191-i*8
       poly(p,i%2?'#a83d53':'#da633a',[u,v,u+16,v-7,u+12+Math.sin(t*3+i)*5,v+20])
     }
     p.restore()
   }
 }else{
   if(!painted(g)){
   for(let i=0;i<7;i++){
     const x=155+395*i+c-Math.round(c*.41)
     if(x<c-120||x>c+760)continue
     if(i===4||i===1)lighthouse(p,x,211,t)
     else sail(p,x,215,i%2?.78:1.2,t)
   }
   for(let x=1900;x<3100;x+=217){
     if(x<c-80||x>c+700)continue
     for(let j=0;j<3;j++){
       const h=j===1?47:30,u=x+j*35
       rect(p,'#793b44',u,276-h,33,h)
       rect(p,'#cf8142',u+3,278-h,27,h-5)
       line(p,'#f9ba63',u+4,279-h,u+29,272,3);line(p,'#f9ba63',u+29,279-h,u+4,272,3)
     }
   }
   if(c<1470)for(let i=0;i<12;i++){
     const x=i*112+c*.31
     poly(p,'#f9c9a4',[x-82,265,x-21,203+i%3*11,x,196+i%3*11,x+63,264])
     poly(p,'#ffedca',[x-82,265,x-21,203+i%3*11,x,196+i%3*11,x-15,239,x-44,265])
   }
   }
   for(const [i,x] of hoists.entries()){
     if(Math.abs(c+320-x)>445)continue
     const b=loadAt(x,t,i)
     if(painted(g))derrick(p,x);else{ rect(p,'#904f52',x-70,45,11,230)
     line(p,'#9c5a48',x-64,121,x+7,52,7)
     rect(p,'#683445',x-79,43,100,10);rect(p,'#ed9455',x-79,43,100,3) }
     line(p,'#65324a',x,52,b.x,b.y,3);line(p,'#f0b654',x,52,b.x,b.y)
     if(painted(g))sprite(p,72,x,52,28,28,(x-b.x)*.03);else{ oval(p,dark,x,52,10);oval(p,'#e78c44',x,52,6) }
   }
 }
 const shade=p.createLinearGradient(0,194,0,284)
 shade.addColorStop(0,'#35274c00');shade.addColorStop(1,'#4126519c')
 p.fillStyle=shade;p.fillRect(c,194,640,90)
 for(const b of g.map.blocks){
   if(b.right<c-20||b.left>c+660)continue
   if(painted(g)){surface(p,g,b);if(floats.includes(b.left+61))sprite(p,73,b.left+61,b.top+14,19,22);if(floats.includes(b.left+61))rect(p,"#ffbb42",b.left,b.top,b.right-b.left,2);continue}
   dock(p,b.left,b.right,b.top,b.ledge,!s.arena&&b.ledge&&floats.includes(b.left+61))
 }
 if(!s.arena){
   for(let i=0;i<rigging.length;i++){
     const {x,y,u,v}=cargo(t,i)
     if(Math.abs(c+320-u)>410)continue
     for(const d of [-1,1]){
       line(p,'#281d35',u+d*14,v,x+d*14,y,3)
       line(p,'#ffcc96',u+d*14,v,x+d*14,y,1)
     }
     line(p,'#372238',u-24,v,u+24,v,7);line(p,'#fac580',u-24,v-2,u+24,v-2,2)
     sprite(p,43,x,y,37,40)
   }
   for(const [i,x] of hoists.entries()){
     if(Math.abs(c+320-x)>445)continue
     const b=loadAt(x,t,i)
     p.save();p.translate(b.x,b.y);p.rotate((x-b.x)*.003)
     if(painted(g)){sprite(p,43,0,-4,37,42);p.restore();continue}
     rect(p,dark,-17,-16,34,32);rect(p,'#c23743',-14,-13,28,25)
     for(const y of [-12,8])rect(p,'#ffc158',-15,y,30,4)
     for(const d of [-1,1])line(p,'#ffbe4d',d*11,-10,-d*11,10,3)
     rect(p,dark,-4,-4,8,8);rect(p,'#fff4bb',-2,-2,4,4);p.restore()
   }
   for(const x of buoys){
     if(painted(g)){lamp(p,g,x,276,s.flag>=x);continue}
     rect(p,dark,x-3,208,6,68);rect(p,'#ff993d',x-3,229,6,16)
     poly(p,dark,[x-15,216,x,197,x+15,216,x,234])
     oval(p,s.flag>=x?sea:'#ffb445',x,216,9);oval(p,cream,x,216,5)
     if(s.flag>=x)glow(p,x,216,31,'#77fffdcb')
   }
   pearls.forEach(([x,y],i)=>{
     if(s.plumes&1<<i)return
     const v=y-21+Math.sin(t*3+i)*4
     if(painted(g))return gem(p,g,x,v)
     glow(p,x,v,24,'#baffffef')
     oval(p,dark,x,v,10);oval(p,sea,x,v,8);oval(p,cream,x-2,v-2,5)
     poly(p,'#fff',[x-3,v-15,x-1,v-9,x+5,v-8,x-1,v-6,x-3,v,x-5,v-6,x-10,v-8,x-5,v-9])
   })
 }
 for(let i=0;i<65;i++){
   const x=c+(i*37+16*t)%676-30,y=320+Math.sin(i*3.12+t*2)*5+i%37
   rect(p,i%3?'#43829d80':'#fdf0bc99',x,y,6+i%29,1)
 }
}
