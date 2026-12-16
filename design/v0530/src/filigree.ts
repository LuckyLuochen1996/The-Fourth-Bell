import {canvas,glow,line,rect,poly,seed,type Pen} from './pixels'
import type {Enemy,Run} from './run'
import type {Area,Block} from './maps'
const {sin,cos,PI}=Math
function link(p:Pen,x:number,y:number,u:number,v:number,r:number){
 p.save();p.translate(x,y);p.rotate(Math.atan2(v-y,u-x))
 const l=Math.hypot(u-x,v-y)
 const c=p.createLinearGradient(0,-r,0,r)
 for(const [i,h] of ['#151225','#ffdc82','#764022','#1b6864','#103439','#0a1021'].entries())c.addColorStop(i/5,h)
 p.fillStyle=c;p.beginPath();p.moveTo(0,-r);p.lineTo(l,-r*.56);p.lineTo(l,r*.56);p.lineTo(0,r);p.fill()
 for(const a of [0,l]){
   for(const [k,col] of [[1,'#12172a'],[.85,'#e7a546'],[.65,'#502e23'],[.42,'#81fff1']] as const){
    p.fillStyle=col;p.beginPath();p.arc(a,0,(r+.4)*k,0,PI*2);p.fill()
   }
 }
 p.restore()
}
export const detail={on:true}
const sprites=new Map<string,HTMLCanvasElement>()
// Coordinates measured at 800-wide contact sheet. Retain the native texels in each part.
function cut(name:string,x:number,y:number,w:number,h:number,points?:number[],city=false){
 const im=document.getElementById(city?'town':'cast') as HTMLImageElement
 const k=im.naturalWidth/800,p=canvas(Math.ceil(w*k),Math.ceil(h*k))
 p.scale(k,k);p.translate(-x,-y)
 if(points){
  p.beginPath()
  for(let j=0;j<points.length;j+=2)p.lineTo(points[j],points[j+1])
  p.closePath();p.clip()
 }
 if(!city&&!['lamp','green','gate','stone'].includes(name))p.filter='brightness(1.24) saturate(1.12)'
 if(name==='beacon')p.filter='hue-rotate(133deg) brightness(1.35)'
 if(name==='unlit')p.filter='saturate(.46) brightness(.68)'
 p.drawImage(im,0,0,800,im.naturalHeight/k)
 sprites.set(name,p.canvas)
}
export function prepareFine(){
 if(sprites.size)return
 cut('hound',94,30,128,92,[94,75,96,56,216,30,222,78,204,105,148,103,131,114,95,122])
 cut('head',199,42,68,82,[199,105,215,42,267,51,267,124,209,122])
 cut('brush',4,59,119,71,[4,59,123,59,100,92,74,130,4,130])
 cut('hind',48,85,103,69,[48,154,50,126,94,103,143,85,151,106,92,136,86,154])
 cut('front',155,95,66,61,[155,95,196,97,187,109,199,126,220,140,221,156,193,156,177,127,155,113])
 cut('eye',344,4,118,127,[344,4,462,4,455,90,429,116,402,131,370,111,348,96])
 cut('fin',274,57,84,55,[274,57,356,57,345,78,358,104,274,112])
 cut('drop',388,121,29,53)
 cut('drop2',352,104,24,41)
 cut('boiler',580,0,161,148,[580,0,728,0,741,67,724,123,697,144,621,148,614,111,580,90])
 cut('fist',562,51,71,96,[562,51,633,51,609,111,619,147,562,147])
 cut('foot',597,129,66,42)
 cut('bird',89,181,102,174,[89,181,191,181,170,225,178,253,160,287,191,355,89,355,122,288,101,254,115,222])
 cut('wing',6,180,119,118,[6,180,88,180,94,219,125,261,111,298,6,298])
 cut('shell',284,255,143,58,[284,255,427,255,409,281,379,313,284,313])
 cut('bug',384,176,92,79,[384,176,476,176,476,247,444,240,416,255,426,214])
 cut('sickle',473,245,40,78,[473,252,485,245,511,262,513,323,487,323,496,282])
 cut('gate',621,179,96,174)
 cut('stone',7,416,253,60)
 cut('green',270,384,261,140)
 cut('beacon',625,356,85,135);cut('unlit',625,356,85,135)
 cut('lamp',625,356,85,169)
 const city=(id:string,x:number,y:number,w:number,h:number)=>cut(id,x,y,w,h,undefined,true)
 city('inn',22,20,268,241);city('clock',341,0,122,262);city('pump',503,14,284,248)
 city('bridge',11,333,301,181);city('pillar',344,278,113,232);city('temple',495,266,302,249)
}
export function put(p:Pen,id:string,x:number,y:number,w:number,h:number,a=0,ox=.5,oy=.5){
 const im=sprites.get(id)!
 p.save();p.translate(x,y);p.rotate(a);p.scale(w<0?-1:1,1)
 p.imageSmoothingEnabled=true
 p.drawImage(im,-Math.abs(w)*ox,-h*oy,Math.abs(w),h)
 p.restore()
}
export function denizen(p:Pen,e:Enemy,j:number,fall:number){
 if(!detail.on||e.kind==='wolf'||e.form)return false
 const t=e.clock,w=e.phase==='warn',s=e.phase==='strike',r=e.phase==='rest'
 const charge=w?Math.max(0,1-e.time/(e.kind==='owl'?(e.followUp?.55:.9):e.kind==='sentry'?.83:.57)):0
 const twitch=sin(t*5),hot=w||s
 p.save()

 if(e.kind==='hound'){
  const pain=e.response?.pose||0,u=s?Math.max(0,1-e.time/.32):0,jump=sin(u*PI),drive=s?1-jump:charge
  const pace=e.speed&&!s&&!w?1:0,Y=-15+twitch*.45+drive*4-jump*2+fall*7+j*2
  const legs=(near:boolean)=>{
   for(const d of [-1,1]){
    const k=t*15+(near?0:PI)+(d>0?0:PI)
    const x=d>0?6:-8,foot=d>0?(near?13:20):(near?-20:-13)
    const fx=foot+d*pain*4+sin(k)*pace*3+d*(jump*5-drive*3+fall*3),fy=-Math.max(0,cos(k))*5*pace-jump*4
    const y=Y+2
    // The wrist and paw land on the floor while the shoulders compress.
    const front=d>0
    const dx=front?31:-59,dy=front?47:54
    const scale=Math.hypot(fx-x,fy-y)/Math.hypot(dx,dy)
    p.save();p.translate(x,y)
    p.rotate(Math.atan2(fy-y,fx-x)-Math.atan2(dy,dx))
    p.scale(scale,scale)
    if(front)put(p,'front',-22,-10,66,61,0,0,0)
    else put(p,'hind',-78,-11,103,69,0,0,0)
    p.restore()
   }
  }
  p.save();p.globalAlpha*=.69;legs(false);p.restore()
  put(p,'brush',-9,Y-.4,24,13,.18*sin(5*t-.6)+drive*.19+.25*jump+.42*pain,.95,.34)
  put(p,'hound',-1,Y,30,22,-.08*jump+.08*j)
  legs(true)
  const x=10+2*jump-2*j-pain*3,y=Y+1+drive-pain*4
  put(p,'head',x,y,17,19,drive*.19-jump*.18+.23*fall-.46*pain,.18,.63)
  glow(p,x+9,y-1,hot?5:3,'#ff401cac')
  if(hot)glow(p,x+10,y,5,'#ff462666')
 }else if(e.kind==='eye'){
  p.translate(-j*3,-14-3*charge+fall*8)
  for(const d of [-1,1]){
   put(p,'fin',d*8,0,-d*15,11,d*(sin(t*7)*.36-charge*.67+fall),.92,.43)
   put(p,'drop2',d*7,4,4,7,.16*sin(t*6+d),.5,0)
  }
  put(p,'drop',0,6,5,9,.24*sin(t*6),.5,0)
  put(p,'eye',0,-2,23,24,-j*.2)
  glow(p,0,0,hot?12:6,hot?'#77d8ff9e':'#ff36a681')
  if(w)rect(p,'#c6ffff',-1,-3,2,6)
 }else if(e.kind==='owl'){
  const beat=.6*sin(t*8)*(1-charge)-.94*charge+(r?Math.max(0,e.time-1.33)*3:0)+1.2*fall
  p.translate(0,-18+sin(t*8)*1.4+fall*6)
  for(const d of [-1,1]){
   put(p,'wing',d*4,-3,-d*32,27,beat*d,.94,.61)
   if(hot)glow(p,d*(6+21*cos(beat)),21*sin(beat)-4,9,'#ff74107c')
  }
  put(p,'bird',0,0,26,41,-.15*j)
  glow(p,0,-5,7+8*charge,'#ff974c90')
 }else if(e.kind==='sentry'){
  const pace=e.speed?sin(t*13):0,open=s?1:charge
  for(const d of [-1,1])put(p,'foot',d*9+pace*3,1-Math.max(0,pace*d)*4,-d*15,10,0,.5,1)
  const y=-20+twitch*.6+fall*8+j*2-(e.attack===3?-2:4)*open
  put(p,'boiler',0,y+1,36,34,.12*j)
  for(const d of [-1,1]){put(p,'fist',d*(13+open*2),y+6,-d*15,21,d*open*.52);link(p,d*13,y-1,d*15,y-2,2.4)}
  glow(p,8,y+6,7+open*12,'#ff7b189c')
  if(hot)glow(p,e.attack===3?13:0,e.attack===3?-16:-25,8+open*5,'#ffbd489d')
 }else if(e.kind==='mantis'){
  const leap=e.attack===0,jump=s&&leap,swipe=s&&!leap
  const y=-23+fall*10+charge*9+twitch*1.3+j*3
  for(let i=0;i<4;i++){
   const d=i%2?1:-1,x=d*(27-i*3),fx=x+sin(t*10+i)*4,fy=jump?-13:0
   link(p,-5,y,x,y-4+i,2.6)
   link(p,x,y-4+i,fx,fy-2,1.6)
  }
  put(p,'shell',0,y-2,47,21,.12*sin(t*4)+(jump?.52:0),.91,.38)
  link(p,-5,y,10,y-18,4.5)
  put(p,'bug',7-(e.response?.pose||0)*4,y-18,32,27,-.3*charge-.36*(e.response?.pose||0),.69,.69)
  for(const d of [-1,1]){
   const arc=swipe?sin(PI*(1-e.time/.18)):0
   const ang=swipe?-.88-.39*arc+d*.19:jump?-.39:charge*.95+d*.14
   const x=-(e.response?.pose||0)*5+(swipe?42+arc*5:25)+d*5,h=y-8-10*charge+5*d
   link(p,4,y-6,13+d*3,y+3+d*2,3)
   link(p,13+d*3,y+3+d*2,x,h,2.5)
   put(p,'sickle',x,h,swipe?20:15,swipe?44:29,ang,.15,.09)
   link(p,x,h,x+1,h,2.9)
  }
 }
 p.restore()
 return true
}
export function lantern(p:Pen,x:number,y:number,h=42){
 glow(p,x,y,h*.8,'#ff9e3f69')
 put(p,'lamp',x,y,h*.5,h,0,.5,.41)
}
export function door(p:Pen,x:number,y:number,h:number){
 put(p,'gate',x,y,34,h+1,0,.025,0)
}
export function borough(p:Pen,area:Area,width:number){
 const r=seed(405),tower=area==='tower',drain=area==='drain',roof=area==='roof'
 p.save()
 if(tower){
  for(const d of [-1,1]){
   put(p,'temple',320+d*323,280,274,230,0,.5,1)
   put(p,'pillar',320+d*278,288,63,136,0,.5,1)
  }
 }else{
  p.globalAlpha=drain?.67:.49
  for(let x=20;x<width+50;x+=196+72*r()){
   if(drain)put(p,'pump',x,309,274,238,0,.5,1)
   else if(roof)put(p,'bridge',x,340,275,166,0,.5,1)
   else put(p,'temple',x,310,197,134+28*r(),0,.5,1)
  }
  p.globalAlpha=.73
  for(let x=245;x<width;x+=409+104*r()){
   if(!drain)put(p,'clock',x,293,85,146+85*r(),0,.5,1)
   else put(p,'pillar',x,302,92,240,0,.5,1)
  }
  if(area==='street'){
   p.globalAlpha=1
   for(const x of [-28,1150,2170]){
    put(p,'inn',x,278,239,218,0,0,1)
    p.fillStyle='#49271e';p.font='bold 8px serif';p.textAlign='center'
    p.fillText('汐灯',x+221,174)
   }
   p.globalAlpha=.61;put(p,'bridge',545,301,256,153,0,.5,1)
  }else if(roof){
   for(let x=58;x<width;x+=657)put(p,'temple',x,247,203,166,0,.5,1)
  }
 }
 p.restore()
}
export function paving(p:Pen,blocks:Block[],area:Area){
 const random=seed(799)
 for(const b of blocks){
  const y=b.top,w=b.right-b.left,l=b.ledge
  p.save();p.beginPath();p.rect(b.left,y,w,l?44:360-y);p.clip()
  if(!l){
   rect(p,'#091829',b.left,y,w,360-y)
   const n=Math.max(1,Math.round(w/153)),dx=w/n
   for(let i=0;i<n;i++){
    const x=b.left+dx*i
    p.globalAlpha=.72
    put(p,'bridge',x-5,y-32,dx+10,128,0,0,0)
    put(p,'pillar',x-8,y+8,37,90,0,0,0)
    p.globalAlpha=1
   }
   const g=p.createLinearGradient(0,y+8,0,y+92)
   g.addColorStop(0,'#07132535');g.addColorStop(1,'#031025db');p.fillStyle=g;p.fillRect(b.left,y,w,190)
  }
  const n=Math.max(1,Math.round(w/(l?88:110))),step=w/n
  for(let j=0;j<n;j++){
   const x=b.left+j*step
   put(p,'stone',x,y,step+1,l?15:20,0,0,0)
   if(random()>.33||l){
    const h=(l?19:26)+random()*14
    p.globalAlpha=.78
    put(p,'green',x+random()*step*.38,y+(l?6:12),step*.63,h,0,0,0)
    p.globalAlpha=1
   }
  }
  rect(p,l?'#7afce1':'#ffe3af',b.left,y,w,1)
  if(l)rect(p,'#28efcd50',b.left,y+1,w,3)
  p.restore()
 }
}
export function inlay(p:Pen,g:Run){
 const a=g.area
 p.save()
 if(g.inDetour){
  p.globalAlpha=.48
  for(let x=115;x<g.map.width;x+=412){
   put(p,a==='drain'?'pump':a==='street'?'inn':'bridge',x,277,210,169,0,.5,1)
  }
 }else{
  p.globalAlpha=.88
  for(const x of [32,608]){
   put(p,'pillar',x,278,76,188,0,.5,1)
   lantern(p,x,126,42)
  }
 }
 p.restore()
 paving(p,g.map.blocks,a)
}
export function post(p:Pen,lit:boolean){
 put(p,'pillar',0,0,19,31,0,.5,1)
 for(const d of [-1,1])put(p,'green',d*7,-14,d*14,9)
 put(p,lit?'beacon':'unlit',0,-31,24,35,0,.5,.46)
}
export function portal(p:Pen,x:number,y:number){
 for(const d of [-1,1])put(p,'pillar',x+d*22,y,13,71,0,.5,1)
 put(p,'stone',x,y-69,59,12)
 put(p,'green',x-18,y-66,24,12)
 lantern(p,x+22,y-52,18)
}
export function supplies(p:Pen,x:number,y:number){
 put(p,'gate',x,y,20,16,Math.PI/2)
 rect(p,'#482b27',x-6,y-5,12,10)
 for(let i=-1;i<2;i++)rect(p,'#ffe49b',x+i*3-1,y-3,2,6)
}
