export function engage(g,frame){
 const p=g.player
 const target=g.enemies.filter(e=>e.summon).sort((a,b)=>Math.abs(p.x-a.x)-Math.abs(p.x-b.x))[0]
 if(!target||!g.theatre?.director)return false
 const dx=target.x-p.x,d=Math.abs(dx)
 const axis=d>(p.melee?31:94)||dx*p.face<0?Math.sign(dx):0
 const imminent=g.enemies.some(e=>e.phase==='warn'&&e.time<.09&&Math.abs((e.kind==='sentry'?e.target.x:e.x)-p.x)<78)
 g.tick({axis,fire:frame%17===0,holdingFire:true,skill:d<145&&!g.skillWait,pulse:d<108&&!g.pulseWait,roll:imminent&&!p.cooldown,jump:imminent&&p.floor&&!!p.cooldown,holdingJump:true})
 return true
}

export function stageFight(g,i,blade){
   if(engage(g,i))return
   const e=g.boss,a=g.player,dx=e.x-a.x,d=Math.abs(dx),side=Math.sign(dx)
   const jump=a.floor&&(a.y>e.y+36&&d<126||e.phase==='warn'&&e.time<.31&&e.attack!==2)
   const roll=e.phase==='warn'&&e.attack!==3&&e.time<.09&&!a.cooldown
   const guard=g.enemies.some(b=>b.summon&&b.phase==='warn'&&b.time<.10&&Math.abs(b.x-a.x)<80)&&!a.wardCD
   const axis=a.face!==side||d>(blade?32:145)?side:0
   g.tick({axis,swap:!i&&a.melee!==blade,jump:jump&&!roll,holdingJump:true,guard,roll,fire:i%22===0,holdingFire:true,skill:!e.shift&&d<155&&!g.skillWait&&Math.abs(a.y-e.y)<36})
}
