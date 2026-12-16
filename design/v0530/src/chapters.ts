import {localEnemy,prepareRoster} from './roster'
import {canvas,glow,line,rect,poly,type Pen} from './pixels'
import type {Run,Enemy} from './run'
import {detail,denizen} from './filigree'
type Box=[number,number,number,number]
type Limb=[number[],number,number,number,number]
type Plate={sky:number,boss:Box,unit:Box,platform:Box,size:number,color:string,parts:Limb[],unitParts:Limb[]}
const plates:Record<number,Plate>={
 10:{sky:624,boss:[12,639,618,589],unit:[716,637,511,267],platform:[636,967,610,265],size:110,color:'#ffac64',
parts:[[[218,328,335,107,444,0,618,0,618,302,333,304],277,275,-.41,.08],[[0,87,236,88,231,256,134,313,0,292],148,259,.42,.05]],unitParts:[[[142,175,270,0,511,0,389,150,202,179],178,158,-.43,.48]]},
 9:{sky:490,boss:[19,499,582,745],unit:[664,504,552,375],platform:[610,939,638,245],size:96,color:'#ffe6a4',
parts:[[[0,316,115,281,182,320,133,510,121,621,0,620],139,312,1.02,.05],[[362,210,481,196,587,321,574,610,412,607,425,467,381,355],415,246,-1.02,-.05]],unitParts:[[[0,86,137,109,164,184,141,239,0,151],147,169,.4,.45],[[369,160,552,63,551,152,409,239],391,164,-.4,-.45]]},
 8:{sky:624,boss:[24,640,602,575],unit:[650,638,588,362],platform:[625,1014,625,229],size:99,color:'#ffc5cd',parts:[[[138,130,198,0,582,0,602,171,408,283,297,306,244,286,262,238,197,222],291,281,.23,.053],[[311,312,598,202,602,485,346,385],319,316,-.26,-.055],[[0,71,196,151,225,259,122,326,0,281],139,248,-.25,.04]],unitParts:[[[0,0,169,0,201,98,140,152,0,171],172,103,.47,.45],[[322,110,344,0,588,0,588,181,394,174],359,110,-.47,-.45]]},
 7:{sky:567,boss:[0,636,644,609],unit:[687,585,535,381],platform:[647,970,607,245],size:95,color:'#74f8e9',
parts:[[[87,609,114,478,212,375,302,333,341,409,247,575,165,600],288,381,.58,.056],[[0,351,110,307,169,333,146,439,79,608,0,572],125,350,-.43,.075]],
unitParts:[[[222,185,460,73,534,87,532,298,375,220],240,181,.21,.18],[[119,213,323,245,488,373,238,381,136,289],144,230,-.3,-.15]]},
 6:{sky:572,boss:[8,591,635,622],unit:[673,591,525,334],platform:[646,952,602,275],size:92,color:'#ffe584',parts:[[[0,0,392,0,438,206,311,253,164,323,0,324],246,238,-.28,.032],[[425,311,450,208,634,173,634,475,542,438],459,334,.34,.14],[[155,618,204,459,212,355,308,354,313,472,274,620],264,389,.7,0]],unitParts:[[[277,123,287,0,523,0,472,140,320,142],300,126,-.34,.51]]},
 5:{sky:625,boss:[3,632,650,622],unit:[770,643,412,312],platform:[657,982,597,261],size:113,color:'#a1ffdf',
parts:[[[140,335,302,163,440,0,650,0,650,230,379,380,214,411],198,363,-.48,.27],[[289,446,458,359,634,356,646,622,407,622],318,444,.18,.06]],
unitParts:[[[110,171,115,0,294,0,206,149,135,186],135,166,-.6,.38]]},
 4:{sky:625,boss:[5,632,585,615],unit:[718,642,438,361],platform:[596,1014,658,207],size:99,color:'#ffd389',
parts:[[[1,67,116,74,250,136,232,200,118,204,50,274,0,243],222,162,.49,.05],[[28,228,168,189,320,170,370,253,233,286,69,333,21,325],295,211,-.61,-.06]],unitParts:[[[164,222,198,84,379,0,311,148,194,228],190,212,.38,.46]]},
 3:{sky:516,boss:[0,544,612,661],unit:[623,553,626,350],platform:[604,962,647,246],size:97,color:'#ff9147',
 parts:[[[0,342,124,345,175,272,227,289,265,332,160,438,180,556,0,570],230,305,1.15,0],
 [[422,353,494,191,595,218,612,347,549,476,465,475,422,434],552,256,-.43,0]],
 unitParts:[[[0,134,214,130,307,189,252,300,80,350,0,350],245,176,.33,0]]},
}
export const chapterOf=(g:Run)=>g.valley?.id??(g.theatre?4:g.journey?2+g.journey.world:1)
const source=(n:number)=>document.getElementById('art'+n) as HTMLImageElement|null
export const painted=(g:Run)=>detail.on&&!!plates[chapterOf(g)]&&!!source(chapterOf(g))
export function vista(p:Pen,g:Run){
 const n=chapterOf(g),v=plates[n],im=source(n)!
 const x=Math.round(g.camera),y=g.journey?.layer||0,boss=!!(g.valley?.arena||g.theatre?.arena||g.journey?.layer===2),side=g.valley?.side||0
 const scale=boss?1.32:y===1||side?1.52:y===3?1.84:1
 const w=(boss?850:1040)*scale,h=(boss?390:458)*scale,shift=boss?w*.23:(w-640)*Math.min(1,Math.max(0,x/Math.max(g.map.width-640,1)))
 p.save();p.imageSmoothingEnabled=true
 for(let i=Math.floor((shift-6)/w);i*w<shift+650;i++){
  p.save();p.translate(x+i*w-shift+(i%2?w:0),-(h-360)*(n===10?.12:boss?.48:.49)-g.cameraY*.105)
  if(i%2)p.scale(-1,1)
  p.drawImage(im,1,1,im.naturalWidth-2,v.sky-2,0,0,w+1,h);p.restore()
 }
 // Cool the architecture behind the fighting plane. Preserve the skyline and warm windows.
   const depth=p.createLinearGradient(0,54,0,310)
   depth.addColorStop(0,'#09122a00');depth.addColorStop(.76,boss?'#0a102338':'#0a122524');depth.addColorStop(1,v.color+'0d')
   p.fillStyle=depth;p.fillRect(x-6,54,652,256)
   const shade=p.createLinearGradient(0,0,0,360)
 shade.addColorStop(0,n===8||n===9?'#0813314c':'#06193021');shade.addColorStop(.64,n===8||n===9?'#080e26a8':boss?'#090c23ad':'#06132985');shade.addColorStop(1,'#03071df5')
 p.fillStyle=shade;p.fillRect(x-5,-5,650,370)
 if(y===1||side)rect(p,'#04244567',x,0,640,360)
 if(y===3)rect(p,'#43112669',x,0,640,360)
 for(let i=0;i<38;i++){
  const k=g.time*(8+i%9),a=x+((i*149+k-x*.38)%680+680)%680-20,b=(i*97+9000+(n===3||n===10?-1:1)*k)%375
  p.globalAlpha=(boss?.52:1)*(.44+.28*Math.sin(i+k*.13))
  line(p,v.color,a,b,a+1+i%3,b+Math.sin(i+k*.2)*2,1.2)
 }
 p.restore()
 if(g.valley)p.translate(0,-Math.round(g.cameraY))
}
export function surface(p:Pen,g:Run,b:Run['map']['blocks'][number]){
 const n=chapterOf(g),v=plates[n],im=source(n)!,w=b.right-b.left
 if(w<2||b.right<g.camera-6||b.left>g.camera+646||b.fragile)return
 const top=b.top,count=Math.ceil(w/(b.ledge?105:164)),d=w/count
 p.save();p.imageSmoothingEnabled=true
 if(b.ledge){
    const under=p.createLinearGradient(0,top+6,0,top+31)
    under.addColorStop(0,'#03071596');under.addColorStop(1,'#03071500')
    p.fillStyle=under;p.fillRect(b.left+1,top+6,w-2,25)
   }
   if(!b.ledge)rect(p,'#080f20',b.left,top,w,Math.max(65,360-top))
 for(let i=Math.max(0,Math.floor((g.camera-b.left-5)/d));i<count&&b.left+i*d<g.camera+650;i++)
 p.drawImage(im,...v.platform,b.left+i*d,top-1,d+.4,b.ledge?25:57)
 rect(p,v.color,b.left,top,w,1.3);rect(p,'#ffffccaa',b.left,top,w,.55)
 p.restore()
}
type Pieces={base:HTMLCanvasElement,limbs:HTMLCanvasElement[]}
const cache=new Map<number,Pieces>()
function cut(n:number,boss:boolean,box:Box,parts:Limb[]){
 const key=n*2+Number(boss)
 if(cache.has(key))return cache.get(key)!
 const [x,y,w,h]=box,im=source(n)!,base=canvas(w,h)
 base.drawImage(im,x,y,w,h,0,0,w,h)
 const limbs=parts.map(([pts])=>{
  const piece=canvas(w,h)
  for(const p of [piece,base]){
   p.save();p.beginPath()
   for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1])
   p.closePath()
   if(p===base){p.globalCompositeOperation='destination-out';p.fill();p.strokeStyle='#000';p.lineWidth=1;p.stroke()}
   else {p.clip();p.drawImage(im,x,y,w,h,0,0,w,h)}
   p.restore()
  }
  return piece.canvas
 })
 const result={base:base.canvas,limbs};cache.set(key,result);return result
}
export function prepareChapter(n:number){
 const plate=plates[n]
 if(!plate||!source(n))return
 prepareRoster(n)
 if(n!==10)cut(n,true,plate.boss,plate.parts)
}
export function ensemble(p:Pen,g:Run,e:Enemy,age=0){
 if(!painted(g))return false
 const n=chapterOf(g),boss=e.kind==='wolf',v=plates[n]
 if(n===10&&boss)return false
 if(!boss)return localEnemy(p,g,n,e,age)
 const giant=true,flying=false,box=v.boss,parts=v.parts,[,,w,h]=box,art=cut(n,true,box,parts)
 const t=e.clock,wind=e.phase==='warn',strike=e.phase==='strike',rest=e.phase==='rest'
 const charge=wind?Math.min(1,Math.max(0,1-e.time/(e.windup||.85))):0
 const swing=strike?-Math.min(1,e.time*6+.3):rest?-Math.max(0,e.time-.44)*.18:charge
 // Lift the gauntlets, then lead the impact with the wrists instead of snapping to idle.
 const slam=n===9&&e.attack===3
 const lift=slam?(wind?Math.sin(charge*Math.PI*.5):strike?Math.max(-.27,1-(.69-e.time)*16)*Math.min(1,e.time*6):0):0
 const scale=(boss?v.size:flying?33:e.kind==='mantis'?48:39)/Math.max(w,h)
 const bob=Math.sin(t*(boss?3:7))
 const height=h*scale,ground=flying?12:0
 p.save();p.translate(e.x,e.y-ground+age*6+(n===5&&boss?12:0));p.scale(-e.face,1)
 p.globalAlpha*=1-age

 if(n===8&&boss){if(strike&&e.attack===2)p.rotate(.32*Math.cos(e.time/.93*Math.PI));if(wind&&e.attack===3)for(let j=0;j<3;j++){p.beginPath();p.ellipse(0,-3,8+((charge*2+j/3)%1)*19,4,0,0,2*Math.PI);p.strokeStyle=j%2?"#ffc168":"#fff3eb";p.stroke()}}
 if(n===7&&giant&&strike&&e.attack===0){p.translate(0,-height/2);p.rotate(-(e.rotation||0)*e.face);p.translate(0,height/2)}
 if(n===5&&boss&&strike&&e.attack===0)p.rotate(-.43);p.rotate((boss?.028:.056)*bob*.36+swing*.085+age*1.03)
 p.scale(scale,scale*(1+.018*bob-.045*charge-age*.55))
 p.translate(-w*.5,-h);p.imageSmoothingEnabled=true
 if(n===5&&e.awake&&e.attack===1&&(wind||strike)){
   const spread=wind?charge:1
   p.save();p.translate(238,371);p.scale(-spread,1);p.rotate(.49+.08*Math.sin(t*13))
   p.globalAlpha*=spread*.89;p.drawImage(art.limbs[0],-198,-363);p.restore()
 }
 p.drawImage(art.base,0,0)
 for(const [i,[,x,y,m,beat]] of parts.entries()){
  const stride=boss&&n===6&&i===2&&strike&&e.attack===0?.42*Math.sin(t*24):0
  const spread=n===5&&e.awake&&e.attack===1?(wind?charge:strike?1:0):0
  const a=spread*(i===0?.64:i===1?.16:0)+stride+m*(n===9&&giant?(slam?lift*1.38:e.attack===2?1.26*(strike?Math.min(1,e.time*4):charge):swing*.45):swing)*(e.attack===i?1:.67)+.035*Math.sin(4*t+i)+beat*Math.sin(t*(boss?5:10))+age*.31
  p.save();p.translate(x,y);p.rotate(a+(e.response?.pose||0)*(e.response?.limbs[i]||0)*(wind||strike?.46:1)*(e.response?.blade?1:.56))
  p.fillStyle='#1e1b32';p.beginPath();p.arc(0,0,Math.min(w,h)*.043,0,Math.PI*2);p.fill()
  p.drawImage(art.limbs[i],-x,-y);p.restore()
 }
 p.restore()
 const color=e.awake?'#ff6449':v.color
 if(wind||strike||e.flash||e.shift){
  const y=e.y-ground-height*.55
  glow(p,e.x,y,(boss?45:17)*(1+charge),e.flash?'#fffde5a0':color+'57')
  if(n===9&&giant)glow(p,e.x+e.face*height*.12,e.y-height*.67,8+charge*17,e.awake?"#ff8849cf":"#79e7ffdf")
  if(n===6&&boss&&wind&&e.attack===1)glow(p,e.x+e.face*34,e.y-57,28*charge+2,"#ff5729ed")
  if(wind&&boss)for(let i=0;i<7;i++){
   const r=(t*1.6+i*.17)%1
   const a=i*2.4+t,x=e.x+Math.cos(a)*(1-r)*46
   line(p,color,x,y+Math.sin(a)*32*(1-r),x-Math.cos(a)*5,y+Math.sin(a)*(36-32*r),1.5)
  }
 }
 return true
}




