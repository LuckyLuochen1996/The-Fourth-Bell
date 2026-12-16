import type {Run,Enemy} from './run'
import {poly,rect,glow,line,type Pen} from './pixels'
import {oval} from './cloudArt'
const ink='#231938',red='#d61e42',gold='#ffb944',pearl='#fff0cf',violet='#8039b9',jade='#66fff4'
function tail(p:Pen,x:number,y:number,r:number,angle:number,t:number,hot:boolean){
 p.save();p.translate(x,y);p.rotate(angle);p.scale(r,r)
 const bend=Math.sin(t)*8
 poly(p,ink,[-2,4,10,-8,29,-12,49,bend-6,63,bend-15,57,bend+2,48,bend+9,26,9,10,5])
 poly(p,hot?violet:red,[0,1,11,-6,28,-10,48,bend-4,59,bend-10,54,bend+1,45,bend+6,28,6])
 poly(p,hot?'#ea7bff':'#ff7541',[3,1,22,-6,39,bend-4,30,1,45,bend+3,30,5])
 poly(p,pearl,[36,bend-6,48,bend-4,59,bend-11,53,bend+1,44,bend+6,39,bend+1,46,bend,40,bend-2])
 line(p,gold,12,-2,25,-7,2)
 p.restore()
}
function fox(p:Pen,e:Enemy,w:number,go:boolean){
 const t=e.clock,dash=go&&e.attack===0,air=go&&e.attack===2
 const f=e.awake?1:e.shift!==undefined?1-e.shift/2:0,n=f>0?9:5
 const lift=w*(e.attack===3?-9:e.attack===0?8:0)
 const spread=dash||air?.085:.23+f*.035+w*(e.attack===1?.18:e.attack===3?.12:-.09)
 const edge=Math.max(0,1-(e.face>0?e.x:640-e.x)/105)
 p.save();p.translate(-16,-22+lift)
 p.scale(Math.min(1,Math.max(.4,((e.face>0?e.x:640-e.x)-18)/69)),1)
 for(let j=0;j<n;j++){
   const k=j-(n-1)*.5
   const angle=Math.PI+Math.max(-.18-(276-e.y)*.012,.64+edge*.52+k*spread+Math.sin(t*3+j*.8)*.09+(air?.4:0))
   const r=(1.05-.053*Math.abs(k))*(j%2&&n===9?f:1)
   tail(p,0,0,r,angle,t*4+j*.75,!!f)
   if(f>0||e.attack===1&&w>.4){
     const x=65*r*Math.cos(angle),y=65*r*Math.sin(angle)
     glow(p,x,y,13,f?'#b661ff91':'#ffb645a1')
     poly(p,f?jade:gold,[x-3,y,x+Math.sin(t*6+j)*4,y-10,x+3,y,x,y+4])
   }
 }
 p.restore()
 for(const d of [-1,1])for(let j=0;j<2;j++){
   const stride=Math.sin(t*21+j*3.14)
   const x=d*(14+9*j),v=dash?d*(8+stride*8):air?7*d:j*3,y=air?-5-d*5:dash?-5+4*stride:0
   poly(p,ink,[x-8,-22+lift,x+6,-21+lift,x+v+2,y-8,x+v+8,y-6,x+v+6,y,x+v-6,y])
   rect(p,j?pearl:'#a75b68',x+v-4,y-7,8,4)
   rect(p,gold,x+v-5,y-10,10,3)
 }
 p.translate(0,lift+1.4*Math.sin(t*4))
 oval(p,ink,0,-25,32,15);oval(p,e.flash?'#fff':red,0,-27,29,11)
 poly(p,pearl,[-23,-30,2,-38,21,-34,9,-23,-11,-22,-4,-27])
 rect(p,ink,-10,-35,7,20);rect(p,gold,-9,-33,4,17)
 p.translate(15+(dash?6:0),-37)
 p.rotate(air?Math.sin(e.time*6)*.22:dash?.19:-.08)
 poly(p,ink,[-22,-30,-2,-15,9,-15,24,-32,21,-8,30,2,19,13,8,21,-12,12,-25,13,-17,3])
 poly(p,pearl,[-19,-25,-3,-12,10,-12,21,-25,18,-6,26,2,14,11,8,17,-10,9,-21,10,-13,3])
 for(const d of [-1,1]){
   poly(p,red,[3+18*d,-20,3+14*d,-8,3+9*d,-9])
   poly(p,ink,[4+2*d,4,4+14*d,-3,4+11*d,5,4+4*d,7])
   line(p,e.awake?jade:gold,4+5*d,4,4+10*d,2,2)
   line(p,red,4+7*d,9,4+15*d,5,2)
 }
 poly(p,e.awake?violet:red,[-4,-7,3,-15,10,-7,4,1]);rect(p,gold,2,-10,3,6)
 poly(p,ink,[3,9,11,8,8,13])
 oval(p,ink,-6,15,6);oval(p,gold,-6,15,4)
 if(w>0){
   glow(p,4,-6,23*w,'#fff998b8')
   if(e.attack===2)for(const d of [-1,1]){
     const y=-16-w*11
     poly(p,gold,[3,y,3+d*14*w,y-7,3+d*5*w,y+1,3,y+5])
   }
   if(e.attack===3){
     p.save();p.rotate(.08)
     for(let j=0;j<3;j++){
       const r=9+((w*2+j/3)%1)*19
       p.beginPath();p.ellipse(-17,46,r,4,0,0,2*Math.PI)
       p.strokeStyle=j%2?gold:pearl;p.lineWidth=1.5;p.stroke()
     }
     p.restore()
   }
 }
}
export function cloudCreature(p:Pen,e:Enemy){
 const w=e.phase==='warn'?1-e.time/e.windup!:0,go=e.phase==='strike',t=e.clock
 oval(p,'#38224777',e.x,e.home-1,e.kind==='wolf'?39:17,4)
 p.save();p.translate(Math.round(e.x),Math.round(e.y));p.scale(e.face,1)
 if(e.kind==='wolf')fox(p,e,w,go)
 else if(e.kind==='owl'){
   for(const d of [-1,1]){
     p.save();p.translate(0,-17);p.scale(d*(.72+.26*Math.sin(t*19)),1)
     poly(p,ink,[0,0,11,-18,29,-21,24,-3,13,0,21,8,12,17])
     poly(p,'#7951b6',[2,0,12,-15,26,-18,21,-6,10,0,17,7,12,13])
     poly(p,jade,[4,-1,17,-12,22,-13,18,-8]);oval(p,gold,13,7,3);p.restore()
   }
   oval(p,ink,0,-16,8,13);rect(p,w?red:jade,-4,-21,11,4)
   for(const d of [-1,1])line(p,ink,0,-22,10*d,-33,2)
   if(w)glow(p,0,-16,w*25,'#fb497baa')
 }else if(e.kind==='mantis'){
   for(const d of [-1,1]){
     rect(p,ink,d*9-4,-20,9,20)
     const y=-23-w*22
     line(p,ink,0,-25,d*22,y,7);line(p,ink,d*22,y,d*15,y-11,4)
     oval(p,ink,d*15,y-11,6);oval(p,gold,d*15,y-11,4)
   }
   oval(p,ink,0,-32,15,15)
   poly(p,red,[-12,-32,-7,-46,11,-44,14,-34,4,-25])
   rect(p,pearl,-6,-38,17,4)
   oval(p,ink,0,-16,18);oval(p,e.flash?pearl:'#dc3846',0,-16,15);oval(p,gold,0,-16,10);oval(p,ink,0,-16,6)
   rect(p,creamColor(e),-2,-20,4,8)
 }else{
   p.translate(0,w*4)
   tail(p,-11,-11,.42,Math.PI+.41,t*6,false)
   for(const d of [-1,1])line(p,ink,d*9,-13,d*(go?19:11),0,6)
   oval(p,ink,-2,-13,16,10);oval(p,red,-2,-14,13,6)
   poly(p,ink,[1,-29,10,-23,19,-30,20,-18,25,-13,12,-7,1,-12])
   poly(p,creamColor(e),[4,-24,11,-20,17,-25,17,-17,21,-13,11,-10,5,-13])
   rect(p,ink,10,-18,7,4);rect(p,w?red:jade,13,-17,3,2)
 }
 p.restore()
}
function creamColor(e:Enemy){return e.flash?'#fff':pearl}
export function cloudWake(p:Pen,g:Run){
 const s=g.valley!
 for(const w of s.wake){
   const u=(g.time-w.t)/.23
   if(u<0||u>=1)continue
   p.save();p.globalAlpha=(1-u)*.64
   for(let j=0;j<3;j++){
     const y=w.y-39+11*j+Math.sin(u*7+j)*6
     poly(p,j===1?gold:'#ee4e85',[w.x-34,y,w.x,y-5,w.x+34,y+3,w.x,y+6])
   }
   p.restore()
 }
}
export function silkShot(p:Pen,b:Run['bullets'][number],t:number){
 p.save();p.translate(b.x,b.y);p.rotate(Math.atan2(b.vy,b.vx))
 poly(p,'#832757cb',[-25,-4,-16,0,-23,5,4,4,4,-4])
 poly(p,ink,[-12,0,-3,-8,7,-6,11,0,6,6,-4,7])
 poly(p,'#ff2764',[-9,0,-2,-6,5,-4,8,0,4,5,-2,5])
 p.rotate(t*8);poly(p,'#fff9be',[-6,0,0,-4,6,0,0,4]);p.restore()
}
