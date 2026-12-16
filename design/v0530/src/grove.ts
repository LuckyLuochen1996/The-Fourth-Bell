import {canvas,glow,line,rect,poly,type Pen} from './pixels'
import {detail,paving,put} from './filigree'
import {cofferKey,zoneOf,type Site} from './expedition'
import type {Run,Enemy} from './run'
const {sin,cos,PI}=Math
const bank=new Map<string,HTMLCanvasElement>()
function slice(id:string,box:number[],mask?:number[],src='deer'){
 const im=document.getElementById(src) as HTMLImageElement,k=im.naturalWidth/(src==='loot'?800:src==='buff'?600:900)
 const [x,y,w,h]=box,p=canvas(Math.ceil(w*k),Math.ceil(h*k))
 p.scale(k,k);p.translate(-x,-y)
 if(mask){p.beginPath();for(let i=0;i<mask.length;i+=2)p.lineTo(mask[i],mask[i+1]);p.closePath();p.clip()}
 p.drawImage(im,0,0,im.naturalWidth/k,im.naturalHeight/k)
 bank.set(id,p.canvas)
}
export function groveInit(){
 if(bank.size)return
 const keys='ember vigor force mag chest open seal spring door bell deck camp guard glider saw vine'.split(' ')
 const bounds=[[1,3,197,196],[206,2,190,195],[406,1,187,198],[603,7,193,175],[5,214,190,165],[210,201,186,185],[402,201,196,193],[607,202,184,194],[0,398,201,192],[219,399,161,200],[397,458,210,103],[604,396,196,192],[0,594,197,203],[200,611,197,181],[403,600,196,199],[608,600,192,198]]
 keys.forEach((key,i)=>slice(key,bounds[i],undefined,'loot'))
 slice('helm',[0,594,184,104],[0,671,51,595,183,594,170,668,134,697,81,669,8,696],'loot')
 slice('sail',[201,612,126,98],[201,612,310,612,327,657,274,668,257,709,201,706],'loot')
 bank.set('guardBody',bank.get('guard')!)
 const buffs='gun blade eye tide moon weave counter surge vault guard slide repair street roof drain star'.split(' ')
 buffs.forEach((k,i)=>slice(k,[150*(i%4),150*(i>>2),150,150],undefined,'buff'))
 if(!document.getElementById('deer'))return
 slice('plume',[0,13,387,291],[0,13,330,13,386,140,300,190,248,193,151,302,0,302])
 slice('rump',[267,79,294,166],[275,93,474,80,559,128,525,243,399,186,287,205,277,169])
 slice('chestfur',[440,72,267,218],[445,73,672,91,704,173,661,257,618,290,564,262,508,215,447,168])
 slice('crown',[437,0,463,228],[438,2,900,0,900,224,749,227,678,171,588,112,438,88])
 slice('face',[623,89,192,154],[623,94,722,90,780,142,815,229,696,242,626,205])
 slice('rear',[155,120,285,212],[155,331,157,284,283,206,375,126,439,121,414,202,263,241,220,331])
 slice('fore',[511,189,94,145],[513,190,571,189,605,262,577,300,567,333,512,333,518,294,541,257,511,233])
 slice('far',[639,208,163,123],[641,210,800,271,802,331,747,331,648,250])
 slice('fawn',[60,415,185,92],[60,415,231,421,245,491,199,503,151,485,64,477])
 slice('doe',[185,350,110,122],[186,352,295,351,295,472,240,472,188,433])
 slice('shank',[10,452,142,83],[10,535,10,486,142,453,152,479,90,503,37,535])
 slice('knee',[188,456,108,102],[188,456,241,472,296,498,296,558,269,558,245,505,197,492])
 slice('moth',[419,347,90,167],[419,349,509,349,476,408,480,513,447,513,451,410])
 slice('wingL',[297,360,164,239],[297,360,404,360,461,414,424,589,297,599])
 slice('light',[660,337,196,184],[659,337,856,337,856,432,814,430,790,518,723,518,701,425,661,437])
 slice('hand',[648,432,71,97],[648,432,694,432,718,517,648,529])
 slice('silk',[729,500,64,99])
}
export function icon(p:Pen,k:string,x:number,y:number,w:number,h=w,a=0,u=.5,v=.5){
 const im=bank.get(k)
 if(!im)return
 p.save();p.translate(x,y);p.rotate(a);p.scale(w<0?-1:1,1)
 p.imageSmoothingEnabled=true;p.drawImage(im,-Math.abs(w)*u,-h*v,Math.abs(w),h);p.restore()
}
export function gift(p:Pen,k:string,x:number,y:number,w:number,t:number){
 const id=({life:'vigor',might:'force'} as Record<string,string>)[k]||k
 if(!detail.on||!bank.has(id))return false
 const c=id==='vigor'?'#94ff9e':id==='ember'?'#ff9c47':id==='force'?'#f793ef':'#fddc8a'
 glow(p,x,y,w*.87,c+'64');icon(p,id,x,y,w,w*.98)
 const a=t*2.4,dx=cos(a)*w*.54,dy=sin(a)*w*.44
 line(p,'#fffbc1',x+dx-2,y+dy,x+dx+2,y+dy)
 line(p,'#fffdf3',x+dx,y+dy-3,x+dx,y+dy+3)
 return true
}
export function reward(p:Pen,k:string,x:number,y:number,u:number,c:string){
 if(!detail.on)return
 p.save();p.translate(x,y)
 p.globalAlpha*=Math.min(1,(1-u)*3)
 const r=11+23*Math.sqrt(u)
 for(let i=0;i<10;i++){
  const a=i*PI/5+u*1.6,b=cos(a)*r,h=sin(a)*r*.31-4-u*15
  poly(p,i%2?c:'#fff1bc',[b-1,h,b,h-4,b+1,h,b,h+2])
 }
 gift(p,k,0,-47-18*u,17,2*u);p.restore()
}
function stag(p:Pen,e:Enemy,j:number,f:number,king:boolean){
 const t=e.clock,w=e.phase==='warn',s=e.phase==='strike',rest=e.phase==='rest'
 const u=s?Math.max(0,1-e.time/(king?.58:.32)):0
 const run=s?sin(PI*u):0,low=e.attack===1?!!e.echo:!e.echo
 const load=w?Math.max(0,1-e.time/(e.windup||.57)):0
 const release=rest?Math.max(0,(e.time-.92)/.26):0
 const echo=e.echo?Math.max(0,1-load*4):0
 const tilt=e.attack===0?load*.36+run*.19:(low?1:-1)*(load*load*.63-echo*.57)
 const shift=e.shift?sin(PI*e.shift/2):0,breath=sin(t*4)
 const c=e.awake?'#ff9b56':'#74ffe5'
 if(!king){
  const y=-15+breath*.8+load*5+f*8
  for(const d of [-1,1])for(const n of [-1,1]){
   const step=sin(t*13+n*1.57+d*1.57)*(s||e.speed?1:0)
   const x=d*7,fx=x+d*(8+run*6)+n*3+step*4,fy=-Math.max(0,step)*4-run*3
   const l=Math.hypot(fx-x,fy-y)
   icon(p,d<0?'shank':'knee',x,y,l*(d<0?1.18:.89),l*(d<0?.71:.9),-Math.atan2(fx-x,fy-y)+(d<0?-1.05:.75),d<0?.89:.1,.12)
  }
  icon(p,'fawn',-4,y,30,15,.04*breath)
  icon(p,'doe',8,y-2,18,20,.39*load+.43*run+.18*j,.28,.81)
  if(w||s)glow(p,17,y-6,10,'#ffb149a9')
  return
 }
 const drive=e.attack===0?load:0,shock=rest&&e.attack===0?Math.max(0,(e.time-.65)*3):0
 const y=-33+1.2*breath+drive*8+run*4+f*23+3*j+Math.min(1,shock)*4-5*shift
 const angle=tilt-.35*(e.response?.pose||0)+.16*j+.53*f-.34*shift
 const stride=s?sin(PI*4*u)*run:0

 if(e.shift||w||e.awake){
  const a=shift||load||.18
  p.save();p.globalAlpha*=.25+.65*a
  for(let i=0;i<15;i++){
   const q=PI+i*PI/14,R=44+10*shift,X=cos(q)*R,Y=y+sin(q)*R
   poly(p,i%3?c:'#ffe197',[X-1.3,Y,X,Y-4,X+1.3,Y,X,Y+4])
  }
  p.restore()
 }
 const leg=(front:boolean,far:boolean)=>{
  const d=front?1:-1,x=d*15,h=y+4
  const X=d*(far?32:18)+stride*d*(far?12:-11)-drive*d*5+f*9
  const Y=-(front?7:1)*(e.response?.pose||0)+(front&&!far?1.25:0)-Math.max(0,(far?stride:-stride)*d)*14-run*2
  const len=Math.hypot(X-x,Y-h)
  const rot=-Math.atan2(X-x,Y-h)
  if(front&&far)icon(p,'far',x,h,len*1.03,len*.8,rot+.9,.07,.09)
  else if(front)icon(p,'fore',x,h,len*.78,len*1.14,rot-.12,.37,.08)
  else icon(p,'rear',x,h,len*1.03,len*.83,rot-.86,.9,.09)
 }
 p.save();p.globalAlpha*=.74;leg(false,true);leg(true,true);p.restore()
 icon(p,'plume',-20,y-3,55,40,.14*sin(t*4-.8)+run*.25+drive*.16,.94,.44)
 icon(p,'rump',-9,y,51,28,.05*breath+.06*run)
 leg(false,false)
 icon(p,'chestfur',12,y+1,46,37,angle*.22)
 leg(true,false)
 const neckY=y-6+angle*11
 icon(p,'chestfur',17,neckY+5,30,27,angle*.28)
 if(s)for(let i=0;i<5;i++){
  const v=(t*4+i*.2)%1
  line(p,c+'8a',-12-21*v,y+sin(i*3)*11,-19-35*v,y+sin(i*3)*11+2)
 }
 p.save();p.translate(22,neckY);p.rotate(angle)
 icon(p,'face',0,0,34,27,0,.21,.52)
 icon(p,'crown',16,-3,80,40,.035*sin(t*5)-.09*stride,.69,.72)
 glow(p,19,4,5,c+'be')
 p.restore()
 const note=low?'#ff9960':'#8fffff'
 if(w&&e.attack){
  const h=low?-14:-67
  glow(p,0,h,8+load*20,note+'bf')
  for(let d of [-1,1])icon(p,'bell',d*(11+6*load),h,8,11,.27*sin(t*14+d))
 }
 glow(p,11,y,12+shift*25,c+'80')
 if(s||release)for(let i=0;i<12;i++){
  const k=(t*4+i*.27)%1
  line(p,'#ffe5a994',-17-k*31,-2-i%4-k*k*15,-22-k*36,-1-i%4-k*k*15)
 }
}
export function spirit(p:Pen,e:Enemy,j:number,f:number){
 if(!detail.on||!e.form)return false
 const t=e.clock,w=e.phase==='warn',s=e.phase==='strike',a=sin(t*6),b=w?Math.max(0,1-e.time/(e.windup||.8)):0
 p.save()
 if(e.form==='stag'||e.form==='bell')stag(p,e,j,f,e.form==='bell')
 else if(e.form==='ray'){
  p.translate(0,-17+a*1.7+f*7)
  let x=-5,y=3
  for(let i=1;i<=9;i++){
    const X=-5-i*3,Y=3+i+sin(t*7+i*.66)*i*.39
    line(p,'#191c37',x,y,X,Y,3.5-i*.22);line(p,'#6cdce9',x,y,X,Y,1.65-i*.12)
    x=X;y=Y
  }
  for(const d of [-1,1]){
    const swing=d*(sin(t*9)*.43-b*.7+f)
    icon(p,'sail',d*3,0,-d*27,18,swing,.92,.56)
    line(p,'#9cebf8',d*4,1,d*24,Math.sin(swing)*d*23,1)
  }
  icon(p,'light',1,-1,21,18,a*.08)
  glow(p,5,0,8+b*19,w?'#ffcb62de':'#58baff80')
 }else if(e.form==='moth'){
  p.translate(0,-17+a*1.5+f*9)
  for(const d of [-1,1])icon(p,'wingL',d*2,0,-d*23,32,d*(.54*sin(t*10)-b*.82+f),.95,.32)
  icon(p,'moth',0,-1,13,23,-j*.25)
  glow(p,0,-2,6+13*b,w?'#ffb858b2':'#88ffe283')
 }else if(e.form==='lantern'){
  p.translate(0,-19+a*1.3+7*f)
  icon(p,'silk',0,9,8,14,.32*sin(t*5),.5,0)
  for(const d of [-1,1])icon(p,'hand',d*(12+4*b),6,-d*10,14,d*(b+.2*a))
  icon(p,'light',0,-2,32,26,j*.2)
  glow(p,0,0,8+b*13,'#ff6a258f')
 }else if(e.form==='glider'){
  icon(p,'sail',-7,-15,23,18,a*.23+b*.4,.83,.6)
  icon(p,'glider',0,-14+4*b+f*6,39,32,-swing(s,b,j))
  for(const d of [-1,1])line(p,'#ffdaa4',3,-12,16+d*2,-13+d*4)
 }else if(e.form==='warden'){
  icon(p,'guardBody',0,1,40,40-b*3-f*15,0,.5,1)
  icon(p,'helm',1,-28+b*4+f*13,37,21,.09*a+.19*j)
  const r=e.phase==='rest',swing=s?1:b*.43,x=r?-10:14+swing*9,h=r?-10:-19
  p.save();p.translate(x,h);p.rotate(r?-.96:-b*.31)
  icon(p,'guard',0,0,19,28)
  for(let i=0;i<(e.braced||0);i++)line(p,'#ffd8aa',0,-1,i*4-5,-11)
  p.restore()
  if(w||s)glow(p,10,-19,13,'#ffa54b9d')
 }else{p.restore();return false}
 p.restore();return true
}
function swing(s:boolean,b:number,j:number){return s?.21:b*.22-j*.2}

export function forest(p:Pen,g:Run,t:number,cam:number){
 const j=g.journey!,z=zoneOf(j),n=j.layer,im=document.getElementById('woodland') as HTMLImageElement
 const w=im.naturalWidth/2,h=im.naturalHeight/2
 const offset=n===2?0:cam*(n===1?.31:.22)
 p.save();p.imageSmoothingEnabled=true
 for(let k=Math.floor(offset/672);k<=Math.floor((offset+643)/672);k++){
  const x=cam+672*k-offset
  p.save();p.translate(x+(k%2?672:0),0);if(k%2)p.scale(-1,1)
  p.drawImage(im,w*(n%2)+2,Math.floor(n/2)*h+2,w-4,h-4,-1,-6,674,390)
  p.restore()
 }
 const veil=p.createLinearGradient(0,0,0,335)
 veil.addColorStop(0,'#030f2240');veil.addColorStop(.46,'#030d2433');veil.addColorStop(.82,'#020c23aa');veil.addColorStop(1,'#010d22')
 p.fillStyle=veil;p.fillRect(cam-5,0,650,360)
 if(n!==2){
  for(let i=Math.floor(cam*.54/266)-1;i<cam*.54/266+3;i++){
   const x=cam+266*i-cam*.54
   p.globalAlpha=.66
   put(p,'green',x,0,163+37*sin(i*8),76+19*cos(i),0,.5,.05)
   p.globalAlpha=.86
   const y=70+cos(i*9)*35
   line(p,'#93632d',x,y-70,x,y)
   icon(p,'bell',x,y,21,29,.15*sin(t*2+i),.5,0)
  }
 }else if(g.boss?.awake||g.boss?.shift)glow(p,320,112,150,'#ff622449')
 p.globalAlpha=1
 for(let i=0;i<41;i++){
  const x=cam+((i*91+t*12-cam*.75)%680+680)%680-18,y=304-(i*139+t*8)%314+7*sin(t+i)
  p.globalAlpha=.55+.4*sin(t*2+i)
  rect(p,n===1?'#9efcff':'#ffe5a0',x,y,1+i%2,1)
  if(i%5===0)glow(p,x,y,5,'#ffda719a')
 }
 p.restore();p.translate(0,-Math.round(g.cameraY))
 if(!n)for(let x=504;x<z.width;x+=1080){
  if(x<cam-160||x>cam+810)continue
  p.save();p.globalAlpha=.65
  put(p,'temple',x,278,235,192,0,.5,1)
  p.restore()
 }
 if(!n&&z.ascent&&cam+670>z.ascent){
  for(let i=0;i<6;i++){
   const x=z.ascent+66+i*247
   if(x<cam-85||x>cam+730)continue
   p.save();p.globalAlpha=.6
   put(p,'pillar',x,282,82,493,0,.5,1)
   put(p,'green',x,-218,206,89,0,.5,0)
   icon(p,'bell',x+34,-178,38,50,.08*sin(t*3+i))
   p.restore()
  }
 }
}
export function deck(p:Pen,b:Run['map']['blocks'][number],cam:number){
 const w=b.right-b.left,y=b.top
 if(b.ledge){
  const n=Math.ceil(w/105),d=w/n
  for(let i=0;i<n;i++)icon(p,'deck',b.left+i*d,y-3,d+.5,28,0,0,0)
  rect(p,'#acffda',b.left,y,w,1)
 }else{
  const n=Math.ceil(w/160),d=w/n
  for(let i=Math.max(0,Math.floor((cam-b.left)/d));i<n&&b.left+i*d<cam+646;i++){
   const left=b.left+i*d
   paving(p,[{...b,left,right:left+d}],'street')
  }
 }
}
export function facility(p:Pen,g:Run,s:Site,t:number){
 const j=g.journey!,{kind:k,x,y,top}=s
 if(k==='pass')return false
 if(k==='coffer'){
  const open=j.spent.includes(cofferKey(s))
  glow(p,x,y-12,33,open?'#5acbff55':'#ffcd77af')
  icon(p,open?'open':'chest',x,y,37,33,0,.5,1)
 }else if(top!==undefined){
  const lift=k==='lift'
  for(const d of lift?[-17,17]:[0]){
   line(p,'#171121',x+d,top-8,x+d,y,4)
   for(let u=top-8;u<y;u+=5)line(p,lift?'#a9dcdc':'#ffca6a',x+d-1,u,x+d+1,u+3,1.7)
   icon(p,'seal',x+d,top-4,11)
  }
  if(lift){
   const h=j.ride?.s===s?g.player.y:g.liftStops.get(x)??y
   icon(p,'deck',x,h-3,47,15,0,.5,0)
   for(const d of [-17,17])icon(p,'bell',x+d,h-7,8,13)
  }
 }else if(k==='door'||k==='gate'){
  const gate=k==='gate',c=gate&&j.keys!==3?'#ff6d5a':'#71ffdc'
  icon(p,'door',x,y,gate?92:73,gate?87:70,0,.5,1)
  glow(p,x,y-26,35,c+'85')
  for(const d of [-1,1]){
   line(p,c,x,y-30,x+d*8,y-30+(gate?0:j.layer?8:-8),2)
   if(gate){
    const lit=j.keys&(d===1?2:1)
    p.save();p.globalAlpha=lit?1:.36;icon(p,'seal',x+d*12,y-60,16);p.restore()
    if(lit)glow(p,x+d*12,y-60,12,'#7bffcfaa')
   }
  }
  if(!gate)for(const d of s.id?[-6,6]:[0])icon(p,'bell',x+d,y-74,10,14)
 }else if(k==='camp'){
  const lit=j.lit.includes(x)
  if(lit)glow(p,x,y-28,46,'#70fbffb0')
  p.save();p.globalAlpha=lit?1:.78;icon(p,'camp',x,y,49,54,0,.5,1);p.restore()
  if(!lit)glow(p,x,y-28,16,'#ff8739df')
  else for(let i=0;i<7;i++)rect(p,'#fff9be',x+17*sin(i*9+t),y-(t*16+8*i)%58,1,2)
 }else{
  const seal=k==='seal',used=seal?!!(j.keys&(1<<s.id)):j.spent.includes(String(x))
  put(p,'pillar',x,y,19,seal?33:11,0,.5,1)
  if(used&&!seal)return true
  const h=y-(seal?43:21)+sin(t*3)*2
  glow(p,x,h,31,seal&&!used?'#ffab36dd':'#4cdfff96')
  icon(p,seal?'seal':'spring',x,h,27)
  if(seal&&!used)icon(p,'bell',x,h-20,12,16,.22*sin(t*4))
 }
 return true
}
