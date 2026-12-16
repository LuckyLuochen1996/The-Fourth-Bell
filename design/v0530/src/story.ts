import {opening,ending,afterword,tales} from './chronicle'
import {prefs} from './preferences'
export const reel=document.createElement('dialog')
reel.id='reel';reel.setAttribute('aria-label','夜班放映')
reel.innerHTML='<img alt=""><canvas width="960" height="540"></canvas><header></header><button id="skipReel">跳过 ›</button><footer><p></p><div><button id="auto">自动</button><button id="nextLine">下一幕 ▸</button></div></footer>'
document.body.append(reel)
const by=(s:string)=>reel.querySelector<HTMLElement>(s)!
let cue=(sound:string)=>{}
export function effects(fn:typeof cue){cue=fn}
let timer=0,frame=0,visibility=()=>{}
document.addEventListener('visibilitychange',()=>{if(reel.open)visibility()})
function clear(){clearTimeout(timer);cancelAnimationFrame(frame)}
reel.addEventListener('close',clear)
export function story(n:number,bonus=false,result=''){
 clear()
 const whole=n===11,part=tales[n-1],title=n===0?'交班':whole?'黄线外的长椅':n===12?'迟到的乘客':part[1]
 const lines=n===0?opening:whole?[...ending,...(bonus?afterword:[])]:n===12?afterword:[part[3],part[5],part[6],part[4]+'　'+part[7]]
 const img=reel.querySelector('img')!,p=reel.querySelector('canvas')!.getContext('2d')!
 let i=0,auto=true,stamp=performance.now(),left=0,due=0,hiddenAt=0
 const close=()=>{clear();reel.close()}
 function credits(){
  clear();img.src=scenery[15];reel.classList.add('roll');p.clearRect(0,0,960,540)
  by('header').textContent='第四声钟　／　夜班结束'
  by('p').textContent='一百二十七人抵港，三十七人抵城。\n'+(result?result+'\n':'')+'创意方向与试玩反馈　项目主创\n程序、美术、剧本与音乐协作　OpenAI Codex\n武器美术协作　Dot\n\n感谢每一位替我们守过夜的人。'
  by('#auto').hidden=true;by('#skipReel').hidden=true
  by('#nextLine').textContent=result?'查看战绩':'返回档案'
 }
 function advance(){
  if(i>=lines.length){close();return}
  i++
  if(i===lines.length){if(n>=11)credits();else close();return}
  show()
 }
 function schedule(){
  clearTimeout(timer)
  if(!auto||document.hidden||i>=lines.length)return
  due=performance.now()+left
  timer=window.setTimeout(advance,left)
 }
 function hold(){
  clearTimeout(timer)
  if(auto&&due)left=Math.max(120,due-performance.now())
  due=0
 }
 visibility=()=>{
  if(document.hidden){hiddenAt=performance.now();hold()}
  else {if(hiddenAt)stamp+=performance.now()-hiddenAt;hiddenAt=0;schedule()}
 }
 function show(){
  left=Math.max(3100,lines[i].length*194,whole&&i===5?4600:0)
  const tail=n===12||whole&&i>=ending.length
  const bg=tail?15:whole?[9,9,9,14,9,0,8,3,1,15,15][i]:Math.max(0,n-1)
  if(img.dataset.bg!==String(bg)){
   img.dataset.bg=String(bg);img.src=scenery[bg]
   if(!prefs.calm)img.animate([{opacity:.26},{opacity:1}],{duration:760})
  }
  by('header').textContent=(tail?'尾声　迟到的乘客':title)+'　'+(i+1)+' / '+lines.length
  by('p').textContent=lines[i]
  by('#nextLine').textContent=i===lines.length-1?n>=11?'片尾 ▸':'返回':'下一幕 ▸'
  stamp=performance.now()
  if(prefs.calm)paint(stamp)
  if(whole&&i===5)cue('fourth')
  if(tail&&lines[i].includes('铜铃'))cue('pair')
  schedule()
 }
 function paint(t:number){
  if(!prefs.calm)frame=requestAnimationFrame(paint)
  const d=prefs.calm?2:(t-stamp)/1000
  p.clearRect(0,0,960,540)
  if(prefs.calm)t=0
  p.globalCompositeOperation='lighter'
  if(whole&&i===5&&d<2.4&&!prefs.calm){
   const f=Math.max(0,d/2.4)
   p.strokeStyle='rgba(255,212,144,'+(.54*(1-f)**2)+')';p.lineWidth=2-f
   p.beginPath();p.ellipse(480,214,18+350*f,9+146*f,0,0,Math.PI*2);p.stroke()
  }
  for(let j=0;j<37;j++){
   const x=24+j*25,y=322+Math.cos(j*.41)*20
   if(whole&&i===3){
    const f=Math.min(1,Math.max(0,d*.74-j*.018))
    p.strokeStyle='#ffbb5f';p.lineWidth=1.6;p.beginPath();p.moveTo(480,270)
    p.lineTo(480+(x-480)*f,270+((j%2?y:540-y)-270)*f*2.5);p.stroke()
   }else{
    p.fillStyle='rgba(255,199,101,'+(.44+.34*Math.sin(j+t*.001))+')'
    p.fillRect(x+Math.sin((prefs.calm?0:t*.00052)+j)*25,365-(j*37+(prefs.calm?0:t*.019))%300,2,2)
   }
  }
 }
 reel.classList.remove('roll');delete img.dataset.bg
 by('#auto').hidden=by('#skipReel').hidden=false
 by('#auto').textContent='暂停'
 by('#auto').onclick=()=>{if(auto)hold();auto=!auto;by('#auto').textContent=auto?'暂停':'自动';schedule()}
 by('#nextLine').onclick=advance
 by('#skipReel').onclick=()=>{if(n>=11){i=lines.length;credits()}else close()}
 reel.onkeydown=e=>{
  if(e.code==='ArrowRight'||(e.code==='Space'&&document.activeElement===reel)){e.preventDefault();advance()}
 }
 reel.showModal();reel.focus();show();if(!prefs.calm)frame=requestAnimationFrame(paint)
}
