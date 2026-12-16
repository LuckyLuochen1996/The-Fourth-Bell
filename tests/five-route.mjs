import assert from 'node:assert/strict'
export function finishPass(g,blade,id=5){
  const stats=g.stats,ore=g.bag.stash.ore
  if(id===10&&process.argv.includes('--legacy-boost')){
    Object.assign(g.stats,{life:90,attack:90,crit:20})
    Object.assign(g.forge,{gun:90,blade:90})
  }
  g.playValley(false,false,g.passEntry(true,id))
  const fly=(g,axis)=>{
 let stuck=0
 for(let i=0;i<5400&&g.mode==='play'&&!g.valley.arena;i++){
   const a=g.player,prior=a.x
   if(axis<0&&a.x<110)return
   const jump=a.floor&&g.map.blocks.some(b=>!b.ledge&&(axis>0?b.left-a.x:a.x-b.right)>0&&(axis>0?b.left-a.x:a.x-b.right)<48&&b.top<a.y)
   g.tick({axis,jump,holdingJump:true,holdingFire:true,fire:i%16===0,skill:i%970===150,roll:i%485===40})
   if(a.x===prior)stuck++;else stuck=0
   if(stuck>60)break
 }
 console.log(g.mode,g.player.x,g.player.y,g.player.hp,g.valley.flag,g.valley.arena)
}

  fly(g,1)
  assert(g.valley.arena)
  const start=g.elapsed
  fightPass(g,blade,id)
  console.log('V',blade?'blade':'gun',g.mode,g.player.hp,g.boss?.hp,g.bag.stash.ore-ore,(g.elapsed-start).toFixed(2))
  assert.equal(g.mode,"won");assert.equal(stats.clears,id);assert.equal(stats.moons,id*(id+1)/2)
}
export function fightPass(g,blade,id){

 for(let i=0;i<12000&&g.mode==='play';i++){
   const e=g.boss,a=g.player,dx=e.x-a.x,d=Math.abs(dx),side=Math.sign(dx)
   const incoming=g.bullets.some(b=>b.hostile&&Math.hypot(b.x-a.x,b.y-a.y+18)<48)
   if(id>=9){

     const warn=e.phase==='warn',strike=e.phase==='strike'
     const jump=a.floor&&(warn&&e.time<.08&&e.attack===3||blade&&e.attack===1&&a.y>e.y+39&&d<125)
     const escape=id===9&&e.attack===2&&(warn&&e.time<.33||strike)
     const roll=strike&&(e.attack===0||id===10&&e.attack===1)&&d<76&&a.floor
     const offset=e.target.x+(e.target.x<320?70:-70)
     const axis=id===10&&warn&&e.attack===3?Math.sign((a.x<320?152:488)-a.x):roll?side:escape?Math.abs(offset-a.x)<4?0:Math.sign(offset-a.x):d>(blade?34:124)||a.face!==side?side:0
     g.tick({axis,jump,roll,holdingJump:true,swap:i===0&&a.melee!==blade,holdingFire:true,fire:i%14===0,guard:(incoming||warn&&e.attack===3&&e.time<.08)&&!a.wardCD,pulse:incoming&&!g.pulseWait,skill:d<155&&!g.skillWait&&Math.abs(a.y-e.y)<36})
     continue
   }
   if(id===8){
     const warn=e.phase==='warn',strike=e.phase==='strike'
     const jump=a.floor&&(warn&&e.time<.15&&[0,3].includes(e.attack)||blade&&a.y>e.y+39&&d<125||incoming&&a.wardCD>0)
     const roll=strike&&e.attack===2&&e.time<.39&&e.time>.27||strike&&e.attack===0&&d<71&&a.floor
     const axis=d>(blade?34:127)||a.face!==side?side:0
     g.tick({axis,jump,roll,holdingJump:true,swap:i===0&&a.melee!==blade,holdingFire:true,fire:i%14===0,guard:incoming&&!a.wardCD,pulse:incoming&&!g.pulseWait,skill:d<152&&!g.skillWait&&Math.abs(a.y-e.y)<38})
     continue
   }
   if(id===7){
     const curl=e.attack===0,arm=e.attack===2,warn=e.phase==='warn',strike=e.phase==='strike'
     const jump=a.floor&&(curl&&((warn&&e.time<.1&&d<142)||(strike&&d<154&&e.time>.16))||arm&&warn&&e.time<.07||blade&&a.y>e.y+37&&d<120)
     const roll=arm&&strike&&e.time>.52||curl&&strike&&d<66&&a.floor
     const axis=d>(blade?34:130)||a.face!==side?side:0
     g.tick({axis,jump,roll,holdingJump:true,swap:i===0&&a.melee!==blade,holdingFire:true,fire:i%14===0,guard:incoming&&!a.wardCD,pulse:incoming&&!g.pulseWait,skill:d<155&&!g.skillWait&&Math.abs(a.y-e.y)<36})
     continue
   }
   const jump=blade?a.floor&&(a.y>e.y+36&&d<126||e.phase==='warn'&&e.time<.31&&e.attack!==2):a.floor&&(
     e.phase==='warn'&&e.attack===0&&e.time<.14||
     e.phase==='warn'&&e.attack===2&&e.time<.08||
     e.phase==='strike'&&e.attack===2&&e.time<.28||
     incoming&&a.wardCD>0)
   const roll=blade?e.phase==='warn'&&e.attack===2&&e.time<.11:e.phase==='strike'&&e.attack===0&&d<70&&a.floor
   const axis=a.face!==side||d>32?side:0
   g.tick({axis,swap:i===0&&a.melee!==blade,jump,holdingJump:true,roll,guard:!blade&&incoming&&!a.wardCD,fire:i%22===0,holdingFire:true,skill:d<155&&!g.skillWait&&Math.abs(a.y-e.y)<36})

 }

}
