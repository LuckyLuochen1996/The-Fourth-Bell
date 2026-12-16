type Slot=[number,number,number]
type Layout=Record<string,Slot>
const base:Layout={
 KeyA:[6,89,7.5],KeyD:[16.5,89,7.5],KeyS:[11,60,7],
 KeyI:[92,57,6.8],KeyU:[66,89,6.6],KeyR:[65,71,6.6],KeyL:[74,71,7.2],
 KeyH:[83,69.5,7.5],KeyK:[75,89,7],Space:[85,89,8],KeyJ:[94.8,79,8.4]
}
const defaults=()=>({slots:structuredClone(base),size:100,fade:85,lite:false,left:false})
const by=(id:string)=>document.getElementById(id)!
const key='fernfall.touch.1'
const pad=by('touch'),editor=by('tuning'),buttons=Array.from(pad.querySelectorAll('button'))
const size=by('padSize') as HTMLInputElement,fade=by('padFade') as HTMLInputElement
let cfg=defaults(),drag:{id:number,button:HTMLButtonElement,dx:number,dy:number}|undefined
function fits(){
 const keys=Object.keys(base)
 return keys.every((k,i)=>{
  const [x,y,d]=cfg.slots[k],r=d*cfg.size/200
  return d===base[k][2]&&Number.isFinite(x)&&Number.isFinite(y)&&x>=r&&x<=100-r&&y>=45+r*16/9&&y<=100-r*16/9&&
   (x+r<=39||x-r>=61)&&keys.slice(0,i).every(j=>{
     const [u,v,w]=cfg.slots[j]
     return Math.hypot(x-u,(y-v)*9/16)>=(d+w)*cfg.size/200+.25
   })
 })
}
try{
 const stored=JSON.parse(localStorage.getItem(key)||'null')
 if(stored){
  cfg=stored
  cfg.slots.KeyI??=cfg.left?[8,57,6.8]:[92,57,6.8]
  if(!(cfg.size>=85&&cfg.size<=115&&cfg.fade>=35&&cfg.fade<=100&&fits()))cfg=defaults()
 }
}catch{cfg=defaults()}
export const light=()=>cfg.lite
export const editing=()=>!editor.hidden
function draw(){
 size.value=String(cfg.size);fade.value=String(cfg.fade)
 by('lite').textContent=cfg.lite?'画面 · 轻量':'画面 · 标准'
 by('sidePad').textContent=cfg.left?'左手攻击':'右手攻击'
 for(const b of buttons){
  const [x,y,d]=cfg.slots[b.dataset.key!],w=d*cfg.size/100+'cqw'
  Object.assign(b.style,{left:x+'%',top:y+'%',width:w,height:w,opacity:String(cfg.fade/100)})
 }
}
function preset(left:boolean){
 cfg.slots=structuredClone(base)
 cfg.left=left
 if(left){
  for(const v of Object.values(cfg.slots))v[0]=100-v[0]
  ;[cfg.slots.KeyA,cfg.slots.KeyD]=[cfg.slots.KeyD,cfg.slots.KeyA]
 }
}
function message(msg='拖动按键调整位置'){by('tip').textContent=msg}
export function closePad(){
 drag=undefined
 by('hud').append(pad);editor.hidden=true
 try{localStorage.setItem(key,JSON.stringify(cfg))}catch{by('tune').title='本次布局仅在当前页面生效'}
}
by('resetPad').onclick=()=>{cfg=defaults();message();draw()}
by('sidePad').onclick=()=>{preset(!cfg.left);message();draw()}
by('applyPad').onclick=closePad
by('applyPad').onpointerup=e=>{
 if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===e.currentTarget)closePad()
}
by('lite').onclick=()=>{cfg.lite=!cfg.lite;draw()}
size.oninput=()=>{
 const old=cfg.size
 cfg.size=Number(size.value)
 if(!fits()){cfg.size=old;message('按键间距不足，请先移开')}else message()
 draw()
}
fade.oninput=()=>{cfg.fade=Number(fade.value);draw()}
draw()
// World space is 640 × 360 on every viewport. No layout reads in the render loop.
export function clearSilhouette(x:number,y:number,boss?:{x:number,y:number}){
 for(const b of buttons){
  const [u,v,d]=cfg.slots[b.dataset.key!]
  const r=d*cfg.size*.032
  b.classList.toggle('shade',Math.abs(x-u*6.4)<r+15&&Math.abs(y-18-v*3.6)<r+22||!!boss&&Math.abs(boss.x-u*6.4)<r+46&&Math.abs(boss.y-40-v*3.6)<r+40)
 }
}
export function setupControls(open:()=>void,input:(key:string)=>void,release:(key:string)=>void){
 by('tune').onclick=()=>{open();for(const b of buttons)b.classList.remove('shade');message();editor.hidden=false;editor.append(pad);draw()}
 const pointers=new Map<number,string>()
 function lift(id:number){
   const code=pointers.get(id)
   pointers.delete(id)
   if(code&&![...pointers.values()].includes(code)){
     release(code)
     document.querySelector('[data-key="'+code+'"]')?.classList.remove('held')
   }
   if(drag?.id===id)drag=undefined
 }
 function press(id:number,b:HTMLElement){
   const code=b.dataset.key!
   if(code===pointers.get(id))return
   lift(id);pointers.set(id,code);b.classList.add('held');input(code)
 }
 for(const b of Array.from(document.querySelectorAll<HTMLButtonElement>('[data-key]'))){
  b.onpointerdown=e=>{
   e.preventDefault();b.setPointerCapture(e.pointerId)
   if(editing()){
    const r=b.getBoundingClientRect()
    drag={id:e.pointerId,button:b,dx:e.clientX-r.left-r.width/2,dy:e.clientY-r.top-r.height/2}
   }else press(e.pointerId,b)
  }
  b.onpointermove=e=>{
   if(drag?.id===e.pointerId){
    const r=pad.getBoundingClientRect(),k=drag.button.dataset.key!,old=cfg.slots[k]
    cfg.slots[k]=[(e.clientX-r.left-drag.dx)*100/r.width,(e.clientY-r.top-drag.dy)*100/r.height,old[2]]
    if(!fits()){cfg.slots[k]=old;message('请避开其他按键和保留区')}
    else{message();draw()}
   }else if(['KeyA','KeyD','KeyS'].includes(pointers.get(e.pointerId)??'')){
    const next=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-key]')
    if(next&&['KeyA','KeyD','KeyS'].includes(next.dataset.key!))press(e.pointerId,next)
   }
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>lift(e.pointerId)
 }
 return ()=>{for(const id of pointers.keys())lift(id);drag=undefined}
}
