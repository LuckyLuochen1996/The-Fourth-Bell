import {sprite} from './roster'
import {lamp} from './mechanisms'
import {canvas,rect,poly,glow,line,seed,type Pen} from './pixels'
import {curtainPose,lamps,pulls,fall,pits,presses,pressY} from './theatre'
import type {Run,Enemy} from './run'
const gold='#f8bf70',dark='#110e24',wine='#841d43',ivory='#ffe4a6'
function diamond(p:Pen,x:number,y:number,r:number,c:string){
 poly(p,c,[x-r,y,x,y-r*1.5,x+r,y,x,y+r*1.5])
}
function curtain(p:Pen,x:number,y:number,w:number,h:number){
 rect(p,'#400e31',x,y,w,h)
 for(let i=0;i<w;i+=9){
   const d=4*Math.cos(i*.11)
   rect(p,wine,x+i,y,6,h+d)
   rect(p,'#b13450',x+i+1,y,2,h+d)
   rect(p,gold,x+i,y+h+d-3,7,2)
 }
}
// Hand-built proscenium, opera boxes and repeating carved masks. Static layer.
export function auditorium(width:number){
 const p=canvas(width,360),rand=seed(94)
 const bg=p.createLinearGradient(0,0,0,310)
 bg.addColorStop(0,'#100e28');bg.addColorStop(.55,'#563257');bg.addColorStop(1,'#150e29')
 p.fillStyle=bg;p.fillRect(0,0,width,360)
 for(let x=0;x<width;x+=390){
   glow(p,x+190,139,174,'#f2935e51')
   for(let k=0;k<3;k++){
     const y=97+k*66
     for(let i=0;i<10;i++){
       const j=x+18+i*36
       poly(p,'#251634',[j,y,j,y-28,j+15,y-41,j+31,y-28,j+31,y])
       rect(p,'#4c2544',j+4,y-26,3,24)
       rect(p,'#a35a55',j+6,y-2,18,2)
       if(rand()<.55){rect(p,'#ffb369',j+14,y-13,2,7);glow(p,j+15,y-12,22,'#ff7c3688')}
     }
     rect(p,'#25142e',x,y,390,13)
     rect(p,'#925051',x,y,390,2)
     for(let i=0;i<23;i++)diamond(p,x+17*i,y+7,3,'#65304b')
   }
   poly(p,'#ffe3ab12',[x+134,0,x+159,0,x+303,276,x+67,276])
   for(const s of [-1,1]){
     const a=x+195
     poly(p,'#35102d',[a,0,a+s*194,0,a+s*194,183,a+s*149,125,a+s*104,85,a+s*55,64,a,39])
     for(let j=0;j<6;j++){
       const d=j*8
       poly(p,j%2?'#641635':'#92233f',[a,0,a+s*170,0,a+s*170,126-d,a+s*113,78-d*.6,a+s*47,56-d*.7,a,32-d*.5])
     }
     for(let i=0;i<63;i++){
       const v=i/63
       rect(p,'#dd985c',a+s*v*174,33+v*62+v**4*33,3,2)
     }
   }
   curtain(p,x-21,0,45,250)
   rect(p,'#412033',x-24,192,53,10)
   rect(p,gold,x-24,195,53,2)
   diamond(p,x,197,8,'#a95c40')
   diamond(p,x+195,34,17,'#5f253f')
   diamond(p,x+195,34,12,gold)
   diamond(p,x+195,34,7,'#490f38')
   line(p,'#c88354',x+195,52,x+195,71)
   glow(p,x+195,75,31,'#ffc76599');diamond(p,x+195,75,4,ivory)
 }
 rect(p,dark,0,276,width,84)
 for(let i=0;i<width;i+=38){
   rect(p,'#56243b',i,278,37,13);rect(p,'#9a4950',i,278,36,3)
   rect(p,'#36182f',i,296,36,46);diamond(p,i+18,317,11,'#6f3545');diamond(p,i+18,317,8,dark)
   if(i%76===0){glow(p,i,288,26,'#ff9b535c');rect(p,ivory,i,286,5,3)}
 }
 rect(p,gold,0,276,width,2)
 for(const [x,w] of pits){
   rect(p,'#070619',x,276,w,84)
   for(let i=4;i<w;i+=9){
     const y=321+Math.cos(i)*12
     rect(p,'#34213f',x+i,y,6,62);rect(p,'#986756',x+i,y,6,2)
   }
   glow(p,x+w/2,352,58,'#b73a6b66')
   for(const j of [x-4,x+w])rect(p,gold,j,272,4,14)
 }
 // Backstage mirror and suspended scenery distinguish the second act.
 for(const x of [1558,1950,2730,3120]){
   const w=x===1558?73:47
   for(const [i,color] of ['#210e29','#ab6150','#401c39','#513056'].entries()){
     p.beginPath();p.ellipse(x,153,w-i*4,104-i*5,0,0,2*Math.PI);p.fillStyle=color;p.fill()
   }
   diamond(p,x,154,w*.62,'#633f64')
   poly(p,'#2a1b3c',[x-23,125,x,139,x+23,125,x+17,166,x,184,x-17,166])
   for(const side of [-1,1])poly(p,'#f8a078',[x+side*3,154,x+side*16,144,x+side*12,155])
   diamond(p,x,55,9,gold)
   line(p,'#ecbfd458',x+5,91,x-17,166)
   line(p,'#ecbfd458',x-17,166,x+4,181)
 }
 // Fly tower and stacked scenery behind the working stage.
 if(width>3200){
   rect(p,'#15152b',3200,0,width-3200,276)
   for(let x=3200;x<width;x+=156){
     rect(p,'#302137',x,0,9,276)
     for(let i=0;i<3;i++){
       const y=i*94
       line(p,'#47304a',x,y,x+156,y+94,5);line(p,'#47304a',x,y+94,x+156,y,5)
       rect(p,'#68404a',x,y,156,4)
     }
     for(let i=0;i<5;i++){
       const u=x+18+i*23,h=100+rand()*140
       line(p,'#776058',u,0,u,h)
       rect(p,'#22162b',u-6,h-55,12,55);rect(p,'#644454',u-5,h-54,4,52)
     }
     glow(p,x+76,86,84,'#48bcc537')
     diamond(p,x+76,86,6,'#72c6c5')
     poly(p,'#8ffefa0d',[x+70,90,x+82,90,x+157,276,x,276])
   }
   // Three scenery racks break up the repeated fly-tower bays.
   for(const [x,h] of [[3420,182],[4050,147],[4870,193],[5260,125]]){
     for(const side of [-1,1]){
       const u=x+side*64
       rect(p,'#181329',u-10,276-h,20,h)
       rect(p,'#64404e',u-7,276-h,3,h)
       diamond(p,u,276-h,12,'#704957')
       line(p,'#9e625b',u,276-h,x,235-h)
       poly(p,'#35213a',[x,247-h,u,285-h,u,276,x,276])
       for(let i=0;i<5;i++)rect(p,i%2?'#502439':'#45203a',x+side*(10+i*11),291-h,7,h-15)
     }
     diamond(p,x,302-h,24,'#180f25');diamond(p,x,302-h,18,'#935453')
     for(const d of [-1,1])line(p,'#2c1426',x+d*3,302-h,x+d*12,298-h,4)
   }
   for(const x of [3200,5310,5530])curtain(p,x,0,35,260)
 }else{
   rect(p,'#160e27',0,0,640,276)
   glow(p,320,150,242,'#c643677b')
   for(let i=0;i<48;i++){
     const a=i*Math.PI/24
     line(p,'#70314b',320,161,320+202*Math.cos(a),161+202*Math.sin(a),2)
   }
   for(const [r,c] of [[114,'#a86454'],[110,'#2c1534'],[96,'#c37a57'],[93,'#612442'],[78,'#25152f']] as const){
     p.fillStyle=c;p.beginPath();p.arc(320,158,r,0,Math.PI*2);p.fill()
   }
   for(let i=0;i<24;i++)diamond(p,320+103*Math.cos(i*Math.PI/12),158+103*Math.sin(i*Math.PI/12),3,gold)
   for(const d of [-1,1]){
     poly(p,'#9f4356',[320,107,320+d*57,80,320+d*43,177,320,229])
     poly(p,'#24162e',[320+d*4,154,320+d*42,136,320+d*31,160,320+d*9,168])
     line(p,gold,320+d*8,160,320+d*29,151,2)
     for(let i=0;i<13;i++)curtain(p,d<0?i*16:624-i*16,-i*15,16,247-i*2)
     poly(p,'#ffe2ab11',[320+d*205,0,320+d*232,0,320-d*51,276,320+d*175,276])
   }
   diamond(p,320,124,9,gold)
   for(let i=0;i<11;i++)diamond(p,320,161+i*6,2,'#ffbe7e')
 }
 return p.canvas
}
export function rigArt(p:Pen,g:Run,lite=false){
 const t=g.time,s=g.theatre!,cam=g.camera
 if(s.arena){
   const e=g.boss,k=e?.awake?1:e?.shift?1-e.shift/2:0
   p.save()
   rect(p,'#0b071c49',0,0,640,276)
   if(k){
     p.globalAlpha=k
     rect(p,'#101f447a',0,0,640,276)
     for(let d of [-1,1]){
       line(p,'#93f5ed',320+d*8,160,320+d*29,151,2)
       glow(p,320+d*22,155,32,'#32ffff93')
       for(let i=0;i<4;i++){
         const x=320+d*(i%2?6:1)
         line(p,'#d0fbfa99',x,102+i*24,320+d*(i%2?1:6),126+i*24,1)
       }
     }
   }
   p.restore()
   if(e&&!lite){
     const u=e.x
     poly(p,k?'#b2ffff13':'#fff6df12',[320,0,353,0,u+91,276,u-91,276])
     glow(p,u,274,76,k?'#66ffdf28':'#ffbc6635')

   }
 }else if(cam>2540){
   for(let x=3330;x<5460;x+=312){
     if(x<cam-45||x>cam+685)continue
     const a=t*.52*(x%5?1:-1)
     if(painted(g)){p.save();p.globalAlpha=.66;sprite(p,72,x,76,51,55,.16*Math.sin(a*3));p.restore();continue}
     p.save();p.translate(x,76);p.rotate(a)
     for(let i=0;i<12;i++){
       rect(p,'#735161',-3,-33,6,8)
       if(i%2===0)rect(p,'#594057',-2,-29,4,28)
       p.rotate(Math.PI/6)
     }
     p.beginPath();p.arc(0,0,26,0,2*Math.PI);p.strokeStyle='#8e625d';p.lineWidth=3;p.stroke()
     diamond(p,0,0,7,'#be8565');p.restore()
   }
 }
 for(let i=0;i<(lite?12:38);i++)rect(p,'#ffe1a561',cam+(i*73+t*6)%640,(i*53+t*9)%275,1+i%2,1)
 for(const b of g.map.blocks){
   if(!b.ledge||b.right<cam||b.left>cam+640)continue
   const w=b.right-b.left
   const hinge=s.tilt.indexOf(b)
   if(hinge===3){
     line(p,gold,b.left+16,b.top,b.left+16,b.top+29,5)
     if(painted(g))sprite(p,37,b.left+16,b.top+23,15,28);else diamond(p,b.left+16,b.top+22,8,ivory)
   }
   for(const x of hinge<0?[b.left+7,b.right-7]:hinge===0?[b.left+6]:hinge===6?[b.right-6]:[]){
     line(p,b===s.lift?'#deb477':'#967063',x,0,x,b.top,2)
     diamond(p,x,b.top-6,4,gold)
   }
   if(painted(g)){if(hinge===3||b===s.lift||b===s.ferry)sprite(p,72,b.left+w/2,b.top+9,23,23,b.left*.04+b.top*.05);continue}
   rect(p,dark,b.left,b.top,w,12)
   rect(p,b===s.lift?gold:'#7deacc',b.left,b.top,w,2)
   for(let x=b.left+4;x<b.right-6;x+=13)rect(p,'#925342',x,b.top+4,10,4)
 }
 if(s.arena){
   s.flats.forEach((b,i)=>{
     const x=b.left,y=b.top,w=b.right-x
     if(painted(g)){
       for(const d of [8,w-8])sprite(p,37,x+d,y+16,11,21,.08*Math.sin(t*3+i))
       if(g.boss?.phase==='warn'&&g.boss.attack===0&&g.boss.rotation===i)line(p,ivory,g.boss.x+g.boss.face*42,g.boss.y-65,x+w/2,y,2)
       return
     }
     rect(p,dark,x,y,w,12)
     for(let j=0;j<w-6;j+=14){
       const h=12+(j%3)*3
       poly(p,i?'#743264':'#be4554',[x+j+2,y+4,x+j+14,y+4,x+j+8,y+h])
     }
     rect(p,gold,x,y+9,w,2)
     diamond(p,x+w/2,y+8,9,dark);diamond(p,x+w/2,y+8,5,gold)
     rect(p,'#89ffed',x,y,w,3)
     const e=g.boss
     if(e?.phase==='warn'&&e.attack===0&&e.rotation===i)line(p,ivory,e.x+e.face*42,e.y-65,x+w/2,y,2)
   })
   return
 }
 presses.forEach((x,i)=>{
   if(x<cam-46||x>cam+686)return
   const y=i===1&&s.release[3]>=0?45:pressY(t,i)
   const tension=Math.max(0,Math.min(1,(86-y)/12))
   if(y>45&&tension)glow(p,x,y-29,41,'#ff562fa0')
   for(const d of [-16,16])line(p,'#9b6370',x+d,0,x+d,y-31,6)
   if(painted(g)){sprite(p,36,x,y,70,66,0,1);if(y>45&&tension)glow(p,x,y-26,24,"#ff5737cc");return}
   rect(p,dark,x-35,y-61,70,61)
   rect(p,'#74344a',x-32,y-58,64,43)
   for(let j=-2;j<=2;j++)line(p,gold,x+j*12-4,y-4,x+j*12+3,y-13,4)
   diamond(p,x,y-36,12,dark);diamond(p,x,y-36,8,y===45?'#584453':y<85?'#ff563b':gold)
   if(y!==45)for(const d of [-1,1])line(p,ivory,x+d*13,y-35,x+d*(14+tension*13),y-35,2)
 })
 pulls.forEach(({x,y},i)=>{
   if(x<cam-210||x>cam+700)return
   const at=s.release[i],f=at<0?0:i===0&&s.struck?1:fall(t-at)
   if(at<0){
     line(p,gold,x,0,x,y)
     glow(p,x,y,22,'#ff6d36c9')
     if(painted(g))sprite(p,37,x,y,17,32,.13*Math.sin(t*3));else{ diamond(p,x,y,9,dark);diamond(p,x,y,7,gold);diamond(p,x,y,4,'#ef462f') }
   }
   if(i>1)return
   if(i){
     const {bottom,descending}=curtainPose(t,at)
     if(painted(g)){
       p.save();p.beginPath();p.rect(2178,0,64,bottom);p.clip()
       const silk=p.createLinearGradient(2178,0,2242,0)
       for(let k=0;k<=16;k++)silk.addColorStop(k/16,['#440e26','#962038','#d4413c','#78152c'][k%4])
       p.fillStyle=silk;p.fillRect(2178,0,64,bottom)
       for(const d of [-30,30])line(p,gold,2210+d,0,2210+d,bottom,1.3)
       for(let k=0;k<3;k++){
         const h=bottom-29-k*8
         p.beginPath();p.moveTo(2178,h);p.quadraticCurveTo(2210,h+21,2242,h)
         p.strokeStyle=k===0?gold:'#faab5c93';p.lineWidth=k===0?2:1;p.stroke()
       }
       p.restore()
       p.save();p.beginPath();p.rect(2173,0,74,23);p.clip()
       sprite(p,38,2210,-1,72,82,0,0);p.restore()
     }
     else curtain(p,2178,bottom-259,64,259)
     rect(p,dark,2180,bottom-8,60,8)
     rect(p,descending?'#fff1bf':gold,2180,bottom-6,60,2)
     for(const d of [-26,-13,0,13,26])diamond(p,2210+d,bottom-4,3,descending?'#ff6342':'#b84842')
     if(descending)glow(p,2210,bottom-6,31,'#ff4c3877')
   }else{
     const h=80+196*f
     line(p,gold,659,0,659,h)
     if(f===1&&painted(g)){sprite(p,39,659,h,88,18,0,1);return}
     if(f===1)p.globalAlpha=.33
     if(painted(g)){sprite(p,39,659,h,92,65,0,1);p.globalAlpha=1;return}
     for(let j=0;j<3;j++){
       const w=26+j*10
       rect(p,dark,659-w,h-39+j*13,w*2,13)
       rect(p,'#b76448',661-w,h-37+j*13,w*2-4,5)
     }
     diamond(p,659,h-18,9,gold);p.globalAlpha=1
   }
 })
 for(const lampX of lamps){
 if(lampX<cam-50||lampX>cam+690)continue
 if(painted(g)){lamp(p,g,lampX,276,s.checkpoint>=lampX);continue}
 const c=s.checkpoint>=lampX?'#81ffe4':gold
 rect(p,dark,lampX-4,223,8,53)
 glow(p,lampX,224,48,c+'88');diamond(p,lampX,224,11,dark);diamond(p,lampX,224,8,c)
 rect(p,ivory,lampX-2,216,4,15)
 }
}
export function puppetArt(p:Pen,e:Enemy){
 if(e.kind==='wolf'){director(p,e);return}
 if(e.kind==='mantis'){
   const wind=e.phase==='warn',u=e.phase==='strike'?e.clock*22:wind?-1:.24
   p.save();p.translate(e.x,e.y);p.scale(e.face,1)
   if(wind){
     p.translate(-8*(1-e.time/.62),4)
     glow(p,14,-20,36,'#ff6d3180')
   }else if(e.phase==='strike'){
     for(let j=0;j<4;j++)line(p,'#7eefcb98',-44-j*5,-13-j*6,6,-13-j*6,2)
   }
   for(const d of [-1,1]){
     line(p,gold,0,-24,d*17,0,5)
     line(p,'#ffc48377',d*17,-42,d*21,-284)
   }
   poly(p,e.flash?ivory:'#239394',[-25,-42,0,-54,23,-42,15,-12,-15,-12])
   diamond(p,1,-39,13,dark);diamond(p,4,-39,7,wind?'#ff4422':ivory)
   p.translate(14,-20);p.rotate(wind?u+5*(1-e.time/.62)**3:u)
   for(let i=0;i<6;i++){
     poly(p,ivory,[0,0,8,-28,18,-22,6,-19]);p.rotate(Math.PI/3)
   }
   diamond(p,0,0,6,gold);p.restore();return
 }
 const guard=e.kind==='hound',wind=e.phase==='warn',strike=e.phase==='strike'
 const t=e.clock,low=e.phase==='rest',trim=guard?gold:'#9be4ff'
 if(!guard&&(wind||strike)){
   const {x,y}=e.target,h=strike?y:y-115*Math.min(1,Math.max(0,e.time/.21))**.7
   line(p,trim,e.x,e.y-38,x,h-31)
   line(p,gold,x,-10,x,h-26,2)
   poly(p,dark,[x-20,h-34,x+20,h-34,x+28,h-7,x,h,x-28,h-7])
   rect(p,'#94587e',x-21,h-22,42,10)
   rect(p,trim,x-24,h-10,48,3);diamond(p,x,h-16,6,ivory)
 }
 p.save();p.translate(e.x,e.y);p.scale(e.face,1)
 const bend=low?8:Math.sin(t*5)*1.5
 const cloth=e.flash?'#fff6cf':guard?'#b3444a':'#6746ae'
 for(const side of [-1,1]){
   const foot=side*(8+(guard&&e.phase==='idle'?Math.sin(t*10)*3:0))
   line(p,dark,side*4,-18,foot,-2,6);rect(p,trim,foot-3,-3,8,3)
   line(p,'#ecce936b',side*18,-280,side*12,-28+bend)
 }
 p.translate(0,bend)
 poly(p,dark,[-18,-38,16,-36,11,-23,19,-7,0,-11,-17,-4,-11,-25])
 poly(p,cloth,[-14,-35,11,-33,6,-21,12,-12,-13,-9,-6,-25])
 diamond(p,0,-24,4,trim)
 if(!guard){
   poly(p,dark,[-18,-37,-8,-57,10,-47,16,-36])
   line(p,trim,6,-27,23,wind?-54:-22,3)
   diamond(p,23,wind?-54:-22,4,gold)
 }
 poly(p,ivory,[-9,-42,12,-43,9,-30,2,-28,-7,-32])
 poly(p,dark,[-4,-39,8,-37,10,-40,8,-34,2,-35])
 rect(p,wind?'#ff361b':wine,5,-38,3,3)
 if(guard){
   const x=low?-16:wind?-9+20*e.time/.44:strike?54:16
   line(p,trim,0,-25,x,-21,5)
   p.translate(x,-20);p.rotate(low?1.1:wind?-.68:strike?.54:0)
   poly(p,dark,[-10,-22,10,-25,14,10,1,21,-10,11])
   poly(p,cloth,[-7,-20,8,-20,10,8,0,17,-7,9])
   poly(p,trim,[-5,-16,8,-18,6,4,0,12,-5,4])
   rect(p,dark,-2,-9,9,4)
   if(wind)glow(p,4,-8,21,'#ff542fc9')
 }
 p.restore()
}

import {painted} from './chapters'
export function director(p:Pen,e:Enemy,cues=false){
 const hot=e.awake,wind=e.phase==='warn',rest=e.phase==='rest',t=e.clock
 const trim=hot?'#79fff2':gold,robe=e.flash?ivory:hot?'#236680':'#aa2148'
 if((wind||e.phase==='strike')&&e.attack===1){
   const {x,y}=e.target,h=y-(wind?134*Math.min(1,e.time/.24):0)
   const lock=wind&&e.time>.51
   line(p,lock?'#b18f69':ivory,x,-10,x,h-25,lock?1:3)
   if(!lock)glow(p,x,h-18,41,'#ff803b9d')
   if(wind)line(p,lock?'#deac81':'#fff7bf',e.x+46*e.face,e.y-68,x,h-27)
   if(cues)sprite(p,36,x,h,69,50,0,1);else{poly(p,dark,[x-35,h-41,x+35,h-41,x+28,h-6,x,h,x-28,h-6])
   rect(p,trim,x-32,h-14,64,5);diamond(p,x,h-26,8,ivory)}
 }
 p.save();p.translate(e.x,e.y);p.scale(e.face,1)
 if(e.shift||hot){
   const u=1-(e.shift??0)/2
   for(const d of [-1,1]){
     const end=d*(28+u*13)
     line(p,trim,d*22,-44,end,-82-8*Math.cos(t*6),2)
     if(e.shift){
       line(p,gold,d*38,-320,end,-91-u*185)
       for(let j=0;j<8;j++)diamond(p,d*(21+j*9*u),-71+u*(j*14-56),2,ivory)
     }
     if(d===1&&e.phase==='strike'&&e.attack===2)for(let j=0;j<5;j++)
       line(p,'#75fff690',-23,-14-j*9,-122+j*14,-14-j*9,2)
   }
 }
 if(rest)p.translate(0,5)
 if(wind&&e.attack===3)p.translate(0,7*(1-e.time/.76))
 if(e.phase==='strike'&&e.attack===3){
   for(const side of [-1,1]){
     const v=Math.sin(e.time/.46*Math.PI)
     poly(p,'#89fff97a',[side*18,-40,side*(37+v*34),-56-v*22,side*24,-8])
   }
 }
 if(cues){if(!hot)for(const d of [-1,1])line(p,trim,d*38,-310,d*22,-46);p.restore();return}
 if(wind&&e.attack===2)p.rotate(-.25)
 for(const d of [-1,1]){
   if(!hot&&!e.shift)line(p,trim,d*38,-310,d*22,-46)
   line(p,dark,d*8,-29,d*17,-2,9);rect(p,trim,d*17-3,-4,11,4)
   const h=wind?(e.attack===3?-86:d>0?-68:-33):rest?-17:-40+4*Math.sin(t*4+d)
   line(p,dark,d*16,-47,d*32,-28,12);line(p,robe,d*16,-47,d*32,-28,7)
   line(p,trim,d*32,-28,d*46,h,5);diamond(p,d*46,h,6,ivory)
   for(let j=-1;j<=1;j++)line(p,ivory,d*46+j*3,h,d*49+j*5,h-11)
   if(wind)glow(p,d*46,h,26,'#ff863bbb')
   for(let i=0;i<3;i++){
     const x=d*(26+i*8)+Math.sin(t*4+i)*4
     poly(p,i%2?'#591738':robe,[d*8,-53,d*28,-56,x,-9+i*3,d*14,-23])
     line(p,trim,d*28,-56,x,-9+i*3)
   }
 }
 poly(p,dark,[-23,-54,23,-54,11,-27,23,-9,0,-16,-23,-9,-11,-27])
 poly(p,robe,[-16,-50,16,-50,0,-17]);diamond(p,0,-34,6,trim)
 for(let i=-2;i<=2;i++)diamond(p,i*9,-61-Math.abs(i)*3,7,trim)
 poly(p,ivory,[-16,-65,0,-58,18,-67,13,-47,3,-40,-11,-48])
 poly(p,dark,[-10,-56,3,-52,15,-57,10,-49,2,-47])
 rect(p,hot?'#05ffd9':'#ff352a',5,-53,6,3)
 if(hot||e.shift)glow(p,5,-53,24,'#69fff799')
 p.restore()
}

export function drawCues(p:Pen,g:Run,lite:boolean){
 for(const {kind,x,y,at} of g.theatre!.cues){
   if(kind==='dust'&&(x!==659&&x!==2210&&!presses.includes(x)))continue
   const radial=kind==='break'||kind==='rope'||kind==='lamp'
   const big=kind==='land'||kind==='drop'
   const u=(g.time-at)/(big||kind==='lamp'?.58:.39)
   if(u<0||u>1)continue
   const c=kind==='land'||kind==='lamp'?'#7bfff3':kind==='wheel'?'#a2f8db':gold
   const count=(big?20:12)/(lite?2:1)
   p.save();p.translate(x,y)
   p.globalAlpha=(1-u)**1.4
   if(!lite)glow(p,0,-6,big?76:39,c+'b6')
   if(kind==='break'||kind==='rope'){
     const n=kind==='break'?6:2
     for(let i=0;i<n;i++){
       const a=i*Math.PI*2/n+u*.75,r=(n===6?45:9)+u*35
       p.save();p.translate(Math.cos(a)*r,Math.sin(a)*r*.8+u*u*16);p.rotate(a+u*4)
       poly(p,ivory,[0,-7,5,0,-2,8,-4,1]);p.restore()
     }
   }
   if(!radial){
     const w=(big?75:28)*Math.sqrt(u)
     for(const d of [-1,1]){
       poly(p,c,[d*4,-2,d*w,-4,d*w*1.2,-14*(1-u),d*w*.64,-6])
       line(p,ivory,0,-2,d*w,-3,2)
     }
   }
   for(let i=0;i<count;i++){
     const a=2*Math.PI*i/count,r=(10+Math.sqrt(u)*(big?96:55))*(.55+(i*13%17)/32)
     const dx=radial?Math.cos(a)*r:(i%2?1:-1)*r
     const dy=radial?Math.sin(a)*r:Math.min(-2,u*(u*96-77-(i*17%44)))
     line(p,i%3?c:ivory,dx,dy,dx*.83,dy*.8,2)
   }
   p.restore()
 }
}

export function stageWave(p:Pen,b:{x:number,y:number,vx:number},t:number){
 p.save();p.translate(b.x,b.y);p.scale(Math.sign(b.vx),1)
 glow(p,0,0,19,'#ff5e3888')
 for(let i=0;i<3;i++){
   const h=4*Math.sin(t*17+i*2)
   poly(p,i?'#ff8751':'#fff6b0',[4,-5,1,5,-34,h+i*2,-10,h-3])
 }
 diamond(p,0,0,7,dark);diamond(p,0,0,5,ivory);diamond(p,0,0,3,'#ff572f')
 p.restore()
}

export function stageDoor(p:Pen,x:number,y:number,t:number){
 p.save();p.translate(x,y)
 rect(p,dark,-31,-88,62,88)
 for(const d of [-1,1]){
   curtain(p,d<0?-34:19,-94,12,92)
   line(p,gold,d*30,-89,0,-106,3)
   line(p,'#ffe294',d*17,-80,d*17,-1,2)
 }
 poly(p,'#ffd69454',[-15,-79,15,-79,15,0,-53,0])
 for(let j=0;j<16;j++)rect(p,ivory,-14+j*7%28,-(j*29+t*17)%74,1,2)
 diamond(p,0,-92,12,wine);diamond(p,0,-92,7,gold)
 glow(p,0,-32,45,'#ffc45785')
 for(let j=0;j<2;j++){
   const u=j*10-9+2*Math.sin(t*4)
   line(p,ivory,u,-41,u+8,-33,3);line(p,ivory,u+8,-33,u,-25,3)
 }
 p.restore()
}

