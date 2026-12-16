import assert from 'node:assert/strict'
const boundaries={street:[392,605,723,942,1105,1281,1420,1766,1900,2068,2290,2483,2612,2848],roof:[223,499,724,950,1130,1375,1674,1760,1930,2051,2282,2502,2644],drain:[180,310,339,544,682,751,918,1015,1197,1367,1496,1725,1890,2095,2219,2314,2500,2598,2760],tower:[]}
export function mainRoute(game,obstacle,style,layout,route,pass,maxRetries=3,patrol=0){
 let revives=0
 const blade=style==='blade',usePulse=style==='gun + pulse'
 game.start(layout,patrol)
 let pending=[],area='',stuck=0,prev=0,hunt=false
 for(let frame=0;frame<120*180;frame++){
  if(area!==game.area){
    area=game.area;hunt=false;pending=[...boundaries[area]];if(blade&&area==="street")pending.unshift(204)

  }
  const player=game.player,boss=game.boss
  let jump=pending[0]<=player.x && player.floor
  const slide=player.floor&&area==='roof'&&((player.x>425&&player.x<437)||(player.x>1293&&player.x<1308))
  const range=boss?boss.x-player.x:0
  let axis=boss?(range*player.face<0||Math.abs(range)>(blade?57:157)?Math.sign(range):0):1
  const busy=game.target&&Math.abs(game.target.x-player.x)<186 && player.floor && !game.boardAim
  if(!boss&&busy)axis=0
  if(area==='drain'&&usePulse&&hunt&&game.target&&player.floor&&Math.abs(game.target.x-player.x)<155){axis=player.face*(game.target.x-player.x)<0?Math.sign(game.target.x-player.x):0}
  if(!boss&&player.x>game.map.width-32)axis=-1
  if(axis&&player.x===prev)stuck++;else stuck=0
  prev=player.x
  const escape=!boss&&stuck>8&&!game.boardAim
  const ground=game.map.blocks.some(block=>!block.ledge&&player.x>=block.left&&player.x<=block.right)
  const save=player.airJump&&player.vy>55&&!ground&&player.y>212
  const dodge=boss?.phase==='strike'&&Math.abs(range)<110
  const nearby=blade&&game.enemies.filter(e=>Math.abs(e.x-player.x)<74&&Math.abs(e.y-player.y)<60)
    .sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0]
  // Hold at the edge of blade reach to finish the combo before jumping away.
  if(nearby&&!boss){
    const dx=nearby.x-player.x,dy=nearby.y-player.y
    const safe=game.map.blocks.some(b=>player.x>=b.left+3&&player.x<=b.right-3&&b.top>=player.y&&b.top-player.y<75)
    const visible=!obstacle(game.surfaces,{x:player.x,y:player.y-20},{x:nearby.x,y:nearby.y-12})
    const tight=area==='drain'
    if(visible&&safe&&dx>0&&dx<(tight?60:64)&&Math.abs(dy)<(tight?32:46)){
      axis=0
      jump=false
    }
  }
  // Face a nearby enemy at the start of a cut. The pointer no longer steers.
  if(blade&&nearby&&!boss&&player.swing<=1/120+.00001&&Math.abs(nearby.x-player.x)>4)
    axis=Math.sign(nearby.x-player.x)
  // Land on the first upper deck before crouching for the blade enchantment.
  if(area==='street'&&blade&&!hunt&&!player.flaming&&player.x>=366&&player.x<374&&player.y<=218){
    axis=0
    stuck=0
    jump=false
  }
  if(!boss&&!game.ready&&player.x>=game.map.width-75)hunt=true
  if(hunt&&frame>120*95&&!game.ready&&player.floor&&frame%240<120)jump=true
  if(hunt&&!game.ready&&player.floor&&frame%36===0&&Math.abs(player.x-prev)<2&&game.enemies.length){
    // A missed pack may be behind cover. Retreat, then cross the platforms again.
    if(!game.target&&game.enemies.every(e=>Math.abs(e.x-player.x)>65))jump=true
  }
  if(hunt&&!game.ready&&!(area==='drain'&&usePulse&&busy&&player.ammo>0)){
    const remaining=game.enemies.filter(e=>!e.counted).sort((a,b)=>b.x-a.x)
    const missed=remaining[Math.floor(frame/360)%Math.min(3,remaining.length)]
    if(missed){
      const delta=missed.x-player.x
      axis=Math.abs(delta)>45||delta*player.face<0?Math.sign(delta):0
      if(player.floor&&(player.y-missed.y>20||Math.abs(delta)>90))jump=true
    }
  }
  if(!boss&&!hunt&&blade&&nearby&&player.floor&&Math.abs(nearby.y-player.y)<25&&
     nearby.x-player.x>0&&nearby.x-player.x<53&&!game.boardAim){
    axis=player.face===1?0:1;jump=false
  }
  if(hunt&&game.ready&&player.floor&&player.x<game.map.width-100)jump=true
  if(blade&&nearby&&!boss&&player.floor&&Math.abs(nearby.y-player.y)<38&&Math.abs(nearby.x-player.x)<52){
    axis=player.face*(nearby.x-player.x)<-5?Math.sign(nearby.x-player.x):0
    jump=false
  }
  if(hunt&&!game.ready&&frame>120*70){
    const target=game.enemies.filter(e=>!e.counted).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0]
    if(target&&player.floor&&target.y>player.y+27&&Math.abs(target.x-player.x)<140){
      game.tick({axis:0,jump:true,down:true});continue
    }
  }
  if(jump&&pending[0]<=player.x)pending.shift()
  if(blade&&boss&&player.floor&&Math.abs(range)<80)jump=true
  game.tick({axis,skill:!!(game.skill&&!game.skillWait&&(boss||busy||nearby)),swap:blade&&frame===0,holdingFire:blade,
    pulse:(usePulse||hunt&&!game.ready&&frame>120*75)&&game.enemies.some(enemy=>Math.hypot(enemy.x-player.x,enemy.y-player.y)<140),jump:!!(jump||escape||save||boss?.attack===2&&boss.phase==='warn'&&boss.time<.12),holdingJump:!boss||!blade,roll:!!(slide||dodge),fire:blade?frame%(game.forge.blade?16:20)===0:frame%(usePulse?17:15)===0&&!!(game.target||game.boardAim),down:(blade||pass>=0)&&player.floor&&!jump&&!escape&&(!!game.nearby||!blade&&game.loot.some(b=>!b.taken&&!b.shield&&Math.abs(b.x-player.x)<17&&Math.abs(b.y-player.y)<20))})
  if(game.mode==='choice')game.choose(route)
  if(game.mode==='trait'){
    if(pass===-1){
      const order=blade?['repair','guard']:['guard','repair']
      game.offers[0]=order[game.owned.length]
      game.pick(0)
    }else game.pick(pass)
  }
  if(pass>=0&&game.mode==='dying'&&revives<maxRetries){
    revives++
    while(game.mode==='dying'||game.mode==='waking')game.tick({axis:0})
    area=''
    continue
  }
  if(game.mode!=='play')break
 }

 return revives
}
export function expeditionRoutes(g,action){
const step=(input={})=>g.tick({axis:0,...input})
const use=()=>{step({secret:true});if(g.mode==='trait')g.pick(Math.floor(Math.random()*3))}
function walk(x,door=false,shortcut=false){
 const start=g.journey.layer
 for(let n=0;n<5000;n++){
  if(door&&g.journey.layer!==start)return
  const a=g.player,d=Math.sign(x-a.x),at=Math.abs(x-a.x)<2
  if(g.mode!=='play')throw Error([g.mode,g.map.name,a.x,a.y,x])
  if(at&&a.floor&&a.y===276)return
  const vault=!door&&!a.floor&&a.airJump&&a.vy>0&&a.y>194&&g.map.sites.some(s=>s.kind==='door'&&(s.x-a.x)*d> -25&&(s.x-a.x)*d<80)
  const edge=(!door&&g.map.sites.some(s=>s.kind==='door'&&(s.x-a.x)*d>68&&(s.x-a.x)*d<96))||g.map.blocks.some(b=>!b.ledge&&b.top===a.y&&(d===1?b.right-a.x:a.x-b.left)<30&&(d===1?b.right-a.x:a.x-b.left)>0)
  const hazard=g.map.traps.some(s=>s.y===a.y&&(s.x-a.x)*d>50&&(s.x-a.x)*d<64)||g.map.spikes.some(([l,r,y])=>y===a.y&&(d>0?l-a.x:a.x-r)>24&&(d>0?l-a.x:a.x-r)<32)
  const drop=a.floor&&a.y<276&&g.map.blocks.some(b=>b.ledge&&a.x>=b.left&&a.x<=b.right&&b.top===a.y)&&at
  step({axis:at?0:d,jump:vault||(!a.floor&&a.airJump&&a.vy>0&&a.y>219&&!g.map.blocks.some(b=>!b.ledge&&a.x+d*38>b.left&&a.x+d*38<b.right))||drop||a.floor&&(edge||hazard)&&!at,down:drop||shortcut&&Math.abs(a.x-x)<25,roll:!at&&!a.cooldown&&!a.immune&&Math.abs(x-a.x)>115&&g.bullets.some(b=>b.hostile&&Math.hypot(a.x-b.x,a.y-15-b.y)<35)&&!edge&&!hazard&&g.map.blocks.some(b=>!b.ledge&&a.x>b.left+130&&a.x<b.right-130),holdingJump:true,holdingFire:true,fire:n%22===0,pulse:!g.pulseWait&&g.enemies.some(e=>Math.abs(a.x-e.x)<92)})
 }
 throw Error('stuck '+[g.map.name,x,g.player.x,g.player.y])
}
function visit(kind,id=0){
 const s=g.map.sites.find(s=>s.kind===kind&&s.id===id)
 if(kind==='door'||kind==='pass'){
   const old=g.journey.layer
   walk(s.x,true);assert.notEqual(g.journey.layer,old)
 }else{walk(s.x);assert.equal(action(g),s);use()}
}
function unlock(){
 const s=g.map.sites.find(s=>s.kind==='seal'),l=g.map.sites.find(b=>b.kind==='lift'&&b.top===s.y)
 walk(l.x);use()
 while(g.journey.ride)step()
 assert.equal(g.player.y,l.top)
 for(let n=0;n<150&&!actionAtSeal();n++)step({axis:Math.sign(s.x-g.player.x),holdingFire:true})
 function actionAtSeal(){return action(g)===s}
 assert(actionAtSeal());use()
}
function lamps(lo,hi){
 const points=g.map.sites.filter(s=>s.kind==='camp'&&s.x>Math.min(lo,hi)&&s.x<Math.max(lo,hi))
 if(lo>hi)points.reverse()
 for(const s of points){walk(s.x);use()}
}
// Continuous input only, including the high routes, the inner locks and the return shortcut.
function across(x,y,jump=false,boost=-1){
 const layer=g.journey.layer
 for(let n=0;n<250;n++){
  if(g.journey.layer!==layer)return
  const p=g.player
  if(Math.abs(x-p.x)<2&&p.floor&&p.y===y)return
  step({axis:Math.abs(x-p.x)<2?0:Math.sign(x-p.x),jump:n===boost||jump&&!n,holdingJump:true,
        fire:n%20===0,holdingFire:true,pulse:!g.pulseWait&&g.enemies.some(e=>Math.abs(p.x-e.x)<95)})
 }
 throw Error('missed landing '+[g.map.name,x,y,g.player.x,g.player.y,g.mode])
}
function ascend(){
 assert(action(g)?.top);use()
 for(let i=0;g.journey.ride&&i<192;i++)step()
 assert(!g.journey.ride)
}
function hidden(w){
 if(!w){
  lamps(0,2600);walk(2580)
  across(2736,141,true,43)
  step({swap:true})
  for(let n=0;n<40;n++)step({fire:n===10})
  step({swap:true})
 }else{
  lamps(0,2890);unlock();walk(3720);ascend()
  across(3760,148)
  const aim=g.autoAim;g.autoAim=false
  for(let n=0;n<900&&!g.journey.depth;n++)step({fire:n%15===0})
  g.autoAim=aim
 }
 assert.equal(g.journey.depth,1)
 across(w?3780:2770,w?148:141)
 if(g.journey.layer===0)step()
 assert.equal(g.journey.layer,3)
 walk(w?208:183);ascend()
 across(w?310:255,w?207:203);ascend()
 if(w){
  across(399,116);across(550,167,true);across(582,167)
  across(723,122,true);across(790,122);across(950,101,true,48);across(980,101)
 }else{
  across(323,122);across(475,126,true);across(632,141,true);across(782,112,true)
 }
 assert.equal(action(g)?.kind,'coffer')
 const shield=g.shield,reserve=g.player.reserve
 step({down:true});step({down:true})
 assert.equal(g.shield,shield+2);assert.equal(g.player.reserve,reserve+24)
 visit('pass',1);assert.equal(g.journey.layer,1);assert.equal(g.journey.depth,2)
 if(w)visit('camp')
 unlock()
 walk(w?1160:1690,true,true)
 assert.equal(g.journey.layer,0)
 assert.equal(g.player.y,w?148:141)
 if(!w){lamps(2770,3440);unlock()}
}
function ridge(w){
 const start=g.map.ascent
 const move=(x,y,jump=false,boost=-1)=>across(start+x,y,jump,boost)
 if(w){
  walk(start+166);ascend()
  move(314,134);ascend()
  move(242,38);ascend()
  move(285,-118);move(450,-92,true)
  move(600,-144,true,44);move(702,-144)
  move(852,-92,true);move(923,-92)
  move(1076,-130,true,44);move(1114,-130)
 }else{
  walk(start+112);ascend()
  move(232,119);ascend()
  move(380,-44);ascend()
  move(462,-140);move(622,-109,true)
  move(790,-136,true,42);move(862,-136)
 }
 assert.equal(action(g)?.kind,'coffer')
 assert(g.cameraY< -210)
 step({down:true});assert(g.journey.spent.includes('loft'))
}

function traverse(reverse,profile,patrol=0){
 const {range=255,lead=.08}=profile??{}
 if(!profile){
   Object.assign(g.stats,{life:20,attack:20,crit:10,clears:2})
   Object.assign(g.forge,{gun:20,blade:20})
 }
 g.beginTrip(profile&&!profile.independent?g.nextChapter(0):undefined,patrol)
 for(let w=0;w<2;w++){
  profile?.atEntry?.(w)
  if(g.player.melee){step({swap:true});for(let n=0;n<35;n++)step()}
  const a=w?1400:1110,b=w?4670:4190
  if(reverse==='hidden'||reverse==='ridge')hidden(w)
  else {
  if(reverse){lamps(0,b);unlock();visit('door',1);lamps(3500,w?1450:1880)}
  else{visit('door');lamps(0,w?1450:1880)}
  unlock()
  if(reverse){lamps(w?1450:1880,0);visit('door');lamps(a,b)}
  else{lamps(w?1450:1880,3500);visit('door',1);unlock()}
  }
  assert.equal(g.journey.keys,3)
  lamps(b,6000)
  if(reverse==='ridge'){
   ridge(w)
   assert(g.journey.spent.includes('coffer'))
  }
  visit('gate')
  assert.equal(g.journey.layer,2)
  for(let n=0;n<18000&&g.mode==='play';n++){
    const dx=g.boss.x-g.player.x
    if(!profile||profile.tactical){
      const p=g.player,e=g.boss,warn=e.phase==='warn',rush=e.phase==='strike'
      let axis=p.face*dx<0||Math.abs(dx)>range?Math.sign(dx):0
      let jump=false
      if(w&&Math.abs(p.x-316)<48)axis=p.x<316?-1:1
      if(w&&Math.abs(p.x-543)<46)axis=p.x<543?-1:1
      if(!e.attack&&(warn||rush)){
        if(w){
          if(Math.abs(p.x-e.target.x)<106)axis=e.target.x<310?1:-1
        }else{
          const until=warn?e.time+.58*Math.abs(dx)/(Math.abs(dx)+45):Math.abs(dx)/Math.abs(e.speed)
          jump=until<.24+lead&&(p.x-e.x)*e.face>=0
        }
      }
      if(w&&warn&&e.attack===1&&e.time<lead+.035)jump=true
      if(g.bullets.some(b=>b.hostile&&b.y>240&&(p.x-b.x)*b.vx>0&&Math.abs(b.x-p.x)<(w?24:44)+lead*170))jump=true
      step({axis,skill:!!g.skill&&!g.skillWait,jump:p.floor&&jump,holdingJump:true,holdingFire:true,fire:n%15===0,pulse:!g.pulseWait&&Math.abs(dx)<105})
      continue
    }
    // Route verification avoids the vents. Difficulty sampling keeps the original pursuit policy.
    const vent=profile.evade&&w===1&&Math.abs(g.player.x-316)<48
    const high=profile.evade
    const dodge=high&&g.boss.phase==='warn'&&g.boss.time<.15&&(g.boss.attack===0||w&&g.boss.attack===1)
    step({skill:!!g.skill&&!g.skillWait,jump:g.player.floor&&(dodge||(w===1||high)&&g.bullets.some(b=>b.hostile&&b.y>230&&Math.abs(b.x-g.player.x)<70)),holdingJump:true,axis:vent?(g.player.x<316?-1:1):g.player.face*dx<0||Math.abs(dx)>range?Math.sign(dx):0,holdingFire:true,fire:n%15===0,pulse:!g.pulseWait&&Math.abs(dx)<105,roll:!dodge&&g.boss.phase==='warn'&&g.boss.time<lead&&!g.player.cooldown})
  }
  assert.equal(g.mode,'won',JSON.stringify([g.mode,g.boss?.hp,g.player.hp,w]))
  if(!profile)console.log('cleared',reverse,w,g.kills,g.player.hp)
  if(!w)g.beginTrip(g.tripSave)
 }
}
 return {traverse,visit,use}
}


