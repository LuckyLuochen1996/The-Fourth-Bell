import {rect,glow,line as stroke,poly as shape,ink as D,gold,mint,type Pen} from './pixels'
import type {Enemy} from './run'
import {jetLength} from './specialist'
const M=Math,pi=M.PI,cos=M.cos,sin=M.sin,F=M.floor
function disk(p:Pen,c:string,x:number,y:number,w:number,h=w){for(let v=-h;v<=h;v++){let u=M.round(w*M.sqrt(1-v*v/(h*h)));rect(p,c,x-u,y+v,u*2+1,1)}}
const smooth=(v:number)=>v*v*(3-2*v)
function glider(p:Pen,stage:number,u:number,t:number){
 const air=stage===2,wind=stage===1?smooth(u):0,fold=stage===3?1-smooth(u):0
 let wing=air?M.min(1,u*6,(1-u)*9+.2):fold*.48,breath=sin(7*t)*1.4
 p.save();p.scale(.53,.53);p.translate(0,-19)
 const tail:number[][]=[]
 for(let k=0;k<21;k++){
  let v=k/20
  tail.push([-12-v*(29+Number(air)*17)+wind*34*v*v,-4-26*sin(v*2.65)*(air?.48:1)+v*(sin(t*5)*5+23*wind)])
 }
 for(let outline of [1,0])for(let k=0;k<21;k++){
   let [tx,ty]=tail[k]
   disk(p,outline?D:k>14?'#f3c278':k>10?'#5b888c':'#335373',tx,ty,M.round(3+5*sin(pi*k/20)+outline*2))
 }
 let [tx,ty]=tail[20];stroke(p,'#e9ac53',tx,ty,tx,ty+7,2)
 disk(p,D,tx,ty+10,6);disk(p,'#ffc362',tx,ty+10,4);rect(p,'#874347',tx-4,ty+10,9,2)
 for(let k=0;k<2;k++){
  let h=stage===0?sin(t*12+k*pi)*2:0
  stroke(p,D,-11+24*k,3,-15+28*k,14+h,7);rect(p,'#e5a85d',-15+28*k,15+h,8,3)
 }
 p.translate(0,M.round(5*wind+fold*5+breath))
 let tip=-14-26*wing,H=-17-28*wing
 shape(p,D,[14,4,tip,H,tip+19,H-5,21,-3])
 shape(p,'#4c9c9d',[10,-3,tip+5,H+2,tip+19,H-1,15,-6])
 disk(p,D,0,0,23,14);disk(p,'#385f78',0,-1,20,11);disk(p,'#ecd69b',5,4,14,6)
 for(let i=0;i<2;i++){
  let ex=8+13*i,ey=-31+wind*14
  shape(p,D,[ex-8,-11,ex-6-14*wind,ey-4,ex+6,-17,ex+5,-6])
  shape(p,'#78e0bf',[ex-5,-14,ex-5-11*wind,ey+2,ex+3,-14])
 }
 disk(p,D,18,-7,15,14);disk(p,'#466481',18,-7,13,11)
 shape(p,'#fff0ba',[7,-10,18,-4,31,-9,35,-4,28,2,19,3])
 rect(p,D,18,-12,11,6);rect(p,'#72ffee',22,-11,6,3);rect(p,D,31,-8,5,4)
 const a=-19-wing*22,h=-7-wing*27
 shape(p,D,[10,-6,a,h-5,a+4,5+wing*9,2,11,13,1])
 shape(p,'#16777b',[7,-5,a+3,h-1,a+7,3+wing*9,2,8,9,0])
 stroke(p,'#79ebca',a+2,h-3,8,-6,2);stroke(p,'#5eb3ae',a+7,3+wing*9,6,-4)
 rect(p,'#ff9852',10,3,5,8)
 p.restore()
}
function snail(p:Pen,stage:number,u:number,t:number,reach:number){
 const wind=stage===1?smooth(u):stage===2?1:stage===3?1-smooth(u):0
 const hot=stage===2
 p.save();p.scale(.48,.48);p.translate(0,-1)
 if(hot&&reach>24){
  const length=Math.max(0,reach/.48-48)
  glow(p,80,-14,60,'#ff522291')
  for(let k=0;k<22;k++){
    let v=(k/22+1.6*t)%1,X=48+v*length,H=F(4+10*sin(v*pi))
    disk(p,k%2?'#ff602f99':'#ffa947ba',X,-H+sin(18*v)*3,H)
    rect(p,'#ffe5a4',X,-4-k%7,7,2)
  }
 }
 for(let k=0;k<10;k++){
  let X=-42+k*9
  disk(p,D,X,-4,9,5);rect(p,'#cd885d',X,-6+sin(k+t*9),7,4)
 }
 disk(p,D,0,-15,53,12);disk(p,'#52707b',0,-15,49,9)
 for(let i=0;i<2;i++){
  let X=38+i*11,Y=-40+21*wind+sin(t*5+i)*3
  stroke(p,D,36,-13,X,Y,5);disk(p,D,X,Y,6);disk(p,'#96f7e0',X,Y,3)
 }
 disk(p,D,36,-14,15,10);rect(p,'#aa5943',41,-19,13,11);rect(p,hot?'#ffecad':'#431f32',47,-16,8,5)
 p.translate(-8,F(-35+sin(5*t)))
 disk(p,D,0,0,35);disk(p,'#994641',0,0,31);disk(p,'#422c42',0,0,26)
 for(let i=0;i<12;i++){
  const a=i*pi/6-.3,d=29+wind*9
  p.save();p.rotate(a);rect(p,D,d-4,-8,11,16);rect(p,'#be6744',d-3,-6,8,11)
  rect(p,'#f6ac67',d+2,-5,2,8);rect(p,wind>.55?'#fff792':'#f48642',d-9,-4,4,7);p.restore()
 }
 for(let k=0;k<78;k++){
  const a=k*.14+wind*.9,d=k*.274
  disk(p,k%8<2?'#ffbe68':'#e86a3e',d*cos(a),d*sin(a),3)
 }
 glow(p,0,0,44,hot?'#ffba38b5':'#ff683664')
 if(stage===3)for(let k=0;k<8;k++){
   let s=(u*1.4+k*.131)%1
   disk(p,'#cdf4ff77',sin(s*7+k)*10,-31-s*37,2+F(4*s))
 }
 p.restore()
}

export function newBody(p:Pen,e:Enemy){
 const t=e.clock,k=e.form,w=e.phase==='warn',s=e.phase==='strike',rest=e.phase==='rest'
 const stage=w?1:s?2:rest?3:0
 const span=k==='glider'?[1,.52,.68,.75]:[1,.8,.55,.9]
 const u=M.max(0,1-e.time/span[stage])
 if(k==='glider')glider(p,stage,u,t)
 else if(k==='snail')snail(p,stage,u,t,jetLength(e))
 else if(k==='lantern'){
  const flare=w?1-e.time/.72:0
  p.translate(0,-14)
  for(const d of [-1,1]){
   const y=sin(t*7)*3-10*flare
   shape(p,D,[d*7,-7,d*22,y-7,d*19,y+3,d*8,6])
   stroke(p,'#8fc5fe',d*8,-6,d*20,y-5,2)
   stroke(p,'#9463a4',d*10,0,d*17,y+1,2)
   stroke(p,gold,d*6,8,d*8+sin(t*6)*3,18,2)
  }
  disk(p,D,0,0,12,14);disk(p,'#51428c',0,0,9,11)
  for(const d of [-1,1])rect(p,gold,-9,d*10-1,19,2)
  glow(p,4,0,14+18*flare,'#67deffba')
  for(let i=-1;i<=1;i++)disk(p,w?'#ffffff':mint,7+flare*9,i*(4+6*flare),2)
  shape(p,D,[-14,-12,0,-21,14,-12]);rect(p,gold,-12,-13,24,2)
 }else{
  const step=s?8:sin(t*6)*3
  for(const d of [-1,1]){
   stroke(p,D,0,-18,d*(7+step),-4,8);rect(p,'#8295ab',d*(7+step)-4,-5,9,4)
  }
  p.translate(s?4:0,rest?6:w?3:0)
  shape(p,'#973952',[-7,-32,-25,-18+sin(t*6)*3,-12,-21,-20,-9,2,-18])
  for(let i=0;i<3;i++){
   rect(p,D,-11,-29+i*6,22,9);rect(p,'#435874',-9,-28+i*6,18,5);rect(p,'#879bb2',-9,-28+i*6,15,1)
  }
  disk(p,D,0,-34,11,10);disk(p,'#526784',0,-34,9,8)
  rect(p,D,-5,-36,16,5);rect(p,w?'#fff6b3':'#ff845c',1,-35,9,2)
  rect(p,gold,-2,-44,4,9);stroke(p,'#dd5054',-1,-44,-12,-48,4)
  p.translate(rest?-11:w?8:s?23:15,rest?-9:-20)
  if(rest)p.rotate(-1.13)
  if(w)p.rotate(-.32)
  shape(p,D,[-12,-14,0,-20,12,-14,11,9,0,19,-11,9])
  shape(p,'#b98d59',[-10,-13,0,-17,10,-13,9,8,0,16,-9,8])
  shape(p,'#283954',[-8,-11,0,-14,8,-11,7,6,0,13,-7,6])
  disk(p,'#69798b',0,-2,6);disk(p,w?'#fff09a':'#eb9656',0,-2,3)
  for(let i=0;i<(e.braced??0);i++)stroke(p,'#fff1cd',0,-3,i*5-6,-13,1)
 }
}
