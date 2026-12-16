import {sprite} from './roster'
import {lamp,gem} from './mechanisms'
import {canvas,rect,line,poly,glow,type Pen} from './pixels'
import {drums,knots,shrines,hubs,spindle} from './cloud'
import type {Run} from './run'
const ink='#341b3c',gold='#ffc85e',cream='#fff7bd',ruby='#c62742',jade='#26817b'
export function oval(p:Pen,c:string,x:number,y:number,w:number,h=w){
 p.beginPath();p.ellipse(x,y,w,h,0,0,Math.PI*2);p.fillStyle=c;p.fill()
}
function lantern(p:Pen,x:number,y:number,s:number,lit=false){
 p.save();p.translate(x,y);p.scale(s,s)
 rect(p,ink,-4,8,8,4)
 for(const i of [-2,0,2])rect(p,i?ruby:gold,i,12,1,8-Math.abs(i))
 oval(p,ink,0,0,10,11);oval(p,lit?'#19a6ab':'#e63836',0,0,9,10)
 oval(p,lit?'#66ffd9':'#ff802b',0,0,6,10)
 oval(p,lit?cream:'#ffe565',0,0,3,9)
 rect(p,ink,-5,-12,10,4);rect(p,gold,-5,-10,10,2);rect(p,gold,-5,8,10,2)
 p.restore()
}
function roof(p:Pen,x:number,y:number,w:number,edge:string,c:string){
 poly(p,c,[x-w,y-7,x-w*.72,y-4,x-w*.38,y-9,x-4,y-21,x+4,y-21,x+w*.38,y-9,x+w*.72,y-4,x+w,y-7,x+w*.85,y+1,x-w*.85,y+1])
 for(const d of [-1,1]){
   line(p,edge,x,y-21,x+18*d,y-10,2)
   line(p,edge,x+18*d,y-10,x+d*w*.72,y-5,2)
   line(p,edge,x+d*w*.72,y-5,x+d*w,y-9,2)
 }
 rect(p,edge,x-w*.87,y,w*1.74,2)
}
function pavilion(p:Pen,x:number,y:number,k:number,n:number){
 p.save();p.translate(x,y);p.scale(k,k)
 for(let i=0;i<n;i++){
   const v=-i*37,w=32-i*3
   rect(p,'#b55150',-w,v-37,2*w,38)
   rect(p,'#733955',-w,v-36,w*2,11)
   for(let j=-2;j<=2;j++){
     const u=j*w*.34
     rect(p,'#ffe08b',u-3,v-23,6,15);rect(p,'#f38652',u-3,v-16,6,2)
   }
   rect(p,'#f6a14f',-w-3,v-6,2*w+6,3)
   roof(p,0,v-36,w+19,'#e19a59','#57405c')
 }
 rect(p,'#7c3351',-1,-n*37-38,2,21);oval(p,gold,0,-n*37-29,3)
 p.restore()
}
function mist(p:Pen,x:number,y:number,w:number,c:string){
 for(let j=0;j<7;j++)oval(p,c,x+w*(j-3)*.22,y-Math.sin(j*.52)*w*.13,w*.26,w*(.08+.09*Math.sin(j*.52)))
 rect(p,c,x-w*.85,y,w*1.67,4)
}
function sky(){
 const p=canvas(1770,360),grad=p.createLinearGradient(0,0,0,300)
 grad.addColorStop(0,'#51bacc');grad.addColorStop(.34,'#ffdf9c');grad.addColorStop(.68,'#ff9891');grad.addColorStop(1,'#9f6193')
 p.fillStyle=grad;p.fillRect(0,0,1770,360)
 for(let i=0;i<15;i++){
   const x=i*136,y=55+Math.sin(i*2.5)*31
   mist(p,x,y,54,'#ffe8bd');rect(p,'#fff4ce',x-56,y+6,100,1)
 }
 for(let k=0;k<2;k++)for(let i=0;i<18;i++){
   const x=i*106+38*k,y=112+Math.sin(3.59*i)*36+k*41
   poly(p,k?'#b67389':'#e49c83',[x-103,274,x-41,y+72,x-21,y+16,x,y,x+19,y+27,x+44,y+89,x+76,274])
   poly(p,k?'#da8180':'#ffd099',[x-81,251,x-23,y+16,x,y,x-2,y+33,x-17,y+45,x-29,y+96])
   for(let j=0;j<3;j++)oval(p,k?'#a75c78':'#d48172',x+j*9-9,y+Math.sin(j*4)*4,10,4)
 }
 for(let i=0;i<21;i++){
   const x=i*89
   mist(p,x,190+Math.sin(i*5)*18,94,'#ffbc98')
 }
 for(let i=0;i<16;i++)pavilion(p,30+i*114,238,.64+.16*Math.sin(i*2),i%3===0?4:2)
 rect(p,'#ffb58437',0,0,1770,288)
 for(let i=0;i<17;i++){
   mist(p,98*i,240+Math.sin(i*2)*17,120,'#ffcf9f')
   mist(p,120*i,264+Math.sin(i*3)*9,124,'#ffe9b9')
 }
 return p.canvas
}
let layer:HTMLCanvasElement|undefined
function tiles(p:Pen,l:number,r:number,y:number,ledge:boolean){
 rect(p,ink,l,y,r-l,ledge?12:360-y)
 if(!ledge){
   for(let x=l+2;x<r-4;x+=52){
     const w=Math.min(r-x,48)
     rect(p,'#742744',x,y+13,w,86)
     rect(p,'#a33745',x+2,y+10,4,83)
     if(w>37){
       rect(p,'#491f40',x+9,y+26,34,54)
       for(let i=0;i<4;i++)rect(p,'#cb6142',x+11+i*8,y+28,6,40)
       for(let i=0;i<5;i++)rect(p,'#773042',x+10,y+31+i*8,32,3)
       for(const d of [-1,1])line(p,'#ef9c52',x+24,y+49,x+24+d*12,y+38,2)
     }
   }
   rect(p,'#d75e3d',l,y+16,r-l,3)
   if(y<276){
     rect(p,'#621f43',l,y+79,r-l,360-y-79)
     rect(p,'#d89749',l,y+80,r-l,3)
     for(let x=l+11;x<r;x+=17)rect(p,'#401e3a',x,y+84,6,360-y-84)
   }
 }
 rect(p,ledge?'#6cffe8':cream,l,y,r-l,3)
 for(let x=l+1;x<r-3;x+=12){
   rect(p,ledge?jade:'#234161',x,y+3,Math.min(r-x,10),ledge?5:9)
   rect(p,ledge?'#47cdb7':'#488694',x,y+3,4,ledge?5:8)
   if(!ledge)oval(p,gold,x+3,y+10,1.5)
 }
 for(const d of [-1,1]){
   const x=d<0?l:r
   poly(p,ink,[x,y,x+11*d,y-6,x+6*d,y+5,x,y+10])
   line(p,gold,x,y+1,x+d*10,y-5,2)
 }
}
import {painted,vista,surface} from './chapters'
export function cloudArt(p:Pen,g:Run,lite:boolean){
 const s=g.valley!,t=g.time,c=Math.round(g.camera)
 if(painted(g))vista(p,g);else{
 layer??=sky();p.drawImage(layer,c-Math.round(c*.235),0)
 const sun=c+(s.arena?320:435)
 glow(p,sun,89,113,'#ffdf78d3');oval(p,'#fffad6',sun,89,s.arena?46:32)}
 if(s.arena){
   for(const d of [-1,1]){
     const x=c+320+d*292
     rect(p,'#6e2145',x-9,47,18,230);rect(p,'#c23d46',x-6,47,5,230)
     for(const y of [56,76,214,259])rect(p,gold,x-13,y,26,5)
     roof(p,x,50,56,gold,ink)
     line(p,ink,x,66,x-d*50,66,6)
     line(p,ink,x-d*44,66,x-d*44,109,2)
     lantern(p,x-d*44,120,1.45)
     for(let j=0;j<3;j++){
       const u=x-d*(12+13*j)
       poly(p,j%2?'#ffb653':'#ab2752',[u,70,u+10*d,70,u+12*d,153+14*j,u+2*d,144+14*j,u,157+15*j])
     }
   }
   for(const d of [-1,1]){
     const x=c+320+d*242
     for(let j=0;j<6;j++){
       const u=x-d*j*36,y=54+Math.sin(j*.51)*16
       line(p,'#943656',u,y,u-d*36,54+Math.sin((j+1)*.51)*16)
       poly(p,j%2?'#db4b57':'#ee9237',[u,y,u-d*22,y+3,u+d*(Math.sin(t*2+j)*5-11),y+19])
     }
   }
   for(let i=0;i<10;i++){
     const x=c+((i*79+645+t*5)%707)-33,y=178-(i*93+t*13)%139
     lantern(p,x,y,.39+i%3*.1)
   }
 }else{
   for(let j=0;j<10;j++){
     const x=112+j*276+c-Math.floor(c*.46)
     if(x<c-278||x>c+640)continue
     if(!painted(g)&&j%3===2)pavilion(p,x,246,.91,3)
     for(let i=0;i<9;i++){
       const u=x+i*30.67,v=42+Math.sin(i*Math.PI/9)*38
       line(p,'#8e4050',u,v,u+31,42+Math.sin((i+1)*Math.PI/9)*38,2)
       if(i%2)lantern(p,u+Math.sin(t*1.7+i)*2,v+10,.78)
     }
     if(!painted(g)&&j>2&&j<6){
       for(let i=0;i<3;i++){
         const u=x+i*91
         rect(p,'#844056',u,210,84,66)
         rect(p,'#ffb765',u+6,217,72,44)
         for(let k=0;k<7;k++)rect(p,k%2?'#c83c43':'#fff1b5',u+k*12,198,12,19)
         for(let k=0;k<5;k++){
           const x=u+14+k*14
           oval(p,'#b84e43',x,252,6,8);rect(p,'#ffe678',x-2,247,3,6)
           if(k%2===0)lantern(p,x,226,.53)
         }
         rect(p,'#733452',u-3,257,90,6)
         rect(p,'#e48953',u-3,257,90,2)
       }
     }
   }
   for(let x=3620;x<4770;x+=214){
     rect(p,'#954053',x,95,5,190)
     poly(p,'#bd2d4b',[x+4,96,x+38,96,x+38,179,x+19,164,x+4,179])
     poly(p,gold,[x+9,132,x+20,108,x+32,132,x+20,152])
   }
 }
 const wash=p.createLinearGradient(0,145,0,276)
 wash.addColorStop(0,'#76205200');wash.addColorStop(1,'#79356999');p.fillStyle=wash;p.fillRect(c,145,640,131)
 for(const b of g.map.blocks)if(b.right>c-22&&b.left<c+662)painted(g)?surface(p,g,b):tiles(p,b.left,b.right,b.top,b.ledge)
 if(!s.arena){
   for(const x of drums){
     if(painted(g)){sprite(p,31,x,270,81,42,0,.12);line(p,gold,x-36,275,x+36,275,2);continue}
     rect(p,ink,x-40,272,80,22);rect(p,'#db3440',x-37,277,74,13);rect(p,cream,x-37,272,74,5)
     for(let j=-3;j<=3;j++)oval(p,gold,x+j*10,282,2)
     for(let k=0;k<2;k++)poly(p,cream,[x-8,267-k*7,x,261-k*7,x+8,267-k*7,x,265-k*7])
   }
   for(const [i,[x,y]] of hubs.entries()){
     if(Math.abs(c+320-x)>400)continue
     if(y>0)rect(p,'#733753',x-3,207,6,69)
     for(const d of [-1,1]){
       const b=spindle(i,t,d)
       line(p,'#742950',x,y,b.x,b.y,4);line(p,gold,x,y,b.x,b.y,1)
       for(let j=5;j>0;j--){
         const q=spindle(i,t-.026*j,d)
         oval(p,'#ff4f3785',q.x,q.y,10-j)
       }
       if(painted(g)){sprite(p,44,b.x,b.y,29,29,t*7*d);continue}
       oval(p,ink,b.x,b.y,13);oval(p,'#ff262e',b.x,b.y,10);oval(p,cream,b.x,b.y,6)
     }
     if(painted(g))sprite(p,77,x,y,19,23);else{ oval(p,ink,x,y,9);oval(p,gold,x,y,5) }
   }
   for(const x of shrines){
     if(painted(g)){lamp(p,g,x,276,s.flag>=x);continue}
     rect(p,ink,x-2,212,5,64)
     lantern(p,x,211,1.45,s.flag>=x)
     if(s.flag>=x)glow(p,x,211,32,'#affff6ad')
   }
   knots.forEach(([x,y],i)=>{
     if(s.plumes&1<<i)return
     const v=y-20+3*Math.sin(t*3)
     if(painted(g))return gem(p,g,x,v)
     glow(p,x,v,24,'#eeff9ddd')
     for(const d of [-1,1])poly(p,ink,[x,v,x+12*d,v-9,x+12*d,v+6,x+6*d,v+3,x+10*d,v+15])
     for(const d of [-1,1])poly(p,'#77ffe4',[x,v,x+10*d,v-6,x+9*d,v+3])
     oval(p,gold,x,v,4)
   })
 }
 if(!lite)for(let j=0;j<29;j++){
   const x=c+(j*79+t*26)%668-14,y=(j*59+t*16+6*Math.sin(t+j))%294
   poly(p,j%2?'#ffdef1':'#f37889',[x-3,y-1,x+3,y-2,x+1,y+2])
 }
 const h=s.impact
 if(h&&t-h.t<.33){
   const u=(t-h.t)/.33
   p.save();p.globalAlpha=1-u
   for(let i=0;i<13;i++){
     const a=i*Math.PI/12,r=(h.kind?85:52)*Math.sqrt(u)
     line(p,i%2?cream:'#ff643a',h.x+.45*r*Math.cos(a),h.y-.45*r*Math.sin(a),h.x+r*Math.cos(a),h.y-r*Math.sin(a),3)
   }
   p.restore()
 }
}
