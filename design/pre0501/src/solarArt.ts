import {rect,line,poly,glow,type Pen} from './pixels'
import type {Run,Enemy} from './run'
const ink='#311d36',gold='#ffce50',cream='#fff7b1',scarlet='#da4231'
function oval(p:Pen,c:string,x:number,y:number,w:number,h=w){
 p.beginPath();p.ellipse(x,y,w,h,0,0,Math.PI*2);p.fillStyle=c;p.fill()
}
function ray(p:Pen,r:number,w:number,c:string){
 poly(p,c,[0,-w*.3,r*.56,-w,r,0,r*.45,w])
}
export function solarCreature(p:Pen,e:Enemy){
 const t=e.clock,wind=e.phase==='warn'?1-e.time/e.windup!:0,go=e.phase==='strike',lion=e.kind==='wolf',bee=e.kind==='owl',crab=e.kind==='mantis'
 const light=e.flash>0?'#fff':gold
 oval(p,'#4a233a5c',e.x,e.home-1,lion?43:19,4)
 p.save();p.translate(Math.round(e.x),Math.round(e.y));p.scale(e.face,1)
 if(!lion){
   p.translate(0,wind*4)
   if(bee){
     for(const d of [-1,1]){
       p.save();p.translate(-4,-24);p.rotate(d*.46+Math.sin(t*46)*.64)
       poly(p,ink,[0,1,-23,-8,-26,-21,-16,-19]);poly(p,'#92fcff',[0,0,-21,-9,-23,-19,-16,-17]);p.restore()
     }
     oval(p,ink,-3,-19,17,11)
     for(let i=0;i<3;i++)rect(p,light,-14+i*6,-25,3,13)
     oval(p,ink,9,-19,10)
     poly(p,scarlet,[12,-16,24+wind*4,-18,14,-22])
   }else{
     for(const d of [-1,1]){
       const x=d*(10+Number(go)*4)
       line(p,ink,x,-10,x+d*4,0,5)
       if(crab){
         const y=-15-wind*19
         oval(p,ink,18*d,y,10,12);oval(p,'#da4451',18*d,y,8,10)
         poly(p,ink,[d*12,y-10,d*17,y-2,d*20,y-13])
       }
     }
     oval(p,ink,0,-13,crab?18:16,crab?18:13)
     for(let i=0;i<3;i++)poly(p,i===1?light:crab?'#de3753':'#e07634',[-14+i*8,-17,-19+i*8,crab?-33:-28,-4+i*8,-23,1+i*8,-15])
     poly(p,cream,[12,-11,23,-17,17,-7])
   }
   if(!crab&&!bee){
     const k=go?6:0
     poly(p,ink,[-12,-16,-23,-16,-31,-25,-26,-11,-13,-6])
     poly(p,light,[-16,-15,-25,-17,-22,-13])
     poly(p,'#c64d2c',[-13,-16,-1,-21,11,-17,4,-9,-10,-10])
     for(let i=0;i<3;i++)line(p,light,-10+5*i,-18,-8+5*i,-14,2)
     poly(p,ink,[3,-14,4,-30,11,-24,16,-30,18,-17,22,-13,16,-6,8,-6])
     poly(p,cream,[10,-13,22,-14,17,-9,13,-6,13,-9])
     line(p,ink,9,-9,16+k,-2-k,4);rect(p,light,15+k,-4-k,5,3)
   }
   if(crab){
     poly(p,'#d53e43',[-14,-12,0,-25,13,-11,1,-6])
     poly(p,light,[-7,-12,0,-19,7,-12,1,-9])
   }
   rect(p,wind?'#ff433f':'#71ffeb',7,-21,8,4)
   if(wind)glow(p,14,-20,wind*19,'#fe2312dd')
 }else{
   const dash=go&&e.attack===0,slam=e.attack===2
   const crouch=wind*(slam?-7:9)+Math.sin(t*4)*1.6
   if(dash)for(let i=0;i<7;i++){
     const x=-36-i*12
     poly(p,i%2?'#ff552bbd':'#ffef8abf',[3,-43+i*6,x,-38+i*6,4,-36+i*6])
   }
   if(e.awake||e.shift!==undefined){
     p.save();p.translate(6,-40);p.rotate(t*.53)
     const r=e.awake?52:75-26*(e.shift??0)
     for(let i=0;i<16;i++){
       p.rotate(Math.PI/8)
       poly(p,i%2?'#ff6734':'#ffcf50',[r-7,-2,r+5,0,r-7,2])
     }
     p.beginPath();p.arc(0,0,r-6,0,Math.PI*2);p.strokeStyle='#fff196';p.lineWidth=2;p.stroke();p.restore()
   }
   if(slam&&go){
     for(let i=0;i<8;i++){
       const x=-36+i*10
       poly(p,i%2?'#ff781aab':'#fffbb179',[x,-11,x+5,-33-31*Math.abs(Math.sin(i*5+t*8)),x+8,-23])
     }
   }
   p.save()
   const room=e.face>0?e.x:640-e.x
   p.scale(Math.min(1,room/71),1)
   const tail=-53+13*Math.sin(t*5)
   for(const [w,c] of [[7,ink],[3,'#da5730']] as const){
     line(p,c,-20,-22,-51,-30,w);line(p,c,-51,-30,-59,tail,w)
   }
   poly(p,ink,[-60,tail+8,-70,tail-6,-65,tail-21,-53,tail-8])
   poly(p,gold,[-60,tail+4,-66,tail-6,-64,tail-15,-56,tail-7])
   p.restore()
   for(const d of [-1,1])for(const j of [0,1]){
     const x=d*(17+j*9),v=dash?Math.cos(t*24+j*3)*13:wind*(slam&&d>0?17:-5)
     const y=slam&&d>0?-wind*27:dash?-7+j*2:0
     poly(p,ink,[x-10,-33+crouch,x+8,-31+crouch,x+v+6,y-9,x+v+11,y-6,x+v+11,y,x+v-7,y])
     rect(p,j?'#df6c31':'#874037',x+v-5,y-13,11,7)
     for(let i=0;i<3;i++)rect(p,cream,x+v+2+i*3,y-4,2,3)
   }
   p.translate(0,crouch)
   oval(p,ink,-9,-28,35,20);oval(p,'#bf4930',-11,-31,30,13)
   poly(p,gold,[-41,-30,-27,-45,7,-44,-7,-37,-27,-38])
   p.translate(12+wind*5,-40)
   const open=wind*(e.attack===1?1:-.24)
   for(let j=0;j<16;j++){
     p.save();p.rotate(j*Math.PI/8+Math.sin(t*5+j)*.05)
     const r=34+6*(j%2)+open*17+Math.sin(t*5+j)*2
     ray(p,r,12,ink);ray(p,r-3,10,e.awake?'#c52745':'#942e31')
     ray(p,r-6,7,j%2?'#ff8527':'#df4823');ray(p,r-10,4,e.awake?cream:light)
     p.restore()
   }
   for(const d of [-1,1]){
     poly(p,ink,[d*10,-10,d*26,-23,d*22,-2,d*10,7])
     poly(p,light,[d*15,-9,d*22,-17,d*20,-5])
   }
   poly(p,ink,[-18,-11,1,-20,20,-12,23,5,12,19,-1,22,-16,11])
   poly(p,light,[-15,-9,1,-17,19,-10,11,-4,4,7,-2,-4])
   poly(p,cream,[2,-14,6,-9,2,-4,-2,-9])
   for(const d of [-1,1]){
     const x=d*8+3
     poly(p,wind?'#ff5036':'#82ffeb',[x-5*d,0,x+7*d,-5,x+4*d,2,x-d,3])
     oval(p,cream,x,9,7,5)
     poly(p,cream,[x-2,12,x+2,12,x,17+(go?5:0)])
   }
   poly(p,ink,[-2,5,9,5,4,10])
   if(wind&&e.attack===1){glow(p,4,11,wind*38,'#ff4a15f5');oval(p,cream,4,11,wind*8)}
 }
 p.restore()
}
export function solarShot(p:Pen,b:Run['bullets'][number],t:number){
 p.save();p.translate(b.x,b.y);p.rotate(Math.atan2(b.vy,b.vx))
 if(b.style==='blade'){
   poly(p,ink,[-24,10,-10,-3,-6,-21,6,-9,9,9])
   poly(p,scarlet,[-18,8,-9,-3,-5,-17,4,-7,7,8])
   poly(p,cream,[-5,6,0,-8,4,6])
 }else{
   poly(p,'#ce213c',[-24,0,-4,-5,0,0,-4,5])
   p.rotate(t*9)
   for(let j=0;j<5;j++){p.rotate(Math.PI*.4);ray(p,11,5,ink);ray(p,8,3,'#ff373c')}
   oval(p,cream,0,0,4)
 }
 p.restore()
}
