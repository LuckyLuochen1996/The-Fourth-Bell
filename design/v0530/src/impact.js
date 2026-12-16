let c;
const {sin,cos,PI,abs,min,max,sqrt}=Math,TAU=2*PI
let A,B,white='#fffdec'
const clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),fract=x=>x-Math.floor(x),rand=n=>fract(sin(n*37.91+83)*7459)
const polygon=(a,f)=>{c.beginPath();for(let j=0;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);c.closePath();c.fillStyle=f;c.fill()}
function line(x,y,u,v,w,f){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
function circle(x,y,r,w,f,st=0,en=TAU){c.beginPath();c.arc(x,y,r,st,en);c.lineWidth=w;c.strokeStyle=f;c.stroke()}
function glow(x,y,r,f,a=1,h=1){
 c.save();c.translate(x,y);c.scale(1,h);c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(a)
 const q=c.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,f);q.addColorStop(.32,f+'64');q.addColorStop(1,f+'00');c.fillStyle=q;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function star(x,y,r,f){polygon([x,y-r,x+r*.13,y-r*.14,x+r*.78,y,x+r*.13,y+r*.14,x,y+r,x-r*.13,y+r*.14,x-r*.78,y,x-r*.13,y-r*.14],f)}
const gold='#ffce79'
function blade(x,y,l,w,a,color,bend=0){
 c.save();c.translate(x,y);c.rotate(a)
 for(const [size,f] of [[2.4,B+'49'],[1.35,color+'9c'],[.72,color],[.31,white]]){
 let v=size*w;c.beginPath();c.moveTo(-l,0);c.quadraticCurveTo(0,2*bend-v,l,0);c.quadraticCurveTo(0,2*bend+v,-l,0);c.fillStyle=f;c.fill()
 }
 c.restore()
}
function arc(x,y,r,a,s,f){
 c.save();c.translate(x,y);c.rotate(a);c.scale(1,s)
 for(let k=0;k<3;k++){
 c.beginPath();c.arc(0,0,r,-2.6,1.43);c.arc(0,0,r,1.43,1.43)
 for(let j=0;j<=55;j++){
 let z=j/55,u=1.43-4.03*z,d=r*(1-[.25,.14,.048][k]*sin(z*PI)**1.6)
 c.lineTo(d*cos(u),d*sin(u))}
 c.fillStyle=[B+'74',f,white][k];c.fill()
 }
 circle(0,0,r+4,.85,f,-1.49,1.58);circle(0,0,r+8,.42,white,-2.1,.35);c.restore()
}
function dial(x,y,r,t,amount){
 if(amount<=0)return
 c.save();c.translate(x,y);c.rotate(t);c.globalAlpha*=amount
 for(const d of [1,.96,.81,.58])circle(0,0,r*d,.7,d===1?gold:A)
 for(let j=0;j<60;j++){
 c.rotate(TAU/60);line(.96*r,0,(j%5?.92:.83)*r,0,j%5?.5:1.3,gold)
 if(j%5===0){let v=r*.82;line(v,0,-v*.5,v*.866,.45,A);star(r,0,4,gold)
 polygon([r*.37,0,r*.78,-3,r*.84,0,r*.78,3],A);polygon([r*.37,0,r*.78,-3,r*.76,0],white)
 line(r*.77,-6,r*.77,6,1.3,gold);line(r*.78,0,r*.91,0,2,white)}
 }
 c.restore()
}
function burst(i,j,d,last,x,y,limit){
 if(d<0||d>.72)return
 const q=1-clamp(d/.29),color=i===2&&last?gold:A
 c.save();c.translate(x,y)
 if(q>0){
 c.save();c.globalAlpha*=q**.7
 let a=[[-.13,.21,.11,-.19],[-1.33,.29,-.36,1.54],[.12,.85,-.88,.4,-.46,-.32]][i][j]
 if(i===0||i===2){
 let len=(last?244:158)*(1+.25*(1-q))
 blade(0,0,len,last?12:6,a,color)
 for(let k=1;k<7;k++)blade(0,(rand(k)-.5)*29,len*(.52+rand(k+2)*.47),.8,a+rand(k)*.1-.05,color)
 }
 if(i===1&&last)blade(0,-62,155,12,a,color)
 if(i!==2||j===0||last)arc(0,0,(last?121:86)*(1.25-.37*q),i===0?a+(j%2?PI:0):a+(j%2?1.58:-1.58),i===1?.78:.43,color)
 if(i===2&&last)blade(0,0,208,7,.32,A)
 c.restore()
 glow(0,0,last?127:78,B,q);glow(0,0,58,color,q,.45)
 c.save();c.rotate(.3+j);star(0,0,q*(last?82:44),white);c.restore()
 }
 for(let k=0;k<(last?92:45);k++){
 const n=k*7+j*36,age=d/(.22+.49*rand(n)),a=TAU*rand(n+1),r=(last?213:141)*(.19+.81*rand(n+2))*(1-(1-clamp(age))**3)
 if(age>1)continue
 const u=r*cos(a),v=r*sin(a)*.68+122*d*d,m=(1-age),f=k%3?color:gold
 if(v>limit)continue
 line(u,v,u+cos(a)*m*23,v+sin(a)*m*14,m*(.5+rand(n)*1.9),f)
 if(k%4===0)star(u,v,m*5,white)
 }
 c.restore()
}
function ice(t){
 for(let k=-4;k<=4;k++){
 let d=t-1.46-abs(k)*.031
 if(d<0||d>.66)continue
 let h=(89+rand(k)*72-abs(k)*11)*smooth((d+.02)/.12)*(1-smooth((d-.33)/.33))
 c.save();c.translate(346+k*33,277);c.rotate(k*.17)
 polygon([-19,0,-13,-h*.56,1,-h,15,-h*.44,19,0],B+'cc')
 polygon([-19,0,-13,-h*.56,1,-h,-5,-h*.27],A)
 polygon([-13,-h*.56,1,-h,15,-h*.44,0,-h*.66],white)
 polygon([-5,0,1,-h,5,-h*.39],A);c.restore()
 }
 if(t>1.46)glow(346,275,213,A,1-(t-1.46)*1.6,.14)
}
export function effect(p,g,a,fx,power){
 c=p;c.save()
 if(a){
  const t=a.f/120
  if(a.i===0){
   c.save();c.translate(a.x,a.y);c.scale(1,.23);dial(0,0,31,t*2,.9);c.restore()
   glow(a.x,a.y-1,39,'#53ffe9',.53,.23)
  }
  if(a.i===2){
   A='#ce9cff';B='#772bfe'
   const m=smooth((t-.16)/.33)*(1-smooth((t-1.52)/.21))
   if(m>.01){glow(a.center,a.y-72,117,B,m*.49);dial(a.center,a.y-72,92*m,-t*1.35,m*.79)}
  }
 }
 for(const f of fx){
  const {i,j,x,y,last,side,crit,steel}=f,d=g.time-f.start
  A=['#53ffe9','#67deff','#ce9cff'][i]|| (i===-1?'#8bfff1':'#ffbf69')
  B=['#007dce','#225afa','#772bfe'][i]|| (i===-1?'#078dc8':'#f7501e')
  if(f.part&&d<.29){
   const palette=['','#9bf0ff','#9cfddb','#ffa551','#fff2ad','#b6ffeb','#ffcd61','#84efff','#ff91dc','#ffdc86','#ff6738']
   const tone=palette[f.part],u=d/.29
   c.save();c.translate(x,y);c.globalAlpha=(1-u)*.84
   for(let k=0;k<(last?11:6);k++){
    const r=(22+rand(k+f.part)*36)*Math.sqrt(u),v=rand(k*5+f.start)*4.2-2.1
    c.save();c.translate(Math.cos(v)*side*r,Math.sin(v)*r*.74+u*u*14)
    c.rotate(v+u*4)
    if(f.part===7)circle(0,0,1.4+rand(k)*2,.85,tone)
    else if([3,9,10].includes(f.part))polygon([-1,-2,7,0,0,2,-3,0],tone)
    else if([2,5,8].includes(f.part))polygon([-5,0,0,-2,6,0,0,1],tone)
    else star(0,0,2.7,tone)
    c.restore()
   }
   c.restore()
  }
  if(i>=0){
   if(f.tier>=4&&d<.26){
    const t=d/.26
    c.save();c.translate(x,y);c.globalAlpha=(1-t)*.74
    for(let k=0;k<(f.tier>=7?7:4);k++){
     const a=k*2.4+side*t*.36,r=(last?58:32)*Math.sqrt(t)
     blade(cos(a)*r,sin(a)*r,9*(1-t)+2,1.4,a,k%2?A:white)
    }
    if(f.tier>=7&&last)for(let k=0;k<3;k++)circle(0,0,22+62*t,1.4,k?A:gold,k*2.1+t,k*2.1+t+1.25)
    c.restore()
   }
   if(i===1&&last&&fx.find(h=>h.i===1&&h.last&&h.start===f.start)===f){c.save();c.translate(x-346,f.floor-276);c.globalAlpha=.77;ice(1.46+d);c.restore()}
   if(i===2&&last&&d<.57&&fx.find(h=>h.i===2&&h.last&&h.start===f.start)===f){
    let r=48+88*(1-Math.exp(-6*d))
    c.save();c.globalAlpha=.91*(1-smooth(d/.57));arc(x,y-26,r,-.6+d*4,1,gold);arc(x,y-26,r,2.54+d*4,1,A);c.restore()
   }
   c.save();c.translate(x,y);c.scale(side*.74,.74);c.globalAlpha=(last?.78:.57)*(Math.abs(g.player.x-x)<42&&Math.abs(g.player.y-20-y)<38?.70:1)
   burst(i,j,d,last,0,0,(f.floor-y+4)/.74);c.restore()
   continue
  }
  const sword=i===-1,len=sword?.24:.146,u=d/len
  if(u>1)continue
  c.save();c.translate(x,y);c.scale(side,1);c.globalAlpha=(1-u)**.79
  const size=(sword?1:.65)*(last||crit?1.38:1)*(.7+power*.3)
  c.scale(size,size);glow(0,0,29,B,.87,.65)
  if(sword)blade(0,0,38+u*21,3.7,.45*sin(f.start*6),A)
  else blade(-9,0,27,2,.03,gold)
  c.rotate(f.start);star(0,0,15*(1-u),white);c.rotate(-f.start)
  for(let k=0;k<(steel?22:sword?14:9);k++){
   const n=k+f.start,r=(10+rand(n)*38)*(1-(1-u)**3),q=(rand(n+39)-.5)*(k%3?3.5:6.28)
   const X=r*cos(q),Y=r*sin(q)+u*u*12
   line(X,Y,X+cos(q)*(1-u)*11,Y+sin(q)*(1-u)*11,1.4-u,k%3?A:white)
  }
  c.restore()
 }
 c.restore()
}
