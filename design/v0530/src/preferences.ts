export const bindings:Record<string,string>={KeyA:'左移',KeyD:'右移',KeyS:'下蹲 / 下穿',Space:'跳跃',KeyJ:'攻击',KeyK:'翻滚',KeyH:'格挡',KeyU:'换武器',KeyR:'换弹',KeyI:'元素技',KeyL:'脉冲',KeyE:'互动',KeyQ:'瞄准',KeyB:'锻炉'}
const initial=()=>({map:{} as Record<string,string>,lite:false,calm:false,numbers:true,vibration:false,cap:false})
export const prefs=initial()
const key='fernfall.controls.1'
const valid=(s:string)=>/^Key[A-Z]$/.test(s)&&!['KeyM','KeyF','KeyP','KeyV','KeyW'].includes(s)||s==='Space'
try{
 const row=JSON.parse(localStorage.getItem(key)||'{}')
 for(const k of ['lite','calm','numbers','vibration','cap'] as const)if(typeof row[k]==='boolean')prefs[k]=row[k]
 if(row.map&&Object.keys(row.map).every(k=>bindings[k]&&valid(row.map[k]))){
  const list=Object.keys(bindings).map(k=>row.map[k]||k)
  if(new Set(list).size===list.length)prefs.map=row.map
 }
}catch{}
export const displayKey=(k:string)=>(prefs.map[k]||k).replace('Key','').replace('Space','空格')
export const binding=(code:string)=>Object.keys(bindings).find(k=>(prefs.map[k]||k)===code)||(prefs.map[code]?'':code)
export function assign(k:string,code:string){
 if(!valid(code))return false
 const other=binding(code)
 if(other!==k&&bindings[other])prefs.map[other]=prefs.map[k]||k
 prefs.map[k]=code
 return true
}
export function savePrefs(){
 try{localStorage.setItem(key,JSON.stringify(prefs));return true}catch{return false}
}
export function gamepads(input:(code:string)=>void,release:(code:string)=>void,playing:()=>boolean){
 let before=new Set<string>()
 const frame=()=>{
  requestAnimationFrame(frame)
  let pad:Gamepad|null|undefined
  try{pad=navigator.getGamepads?.()[0]}catch{return}
  if(!pad&&!before.size)return
  const down=new Set<string>()
  if(pad&&!document.hidden){
   const on=(i:number)=>pad.buttons[i]?.pressed
   const push=(k:string)=>down.add(k)
   if(on(14)||pad.axes[0]<-.5)push('ArrowLeft')
   if(on(15)||pad.axes[0]>.5)push('ArrowRight')
   if(on(12)||pad.axes[1]<-.5)push('ArrowUp')
   if(on(13)||pad.axes[1]>.5)push('ArrowDown')
   ;['Space','KeyK','KeyJ','KeyU','KeyH','KeyI','KeyL','KeyR','KeyE','Escape','Digit1','Digit2'].forEach((k,i)=>{if(on(i))push(k)})
  }
  for(const k of before)if(!down.has(k))release(k)
  for(const k of down)if(!before.has(k)){
   if(playing()){input(k);continue}
   const root=document.querySelector('#growth[open]')||document.querySelector('#reel[open]')||document.querySelector('dialog[open]')||document.querySelector('#shop:not([hidden]),#folio:not([hidden])')||document.querySelector('#dialog:not([hidden]),#home:not([hidden])')
   if(!root)continue
   const nodes=Array.from(root.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')).filter(b=>b.offsetWidth&&(!root.querySelector('#sheet:not([hidden])')||b.closest('#sheet')))
   const i=nodes.indexOf(document.activeElement as HTMLButtonElement)
   if(k.startsWith('Arrow'))nodes[(i+nodes.length+(k==='ArrowUp'||k==='ArrowLeft'?-1:1))%nodes.length]?.focus()
   if(k==='Space')nodes[Math.max(0,i)]?.click()
   if(k==='KeyK'||k==='Escape'){
    const b=['undo','treeBack','skipReel','nextLine','dismiss','goHome','cancel','stationClose','back','closePaths','mixDone'].map(id=>nodes.find(x=>x.id===id)).find(Boolean)
    if(b)b.click();else input('Escape')
   }
  }
  before=down
 }
 requestAnimationFrame(frame)
}
