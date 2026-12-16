import {sprite} from './roster'
import {lamp,gem,broken} from './mechanisms'
import {canvas,rect,poly,line,glow,seed,type Pen} from './pixels'
import {flags,drafts,feathers,cliffs,stone} from './valley'
import type {Run,Enemy} from './run'
const dark='#173347',mint='#95ffbc',sun='#ffdc75'
function leaf(p:Pen,x:number,y:number,w:number,c:string){
 poly(p,c,[x-w,y+2,x-w*.76,y-w*.24,x-w*.21,y-w*.35,x-w*.1,y-w*.51,x+w*.43,y-w*.38,x+w*.62,y-w*.17,x+w,y,x+w*.65,y+w*.12,x-w*.36,y+w*.19])
}
function pine(p:Pen,x:number,y:number,h:number,c:string){
 rect(p,c,x-1,y-h,3,h)
 for(let j=1;j<5;j++){
   const v=y-h+h*j*.205
   poly(p,c,[x,v-h*.27,x-h*.064*j,v+3,x+1,v,x+h*.055*j,v+1])
 }
}
function crag(p:Pen,x:number,y:number,w:number,c:string,shade:string,edge:string){
 poly(p,c,[x-w,321,x-w*.76,y+114,x-w*.52,y+94,x-w*.44,y+36,x-w*.33,y+28,x-w*.28,y+5,x+w*.14,y-6,x+w*.33,y+16,x+w*.43,y+68,x+w*.66,y+84,x+w,321])
 poly(p,shade,[x+w*.1,y,x+w*.33,y+16,x+w*.43,y+68,x+w*.66,y+84,x+w,321,x-w*.44,321,x-w*.12,y+103,x+w*.06,y+97,x-w*.02,y+33])
 for(let i=0;i<4;i++){
   const u=x+w*(i*.14-.26)
   poly(p,edge,[u,y+6,u+w*.08,y+4,u-4,y+48+i%2*32])
 }
 for(let j=0;j<5;j++)leaf(p,x-w*.21+j*w*.12,y+2+Math.sin(j*2)*5,w*.16,edge)
}
let layers:HTMLCanvasElement[]|undefined
function backdrop(){
 const sky=canvas(640,360),far=canvas(1450,360),near=canvas(2140,360),rng=seed(415)
 const wash=sky.createLinearGradient(0,0,0,288)
 wash.addColorStop(0,'#54bde9');wash.addColorStop(.52,'#bdf1ee');wash.addColorStop(1,'#fff3c4')
 sky.fillStyle=wash;sky.fillRect(0,0,640,360)
 glow(sky,430,67,133,'#fff7badd')
 sky.fillStyle='#ffffd8';sky.beginPath();sky.arc(430,67,28,0,Math.PI*2);sky.fill()
 for(let i=0;i<13;i++){
   const x=rng()*680,y=38+rng()*88
   for(let j=0;j<6;j++)leaf(sky,x+j*18,y-rng()*13,16+rng()*33,'#ffffffb0')
   rect(sky,'#fffdec',x-29,y+6,148,3)
 }
 for(let x=-90;x<1600;x+=91){
   const y=69+rng()*87
   crag(far,x,y,109,'#a2dcd9','#81c7cf','#d5f2d5')
 }
 for(let x=-30;x<2300;x+=302){
   const y=83+rng()*64
   crag(near,x,y,132,'#629fac','#4d8196','#94c890')
   for(let i=-3;i<=3;i++)pine(near,x+i*10,y+1,14+rng()*29,'#418680')
   for(let i=0;i<4;i++){
     const u=x-33+i*4
     rect(near,i%2?'#c5fff4':'#8aebe9',u,y+9,4,308-y)
   }
   for(let i=0;i<11;i++)leaf(near,x+i*12-55,y+60+rng()*52,18,'#4f9992')
 }
 for(let i=0;i<155;i++){
   const x=i*14
   pine(near,x,294,35+65*rng(),'#367d78')
   leaf(near,x,270,27,'#6aaf78')
 }
 return [sky.canvas,far.canvas,near.canvas]
}
function flower(p:Pen,x:number,y:number,d:number){
 line(p,'#3d6661',x,y,x+d*2,y-8)
 rect(p,'#ff7742',x+d*2-2,y-10,5,4);rect(p,'#fff4a3',x+d*2,y-10,2,2)
}
function flag(p:Pen,x:number,y:number,t:number,lit:boolean){
 rect(p,dark,x-2,y-73,5,73);rect(p,'#ffd57c',x-1,y-73,1,72)
 for(let j=0;j<34;j++){
   const u=y-66+Math.sin(j*.18-t*5)*j*.11
   rect(p,lit?'#19cfa8':'#e54732',x+j,u,1,20-j*.45)
   rect(p,'#fff4bc',x+j,u,1,2)
 }
 poly(p,sun,[x-5,y-74,x,y-82,x+5,y-74,x,y-68])
 if(lit)glow(p,x,y-71,29,'#fffcc6df')
}
import {painted,vista,surface} from './chapters'
export function valleyArt(p:Pen,g:Run,lite:boolean){
 
 const cam=Math.round(g.camera),t=g.time,s=g.valley!
 if(painted(g))vista(p,g);else{
 const [sky,far,near]=layers??=backdrop();p.drawImage(sky,cam,0);p.drawImage(far,cam-Math.floor(cam*.17),0);p.drawImage(near,cam-Math.floor(cam*.34),0)
 rect(p,'#30b8bd',cam,299,640,64)}
 if(!lite){
   for(let x=-30;x<2300;x+=302){
     const u=x-Math.floor(cam*.34)+cam-31
     if(u<cam-20||u>cam+660)continue
     for(let j=0;j<14;j++){
       const y=160+(j*31+t*84)%92
       if(y<215)rect(p,'#dffff372',u+j%11,y,1,4+j%9)
     }
   }
 }
 for(let j=0;j<37;j++)rect(p,'#baffef',cam+(j*97+t*28)%640,305+j*31%52,16+j%17,2)
 if(!lite){
   for(let i=0;i<24;i++){
     const x=cam+(i*91+t*(18+i%7)+cam*.12)%650
     const y=95+(i*83+t*14)%175+Math.sin(t*3+i)*9
     line(p,i%2?'#fff6abbd':'#caffc696',x,y,x+Math.cos(i+t*5)*5,y+2)
   }
   for(let j=0;j<8;j++){
     const x=cam+680-(t*15+j*75+cam*.18)%735,y=67+Math.sin(t+j)*8+j*6
     for(const d of [-1,1])line(p,'#385872',x,y,x+5*d,y-2+Math.sin(t*6+j)*3)
   }
   for(let i=0;i<3;i++){
     const x=cam+360+i*61
     poly(p,'#ffffd523',[x,0,x+33,0,x-119,290,x-227,290])
   }
 }
 // Stone road markers, the old viaduct and the summit pillars.
 if(!s.arena){
   for(const x of [192,1290,2830,4360]){
     if(x<cam-75||x>cam+720)continue
     rect(p,'#603e36',x,208,6,68)
     for(let i=0;i<2;i++){
       const y=215+i*18
       poly(p,dark,[x-19,y,x+26,y,x+36,y+7,x+26,y+14,x-19,y+14])
       poly(p,i?'#b76238':'#914330',[x-17,y+2,x+25,y+2,x+32,y+7,x+25,y+12,x-17,y+12])
       line(p,'#fff3b5',x-6,y+7,x+16,y+7,2)
       for(const d of [-1,1])line(p,'#fff3b5',x+12,y+7+d*4,x+18,y+7,2)
     }
   }
   if(!painted(g))for(let x=1600;x<2650;x+=138){
     if(x<cam-144||x>cam+650)continue
     const y=150+Math.sin(x*.012)*13
     rect(p,'#5b7676',x,y,25,276-y)
     rect(p,'#91a489',x+3,y,8,276-y)
     poly(p,'#607877',[x,y,x+138,y+4,x+138,y+63,x+116,y+28,x+88,y+15,x+54,y+20,x+22,y+55,x+8,y+43])
     rect(p,'#cfbb85',x-4,y-3,147,5)
     leaf(p,x+9,y-2,20,'#679959')
   }
 }
 if(s.arena||cam>3700){
   for(const x of s.arena?[45,595]:[4475,4596]){
     const y=146
     rect(p,'#5e6265',x-11,y,22,134);rect(p,'#e3b576',x-9,y,12,130)
     for(let j=0;j<6;j++)rect(p,'#a27657',x-10,y+21*j,20,3)
     rect(p,'#634148',x-15,y-6,30,12);rect(p,'#f8cb6e',x-14,y-5,28,4)
     poly(p,'#964a39',[x-9,y-6,x,y-27,x+9,y-6])
     for(let j=0;j<37;j++)rect(p,j%7?'#c0382e':'#ffcf59',x-6+j*.23+4*Math.sin(j*.17+t*4),y+j*2,12,3)
   }
 }
 for(const b of g.map.blocks){
   const x=b.left,y=b.top,w=b.right-x
   if(x>cam+640||x+w<cam||!g.surfaces.includes(b))continue
   if(b.fragile){
     if(painted(g)){broken(p,g,x,y,w,g.fractures.has(b)?t-g.fractures.get(b)!:undefined);continue}
     const loose=g.fractures.has(b)
     if(loose){
       const age=t-g.fractures.get(b)!
       for(let i=1;i<=4;i++){
         const dy=age*age*(i*51+24)
         rect(p,'#ad6740',x+7*i,y+11+dy,5,3)
       }
     }
     rect(p,dark,x,y,w,10)
     for(let j=0;j<5;j++)rect(p,loose?'#fe8051':'#d88a41',x+j*9,y,8,6)
     rect(p,'#ffdc8b',x,y,w,2)
     for(const dx of [4,39])rect(p,dark,x+dx,y+2,2,2)
     if(loose){
       const v=Math.min(1,(t-g.fractures.get(b)!)/.48)
       for(let i=0;i<5*v;i++)line(p,'#401f25',x+i*9,y+2,x+i*9+5,y+7,2)
     }
     continue
   }
   if(painted(g)){surface(p,g,b);continue}
   const h=b.ledge?16:362-y
   rect(p,dark,x,y,w,h)
   rect(p,'#825443',x+2,y+3,w-4,h-5)
   for(let i=1;i<w-4;i+=21){
     const u=x+i,v=Math.min(w-i-2,20)
     rect(p,'#bb7e52',u,y+4,v,6)
     if(!b.ledge){
       const low=31+Math.sin(u)*14
       poly(p,'#604452',[u,y+15,u+v,y+13,u+v-5,y+low,u+4,y+low+27])
       rect(p,'#d89054',u,y+13,v,3)
       if(i%5===1){
         const length=14+(i*13)%49
         line(p,'#334b38',u+6,y+9,u+4,y+length)
         for(let j=12;j<length;j+=8)leaf(p,u+3+Math.sin(j)*4,y+j,6,j%3?'#598446':'#79ad4b')
       }
       if(i%3===0){
         rect(p,'#9d6749',u,y+low+13,v,5)
         rect(p,'#603e41',u+4,y+low+19,v-4,2)
       }
       if(i%4===1)flower(p,u+4,y,1)
     }
   }
   rect(p,'#354936',x,y,w,5)
   rect(p,b.ledge?mint:'#ffdd89',x,y,w,3)
   if(!b.ledge){
     for(let j=13;j<w-16;j+=35){
       rect(p,'#a6c555',x+j,y-2,13,3)
       line(p,'#538044',x+j,y,x+j-3,y-6,2)
     }
   }else for(const u of [x+9,x+w-9])poly(p,dark,[u-5,y+13,u+8,y+13,u,y+26])
 }
 if(s.arena){
   const boss=g.boss
   if(boss){
     const size=20+19*(boss.y-124)/152
     p.fillStyle='#341b3280';p.beginPath();p.ellipse(boss.x,275,size,4,0,0,Math.PI*2);p.fill()
     if(boss.awake||boss.shift){
       const k=boss.shift?1-boss.shift/2:1
       p.save();p.globalAlpha=k
       rect(p,'#f880482a',0,0,640,276)
       glow(p,430,67,140,'#ff8426ac')
       for(const r of [34,39,52]){
         p.beginPath();p.arc(430,67,r,t+r,t+r+4.85);p.lineWidth=2;p.strokeStyle='#fff9b9';p.stroke()
       }
       p.restore()
     }
   }
   for(const x of [20,591])painted(g)?lamp(p,g,x,276,true):flag(p,x,276,t,true)
   if(g.boss?.awake)for(let i=0;i<19;i++)rect(p,'#ffffdfac',cam+640-(t*234+i*111)%680,88+i*37%177,23,1)
   return
 }
 for(const x of [710,1830,3110,3940]){
   if(x<cam-155||x>cam+644)continue
   for(const u of [x,x+136])rect(p,'#503942',u,245,5,45)
   for(let j=0;j<137;j++)rect(p,'#654237',x+j,245+Math.sin(j*Math.PI/136)*13,2,2)
 }
 for(const x of drafts){
   if(x<cam-54||x>cam+690)continue
   if(painted(g))sprite(p,41,x,284,75,33,0,1)
   for(let i=0;i<4;i++){
     const u=(t*.93+i*.25)%1
     p.beginPath()
     p.ellipse(x,273-u*158,21+u*22,4+u*6,0,t*4+i,t*4+i+Math.PI*1.28)
     p.strokeStyle='#e1fff5ae';p.lineWidth=1.5;p.stroke()
   }
   for(let j=0;j<21;j++){
     const u=(t*134+j*37)%171,y=276-u,v=x+Math.cos(j*4+u*.043)*36
     line(p,'#fbfff2d9',v,y,v+Math.cos(u*.11)*2,y-8,2)
     if(j%4===0)leaf(p,v,y,6,'#e2f866')
   }
 }
 for(const [i,x] of cliffs.entries()){
   if(x<cam-40||x>cam+680)continue
   const y=stone(t,i)
   if(y>0&&y<295){
     for(let j=0;j<5;j++){
       const u=(t*2.2+j*.21)%1
       rect(p,'#825047',x+Math.sin(j*21)*21,14+u*u*70,2+j%3,3)
     }
     if(y>43)for(let j=-1;j<=1;j++)line(p,'#ffffcdcb',x+j*7,y-14,x+j*8,y-42+6*j,2)
     if(y>=268)glow(p,x,270,41,'#ffbf76cc')
   }
   if(g.cameraY<0){
     for(const d of [-1,1])line(p,'#5c554a',x+d*21,-10,x+d*21,6,3)
     line(p,'#cfad76',x-23,-9,x+23,-9,2)
   }
   poly(p,'#4e4851',[x-34,0,x+31,0,x+25,13,x-12,22,x-27,12])
   const scatter=((t+.86*i)%3.8-3.02)/.43
   if(scatter>=0&&scatter<=1){
     for(let j=0;j<12;j++){
       const u=x+(j%2?-1:1)*scatter*(28+3*j),v=273-Math.sin(scatter*Math.PI)*(11+j%5*4)
       rect(p,j%2?'#633c37':'#d88c4a',u,v,5,4)
       rect(p,'#ffdb92',u,v,4,1)
     }
   }
   if(y<0||y>276)continue
   if(painted(g)){sprite(p,40,x,y,34,34,y*.018);continue}
   p.save();p.translate(x,y);p.rotate(y*.018)
   poly(p,dark,[-14,-7,-2,-16,13,-10,16,7,1,15,-12,10])
   poly(p,'#9b5843',[-11,-5,-3,-13,10,-8,12,4,1,11,-9,8])
   poly(p,'#ffbc73',[-11,-5,-3,-13,10,-8,-3,-4,-8,3])
   p.restore()
 }
 for(const x of flags)if(x>cam-40&&x<cam+648)painted(g)?lamp(p,g,x,276,x<=s.flag):flag(p,x,276,t,x<=s.flag)
 for(const [i,[x,y]] of feathers.entries()){
   if(s.plumes&(1<<i)||x<cam-32||x>cam+672)continue
   const v=y-21+4*Math.sin(4*t)
   if(painted(g)){gem(p,g,x,v);continue}
   glow(p,x,v,26,'#ffc030db')
   poly(p,'#733f28',[x-6,v+11,x-7,v-3,x+7,v-14,x+6,v,x-4,v+9])
   poly(p,'#ffdc38',[x-4,v+6,x-5,v-3,x+5,v-11,x+3,v,x-3,v+6])
   line(p,'#fffce2',x-8,v+12,x+4,v-7,2)
 }
}

export function valleyCreature(p:Pen,e:Enemy){
 const boss=e.kind==='wolf',wind=e.phase==='warn',rush=e.phase==='strike',t=e.clock
 const fire=e.awake?'#f56030':'#ed9539',light=e.flash?'#ffffff':wind?'#ffcc45':'#fff2bf'
 p.save();p.translate(Math.round(e.x),Math.round(e.y));p.scale(e.face,1)
 if(e.kind==='hound'){
   const low=wind?Math.min(6,Math.max(0,6-e.time*12)):0
   if(wind)for(const d of [-1,1]){
     const dust=1-(t*4+d*.23)%1
     line(p,'#ffe5a6',-12-dust*18,-3,-9-dust*16,-5,2)
   }
   if(rush)for(let i=0;i<4;i++)line(p,'#ffecadbb',-11,-5-i*4,-38-i*3,-6-i*4,2)
   for(const d of [-1,1]){
     const x=d*11
     line(p,dark,x,-15,x+Math.sin(t*8+d)*4,0,5)
   }
   p.translate(0,low)
   poly(p,dark,[-24,-24,-9,-30,13,-27,27,-16,14,-7,-14,-7])
   poly(p,e.flash?'#fff':'#b64433',[-21,-23,-10,-27,13,-23,9,-10,-11,-10])
   for(let j=0;j<3;j++)line(p,'#f8b65c',-19+6*j,-22,-15+6*j,-15,2)
   poly(p,light,[4,-24,13,-29,24,-17,18,-12,7,-15])
   poly(p,dark,[5,-23,-10,-26,-15,-42,-5,-33,12,-29])
   poly(p,dark,[6,-26,1,-39,1,-46,7,-38,16,-31])
   line(p,sun,3,-41,12,-31,2)
   line(p,sun,-11,-36,4,-27,3);rect(p,dark,14,-22,4,3)
   if(wind)glow(p,13,-21,19,'#ff5436bd')
 }else{
   if(!boss)p.scale(.53,.53)
   const dive=boss&&rush&&e.attack===0,fan=wind&&e.attack===1
   const lift=boss&&wind?1-e.time/e.windup!:0
   const tuck=dive?Math.min(1,(.56-e.time)*12,e.time*8):0
   const glide=e.phase==='rest'?Math.min(1,e.time*2):0
   const phase=t*(boss?(e.awake?10.5:8.3):12.4)
   const beat=Math.sin(phase)
   const bank=dive?.38*tuck:wind&&e.attack===0?.18*lift:0
   p.translate(0,-30)
   p.rotate(bank)
   p.translate(0,30)
   for(let j=-2;j<=2;j++){
     const tip=-43-24*tuck+3*Math.abs(j),v=-8+6*j-8*tuck+beat*3
     poly(p,dark,[-4,-33,tip,v,tip+14,v+2,-2,-14])
     line(p,j===0?light:fire,-13,-23,tip+5,v,2)
   }
   // Independent shoulder, bent elbow and lagged primary feathers.
   for(const d of [-1,1]){
     p.save();p.translate(d*9,-35)
     const sweep=fan?-.43:wind&&e.attack===2?-1.02:e.shift?-.68:beat*.46-.11+glide*.3
     const fore=d===1
     const room=d*e.face>0?640-e.x:e.x
     const wingSpan=boss&&e.x>0?Math.min(1,Math.max(.25,(room-13)/107)):1
     const height=boss?Math.min(1,Math.max(.55,(e.y-42)/119)):1
     p.scale(d*wingSpan,height)
     p.rotate(sweep*(1-tuck)+(fore?-1.96:-.28)*tuck)
     const wrist=fan?-.16:Math.sin(phase-.9)*.37-.2+tuck*(fore?-1.01:-.55)
     const reach=(fore?29:34)*(1-.27*glide)
     p.save();p.translate(reach,-13);p.rotate(wrist)
     for(let i=6;i>=0;i--){
       const v=i/6,lag=Math.sin(phase-1-v)*6*(1-tuck)
       const x=(65-v*28)*(1-.3*glide)*(1-.2*tuck)
       const y=-23+v*(fan?69:55)+lag
       const root=2+i*2
       poly(p,dark,[-12,root-10,10,root-15,x,y,x-9,y+10,6,root+9,-13,root+8])
       poly(p,i%2?fire:light,[-2,root-6,12,root-11,x-6,y+3,x-13,y+8,4,root+4])
       line(p,'#9b4d32',6,root-4,x-17,y+5)
       if(e.awake)line(p,'#ffed78',x-11,y+3,x-3,y+1,2)
     }
     poly(p,dark,[-7,-7,20,-13,36,-13,19,0,32,3,11,7,16,15,-8,12])
     line(p,sun,0,-7,24,-11,3)
     p.restore()
     poly(p,dark,[-7,-5,reach-6,-24,reach+9,-20,reach+4,-2,12,18,-6,9])
     poly(p,fire,[0,-4,reach-5,-21,reach+5,-17,reach-6,-9,18,-5,19,3,5,9])
     line(p,light,0,-3,reach-5,-21,2)
     p.restore()
     const foot=9+d*12+tuck*6
     line(p,dark,d*6,-16,foot,-3-tuck*11,5)
     for(let j=0;j<3;j++)line(p,fire,foot,-6-tuck*11,foot+j*4,-1-tuck*11,2)
   }
   poly(p,dark,[-27,-41,0,-62,25,-42,17,-15,0,-3,-18,-15])
   poly(p,fire,[-17,-32,15,-36,9,-16,0,-10])
   for(let i=-2;i<=2;i++){
     const x=i*6
     poly(p,i%2?'#a74533':sun,[x-5,-27,x+5,-28,x,-13-Math.abs(i)*2])
   }
   p.translate(2*tuck,Math.sin(phase-.6)*1.4)
   poly(p,light,[-18,-48,8,-54,22,-42,15,-27,-3,-21,-13,-33])
   poly(p,dark,[-6,-45,16,-40,18,-45,15,-34,6,-35])
   poly(p,fire,[14,-36,31,-30,26,-22,23,-28,12,-30])
   rect(p,wind?'#ff321b':'#ffb41c',10,-40,4,4)
   if(boss){
     for(let i=0;i<3;i++)poly(p,i===1?fire:sun,[-11+i*7,-49,-28+i*11,-69-i%2*9,1+i*6,-51])
     if(wind||e.shift)glow(p,12,-38,35,'#ff501dc4')
     if(e.shift)for(let i=0;i<16;i++){
       const a=i*.393+t*6
       line(p,light,62*Math.cos(a),-33+44*Math.sin(a),72*Math.cos(a+.13),-33+49*Math.sin(a+.13),3)
     }
   }
 }
 p.restore()
}

export function airEffects(p:Pen,g:Run,lite:boolean){
 const s=g.valley!,e=g.boss,t=g.time
 if(!e)return
 for(let i=1;i<s.wake.length;i++){
   const a=s.wake[i-1],b=s.wake[i],u=1-(t-a.t)/.21
   p.save();p.globalAlpha=Math.max(0,u)*.86
   for(const d of [-1,1]){
     const y=d*(8+15*u)
     line(p,e.awake?'#ff6d24':'#187590',a.x,a.y+y,b.x,b.y+y,5)
     line(p,'#fffab6',a.x,a.y+y,b.x,b.y+y,2)
   }
   p.restore()
 }
 if(e.phase==='warn'&&e.attack===1){
   const k=1-e.time/e.windup!
   for(let j=-2;j<=2;j++){
     const a=j*.54+t*.11,x=e.x+e.face*Math.cos(a)*(60-30*k),y=e.y-28+Math.sin(a)*42
     line(p,'#fffce0',x,y,x-e.face*10,y-4*j,2)
   }
 }
 const h=s.impact
 if(!h)return
 const u=(t-h.t)/.44
 if(u<0||u>=1)return
 p.save();p.translate(h.x,h.y)
 p.globalAlpha=(1-u)**1.6
 if(!lite)glow(p,0,0,63,'#ffb332ae')
 for(let i=0;i<(lite?10:24);i++){
   const a=i*2.4,r=10+Math.sqrt(u)*(45+i%5*16),x=Math.cos(a)*r
   const y=h.kind===1?Math.sin(a)*r*.6:-Math.abs(Math.sin(a))*r*.38
   line(p,i%3?'#fffec7':'#f67832',x*.62,y*.55,x,y,2)
 }
 if(h.kind!==1){
   p.beginPath();p.ellipse(0,-3,8+117*u,3+13*u,0,0,Math.PI*2)
   p.lineWidth=3;p.strokeStyle='#fff3a4';p.stroke()
 }
 p.restore()
}

export function windShot(p:Pen,b:{x:number,y:number,vx:number,vy:number,style?:string},t:number){
 p.save();p.translate(b.x,b.y);p.rotate(Math.atan2(b.vy,b.vx))
 if(b.style==='blade'){
   poly(p,'#ad361f',[-20,-16,1,-7,8,0,2,9,-19,11,-5,0])
   poly(p,'#fff594',[-16,-13,1,-5,5,0,0,7,-11,9,-2,0])
   for(let j=-1;j<=1;j++)line(p,'#fff9c9',-4,j*5,-30,j*6+Math.sin(t*24+j)*3,2)
 }else{
   poly(p,'#81272b',[-22,-7,-9,-7,7,-2,8,2,-11,7,-19,5,-10,1])
   poly(p,'#ff9a25',[-17,-5,5,-1,-7,4,-12,4,-7,1])
   line(p,'#fffbc7',-19,0,5,0,2)
   rect(p,'#fffbd0',-2,-2,5,5)
 }
 p.restore()
}

