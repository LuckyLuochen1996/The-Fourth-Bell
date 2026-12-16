import {story} from './story'
import {prefs,bindings,displayKey,assign,savePrefs} from './preferences'
import {backdrops,chooseBackdrop} from './bells'
import {tales,opening,ending,afterword} from './chronicle'
import {caches,districts} from './satchel'
import type {Run} from './run'

export function station(g:Run,unlock:()=>void,start:()=>void,bonus:()=>boolean){
 const q=(id:string)=>document.getElementById(id)!
 const box=q('station') as HTMLDialogElement,content=q('stationBody')
 const close=()=>box.close()
 const test=!!document.body.dataset.trial
 let preview=false
 const action=(label:string,fn:()=>void,small='',parent:HTMLElement=content)=>{
   const btn=document.createElement('button');btn.textContent=label
   if(small){const hint=document.createElement('small');hint.textContent=small;btn.append(hint)}
   btn.onclick=fn;parent.append(btn);return btn
 }
 function mark(str:string,tag='p',parent:HTMLElement=content){
   const node=document.createElement(tag);node.textContent=str;parent.append(node);return node
 }
 function open(name:string,sub:string,kind=''){
   unlock();q('stationHeading').textContent=name;q('stationLabel').textContent=sub
   content.replaceChildren();content.className=kind
   if(!box.open)box.showModal()
   content.scrollTop=0;q('stationClose').focus({preventScroll:true})
 }
 function link(id:string,label?:string,sub=''){
   const target=q(id)
   if(!target.hidden)action(label||target.textContent||id,()=>{close();target.click()},sub)
 }
 function read(n:number){
   const part=tales[n-1]
   open(n===0?'交班':n===11?'黄线外的长椅':n===12?'迟到的乘客':part[1],
    n===0?'序　／　汐灯街口':n===11?'终　／　第四声钟':n===12?'尾声　／　早班列车':String(n).padStart(2,'0')+'　／　'+part[0],'pages')
   if(n===0||n>10){
     for(const a of n===0?opening:n===11?ending:afterword)mark(a)
     if(n===11)mark('一百二十七人抵港，三十七人抵城。　☾　夜班结束','blockquote')
   }else{
     const still=document.createElement('img');still.src=scenery[n-1];still.className='memoryStill';still.alt=part[0];content.append(still)
     mark(part[3]);mark(part[2]+'的记忆','h3');mark(part[5]);mark(part[6]);mark(part[4],'h3');mark(part[7],'blockquote')
   }
   const row=mark('','div');row.className='pageLinks'
   action('放映',()=>story(n),'',row)
   action('目录',book,'',row)
   if(n>0&&can(n-1))action('上一页',()=>read(n-1),'',row)
   if(n<12&&can(n+1))action('下一页　›',()=>read(n+1),'',row)
   if(!n&&g.mode==='title')action('出发',()=>{close();q('start').click()},'',row)
 }
 const can=(n:number)=>preview||!n||(n===12?bonus():!!(g.stats.defeated&(1<<Math.min(n-1,9))))
 function book(){
   open('夜班档案',preview?'测试阅览　／　含结局剧透':'汐灯站　／　零号巡卫','stack')
   if(test)action(preview?'恢复正常目录':'预览全篇 · 含剧透',()=>{preview=!preview;book()},'不写入进度')
   if(can(11))action('片尾放映',()=>story(11,can(12)),'重温 · 不发奖')
   action('序　交班',()=>read(0),'巡查单')
   tales.forEach(([z,t,b],i)=>{
     const prefix=String(i+1).padStart(2,'0')+'　'
     if(can(i+1))action(prefix+t,()=>read(i+1),z+' · '+b)
     else mark(prefix+'未归档','div').className='secretEntry'
   })
   if(can(11))action('终　黄线外的长椅',()=>read(11),'第四声钟')
   if(can(12))action('尾声　迟到的乘客',()=>read(12),'早班列车')
   action('遗物图鉴',relics,g.bag.stash.archive.length+' / 3')
 }
 function relics(){
   open('遗物图鉴','旧线　／　已入库','pages')
   for(const d of districts){
     const a=caches[d]
     if(g.bag.stash.archive.includes(d)){mark(a.name,'h3');mark(a.story)}
     else mark('◇　尚未收录')
   }
   action('返回档案',book)
 }
 let waiting=''
 function keys(){
  open('按键与手柄','战斗按键　／　选择操作后按字母或空格，重复键互换','stack')
  for(const k of Object.keys(bindings)){
   const b=action(bindings[k]+'　'+displayKey(k),()=>{waiting=k;keys()})
   if(waiting===k){b.textContent='等待输入 · '+bindings[k];b.focus()}
  }
  action('恢复默认',()=>{waiting='';prefs.map={};savePrefs();keys()})
  action('返回设置',()=>{waiting='';setup()})
  mark('保留 W 跳跃、F 全屏、M 静音、P 暂停、V 试装。方向键、Shift、鼠标与触控不受改键影响。','p')
  mark('标准手柄　方向 / 左杆移动与导航，A 确认或跳，B 返回或翻滚，X 攻击，Y 换武器，LB 格挡，RB 元素技，LT 脉冲，RT 换弹，View 互动，Start 暂停。','p')
 }
 box.addEventListener('close',()=>{waiting=''})
 box.addEventListener('keydown',e=>{
  if(!waiting)return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.key==='Escape'){waiting='';keys();return}
  if(!assign(waiting,e.code)){q('stationLabel').textContent='该键不可用，请选择其他字母或空格';return}
  waiting='';keys();if(!savePrefs())q('stationLabel').textContent='本次改键仅在当前页面生效'
 },true)
 function video(){
  open('画面与反馈','自适应横屏　／　1280 × 720 内部画布','stack')
  for(const [k,name,yes,no] of [['lite','画面','轻量','标准'],['cap','战斗绘制','30 帧','跟随屏幕'],['numbers','伤害数字','开','关'],['calm','减弱震屏与闪光','开','关'],['vibration','受击振动','开','关']] as const){
   if(k==='vibration'&&!navigator.vibrate)continue
   action(name+'　'+(prefs[k]?yes:no),()=>{prefs[k]=!prefs[k];video();if(!savePrefs())q('stationLabel').textContent='本次设置仅在当前页面生效'})
  }
  action('返回设置',setup)
 }
 function setup(){
   open('游戏设置','操作与声音　／　长夜未尽','stack')
   action('按键与手柄',keys,'重设 · 操作速查')
   action('画面与反馈',video,'画质 · 帧率 · 数字')
   link('mixOpen','声音设置','总音量 · 配乐 · 音效 · 环境')
   link('audio','静音开关','M')
   link('fullscreen','切换全屏','F')
   if(getComputedStyle(q('tune')).display!=='none')link('tune','触控布局')
   if(g.stats.defeated&512)action('标题背景',()=>{
     open('标题背景','汐灯站　／　重温','stack')
     backdrops.forEach((name,i)=>action(name,()=>{chooseBackdrop(i);close()}))
   },'已通关')
   action('查看操作',()=>{
     open('操作速查','默认键盘　／　触屏','pages')
     for(const line of ['A / D 或方向键移动　空格跳跃、二段跳　K 或 Shift 翻滚','J 或左键攻击　U 切换枪刀　R 换弹　Q 切换辅助瞄准','H 瞬挡　L 潮汐脉冲　1 / 2 / 3 选技　I 施放元素技能','S 或 ↓ 蹲下拾取　连按两次下穿平台　E 互动　B 在营地或锻炉处整备','Tab 展开地图　Esc 暂停　暂停时 I 查拾遗录、V 试装','触屏可点右上角地图，使用方向、跳跃和动作按钮。进入触控布局可拖动按钮。'])mark(line)
     action('返回设置',setup)
   })
 }
 function credits(){
   open('制作记录','THE FOURTH BELL　／　V0.52.6','pages')
   mark('从《苔林巡卫 · 夜班》到《第四声钟》','h3')
   mark('创意方向与试玩反馈　项目主创')
   mark('程序、美术、剧本及音乐协作　OpenAI Codex')
   mark('武器美术协作　Dot')
   mark('本作使用 Phaser、Canvas 与 Web Audio。配乐以原创乐谱和程序合成音色演奏。')
   mark('营地《候车灯》　／　标题曲《长夜未尽》　／　汐灯街口《月下孤灯》')
   mark('感谢每一位替我们守过夜的人。','blockquote')
 }
 function leave(){
   open('离开游戏','汐灯站　／　交接','pages')
   const android=location.origin==='https://appassets.androidplatform.net'
   mark(android?'离开后下次将从最近一次成功保存的进度继续。未入库的星砂不会保留。':'浏览器版请关闭当前标签页或窗口。下次请用同一浏览器打开原文件，继续最近一次成功保存的进度。')
   if(android)action('退出试玩',()=>{location.href='fourthbell://exit'})
   mark(q('record').textContent||'尚无行动记录。','blockquote')
   action('留在车站',close)
 }
 function reset(){
   open('重新开始夜班','请确认　／　主线进度','pages')
   mark('将从汐灯街口重新出发，覆盖当前主线检查点，放弃本轮临时强化和未入库收获。')
   mark('保留永久强化、入库星砂、月印、遗物、手札和已解锁地区。独立远征进度不变。')
   const row=mark('','div');row.className='pageLinks'
   action('取消',close,'',row).focus()
   action('确认重新开始',()=>{close();start()},'',row).id='restartYes'
 }
 q('stationClose').onclick=close
 q('bookOpen').onclick=()=>{preview=false;book()};q('newRun').onclick=reset
 q('prefsOpen').onclick=setup;q('creditsOpen').onclick=credits;q('leaveOpen').onclick=leave
 q('listenTitle').onclick=()=>{unlock();q('listenTitle').textContent='♫　长夜未尽'}
 box.addEventListener('keydown',e=>{
   if(e.key==='Escape')return
   if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault()
    const list=Array.from(box.querySelectorAll('button'))
    const i=list.indexOf(document.activeElement as HTMLButtonElement)
    list[(i+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1)+list.length)%list.length].focus()
   }
 })
 return {book,read,can}
}
