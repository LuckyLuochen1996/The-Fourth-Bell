import type {Run} from './run'
import {hero as helmet} from './rig'
import {prefs} from './preferences'
type Slot=[number,number,number]
type Layout=Record<string,Slot>
const el=(s:string)=>document.querySelector<HTMLElement>(s)!
const pad=el('#combatPad'),editor=el('#tuning')
const base:Layout={stick:[13,77,32]}
const defaults=()=>({slots:structuredClone(base),size:100,fade:100,left:false,lite:false})
let cfg=defaults(),clear=()=>{},redraw=()=>{}
export const light=()=>cfg.lite
export const editing=()=>!editor.hidden
let heldAttack=false
export const firing=()=>heldAttack
const key='fernfall.touch.2'
function valid(){
 const names=Object.keys(base)
 return names.every((k,i)=>{
  const [x,y,d]=cfg.slots[k],r=d*cfg.size/200
  return Number.isFinite(x)&&Number.isFinite(y)&&d===base[k][2]&&
    x>=r*9/16&&x<=100-r*9/16&&y>=20+r&&y<=100-r&&
    (x+r*9/16<=44||x-r*9/16>=56)&&names.slice(i+1).every(other=>{
     const [u,v,w]=cfg.slots[other]
     return Math.hypot((x-u)*16/9,y-v)>=(d+w)*cfg.size/200+.25
    })
 })
}
function restore(){
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null')
  const old=saved||JSON.parse(localStorage.getItem('fernfall.touch.1')||'null')
  if(!old)return
  if(!(old.size>=85&&old.size<=115&&old.fade>=35&&old.fade<=100))return
  cfg.size=+old.size;cfg.fade=+old.fade;cfg.lite=!!old.lite;cfg.left=!!old.left
  if(cfg.left)for(const a of Object.values(cfg.slots))a[0]=100-a[0]
  if(saved){
   cfg.slots=saved.slots
   if(!valid())cfg=defaults()
  }else{
   const original:Record<string,number[]>={KeyI:[92,57],KeyU:[66,89],KeyR:[65,71],KeyL:[74,71],KeyH:[83,69.5],KeyK:[75,89],Space:[85,89],KeyJ:[94.8,79]}
   for(const [k,[x,y]] of Object.entries(original)){
    const pos=old.slots[k],id=k==='KeyI'?'Digit1':k
    if(!pos||(pos[0]===(cfg.left?100-x:x)&&pos[1]===y))continue
    const prev=cfg.slots[id]
    cfg.slots[id]=[pos[0],pos[1],prev[2]]
    if(!valid())cfg.slots[id]=prev
   }
  }
 }catch{cfg=defaults()}
}
export function closePad(){
 clear()
 try{localStorage.setItem(key,JSON.stringify(cfg))}catch{el('#tip').textContent='保存失败，当前页面仍可用'}
 el('#hud').append(pad);editor.hidden=true;redraw()
}
export function setupControls(game:Run,open:()=>void,input:(code:string)=>void,release:(code:string)=>void,unlock:()=>void){
 const size=el('#padSize') as HTMLInputElement,fade=el('#padFade') as HTMLInputElement
 const buttons=new Map<string,HTMLElement>()
 const pointers=new Map<number,string>()
 let drag:{id:number,b:HTMLElement,code:string,dx:number,dy:number}|undefined
 function lift(id:number){
  if(drag?.id===id)drag=undefined
  const code=pointers.get(id)
  if(!code)return
  pointers.delete(id);if(code==="KeyJ")heldAttack=false
  if(code==='stick'){
   owner=-1;directions.clear();nub.style.translate='0 0'
   for(const k of dirs)release(k)
  }else{release(code);buttons.get(code)?.classList.remove('hit')}
 }
 function attach(b:HTMLElement,code:string){
  b.onpointerdown=e=>{
   e.preventDefault()
   if(editing()){
    if(drag)return
    const r=b.getBoundingClientRect()
    drag={id:e.pointerId,b,code,dx:e.clientX-r.left-r.width/2,dy:e.clientY-r.top-r.height/2}
   }else{
    if(game.mode!=='play'||b.dataset.wait==='1'||Array.from(pointers.values()).includes(code))return
    unlock();pointers.set(e.pointerId,code);if(code==="KeyJ")heldAttack=true
    if(code==='stick'){owner=e.pointerId;move(e)}
    else{b.classList.add('hit');input(code);if(code!=='KeyE')ring(b,false)}
   }
   b.setPointerCapture(e.pointerId)
  }
  b.onpointermove=e=>{
   if(drag?.id===e.pointerId){
    const r=pad.getBoundingClientRect(),prev=cfg.slots[code]
    cfg.slots[code]=[(e.clientX-r.left-drag.dx)*100/r.width,(e.clientY-r.top-drag.dy)*100/r.height,prev[2]]
    if(!valid()){cfg.slots[code]=prev;message('请避开其他按键和保留区')}else{message();layout()}
   }else if(code==='stick')move(e)
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>lift(e.pointerId)
 }
 const dirs=['KeyA','KeyD','KeyS']
 function message(s='拖动按键调整位置'){el('#tip').textContent=s}
 function layout(){
  size.value=String(cfg.size);fade.value=String(cfg.fade)
  el('#lite').textContent=cfg.lite?'画面 · 轻量':'画面 · 标准'
  el('#sidePad').textContent=cfg.left?'左手攻击':'右手攻击'
  for(const [code,b] of buttons){
   const [x,y,d]=cfg.slots[code]
   Object.assign(b.style,{left:x+'%',top:y+'%',width:d*cfg.size/100+'cqh'})
  }
  pad.style.setProperty('--fade',String(cfg.fade/100))
 }
 const svg=(path:string)=>'<svg viewBox="0 0 48 48"><path fill="currentColor" fill-rule="evenodd" d="'+path+'"/></svg>'
 const gunIcon='M4 14H35L38 11H42V15H46V22H33L29 26H22L17 38H8L13 24H4ZM23 20L21 24H28L29 20Z'
 const swordIcon='M4 39L13 30L10 26L14 22L18 26Q35 15 43 3Q42 18 23 31L27 35L23 39L18 35L9 44Z'

 pad.innerHTML='<canvas id="portraitThumb" width="160" height="160"></canvas><div id="stickThumb"><i></i></div>'
 const ctx=(el('#portraitThumb') as HTMLCanvasElement).getContext('2d')!
 let portrait=false
 const dial=(id:string,code:string,x:number,y:number,d:number,inner:string)=>{
  const b=document.createElement('button');b.id=id;b.innerHTML=inner
  base[code]=[x,y,d];buttons.set(code,b);attach(b,code);pad.append(b);return b
 }
 const attack=dial('mainFire','KeyJ',89,76,21,'')
 const swap=dial('swapIt','KeyU',94,48,12,'')
 const sk=[[74,86],[75,62],[83,43]].map(([x,y],i)=>dial('ability'+i,'Digit'+(i+1),x,y,14.7,'<b></b><i></i><span></span>'))
 dial('jumpIt','Space',63,87,15.3,svg('M6 27L24 7L42 27H33L24 17L15 27ZM19 26H29V43H19Z'))
 dial('dodgeIt','KeyK',63.5,66,13.4,svg('M6 10L23 24L6 38H16L32 24L16 10ZM23 10L39 24L23 38H32L47 24L32 10Z'))
 const guard=dial('blockIt','KeyH',30,84,13.6,svg('M24 3L42 10Q42 34 24 45Q6 34 6 10ZM24 10L12 14Q13 29 24 38Z'))
 const pulse=dial('pulseIt','KeyL',27,60,12.6,svg('M24 2L30 17L46 24L30 30L24 46L18 30L2 24L18 17ZM24 15L16 24L24 33L32 24Z'))
 const reload=dial('magIt','KeyR',94,26,10,svg('M8 23A16 16 0 0 1 34 11L38 7L39 21L25 20L30 15A11 11 0 0 0 13 23ZM40 25A16 16 0 0 1 14 37L10 41L9 27L23 28L18 33A11 11 0 0 0 35 25ZM21 29V20L24 16L27 20V29Z'))
 const stick=el('#stickThumb'),nub=el('#stickThumb i')
 let owner=-1;const directions=new Set<string>()
 function move(e:PointerEvent){
  if(owner!==e.pointerId)return
  const r=stick.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
  const f=100/Math.max(1,Math.hypot(x,y)/.38)
  nub.style.translate=x*f*2.5+'% '+y*f*2.5+'%'
  const crouch=y>.24&&y>Math.abs(x)*1.25
  for(const [key,state] of [['KeyA',!crouch&&x<-.14],['KeyD',!crouch&&x>.14],['KeyS',crouch]] as const){
    if(state&&!directions.has(key)){input(key);directions.add(key)}if(!state&&directions.delete(key))release(key)
  }

 }

 buttons.set('stick',stick);attach(stick,'stick');attach(el('#secret'),'KeyE')
 cfg=defaults();restore();layout()
 clear=()=>{for(const id of pointers.keys())lift(id);drag=undefined;directions.clear()}
 el('#tune').onclick=()=>{
  open();clear();message();editor.hidden=false;editor.append(pad)
  for(const b of buttons.values()){b.classList.remove('veil','loadingMag');b.dataset.wait='0';b.hidden=false}
  for(const b of sk)b.querySelector('span')!.textContent=''
  layout();render(true)
 }
 el('#applyPad').onclick=closePad
 el('#resetPad').onclick=()=>{cfg=defaults();message();layout()}
 el('#sidePad').onclick=()=>{cfg.left=!cfg.left;for(const v of Object.values(cfg.slots))v[0]=100-v[0];layout()}
 el('#lite').onclick=()=>{cfg.lite=!cfg.lite;layout()}
 size.oninput=()=>{const old=cfg.size;cfg.size=+size.value;if(!valid()){cfg.size=old;message('间距不足，请先移动按键')}else message();layout()}
 fade.oninput=()=>{cfg.fade=+fade.value;layout()}
 function ring(b:HTMLElement,ready:boolean){
  if(prefs.calm||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const fx=document.createElement('div');fx.className='pressWave'
  fx.style.cssText='left:'+b.style.left+';top:'+b.style.top+';width:'+b.style.width+';color:'+getComputedStyle(b).borderTopColor
  pad.append(fx)
  const pulse=fx.animate(ready?[{opacity:0,scale:'.82'},{opacity:.95,scale:'1.04',offset:.38},{opacity:0,scale:'1.32'}]:[{opacity:.98,scale:'1.16'},{opacity:0,scale:'.64'}],{duration:ready?310:165,easing:'ease-out'})
  pulse.onfinish=()=>fx.remove()
 }
 let before='',lastCD=0,lastShade=0
 function avoid(t:number){
  if(t-lastShade<44)return
  lastShade=t
  const list=[game.player,...game.enemies.filter(e=>e.hp>0)]
  const boss=game.boss??game.theatre?.director
  if(boss&&!list.includes(boss))list.push(boss)
  for(const [code,b] of buttons){
   const [u,v,d]=cfg.slots[code],x=u*6.4,y=v*3.6,r=d*cfg.size*.018
   if(b.hidden)continue
   // Reduce control occlusion only where an existing projectile is already visible.
   const covered=game.bullets.some(shot=>{
    if(!shot.hostile||shot.life<=0)return false
    const dx=shot.x-game.camera-x,dy=shot.y-game.cameraY-y
    return dx*dx+dy*dy<(r+shot.radius)**2
   })
   const fade=covered||list.some(e=>{
    const large=e===boss,dx=e.x-game.camera-x,dy=e.y-game.cameraY-y-(large?43:18)
    return (dx/(r+(large?58:16)))**2+(dy/(r+(large?49:21)))**2<1
   })
   b.classList.toggle('veil',fade)
   const dx=game.player.x-game.camera-x,dy=game.player.y-game.cameraY-y-18
   b.classList.toggle('overHero',covered||Math.hypot(dx,dy)<r+15)
  }
 }
 let prevShots=0
 const coarse=matchMedia("(pointer:coarse)")

 function update(){
  loop=requestAnimationFrame(update)
  if(game.mode!=='play'||editing()||!coarse.matches)return
  if(!portrait){helmet.helm(ctx,83,116,0,1.35);portrait=true}
  avoid(performance.now())
  if(!prefs.calm&&game.player.ammo<prevShots)attack.animate([{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:95})
  prevShots=game.player.ammo
  render(false)
 }
 function render(edit:boolean){
  const blade=game.player.melee,key=blade+'/'+game.maxSlot+'/'+edit
  if(before!==key){
   before=key
   attack.innerHTML=svg(blade?swordIcon:gunIcon)
   swap.innerHTML=svg(blade?gunIcon:swordIcon)+'<small>⇄</small>'
   pad.classList.toggle('cold',blade)
   sk.forEach((b,i)=>{
    b.hidden=!edit&&i>=game.maxSlot
    b.querySelector('b')!.innerHTML=iconArt(blade,i)
   })
   reload.hidden=blade&&!edit
  }
  if(edit){guard.style.opacity=pulse.style.opacity='';for(const b of buttons.values())b.classList.remove('overHero','veil');return}
  const remain=game.skillWait,total=game.dialTotal||960
  for(const b of sk){
   if(lastCD>0&&!remain&&!b.hidden)ring(b,true)
   if(remain===lastCD&&b.dataset.wait===(remain?'1':'0'))continue
   b.dataset.wait=remain?'1':'0'
   b.style.setProperty('--s',360*remain/total+'deg')
   const s=b.querySelector('span')!,label=remain?(Math.ceil(remain/12)/10).toFixed(1):''
   if(s.textContent!==label)s.textContent=label
  }
  lastCD=remain
  reload.classList.toggle('loadingMag',!!game.player.reload)
  guard.style.opacity=game.player.wardCD?'.42':'';pulse.style.opacity=game.pulseWait?' .42':''
 }
 redraw=()=>render(false)
 let loop=0
 function watch(){cancelAnimationFrame(loop);clear();if(coarse.matches)update()}
 coarse.addEventListener('change',watch);watch()
 return clear
}
export const iconArt=(cold:boolean,slot:number,prefix='facet')=>{
 const id=prefix+slot
 const [ice,deep,glint]=cold?[['#75fffe','#0098a7','#e9ffff'],['#21ccff','#1951e7','#afffff'],['#b999ff','#5730d9','#edf8ff']][slot]:[['#ff9f24','#e83b00','#fffca1'],['#ff4835','#a70432','#ffc358'],['#ffdf47','#ff7600','#ffffe0']][slot]
 const bright='url(#'+id+')',white='#fffefa',ink='#091530'
 const path=(d:string,f=bright,s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round"/>'
 const spark=(x:number,y:number,r:number)=>'<g transform="translate('+x+' '+y+') scale('+r/10+')">'+path('M0 -13L2 -2L10 0L2 2L0 13L-2 2L-10 0L-2 -2Z',white)+'</g>'
 const mirror=(part:string)=>part+'<g transform="translate(100 0) scale(-1 1)">'+part+'</g>'
 let a=''
 if(slot===0&&cold){
  a=path('M8 76Q58 67 87 10Q87 58 44 79L25 85L34 76Z',bright,glint,2)
   +path('M10 76Q63 67 87 10Q69 66 10 76',white)
   +path('M35 80L61 64L57 60L78 42L65 63Z',deep)
   +path('M41 57L48 39L49 49L67 24L61 42ZM22 65L29 50L33 60Z',glint)
   +path('M48 87L71 69L69 76L87 56L76 78Z',ice)
   +spark(26,33,11)+spark(38,21,4)+spark(78,58,5)
 }else if(slot===0){
  a=path('M80 9Q80 28 69 38L92 25Q86 61 60 81C29 104 2 70 17 47Q25 34 57 16L48 35Q65 29 80 9Z',bright,glint,2)
   +path('M24 74Q8 52 51 34L43 49L71 34Q61 46 63 56Q62 77 43 81Z',deep)
   +path('M31 78Q16 65 41 45L37 57L58 43Q49 56 54 62Q54 79 31 78Z',glint)
   +path('M32 73Q29 65 46 58Q40 64 44 72Z',white)+spark(29,31,8)+spark(75,71,6)
 }else if(slot===1){
  a=path(cold?'M39 76L23 91L15 73L5 76L17 53L6 51L21 39L7 23L37 31L30 6L58 28L81 23L74 42L49 58Z':'M39 89Q20 86 23 73L12 79Q5 66 18 52L5 57Q3 40 25 39Q12 32 16 18L36 28Q28 15 43 4Q41 20 61 28L81 20L74 44L47 60Z',bright,glint,1.6)
   +path(cold?'M10 26L41 39L32 42ZM32 10L54 32L44 30ZM11 50L30 42L21 53ZM16 71L28 52L23 71Z':'M11 51Q18 35 36 45L24 47ZM20 30L39 36Q24 39 20 30ZM13 72L28 53L19 69Z',glint)
   +path('M27 88Q11 63 40 43L33 32L52 35L64 24L76 35L79 48L94 59L88 73L76 66L71 69L68 61L52 55L45 62L58 69L76 76L66 81L46 76L36 81L42 94Z',bright,ink,2.1)
   +path('M40 47L60 42L51 58L40 64L36 77L26 73Z',deep)
   +path('M40 36L62 40L76 35L68 45L77 52L57 48Z',ink)
   +path('M56 41L71 43L64 47Z',white,glint,1.1)
   +path('M68 34L79 49L91 59L77 56L74 47Z',glint)
   +path('M79 57L88 60L83 63Z',ink)
   +path('M60 58L67 62L65 71ZM73 63L79 66L75 74Z',white)
   +path('M29 67L37 58L45 56L38 63ZM26 73L34 68L39 69L32 74ZM27 78L34 76L36 80Z',glint)
   +path(cold?'M62 34L71 11L76 26L85 24L73 37L77 28Z':'M58 32Q68 28 68 13Q76 18 71 30L87 18Q85 31 74 37Z',bright,glint,1.4)
   +path('M58 33L52 25L19 9L36 30L49 36Z',bright,glint,1.3)
   +path('M22 11L49 28L56 33L38 27Z',white)+spark(48,30,5)
 }else{
  const wing=cold?'M37 49L12 20L15 43L25 54L10 49L19 63L34 68L28 75L41 68Z':'M37 66Q8 61 12 29L24 45Q17 26 30 14Q24 35 35 41Q46 51 37 66Z'
  a=mirror(path(wing,bright,glint,1.8)+path(cold?'M16 30L34 53L23 46ZM17 55L31 61L35 65Z':'M19 45L31 54L27 39Q42 55 35 62Z',glint))
    +path('M50 3L62 27L56 60L69 55L74 61L57 70L55 82L60 87L50 97L40 87L45 82L43 70L26 61L31 55L44 60L38 27Z',bright,ink,2)
    +path('M50 5L50 61L44 55L40 27Z',white)
    +path('M50 6L60 27L50 51Z',glint)
    +path('M50 19L54 30L50 49L46 30Z',deep)
    +path('M25 53L50 61L75 53L66 65L50 72L34 65Z',bright,glint,1.5)
    +path('M50 53L59 64L50 75L41 64Z',deep,white,2)+spark(50,64,6)+spark(50,87,5)
    +mirror(spark(29,24,5))
 }
 if(cold&&slot===1){
  a=mirror(path('M47 88L26 76L10 37L33 57L26 19L46 46Z',bright,glint,2)+path('M41 78L20 50L35 63L33 38Z',white))
   +path('M50 81L39 50L50 9L61 50Z',bright,white,2)+path('M50 77L50 15L59 51Z',deep)+spark(50,80,12)+spark(79,27,6)
 }
 if(cold&&slot===2){
  a='<circle cx="50" cy="50" r="36" fill="#251549" stroke="#ffda87" stroke-width="3"/>'+Array.from({length:12},(_,i)=>'<g transform="rotate('+i*30+' 50 50)">'+path('M50 7L54 20L50 32L46 20Z',i%3?ice:'#ffe498')+'</g>').join('')+path('M20 27L52 44L85 25L61 51L78 76L50 58L19 78L39 50Z',bright,white,2)+spark(50,50,16)
 }
 return '<svg viewBox="0 0 100 100"><defs><linearGradient id="'+id+'" x1=".2" y1=".08" x2=".68" y2=".97">'+[white,glint,ice,deep,ice].map((c,i)=>'<stop offset="'+[0,.23,.48,.78,1][i]+'" stop-color="'+c+'"/>').join('')+'</linearGradient></defs>'+a+'</svg>'
}


