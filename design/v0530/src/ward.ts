import {glow,line,rect,ink,type Pen} from './pixels'
export const blocking=(frame:number)=>frame>=0&&frame<36
export function ward(p:Pen,n:number,grip?:(x:number,y:number)=>void){
 if(!blocking(n))return
 const t=(n+1)/36, snap=1-Math.pow(1-Math.min(1,t*6),3)
 const reach=snap*(1-.55*Math.pow(t,5))
 const x=9+10*reach,y=-11-12*reach+5*t
 if(grip)grip(x-2,y+1)
 else for(const [w,c] of [[7,ink],[4,'#4b889d']] as const){
  line(p,c,0,-21,5+reach*4,-13-reach*3,w)
  line(p,c,5+reach*4,-13-reach*3,x,y,w)
 }
 if(!grip)rect(p,'#d48a52',x-5,y-1,5,5)
 rect(p,ink,x-1,y-5,6,9);rect(p,'#b6ffef',x+1,y-4,3,7)
 p.save();p.translate(0,-18)
 p.globalAlpha*=Math.min(1,(37-n)/7)
 glow(p,x+3,y+18,11+4*(1-t),'#61fffabb')
 const arc=(r:number,start:number,end:number,c:string,w:number)=>{
   p.beginPath();p.arc(0,0,r,start,end)
   p.strokeStyle=c;p.lineWidth=w;p.stroke()
 }
 const half=Math.PI/2
 arc(29,-half,half,'#54ddff99',3)
 p.fillStyle='#54ddff31';p.fill()
 arc(29,-half,half,'#f7ffff',1)
 arc(15+11*snap,-half*snap,half*snap,'#87ffe5',2-t)
 for(let i=-3;i<=3;i++){
   const a=i*.44
   arc(24,a-.12*t,a+.12*t,'#acffff',1)
   rect(p,'#ecffff',29*Math.cos(a)-1,29*Math.sin(a)-1,3,3)
 }
 const a=half*(1-2*Math.min(1,t*2))
 arc(31,Math.max(-half,a-.3),Math.min(half,a+.5),'#ffffff',3*(1-t))
 p.restore()
}
