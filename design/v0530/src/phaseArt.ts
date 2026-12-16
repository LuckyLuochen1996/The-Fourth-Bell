import {canvas,glow,line,poly,type Pen} from './pixels'
import {colors,type Orb} from './metamorph'
import type {Enemy,Run} from './run'
const {sin,cos,PI}=Math
let layer:Pen
function ring(p:Pen,x:number,y:number,r:number,c:string,w=1){
 p.strokeStyle=c;p.lineWidth=w;p.beginPath();p.arc(x,y,r,0,PI*2);p.stroke()
}
export function body(p:Pen,g:Run,e:Enemy,draw:(q:Pen)=>void){
 const n=g.chapter,u=e.awake?1:e.shift?1-e.shift/2:0
 if(!u||![0,5,9].includes(n)){draw(p);return}
 const q=layer??=canvas(800,560),x=e.x-200,y=e.y-230
 q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,800,560)
 q.save();q.scale(2,2);q.translate(-x,-y);draw(q);q.restore()
 q.save();q.globalCompositeOperation='source-atop'
 const grad=q.createLinearGradient(0,190,0,470)
 const shades=n===9?['#ffffff','#c2eaff','#498bd6']:n===5?['#ffeb65','#ff6b0c','#be1808']:['#ff5e32','#ef1202','#800701']
 shades.forEach((c,i)=>grad.addColorStop(i/2,c))
 q.fillStyle=grad;q.globalAlpha=u*(n===9?.35:n===5?.31:.48);q.fillRect(0,0,800,560);q.restore()
 p.save()
 p.filter=n===9?'grayscale('+u+') brightness('+(1+u*.36)+') contrast(1.12)':'saturate('+(1+u*.62)+') contrast(1.09)'
 p.drawImage(q.canvas,x,y,400,280);p.restore()
}
export function phaseArt(p:Pen,g:Run,e:Enemy){
 const n=g.chapter,t=e.clock,c=colors[n],x=e.x,y=e.y-42,wind=e.phase==='warn'
 p.save()
 if(e.summon){
   const k=1-Math.min(1,g.time-(g.theatre?.director?.awakeAt??0))
   for(const d of [-1,1])line(p,'#ffcc8188',x+d*11,y+15,x+d*(18+6*sin(t*5)),y-16-250*k)
 }
 if(e.kind!=='wolf'){p.restore();return}
 if(n===3&&wind&&e.attack===0){
   const a=1-e.time/e.windup!,v=32+221*Math.pow(a,6)
   for(const d of [-1,1]){
     const k=e.target.x+d*36
     line(p,'#471a31',k,0,k,v,3);line(p,'#ffe4ac',k,0,k,v)
     poly(p,'#f04f33',[k-8,v-7,k,v+13,k+8,v-7,k,v-3])
   }
 }
 if(!e.awake&&!e.shift){p.restore();return}
 if(e.shift){
   const k=1-e.shift/2
   for(let i=0;i<28;i++){
     const a=i*2.4+t*2,r=33+70*((i*.618+1-k)%1)
     line(p,c+'b8',x+r*cos(a),y+r*sin(a)*.84,x+(r+9)*cos(a-.054),y+(r+9)*sin(a-.054)*.84,1.4)
   }
   if(n===0)for(const d of [0,.29,.58]){
     const u=(k*1.9+d)%1
     p.globalAlpha=1-u;ring(p,x+e.face*32,y-39,12+u*60,'#ff9b90',2)
   }
   p.globalAlpha=1
 }
 if(n===1||n===4&&(e.shift||e.attack===1)){
   const r=(n===1?66:58)+sin(t*4)*2
   const aura=p.createRadialGradient(x,y,16,x,y,r)
   aura.addColorStop(0,c+'00');aura.addColorStop(.86,c+'23');aura.addColorStop(1,c+'78')
   p.fillStyle=aura;p.beginPath();p.arc(x,y,r,0,2*PI);p.fill()
   ring(p,x,y,r,c,1.4);ring(p,x,y,r-4,c+'8a')
   for(let i=0;i<12;i++){
     const a=t*.74+i*PI/6,b=x+r*cos(a),v=y+r*sin(a)
     poly(p,'#ffffdf',[b-2,v,b,v-4,b+2,v,b,v+4])
   }
   if(n===1&&e.awakeAt!==undefined){
     const u=(g.time-e.awakeAt)%5
     if(u<.68&&g.time-e.awakeAt>4.9)for(let i=-2;i<=2;i++){
       const a=x+23*i,b=y+14*sin(i)-u*78
       line(p,c,a-4,b,a+4,b,2);line(p,c,a,b-4,a,b+4,2)
     }
   }
 }
 if(n===5){
   if(wind&&e.attack===1)glow(p,x+e.face*31,y-4,8+25*(1-e.time/e.windup!),'#ffaa35db')
   for(let i=0;i<23;i++){
     const a=i*2.4,u=(t*1.85+i*.61)%1,b=x+cos(a)*46,v=y+sin(a)*32-10*u
     const near=Math.hypot(b-g.player.x,v-g.player.y+21)
     p.globalAlpha=near<26?.24:near<40?.6:1
     const h=(1-u)*25+4,w=3+3*sin(u*PI)
     poly(p,'#ff3804a8',[b-w,v,b,v+5,b+w,v,b+sin(t*15+i)*6,v-h])
     poly(p,'#ffda62db',[b-3,v,b+3,v,b,v-h*.63])
   }
 }
 if(n===6&&e.attack===2&&wind)for(const d of [-1,1])glow(p,320+305*d,258,31,'#63fff6af')
 if(n===8&&e.attack===0&&e.phase==='strike'&&e.launchX!==undefined){
   const k=Math.max(0,1-e.time/.59)
   const ax=e.launchX
   for(const d of [-1,1])for(let j=0;j<3;j++){
     const v=(k*2+j/3)%1
     line(p,'#ffca59',ax+d*(5+v*17),261-j*2,ax+d*(9+v*17),261-j*2,1.6)
   }
 }
 if(n===8)for(let i=0;i<12;i++){
   const a=i*PI/6-t*.65
   line(p,c,x+cos(a)*56,y+sin(a)*56,x+cos(a)*62,y+sin(a)*62,2)
 }
 if(n===9&&e.awake){
   glow(p,x+e.face*50,y-9,20,'#70ddff9e')
   for(let i=0;i<14;i++){
     const u=(t*.93+i*.617)%1,b=x+sin(i*2.4)*81,v=y-49+92*u
     line(p,'#b6f7ffbb',b,v,b-1,v+4)
   }
 }
 if(n===9&&e.awake&&wind&&e.attack===3){
   const k=1-e.time/e.windup!,b=x+e.face*57
   glow(p,b,y-7,14+40*k,'#65cfffba');ring(p,b,y-7,5+15*k,'#cfffff',3)
   for(let i=0;i<8;i++){
     const a=t*3+i*PI/4,r=21+(1-k)*31
     line(p,'#ecffff',b+cos(a)*r,y-7+sin(a)*r,b+cos(a)*12,y-7+sin(a)*12)
   }
 }
 p.restore()
}
export function castArt(p:Pen,b:Orb,t:number){
 const s=b.pattern!,r=b.radius,c=s==='sun'?'#ff5007':s==='mirror'?'#ff54af':s==='reverse'||s==='spark'?'#ffcb35':s==='tide'?'#12ddd4':'#59caff'
 p.save();p.translate(b.x,b.y);p.rotate(Math.atan2(b.vy,b.vx))
 glow(p,0,0,r*2.8,c+'94')
 if(s==='iceFlame'){
   // Tongues trail the live core and turn with the velocity on floor contact.
   for(let i=-2;i<=2;i++){
     const v=i*3,w=5-Math.abs(i),h=26+10*cos(t*28+i*2)+6*(2-Math.abs(i))
     p.beginPath();p.moveTo(5,v-w)
     p.bezierCurveTo(-10,v-11,-h*.65,v+7,-h,v-6*sin(t*21+i))
     p.quadraticCurveTo(-15,v+1,3,v+w)
     p.fillStyle=i?'#4cbdff99':'#96faff';p.fill()
   }
   poly(p,'#ddffff',[8,0,3,-6,-8,-4,-23,1,-7,2,1,7])
   glow(p,1,0,9,'#ffffff')
 }else if(s==='iceArrow'||s==='mirror'){
   poly(p,'#172752',[-15,-4,0,-6,9,0,0,6,-15,4,-8,0])
   poly(p,c,[-13,-3,1,-4,8,0,1,4,-13,3,-6,0]);line(p,'#ffffff',-7,0,6,0,2)
 }else{
   if(s==='sun'||s==='tide')for(let i=-2;i<=2;i++){
     const y=i*r*.36
     poly(p,c+'b6',[1,y-4,-r*(2.3+.6*sin(t*26+i)),y+3*sin(t*19+i),1,y+4])
   }
   ring(p,0,0,r,'#142044',s==='reverse'?4.5:3);p.fillStyle=c;p.fill()
   ring(p,0,0,r*.8,'#fffdec',1.4)
   glow(p,0,0,r*.8,'#ffffff')
   if(s==='reverse'||s==='crown'||s==='sun'){
     p.rotate(t*(s==='reverse'?-4:3))
     for(let j=0;j<8;j++){p.rotate(PI/4);line(p,'#fff8ce',r*.6,0,r*1.13,0,1.4)}
   }
 }
 p.restore()
}
