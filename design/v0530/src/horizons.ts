import {sprite} from './roster'
import {broken,foundry as shipSite,eruption} from './mechanisms'
import {painted,vista as panorama,surface} from './chapters'
import {detail} from './filigree'
import {forest,deck,facility,icon} from './grove'
import {canvas,rect as r,poly as f,glow,line as l,seed,wire,ink,gold,mint,type Pen} from './pixels'
import {zoneOf,trapPose} from './expedition'
import {heights} from './heights'
import {chamber,foundations,frail,portal,steam} from './depthArt'
import type {Run} from './run'
const cache=new Map<number,HTMLCanvasElement>()
function vista(hot:number,depth:number,plane:number){
 const key=hot*10+depth*2+plane
 if(cache.has(key))return cache.get(key)!
 const p=canvas(960,360),random=seed(key+345),deep=depth===1
 if(!plane){
   const grad=p.createLinearGradient(0,0,0,310)
   const colors=hot?(deep?['#130f26','#67304a','#f66937']:['#332242','#e5684a','#ffc467']):(deep?['#07112b','#183858','#278d97']:['#102445','#357b93','#b2e7c7'])
   colors.forEach((c,i)=>grad.addColorStop(i/2,c))
   p.fillStyle=grad;p.fillRect(0,0,960,360)
   if(!deep){
    const x=depth?320:437
    glow(p,x,112,148,hot?'#ff811cce':'#c7fff88a')
    for(let i=-52;i<=52;i+=2){
     const w=Math.floor(Math.sqrt(2704-i*i))
     r(p,hot?'#ffe6a4':'#d1ffeb',x-w,112+i,w*2,2)
    }
    for(let i=0;i<48;i++)r(p,'#ffffff24',random()*930,65+random()*115,18+random()*137,1+random()*3)
   }
 }
 const c=plane?(hot?'#29192f':'#0d2839'):(hot?'#88374d':'#205066')
 for(let i=0;i<(plane?6:28);i++){
  const x=i*(plane?160:34)+random()*27,y=(plane?110:145)+random()*90
  if(deep){
   const w=plane?15:31
   r(p,c,x,0,w,330)
   f(p,c,[x-48,0,x+w+52,0,x+w+2,y*.45,x+w*.5,y,x-12,y*.4])
   for(let j=0;j<6;j++)r(p,hot?'#ed6c4165':'#7ef4ff77',x+random()*w,random()*250,1,random()*27)
  }else if(hot){
   r(p,c,x,y,70,165);r(p,c,x+3,y-24,12,25)
   for(let k=0;k<6;k++)r(p,'#ffb1508c',x+4+k*9,y+8,5,3)
   if(plane&&i%2===0){
    l(p,c,x,y,x-55,y-98,7);l(p,c,x+13,y,x-55,y-98,3)
    l(p,c,x-55,y-98,x+69,y-67,3);l(p,c,x+1,y-34,x+69,y-67,7)
    r(p,c,x+65,y-67,2,51);r(p,c,x+53,y-17,25,19)
    for(let k=0;k<5;k++)l(p,'#905058',x+55+k*5,y-15,x+55+k*5,y,1)
    wire(p,x,y-24,x+322,y-10,42,c)
   }
  }else{
   r(p,c,x,y-30,plane?15:6,245)
   for(let a=0;a<7;a++){
    const h=y-75+a*22,w=13+a*6
    f(p,c,[x,h-35,x+w,h+15,x+6,h+9,x-w,h+21])
    for(let b=0;b<16;b++)r(p,c,x+(random()*2-1)*w,h+random()*14,5,4)
   }
  }
 }
 if(plane&&!hot){
  for(const x of [10,550,814]){
   r(p,'#081d2e',x,0,28,325)
   for(let i=0;i<240;i++)r(p,i%3?'#0a2636':'#143e46',x-125+random()*235,random()*73-16,10+random()*30,5+random()*9)
   for(let i=0;i<19;i++)r(p,'#123340',x-111+random()*236,47,2,random()*74)
   wire(p,x,38,x+285,27,57)
   for(let i=0;i<6;i++){
    const u=(i+1)/7,h=38-11*u+228*u*(1-u)
    r(p,'#b19462',x+285*u,h,1,18)
    r(p,'#e6b170',x+285*u-3,h+16,7,6)
    r(p,'#ac5044',x+285*u-1,h+22,3,12+i%3*4)
   }
  }
 }
 if(plane&&deep){
  for(let x=42;x<955;x+=184){
   if(hot){
    for(let h=87;h<223;h+=26){
     r(p,'#130f25',x-88,h,204,23);r(p,'#613345',x-88,h+2,204,14)
     r(p,'#ac5753',x-88,h+3,204,3);r(p,'#482337',x-88,h+12,204,3)
     r(p,'#24182a',x+24,h-2,12,26);r(p,'#915149',x+25,h,3,21)
    }
    r(p,'#170f21',x-13,0,26,305);r(p,'#543142',x-9,0,18,305)
    for(let h=15;h<300;h+=46){
     r(p,'#180e1e',x-15,h,30,8);r(p,'#996055',x-10,h+1,4,3)
    }
    glow(p,x+66,170,90,'#ff4b238a')
    for(let i=0;i<3;i++)r(p,'#fe8949',x+53+i*11,153,6,33)
   }else{
    const y=202+random()*60
    for(let i=0;i<15;i++){
     const u=x-45+random()*100,h=11+random()*67
     f(p,'#135663',[u-11,y,u-4,y-h,u+11,y-6])
     f(p,'#43beb2',[u-8,y-12,u-4,y-h,u+2,y-15])
     l(p,'#9cf7d4',u-4,y-h,u-6,y-h+14)
    }
    glow(p,x,y-25,80,'#52ffd45e')
    f(p,'#102d42',[x-98,y+6,x+56,y-14,x+135,y+60,x-58,316])
    for(let i=0;i<38;i++){
     const u=x-72+random()*130
     r(p,i%2?'#1f5360':'#2f816e',u,y+random()*18-11,15,4)
    }
    for(let i=0;i<4;i++)r(p,'#8de9fa55',x-15+i*5,45,1,182)
   }
  }
 }
 if(plane&&depth===2){
  for(const d of [-1,1]){
   const x=320+d*126
   r(p,ink,x-14,0,28,276);r(p,hot?'#8b4442':'#913d39',x-10,28,19,248)
   for(let i=0;i<5;i++)r(p,ink,x-15,35+i*55,30,6)
  }
  r(p,ink,115,40,410,12);r(p,'#c36547',125,52,390,5)
  if(hot){
   glow(p,320,163,160,'#ff542abb')
   for(let i=0;i<32;i++){
    const a=i*Math.PI/16
    l(p,'#402336',320+79*Math.cos(a),163+79*Math.sin(a),320+105*Math.cos(a),163+105*Math.sin(a),13)
   }
   for(let i=-52;i<=52;i+=13)r(p,'#512533',318+i,110,6,106)
  }else{
   r(p,ink,316,0,8,120)
   f(p,'#503b3e',[260,179,275,156,281,96,304,78,337,78,359,96,365,156,380,179])
   for(const y of [105,112,156,175])r(p,'#ba8047',y>120?266:280,y,y>120?108:80,3)
   glow(p,320,176,85,'#ffac485e')
  }
 }
 cache.set(key,p.canvas);return p.canvas
}
export function landscape(p:Pen,g:Run,t:number,cam:number){
 const j=g.journey!,z=zoneOf(j),hot=j.world,a=hot?'#ff9859':'#65d8ae'
 const fine=detail.on&&!j.world
 if(painted(g)){panorama(p,g);p.translate(0,-Math.round(g.cameraY))}
 else if(fine)forest(p,g,t,cam)
 else{
 if(j.layer===3)chamber(p,g,t,cam)
 else for(let k=0;k<2;k++){
  const tile=vista(hot,j.layer,k),x=cam-Math.floor(cam*(k?.52:.17))%960
  for(let u=x-960;u<=cam+645;u+=960)if(u+960>=cam-5)p.drawImage(tile,u,0)
 }
 r(p,hot?'#1c112954':'#00182e4a',cam-4,0,648,360)
 p.translate(0,-Math.round(g.cameraY))
 if(!j.layer){
  for(let x=500;x<z.width;x+=1090){
   if(x<cam-210||x>cam+840||x>=(z.ascent??Infinity))continue
   if(hot){
    const y=195
    f(p,'#26182b',[x-150,y,x+143,y,x+109,y+53,x-102,y+53])
    r(p,'#3a2231',x-74,y-39,99,39);r(p,'#24182b',x-78,y-42,108,6)
    r(p,'#26182b',x-10,y-101,5,69)
    for(let i=0;i<9;i++)r(p,'#e8915299',x-69+i*10,y-34,6,5)
    for(let i=0;i<16;i++)r(p,'#b05d4788',x-111+i*15,y+11,7,4)
    wire(p,x-101,y,x-8,y-99,13);wire(p,x-8,y-99,x+94,y,16)
    for(let i=0;i<3;i++){
      const h=y-55-i*13
      f(p,'#b44740',[x-7,h,x+14,h+3,x+27,h+Math.sin(t*3+i)*6,x+10,h+9,x-7,h+8])
    }
   }else{
    for(const d of [-1,1]){
     const u=x+d*80
     r(p,ink,u-9,97,18,176);r(p,'#763539',u-6,99,13,170)
     r(p,'#ad5742',u-5,100,3,159)
     r(p,ink,u-14,240,28,32)
     wire(p,x,155,u,119,13)
     for(let i=1;i<5;i++){
      const q=i/5,v=155-36*q+52*q*(1-q)
      r(p,'#e1c39c',x+80*d*q,v,3,11);r(p,'#b14e3e',x+80*d*q,v+11,3,12)
     }
    }
    r(p,ink,x-111,85,222,14);r(p,'#ae5243',x-105,97,210,6)
    r(p,'#722e39',x-101,120,202,7);r(p,ink,x-13,94,26,41)
    for(let i=0;i<3;i++)r(p,'#ce9357',x-6,100+i*11,12,4)
    for(let i=0;i<32;i++){
     const u=x-108+i*7
     r(p,i%2?'#1a454d':'#255858',u,83,8,4)
    }
   }
  }
 }
 if(z.ascent)heights(p,hot,z.ascent,cam,t)
 }
 if(painted(g)){
  const water=p.createLinearGradient(0,311,0,359)
  water.addColorStop(0,'#ff7e376a');water.addColorStop(.22,'#892e2cc4');water.addColorStop(1,'#230e27')
  p.fillStyle=water;p.fillRect(cam-4,312,648,50)
  for(let i=0;i<42;i++)r(p,i%2?'#ff883473':'#ffd67787',cam+(i*71+t*13)%650,313+(i*57)%41,5+i%13,1)
 }else r(p,hot?'#803047':fine?'#082939':'#155368',cam-4,312,648,50)
 for(let i=0;i<106;i++){
  const x=cam+((i*73+t*18)%660)-10
  r(p,i%3?'#ffffff31':a,x,313+i*7%42,3+i%13,1)
  if(i%2)r(p,i%5?a:gold,x+9*Math.sin(t+i),315-(i*53+t*25)%325,2,1)
 }
 const visible=(x:number)=>x>cam-95&&x<cam+735
 for(const b of z.blocks){
  const {left:x,right,top:y,ledge}=b,w=right-x
  if(right<cam||x>cam+645)continue
  if(b.fragile){if(!painted(g))frail(p,g,b);else if(g.surfaces.includes(b))broken(p,g,x,y,w,g.fractures.has(b)?t-g.fractures.get(b)!:undefined);continue}
  if(painted(g)){surface(p,g,b);continue}
  if(fine){deck(p,b,cam);continue}
  r(p,ink,x,y,w,ledge?10:95)
  for(let i=x;i<right-4;i+=16){
   if(!visible(i))continue
   const n=Math.min(15,right-i)
   r(p,hot?'#774250':'#22615a',i,y+2,n,4)
   if(!ledge)for(let k=0;k<5;k++){
    r(p,hot?'#402735':'#14293a',i,y+9+k*16,n,15)
    r(p,hot?'#66404a':'#203f4c',i,y+9+k*16,n,2)
   }
   if(hot){
    r(p,'#eda557',i+2,y+3,4,2)
    if(!ledge)l(p,ink,i,y+9,i+n,y+32,4)
   }else{
    const d=(i*37)%23
    r(p,'#267467',i,y+5,3,d)
    r(p,'#5ab687',i+3,y+5,2,d*.56)
    l(p,'#409278',i,y,i+3,y-2-d*.22)
   }
  }
  r(p,a,x,y,w,2)
 }
 for(const [x,to,y] of z.spikes)if(visible(x))for(let i=x;i<to;i+=8){
  f(p,'#ff7359',[i,y,i+4,y-13,i+8,y])
  if(fine||painted(g)){f(p,'#8e2945',[i+4,y-11,i+4,y,i+8,y]);l(p,'#ffe7ad',i+4,y-13,i+1,y-4)}
 }
 if(j.layer===3&&!fine)foundations(p,hot,cam,t)
 for(const s of z.sites){
  const {x,y,top,kind:k}=s
  if(!visible(x)&&!(k==='pass'&&hot&&x>=cam-192&&x<cam))continue
  if(painted(g)){shipSite(p,g,s,t);continue}
  if(fine&&facility(p,g,s,t))continue
  if(k==='pass'||k==='coffer'){portal(p,g,s,t);continue}
  if(top){
   const lift=k==='lift'
   for(const dx of lift?[-17,17]:[0]){
    r(p,ink,x+dx-2,top-15,5,y-top+15)
    for(let h=top-14;h<y;h+=6)r(p,lift?'#76979d':gold,x+dx-1,h,3,4)
   }
   r(p,gold,x-6,top-4,12,4)
   if(lift){
    const h=j.ride?.s===s?g.player.y:g.liftStops.get(x)??y
    r(p,ink,x-23,h-4,46,7);r(p,gold,x-21,h-3,42,3)
    for(const d of [-19,19])r(p,gold,x+d,h-18,2,15)
   }
  }else if(k==='door'||k==='gate'){
   const gate=k==='gate',c=gate&&j.keys!==3?'#ee6052':mint
   if(!gate){
    for(const dx of s.id?[-5,5]:[0]){
      r(p,ink,x+dx-4,y-80,8,11);r(p,mint,x+dx-2,y-78,4,7)
    }
   }
   r(p,ink,x-24,y-65,48,65);r(p,'#192b41',x-19,y-60,38,60)
   r(p,ink,x-32,y-70,64,9);r(p,gold,x-29,y-66,58,2)
   for(const d of [-1,1]){
    r(p,c,x+20*d,y-60,2,60)
    l(p,c,x,y-30,x+d*9,y-30+(gate?0:j.layer?9:-9),3)
    if(gate)r(p,j.keys&(d===1?2:1)?mint:c,x+8*d,y-53,5,7)
   }
   glow(p,x,y-23,38,c+'51')
  }else{
   const c=k==='seal'?(j.keys&(1<<s.id)?mint:'#ffbd48'):k==='camp'?'#ff8342':'#79d5ff'
   const h=k==='spring'?16:35
   if(k==='camp'&&j.lit.includes(x)){
    glow(p,x,y-36,66,'#ffe778a3')
    for(let i=0;i<12;i++){
     const q=i*Math.PI/6+t*.46
     r(p,mint,x-1+24*Math.cos(q),y-33+30*Math.sin(q),3,3)
    }
   }
   r(p,ink,x-4,y-h,8,h);r(p,'#78504a',x-2,y-h,3,h)
   r(p,ink,x-13,y-6,26,6)
   if(k==='camp'){
    r(p,ink,x-10,y-h-11,20,19);r(p,c,x-6,y-h-9,12,14)
    r(p,'#fff6bc',x-2,y-h-8,4,12);r(p,ink,x-14,y-h-13,28,3)
   }else if(k==='seal'||!j.spent.includes(String(x))){
    const u=y-h-5+Math.sin(t*3)*2
    f(p,c,[x-9,u,x,u-13,x+9,u,x,u+13]);f(p,ink,[x-5,u,x,u-7,x+5,u,x,u+7])
   }else continue
   glow(p,x,y-h,43,c+'98')
  }
 }
 for(const trap of z.traps){
  if(!visible(trap.x))continue
  const {x,y,high:h,wind,half:w}=trapPose(trap,g.time),c='#ff6944'
  if(painted(g)&&trap.type==='lava')sprite(p,34,x,y,2*w+9,18)
  if(trap.type==='steam'){if(painted(g))sprite(p,35,x,y,34,21);steam(p,x,y,h,wind,t);continue}
  if(trap.type==='saw'){
   r(p,ink,trap.x-68,y-5,136,4)
   if(painted(g)){l(p,gold,trap.x-67,y-4,trap.x+67,y-4);sprite(p,33,x,y-12,26,26,t*6);continue}
   if(fine){icon(p,'saw',x,y-12,25,25,t*6);continue}
   for(let i=0;i<10;i++){
    const u=t*6+i*.628
    l(p,'#ff9872',x,y-12,x+12*Math.cos(u),y-12+12*Math.sin(u),5)
   }
   r(p,ink,x-4,y-16,8,8);r(p,gold,x-2,y-14,4,4)
  }else{
   r(p,ink,x-w,y-4,w*2,5);r(p,wind?gold:c,x-w,y-3,2*w,2)
   if(wind||h)glow(p,x,y-4,h+29,'#ff572f99')
   if(wind)for(let i=0;i<6;i++)r(p,gold,x-w+i*5,y-(t*32+i*7)%19,1,3)
   if(!h)continue
   if(painted(g)&&trap.type==='lava'){eruption(p,x,y,w,h,t,3);sprite(p,34,x,y+6,w*2+8,17);continue}
   if(fine&&trap.type==='vine'){icon(p,'vine',x,y,2*w,h,0,.5,1);continue}
   if(trap.type==='piston'){
    if(painted(g)){sprite(p,32,x,y,2*w,h,0,1);continue}
    r(p,'#733845',x-8,y-h,16,h);r(p,ink,x-w,y-h,w*2,12);r(p,c,x-w,y-h,w*2,3)
    for(let i=-15;i<=15;i+=8)l(p,gold,x+i,y-h+4,x+i-4,y-h+10,3)
   }else for(let i=-10;i<=10;i+=5){
    const u=y-h+(trap.type==='lava'?Math.sin(i+t*14)*6:0)
    f(p,c,[x+i-5,y,x+i,u,x+i+6,y]);l(p,trap.type==='lava'?gold:'#ffe4ca',x+i,y-2,x+i,u,2)
   }
  }
 }
}

