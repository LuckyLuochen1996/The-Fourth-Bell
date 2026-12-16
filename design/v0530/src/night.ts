import {detail,lantern} from './filigree'
import {canvas,ink,rect,line,glow,poly,seed,type Pen} from './pixels'
import type {Block,Area} from './maps'
import type {Run,Enemy} from './run'
import {deviceFrame} from './hazards'
const {cos,sin,PI}=Math,tau=PI*2
const palette={
 street:['#051529','#194967','#ef9681','#277286','#0a344a','#65fddd','#ffc392'],
 roof:['#100f3b','#5d478c','#f9a598','#414876','#17294e','#79edff','#ffbb86'],
 drain:['#041428','#073d47','#4ba29e','#11505a','#052736','#7cfbd1','#ffad5c'],
 tower:['#170d31','#76264b','#ff855d','#642548','#271a3c','#ffbd83','#ffe5a4']
}
function ring(p:Pen,x:number,y:number,r:number,c:string,w=1){
 p.beginPath();p.arc(x,y,r,0,tau);p.strokeStyle=c;p.lineWidth=w;p.stroke()
}
function fern(p:Pen,x:number,y:number,l:number,angle:number,c:string,lit:string){
 p.save();p.translate(x,y);p.rotate(angle)
 for(let j=0;j<8;j++){
  const a=j*l/8,b=(1-j/10)*l*.24,v=a*a/l*.28
  line(p,c,v,-a,v+l*.07,-a-l*.13,1.25)
  for(const s of [-1,1]){
   poly(p,c,[v,-a,v+s*b*.7,-a-b*.4,v+s*b,-a-b,v+s*b*.35,-a-b*.58])
   if(j%2===0)line(p,lit,v,-a,v+s*b,-a-b)
  }
 }
 p.restore()
}
function gear(p:Pen,x:number,y:number,r:number,a:number,c:string,b:string){
 p.save();p.translate(x,y);p.rotate(a)
 ring(p,0,0,r,c,r*.14);ring(p,0,0,r*.89,b,1);ring(p,0,0,r*.26,c,5)
 for(let i=0;i<24;i++){
  p.rotate(PI/12)
  rect(p,c,-r*.06,r*.95,r*.12,r*.18)
  if(i%3===0){rect(p,c,-r*.044,r*.28,r*.088,r*.65);rect(p,b,0,r*.3,1,r*.57)}
  else rect(p,b,0,r*.98,2,2)
 }
 p.restore()
}
export function vaultSky(area:Area){
 const w=1360,p=canvas(w),r=seed(587),[night,dusk,light,ridge,near,accent,brass]=palette[area]
 const tower=area==='tower',roof=area==='roof',drain=area==='drain'
 const g=p.createLinearGradient(0,0,0,310)
 for(const [f,c] of [[0,night],[.38,dusk],[.70,light],[1,near]] as const)g.addColorStop(f,c)
 p.fillStyle=g;p.fillRect(0,0,w,360)
 if(drain){
  for(let i=0;i<7;i++){
   const x=99+209*i
   glow(p,x,143,141,'#4cffe365')
   ring(p,x,146,72,'#0c2d40',14);ring(p,x,146,79,'#579497',2)
   gear(p,x,146,59,i,'#11374a','#558387')
   for(let j=-4;j<=4;j++)rect(p,'#0c263d',x+j*14,98,3,100)
   for(let j=0;j<4;j++){rect(p,'#0b2436',x-104+j*7,0,6,280);rect(p,'#32737c',x-104+j*7,0,1,280)}
   poly(p,'#80ffef18',[x-32,0,x+34,0,x-26,256,x-126,256])
   for(let j=0;j<17;j++)fern(p,x-92+r()*182,1,9+r()*68,PI+r()-.5,'#071f31','#266166')
  }
  return p.canvas
 }
 for(let j=0;j<940;j++){
  const x=r()*w,y=r()*149
  rect(p,'#bdf4ff8c',x,y,r()*1.5,1)
  if(j%40===0){glow(p,x,y,6,'#a1edff6a');rect(p,'#f9fff9',x-2,y,5,1);rect(p,'#f9fff9',x,y-2,1,5)}
 }
 const mx=tower?352:429,my=tower?105:97,R=tower?74:roof?45:56
 glow(p,mx,my,R*2.7,tower?'#ff5d368e':'#ffc68480')
 for(let row=-R;row<=R;row++){
  const span=Math.floor(Math.sqrt(R*R-row*row))
  rect(p,row<-20?'#fff8cc':row<10?'#ffdf9f':'#ffb77d',mx-span,my+row,span*2,1)
 }
 for(let j=0;j<260;j++){
  const a=r()*tau,d=r()*R*.85
  rect(p,'#ed965739',mx+d*cos(a),my+d*sin(a),1+r()*6,1+r()*2)
 }
 if(tower){
  const e=p.createRadialGradient(mx,my-4,3,mx,my-4,R)
  e.addColorStop(0,'#120d29');e.addColorStop(.92,'#2c1438');e.addColorStop(1,'#923141')
  p.fillStyle=e;p.beginPath();p.arc(mx,my-4,R-.5,0,tau);p.fill()
  ring(p,mx,my,R+2,'#ffcda881')
  for(let i=0;i<64;i++){
   const a=i*tau/64,d=R+3
   line(p,'#ffaa8780',mx+cos(a)*d,my+sin(a)*d,mx+cos(a)*(d+2+r()*9),my+sin(a)*(d+2+r()*9))
  }
  glow(p,mx,my+R,62,'#ffc650a0')
 }
 for(let i=0;i<44;i++){
  const x=r()*w,y=30+r()*133,c=i%2?'#ffceba17':'#1418342a'
  for(let j=0;j<52;j++){
   const u=r()*131,h=r()*sin(PI*u/131)*18
   rect(p,c,x+u,y+h,10+r()*36,1+r()*2)
  }
 }
 for(let layer=0;layer<3;layer++){
  const c=[ridge,near,'#0b1a32'][layer]
  for(let x=0;x<w;x+=2){
   const y=145+layer*37+12*sin(x*.017+layer*5)+8*sin(x*.07)+18*sin(x*.009)-r()*6
   rect(p,c,x,y,2,365-y)
   if(r()<.13)poly(p,c,[x-6,y+4,x,y-8-r()*17,x+6,y+4])
  }
  for(let x=-16;x<w;){
   const b=Math.floor(15+r()*30),h=123+46*layer+Math.floor(r()*70)
   rect(p,c,x,h,b,360-h);rect(p,'#000b2340',x,h,b*.4,360-h)
   rect(p,c,x+3,h-6,b-7,6)
   if(r()<.6){rect(p,c,x+6,h-21,1,19);rect(p,brass,x+6,h-21,2,1)}
   for(let y=h+5;y<275;y+=5)for(let k=3;k<b-3;k+=5)if(r()>.64)rect(p,r()>.42?brass+'8a':accent+'57',x+k,y,3,2)
   x+=b+r()*7
  }
  if(!layer)for(let x=24;x<w;x+=141){
   const y=93+r()*54
   if(Math.abs(x-mx)<R+26)continue
   rect(p,near,x-9,y,18,130)
   for(let k=0;k<3;k++){
    const h=y+18*k,b=14+k*5
    poly(p,near,[x-b,h+3,x-b+7,h+3,x,h-10,x+b-7,h+3,x+b,h+3,x+b-4,h+6,x-b+4,h+6])
    for(let q=-1;q<2;q++)rect(p,brass+'ae',x+q*5-1,h+8,2,5)
   }
   line(p,near,x,y-25,x,y,2);glow(p,x,y-25,9,'#ffac6097')
  }
 }
 return p.canvas
}
export function canopy(p:Pen,area:Area,w:number){
 const r=seed(324),[, , , , ,light,gold]=palette[area],tower=area==='tower',roof=area==='roof'
 for(let i=0;i<(tower?2:13);i++){
  const x=tower?(i?641:0):i*278-16,y=tower?0:12+r()*46
  p.save();p.translate(x,0);p.scale(tower&&i?-1:1,1)
  if(tower||!roof&&i%2===0){
   for(let j=0;j<8;j++){
    const d=r()*155,h=r()*y
    line(p,'#071827',-24,0,d,h,6-j*.6)
    for(let k=0;k<15;k++){
     const xx=d+r()*61-36,yy=h+r()*19
     fern(p,xx,yy,r()*28+9,1.9+r()*2,'#071c2b',area==='tower'?'#672e40':'#164250')
    }
   }
  }
  const xx=tower?61:39
  for(let j=0;j<2;j++){
   const u=xx+j*26,v=y+41+j*22
   line(p,'#0c1929',u,0,u,v)
   if(detail.on){lantern(p,u,v,38);continue}
   glow(p,u,v,29,'#ffa04365')
   rect(p,ink,u-6,v-9,13,19);rect(p,'#b84733',u-5,v-7,11,15)
   rect(p,'#ff9c44',u-4,v-6,8,13);rect(p,'#fff3a5',u-2,v-6,3,13)
   for(let k=-2;k<=2;k++)rect(p,'#7d38237f',u-5,v+3*k,11,1)
   line(p,'#f29753',u,v+10,u,v+18,1)
  }
  p.restore()
 }
 if(tower&&!detail.on)for(const x of [32,608]){
  rect(p,'#1e162a',x-7,102,14,174)
  for(let i=0;i<6;i++)rect(p,'#a45245',x-8,104+i*26,16,2)
  glow(p,x,103,37,'#ff9c5270')
  for(const s of [-1,1])poly(p,'#261a32',[x,110,x+s*21,69,x+s*13,114,x,127])
  poly(p,'#ffb361',[x-6,99,x,77,x+6,99,x,110])
 }
}
export function trim(p:Pen,area:Area,blocks:Block[]){
 const r=seed(902),c=palette[area][5]
 for(const b of blocks){
  const {left:x,right,top:y,ledge:l}=b,w=right-x
  p.save();p.beginPath();p.rect(x,y,w,l?42:90);p.clip()
  if(!l){
   for(let u=x;u<right;u+=48){
    rect(p,'#06142ab3',u,y+18,46,71)
    rect(p,'#305067',u,y+18,3,71);rect(p,'#142b44',u+4,y+18,2,71)
    for(let j=0;j<3;j++){
     rect(p,'#162f43',u+9,y+24+j*4,29,2)
     rect(p,c+'50',u+11+j*8,y+25,4,1)
    }
    for(const s of [11,24]){line(p,'#1e3a4c',u+s,y+45,u+s+12,y+60,4);line(p,'#304e5e',u+s,y+44,u+s+12,y+59)}
    if(r()>.45)fern(p,u+11,y+14,15+r()*40,2.5+r(),'#14434b','#337768')
   }
   rect(p,'#071527',x,y+12,w,3)
  }
  for(let u=x;u<right;u+=17){
   rect(p,l?'#133a46':'#29465b',u,y+1,16,4)
   rect(p,l?'#6bffc9':c+'b8',u,y,16,1)
   rect(p,l?'#288d79':'#446373',u,y+2,13,1)
   rect(p,'#ffe1a898',u+2,y+4,2,1)
   if(l&&r()>.25)fern(p,u+3,y+9,9+r()*18,PI+.36,'#125059','#47a587')
  }
  p.restore()
 }
}

export function weather(p:Pen,g:Run){
 const t=g.time,a=g.area,c=palette[a][5],x0=g.camera,side=g.inSideRoom
 const breeze=a==='tower'?58:a==='roof'?34:12
 p.save()
 if(side){
  const brass=g.inBelfry?'#ffc071':g.inVault?'#63f1ff':'#a8f4ae'
  for(let i=0;i<4;i++){
   const x=106+i*191,y=81+(i%2)*24
   gear(p,x,y,34+i%2*13,t*.16*(i%2?1:-1),'#14213771',brass+'56')
   glow(p,x,y,28,brass+'40')
   line(p,brass+'66',x,y,x,y+39)
   poly(p,brass,[x,y+33,x+2,y+38,x,y+43,x-2,y+38])
  }
 }
 for(let i=0;i<54;i++){
  const q=(i*.618+t*.13)%1,x=x0+((i*107.4+t*breeze+8*sin(t+i)-x0*.83)%690+690)%690-24
  const y=303-q*243+11*cos(i+t)
  p.globalAlpha=.64*sin(PI*q)**2
  if(i%6===0)glow(p,x,y,7,c+'aa')
  if(a==='tower'||a==='roof')line(p,i%3?c:'#ffd8ac',x,y,x+4,y-2*cos(i+t))
  else rect(p,c,x,y,1+i%2,1)
 }
 p.globalAlpha=1
 for(const b of g.map.blocks){
  if(b.right<x0||b.left>x0+640)continue
  for(let j=0;j<3;j++){
   const q=(t*.7+j*.32+b.left*.17)%1,x=b.left+((b.right-b.left)*(.2+j*.26)),y=b.top+1
   line(p,c+'86',x-q*9,y,x+q*9,y)
   if(a==='drain'&&!b.ledge)ring(p,x+sin(q*5)*2,y-21*q,2*q,c+'75')
  }
 }
 for(const [l,r,y] of g.map.spikes){
  if(r<x0||l>x0+640)continue
  const x=l+(r-l)*(.5+.47*sin(t*2))
  glow(p,x,y-3,12,'#ff685279');line(p,'#ffdd9e',x-3,y-5,x+3,y-5)
 }
 for(const d of g.map.devices??[]){
  if(d.x<x0-100||d.x>x0+740)continue
  const s=deviceFrame(d,t)
  if(!s){if(d.kind==='mud')for(let j=0;j<8;j++){
   const u=(j*.679+t*.94)%1
   ring(p,d.x+sin(j*7)*d.width*.45,d.y-4*u,2*u,'#9ce59587')
  }continue}
  const tint=d.kind==='coil'?'#beb6ff':'#ff985d'
  for(const k of [-1,1]){
   const x=d.x+k*12
   rect(p,'#111936',x-3,d.y,6,9)
   rect(p,tint,x-2,d.y+1,4,1+5*s.charge)
  }
  if(s.active&&d.kind==='coil')for(let j=0;j<6;j++){
   const v=t*8+j*PI/3
   line(p,'#dcfcff',d.x+cos(v)*s.radius,s.y+sin(v)*s.radius,d.x+cos(v+.6)*s.radius*.73,s.y+sin(v+.6)*s.radius*.73)
  }
  if(s.active&&d.kind==='vent')for(let j=0;j<9;j++){
   const u=(j*.271+t*2)%1,x=d.x+sin(7*u+j)*8
   line(p,'#fff9b4',x,d.y-s.radius*u,x+1,d.y-s.radius*u*.82)
  }
 }
 p.restore()
}
export function wakes(p:Pen,b:Run['bullets'][number],t:number){
 const c=b.hostile?b.style==='quake'?'#ffad66':b.style==='blade'?(b.wave?'#ff8969':'#85f6ff'):b.style==='ice'?'#cdb2ff':'#ffac57':'#ffeea6'
 p.save();p.translate(b.x,b.y);p.rotate(Math.atan2(b.vy,b.vx))
 const n=b.hostile?7:3
 for(let i=0;i<n;i++){
  const u=(i*.387+t*3)%1,x=-u*(b.hostile?26:13),y=sin(9*u+i*3)*u*(b.radius+2)
  p.globalAlpha*=1-u
  line(p,c,x,y,x+2,y+u)
  p.globalAlpha=1
 }
 if(b.style==='quake')for(let i=0;i<3;i++){
  const x=-6-i*6
  poly(p,c+'ad',[x,5,x-5,5,x-6,1-8*Math.abs(sin(t*16+i))])
 }
 p.restore()
}
export function moonDust(p:Pen,e:Enemy){
 if(e.kind!=='wolf'||e.hp<=0)return
 const t=e.clock,c=e.awake?'#ff875d':'#95eeff',leap=e.phase==='strike'&&e.attack===0
 p.save();p.translate(e.x,e.y);p.scale(e.face,1)
 if(e.barrier||e.shift){
  const q=e.shift?sin(PI*e.shift/2):.28
  glow(p,0,-34,70+q*42,c+'51')
  for(let j=0;j<15;j++){
   const a=t*1.6+j*tau/15,r=48+q*38+3*sin(t*5+j)
   const x=r*cos(a),y=-35+r*.69*sin(a)
   line(p,c,x,y,x+sin(a)*6,y-cos(a)*4,1.3)
  }
 }
 if(leap)for(let j=0;j<14;j++){
  const f=(t*3+j*.263)%1,x=-19-f*55,y=-28+sin(j*9)*17+f*f*10
  p.globalAlpha=.62*(1-f);line(p,c,x,y,x+f*19,y+2,1.5)
 }
 if(e.phase==='rest'&&e.time>.61||e.phase==='warn'&&e.followUp){
  const q=1-Math.min(1,Math.max(0,(e.time-.61)/.36))
  p.globalAlpha=1-q
  for(let j=0;j<16;j++){
   const x=(j%2?1:-1)*(19+q*(j*3+14)),y=-sin(q*PI)*(4+j%5*3)
   rect(p,j%3?c:'#ffdcab',x,y-2,3,2)
  }
 }
 p.restore()
}
export function lunar(p:Pen,g:Run){
 const e=g.boss
 if(g.area!=='tower'||!e)return
 const t=g.time,s=e.shift?Math.max(0,sin(PI*e.shift/2)):0
 p.save();p.translate(352-Math.floor(g.camera*.25),105)
 if(e.awake||s){
  glow(p,0,0,148+s*63,'#ff301f66')
  ring(p,0,-4,73,'#ff984dbb',2)
  for(let i=0;i<28;i++){
   const a=i*2.4+t*.31,r=71+4*sin(3*t+i)
   const u=8+8*sin(t*4+i*17)+s*37
   line(p,i%3?'#ff552977':'#ffd38599',cos(a)*r,sin(a)*r-4,cos(a+.09)*(r+u),sin(a+.09)*(r+u)-4,1+i%2)
  }
 }
 for(let i=0;i<3;i++){
  const a=t*.24+i*tau/3
  p.beginPath();p.arc(0,0,81+i*2,a,a+.68);p.strokeStyle=e.awake?'#ffc776a8':'#ffe9c97e';p.lineWidth=1;p.stroke()
  glow(p,cos(a)*(81+i*2),sin(a)*(81+i*2),6,'#ffc28aba')
 }
 p.restore()
}
export function shimmer(p:Pen,g:Run){
 const a=g.player,t=g.time
 if(a.ward>=0){
  const f=a.ward/36
  p.save();p.translate(a.x,a.y-18);p.scale(a.face,1)
  p.globalAlpha=Math.min(1,(1-f)*5)
  for(let j=0;j<5;j++){
   const y=(j-2)*8,x=22-y*y*.027+sin(f*PI)*3
   poly(p,'#4edbff42',[x-5,y,x,y-6,x+3,y,x,y+5])
   line(p,j%2?'#7ffcfb':'#ffecaf',x,y-5,x+3,y)
  }
  p.restore()
 }
 for(const b of g.map.blocks){
  if(b.left>g.camera+640||b.right<g.camera)continue
  const shine=(x:number,y:number,c:string,r:number)=>{
   const h=b.top-y
   if(h<0||h>60||x<b.left-r||x>b.right+r)return
   p.save();p.beginPath();p.rect(b.left,b.top,b.right-b.left,10);p.clip()
   p.globalAlpha=(1-h/60)*.69
   for(let i=0;i<4;i++){
    const u=x+2*sin(i*3+t*16),w=r*(1-i*.21)
    line(p,c,u-w,b.top+i*2,u+w,b.top+i*2,1.3)
    p.globalAlpha*=.56
   }
   p.restore()
  }
  if(g.spell&&!g.spell.end)shine(g.spell.x,g.spell.y,g.spell.fire?'#ff7e41':'#80efff',g.spell.dragon?31:10)
  for(const s of g.shotsFX)if(!s.end)shine(s.x,s.y,s.fire?'#ff9348':'#94edff',10)
  for(const r of g.rites)if(r.age>=(r.sword?48:0))shine(r.x,r.y,r.fire?'#ff9148':'#a5edff',Math.min(52,r.r))
  if(g.area==='tower'&&g.boss?.awake)shine(g.boss.x,g.boss.y-15,'#ff744d',42)
 }
}
export function chamber(layer:HTMLCanvasElement,g:Run){
 const p=layer.getContext('2d')!,w=layer.width
 const c=g.inBelfry?'#ff9860':g.inVault?'#64edff':g.detour?.hue||'#68e8c7'
 p.save()
 for(let x=24;x<w;x+=146){
  const y=46+23*sin(x*13)
  for(let j=0;j<4;j++)line(p,'#08162c',x+j*3,0,x+j*3,y+j*2,2)
  glow(p,x,y,50,c+'50')
  poly(p,'#10132c',[x-9,y-8,x+9,y-8,x+7,y+10,x,y+17,x-8,y+9])
  if(g.inBelfry){
   poly(p,c,[x-4,y-5,x+4,y-5,x+5,y+5,x+7,y+8,x-7,y+8,x-5,y+5])
   rect(p,'#fff3ce',x-1,y+10,3,2)
  }else if(g.inVault){
   ring(p,x,y,6,c,2);line(p,'#faffff',x,y-4,x,y+4,2)
  }else{
   poly(p,c,[x,y-7,x+5,y+1,x,y+10,x-5,y+1])
   rect(p,'#fffcd9',x-1,y-3,2,7)
  }
  fern(p,x-5,0,31,3.4,'#114550','#37988a')
 }
 trim(p,g.area,g.map.blocks)
 p.restore()
}
