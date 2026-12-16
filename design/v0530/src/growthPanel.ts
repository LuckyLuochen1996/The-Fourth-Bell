import type {Journal} from './journal'
import type {Run} from './run'
import type {Tool} from './forge'
import {giftFactor,giftNames,giftSummary,abilityCost,ratios,skillTitles} from './progression'
import {iconArt} from './mobile'
import {tales} from './chronicle'

const ordinal=(n:number)=>'零一二三四五六七八九'[n]+'阶'
const notes={
 blade:['向前突进，往返四斩后回到起点。','上挑追斩后砸落。面对抗挑空的目标，改为贴身追斩。','月轮内连续六击，末段集中爆发。'],
 gun:['沿瞄准方向发射火球，命中后爆炸并灼烧。','火龙锁定目标，六段爆裂并附加灼烧。','焰圣剑从高处坠落，在落点周围造成伤害。']
}
export function growthPanel(game:Run,j:Journal,play:()=>void){
 let afterTree=()=>{}

 const d=document.createElement('dialog')
 d.id='growth';d.setAttribute('aria-labelledby','growthTitle')
 document.body.append(d)
 const a=game.stats,p=j.data.profile
 let required=false
 d.addEventListener('close',()=>{const fn=afterTree;afterTree=()=>{};fn()})
 const q=(s:string)=>d.querySelector<HTMLButtonElement>(s)!
 d.oncancel=e=>{
  if(required)e.preventDefault()
  else if(q('#undo')){e.preventDefault();q('#undo').click()}
 }
 d.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  const nodes=Array.from(d.querySelectorAll<HTMLButtonElement>('button:enabled'))
  const i=nodes.indexOf(document.activeElement as HTMLButtonElement)
  const step=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1
  nodes[(i+step+nodes.length)%nodes.length]?.focus()
 }
 function open(){
  if(!d.open)d.showModal()
  q('[autofocus]')?.focus()
 }
 function tree(k:Tool,i=0,confirm=false,notice=''){
  required=false
  const row=a.skills[k],n=row[i],price=abilityCost(i,n),lock=i>0&&!row[i-1]
  const hue=k==='blade'?'#79ffe6':'#ffc274'
  d.style.setProperty('--tone',hue)
  const hit=(r:number)=>Math.round(game.skillPower(k,i,r)*giftFactor(a,1))
  const status=lock?'先学习「'+skillTitles[k][i-1]+'」':n===9?'已满九阶':price>p.ore?'还差 '+(price-p.ore)+' 星砂':''
  const next=Math.min(9,n+1),desc=k==='gun'?['三阶起三连发，倍率为全段合计。','五阶留下火地，六阶追加炎柱。','八阶扩大范围，九阶追加第二剑。'][i]:'四阶强化刃光，七阶追加终击光环。'
  d.innerHTML=`<header><h2 id="growthTitle">${k==='blade'?'月刃':'巡卫枪'} <span>／ 主动技能树</span></h2><b>✦ 星砂　${p.ore}</b><button id="treeBack">返回锻炉</button></header>
   <section class="branches" aria-label="选择招式">${row.map((r,x)=>`<button data-node="${x}" aria-pressed="${x===i}" ${x===i?'autofocus':''}>${iconArt(k==='blade',x,'node')}<span>${skillTitles[k][x]}<small>${r?ordinal(r):x&&!row[x-1]?'未开放':'待学习'}　·　${4+2*x} 秒</small></span></button>`).join('')}</section>
   <section class="lesson"><h3>${skillTitles[k][i]}<small>枪刀共享冷却　${4+i*2} 秒</small></h3>
    <p>${notes[k][i]}<br>${desc}</p>
    <div class="steps9">${ratios[k][i].map((v,x)=>`<span class="${x<n?'lit':x===n?'next':''}">${x+1}<small>${v}%</small></span>`).join('')}</div>
    <p class="total">全段倍率　${ratios[k][i][n-1]||0}% ${n<9?' → '+ratios[k][i][n]+'%':''}<br>预计伤害　${n?hit(n):0} ${n<9?' → '+hit(next):''}</p>
    <div class="foot"><span role="status">${notice||status||(confirm?'确认消耗 '+price+' 星砂？':'✦ '+price+' 星砂')}</span>${confirm?'<button id="undo">取消</button>':''}<button id="learn" ${status?'disabled':''}>${confirm?'确认':n===9?'已满阶':n?'升至'+ordinal(next):'学习技能'}</button></div>
   </section>`
  q('#treeBack').onclick=()=>d.close()
  d.querySelectorAll<HTMLButtonElement>('[data-node]').forEach(b=>b.onclick=()=>tree(k,+b.dataset.node!))
  if(confirm)q('#undo').onclick=()=>tree(k,i)
  q('#learn').onclick=()=>{
   if(!confirm){tree(k,i,true);q('#learn').focus();return}
   if(!j.learn(k,i,n)){tree(k,i,false,j.warning||'请重新选择');return}
   play();tree(k,i,false,j.warning||'已保存 · '+ordinal(next))
  }
  open()
 }
 function choose(index:number,done:()=>void,reward=''){
  required=true
  const old=a.gifts[index]
  d.style.setProperty('--tone','#80ffe0')
  d.innerHTML=`<header><h2 id="growthTitle">${tales[index][0]} <span>／ 永久赐福</span></h2><b>${reward||'已通关 · 补领'}</b></header>
   <section class="vows">${giftNames.map((label,x)=>`<button data-vow="${x+1}" aria-pressed="${old===x+1}" ${(old||1)===x+1?'autofocus':''}><i>${['✦','♡','⁂'][x]}</i><strong>${label}</strong><small>${['提高最终伤害','提高基础生命上限','提高角色基础攻击'][x]}</small></button>`).join('')}</section>
   <section class="pledge"><p>${giftSummary(a)}</p><div class="foot"><span role="status">${old?'已选 '+giftNames[old-1]+'，改选会替换本关赐福':'每关保留一项，跨关与读档后有效'}</span><button id="take" ${old?'':'disabled'}>${old?'保留原选择':'确认赐福'}</button></div></section>`
  let id=old
  const list=d.querySelectorAll<HTMLButtonElement>('[data-vow]')
  list.forEach(b=>b.onclick=()=>{
   id=Number(b.dataset.vow)
   list.forEach(v=>v.setAttribute('aria-pressed',String(v===b)))
   q('#take').disabled=false;q('#take').textContent=id===old?'保留原选择':'确认赐福'
   const projected={...a,gifts:a.gifts.map((v,k)=>k===index?id:v)}
   q('.pledge p').textContent=giftSummary(projected)
   if(!old)q('[role=status]').textContent='本关选择 '+giftNames[id-1]+'，确认后永久生效'
  })
  q('#take').onclick=()=>{
   if(!j.bless(index,id)){q('[role=status]').textContent=j.warning||'未保存，请重试';return}
   play();required=false;d.close();done()
  }
  open()
 }
 return {tree:(k:Tool,after:()=>void)=>{afterTree=after;tree(k)},choose,get open(){return d.open}}
}
