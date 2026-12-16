import {sprite} from './roster'
import {lamp,gateArt,supply,gem,eruption} from './mechanisms'
import {poly,rect,line,glow,type Pen} from './pixels'
import {oval} from './cloudArt'
import {star,ring} from './zenithArt'
import {vents,vent,seals,torches,embers,refuge} from './finale'
import type {Run,Enemy} from './run'
const ink='#201631',scale='#54346b',rim='#ae6288',gold='#ffb84d',bone='#fff2b7',ice='#72fff9',hot='#ff4336'
function seal(p:Pen,x:number,y:number,t:number,c:string){
 oval(p,ink,x,y,14);ring(p,x,y,13,c,2)
 for(let i=0;i<3;i++)star(p,x+Math.sin(t+2.094*i)*13,y+Math.cos(t+2.094*i)*13,3,bone)
 star(p,x,y,8,c)
}
function spire(p:Pen,x:number,y:number,w:number,c:string){
 rect(p,c,x-w,y,2*w,310-y)
 poly(p,c,[x-w-6,y,x,y-4*w,x+w+6,y])
 rect(p,c,x-1,y-w*5,2,2*w)
 for(let j=-1;j<=1;j++)rect(p,'#ffda76',x+j*w*.63-1,y+6,3,10)
 rect(p,'#42194266',x,y,w,300-y)
}
import {painted,vista,surface} from './chapters'
export function finaleArt(p:Pen,g:Run,lite:boolean){
 const c=Math.round(g.camera),s=g.valley!,t=g.time,e=g.boss
 if(painted(g)){
   vista(p,g)
   if(s.side)rect(p,s.side===1?"#101b4c68":"#4c0b3265",c,0,640,360)
   if(e){const a=e.phase==="warn"?1-e.time/(e.windup||1):0;glow(p,e.x+e.face*49,e.y-40,15+46*a,e.awake?"#77eaff8e":"#ff6f1c82")}
 }else{
 const sky=p.createLinearGradient(0,0,0,300)
 sky.addColorStop(0,s.side?'#121635':'#532350');sky.addColorStop(.48,s.side?'#384773':'#f26c48');sky.addColorStop(.8,s.side?'#6ec1bd':'#ffdb85')
 p.fillStyle=sky;p.fillRect(c,0,640,360)
 const sun=c+(s.arena?320:444)
 glow(p,sun,109,134,'#ffc83cf1');oval(p,bone,sun,109,49);oval(p,'#692045',sun,106,45)
 for(let i=-1;i<9;i++){
   const x=c+i*101-Math.floor(c*.22)%101
   poly(p,'#aa4e5d',[x-70,288,x,160+25*Math.sin(i*14),x+131,288])
 }
 for(let j=-1;j<6;j++){
   const x=c+160*j-Math.floor(c*.4)%160
   spire(p,x,164,17,'#803454');spire(p,x+27,191,11,'#983e54')
   for(let k=0;k<10;k++)rect(p,'#6c304e',x+k*16,220,9,17)
   rect(p,'#6c304e',x,230,160,60)
 }
 for(let x=c+33-(s.arena||s.side?0:Math.floor(c*.71)%315);x<c+677;x+=s.arena||s.side?574:315){
   spire(p,x,111,22,'#472344')
   poly(p,'#aa1b3d',[x-14,133,x+14,133,x+14,192,x,211,x-14,192])
   star(p,x,162,11,gold)
 }
 }
 if(!lite)for(let i=0;i<49;i++)rect(p,bone,c+((i*193+t*17)%640),280-((t*28+i*71)%280),2,3)
 for(const {left:l,right:r,top:y,ledge} of g.map.blocks){
   if(l>c+640||r<c)continue
   if(painted(g)){surface(p,g,{left:l,right:r,top:y,ledge});continue}
   rect(p,ink,l,y,r-l,ledge?10:360-y);rect(p,ledge?ice:gold,l,y,r-l,3)
   for(let x=l;x<r-6;x+=36){
     rect(p,ledge?'#37608b':'#9b4861',x+2,y+4,Math.min(32,r-x-2),4)
     if(!ledge){rect(p,'#40243f',x+1,y+12,Math.min(34,r-x-1),360-y)
       if(x+36<r)poly(p,ink,[x,y+12,x+36,y+12,x+18,y+30])}
   }
 }
 if(s.side){
   painted(g)?gateArt(p,g,62,276,true):seal(p,62,247,t,ice)
   const open=!g.enemies.length
   rect(p,ink,544,260,52,16);rect(p,gold,544,260,52,3)
   if(open)glow(p,570,231,50,'#fff694ee')
   if(painted(g)){supply(p,g,570,254,42);if(open)glow(p,570,231,38,"#ffce5899")}else seal(p,570,234+3*Math.sin(t*3),t,open?gold:rim)
 }else if(!s.arena){
   seals.forEach((x,i)=>{if(!(s.relics&1<<i))painted(g)?gateArt(p,g,x,276,true,46,54):seal(p,x,256,t,ice)})
   torches.forEach(x=>{if(painted(g))return lamp(p,g,x,276,s.flag>=x);rect(p,ink,x-6,226,12,50);star(p,x,224,14,s.flag>=x?ice:gold)})
   embers.forEach(([x,y],i)=>{if(!(s.plumes&1<<i))painted(g)?gem(p,g,x,y-22+Math.sin(t*3)*3):seal(p,x,y-22,t,gold)})
   vents.forEach((x,i)=>{
     const u=vent(t,i)
     if(!painted(g)) rect(p,hot,x-32,272,64,5)
     if(u)glow(p,x,270,47,'#ff5732fc')
     if(painted(g)){if(u>.5)eruption(p,x,276,32,72*Math.sin(Math.PI*2*(u-.5)),t,10);sprite(p,46,x,288,64,31,0,1);if(u)glow(p,x,270,14,'#ff8f25c2');return}
     for(let j=-2;j<=2;j++){
       const h=u>.5?72*Math.sin(Math.PI*2*(u-.5)):u*16,k=x+j*12
       poly(p,hot,[k-9,276,k+5,276-h,k+8,276])
       poly(p,bone,[k-5,276,k+4,276-h*.8,k+4,276])
     }
   })
 }
 if(e?.attack===3&&!e.awake&&(e.phase==='warn'||e.phase==='strike')){
   const go=e.phase==='strike',u=go?e.time/.7:1-e.time/e.windup!
   p.save();p.globalAlpha=u
   rect(p,go?'#fb3047ab':'#200f37ce',0,0,640,360)
   for(let i=0;i<40;i++){
     const x=i*16
     if(refuge.some(k=>Math.abs(x-k)<53))continue
     const h=go?300:23+13*Math.cos(t*8+i)
     poly(p,i%2?hot:gold,[x-9,276,x,276-h,x+10,276])
     if(go)rect(p,bone,x,0,3,276)
   }
   p.restore()
   for(const x of refuge){
     rect(p,'#56fff953',x-50,0,100,276)
     for(const d of [-1,1])line(p,ice,x+d*50,276,x+d*50,70,2)
     seal(p,x,97,t*3,ice);rect(p,ice,x-50,272,100,4)
   }
 }
 const k=s.impact
 if(k&&t-k.t<.32)ring(p,k.x,k.y,270*(t-k.t),gold,4)
}
function wing(p:Pen,t:number,air:number,far:boolean,awake:boolean){
 p.save();p.translate(7,-39)
 if(far)p.translate(-19,-4)
 p.scale(far?-.68:1,.55+.4*air+(.08+.27*air)*Math.sin(t*(air?12:3)))
 const skin=far?'#671e44':awake?'#eb254b':'#ae2947'
 poly(p,ink,[0,0,-24,-71,-57,-85,-109,-56,-132,3,-96,-15,-81,4,-56,-12,-41,7,-21,-5])
 poly(p,skin,[-3,-3,-26,-67,-55,-80,-105,-54,-125,-4,-94,-21,-81,-2,-54,-17,-41,1,-22,-10])
 for(const [x,y] of [[-124,-6],[-82,1],[-42,4],[-5,0]]){
   poly(p,'#f65c35',[-51,-74,x-5,y-6,x-11,y-13])
   line(p,ink,-51,-78,x,y,4);line(p,rim,-50,-75,x,y,1)
 }
 poly(p,scale,[3,2,-24,-70,-55,-83,-107,-56,-53,-71,-32,-56,-12,1])
 poly(p,gold,[-55,-80,-43,-78,-65,-97])
 line(p,gold,-105,-56,-56,-84,2);line(p,rim,-56,-84,-24,-70,3)
 p.restore()
}
export function dragonArt(p:Pen,e:Enemy){
 const boss=e.kind==='wolf',guard=e.kind==='mantis',fly=e.kind==='owl',t=e.clock
 const go=e.phase==='strike',warn=e.phase==='warn',air=Math.min(1,(276-e.y)/85)
 const lit=e.flash?'#fff':e.awake?hot:gold
 p.save();p.translate(e.x,e.y);p.scale(e.face,1)
 if(!boss)p.scale(guard?.48:.31,guard?.57:.36)
 if(go&&e.attack===1&&boss)for(let i=1;i<=5;i++)line(p,gold,-18,-i*8,-86-8*i,-i*12,2)
 if(boss&&go&&e.attack===0){
   const u=1-e.time/.46
   p.save();p.translate(18,-24);p.rotate(u*1.8-.9)
   for(let j=0;j<3;j++){
     const r=47+j*8
     p.beginPath();p.arc(0,0,r,-1,.72);p.strokeStyle=j===1?bone:hot;p.lineWidth=4;p.stroke()
     star(p,r*.75,r*.66,6,gold)
   }
   p.restore()
 }
 if(boss||fly)wing(p,t,air,true,!!e.awake)
 let x=-18,y=-24
 for(let i=0;i<13;i++){
   const X=x-8,Y=-22+12*Math.sin(t*3-i*.34)-Math.max(0,i-9)*8
   line(p,ink,x,y,X,Y,22-i*1.32);line(p,scale,x,y-2,X,Y-2,16-i*1.14)
   if(i%2===0)poly(p,lit,[x-5,y-7,x-14,y-19,x+1,y-7])
   x=X;y=Y
 }
 poly(p,lit,[x+5,y+8,x-11,y-19,x-13,y+4])
 for(const far of [true,false]){
   if(!far){
     oval(p,ink,0,-32,45,24);oval(p,scale,0,-34,41,20)
     poly(p,rim,[-28,-22,15,-16,36,-42,52,-36,29,-10,3,-10])
     if(boss||fly)wing(p,t,air,false,!!e.awake)
   }
   for(const d of [-1,1]){
     const ax=d*25+(far?10:-4),ay=-3-air*(far?4:11)
     poly(p,ink,[ax-13,-29,ax+6,-27,ax+1,ay-9,ax+12,ay,ax-10,ay])
     poly(p,far?scale:rim,[ax-10,-28,ax+1,-24,ax-5,ay-6])
     for(let j=0;j<3;j++)poly(p,bone,[ax+j*5-5,ay,ax+j*5-1,ay-5,ax+j*5+4,ay+2])
   }
 }
 p.translate(0,Math.sin(t*4)*2+(go&&e.attack===0?10:warn?-6:0))
 poly(p,ink,[2,-35,24,-67,43,-69,58,-50,36,-24,10,-20])
 poly(p,scale,[4,-36,25,-63,44,-60,50,-52,27,-31])
 for(let j=0;j<3;j++)poly(p,lit,[21+j*8,-47-j*6,2+j*6,-69-j*6,34+j*6,-52-j*6])
 poly(p,bone,[46,-62,18,-91,24,-74,39,-57,60,-54,43,-82,42,-68])
 poly(p,ink,[23,-62,48,-70,62,-57,78,-54,74,-41,52,-44,37,-38])
 poly(p,scale,[25,-60,48,-66,61,-54,75,-52,71,-46,51,-49,39,-42])
 poly(p,lit,[40,-58,58,-56,48,-52]);rect(p,ink,50,-57,2,4)
 const jaw=go||warn?13:2
 poly(p,ink,[44,-45,74,-42+jaw,65,-36+jaw,38,-40])
 for(let j=0;j<3;j++)poly(p,bone,[53+j*7,-45,59+j*7,-44,56+j*7,-38])
 if(warn||go){glow(p,67,-40,25,'#ff4712fd');star(p,68,-40,go?9:6,bone)}
 p.restore()
 if(e.barrier){
   const r=73+3*Math.sin(t*6)
   oval(p,'#6cbcff23',e.x,e.y-41,r);ring(p,e.x,e.y-41,r,ice,2)
   for(let j=0;j<8;j++)star(p,e.x+Math.cos(t+j*Math.PI/4)*r,e.y-41+Math.sin(t+j*Math.PI/4)*r,6,bone)
 }
}

export function cinder(p:Pen,b:Run['bullets'][number],t:number){
 p.save();p.translate(b.x,b.y);p.rotate(Math.atan2(b.vy,b.vx))
 const k=Math.cos(28*t+b.x*.1)*4
 poly(p,ink,[-27,k,0,-10,7,-5,9,0,6,7,-2,9])
 poly(p,hot,[-23,k,1,-8,7,-3,6,5,-2,7])
 poly(p,gold,[-17,-4,3,-3,5,4,-12,4,-8,0])
 oval(p,bone,1,0,4);p.restore()
}
