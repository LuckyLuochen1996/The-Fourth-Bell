const fs=require('fs')
eval(fs.readFileSync('checks/route052.cjs','utf8').split('for(const style')[0]+ `
const {entry,p:old}=require('../../../fixtures/blade-nine.json'),{fightPass}=require('./pass53.mjs')
Object.assign(p,old);j.sync();boot()
for(let run=0;run<55;run++){
 const start=p.ore
 g.playValley(false,false,entry)
 if(g.player.melee){g.tick({axis:0,swap:true});for(let i=0;i<36;i++)g.tick({axis:0})}
 for(let i=0;i<10500&&g.mode==='play'&&!g.valley.arena;i++){
  const a=g.player,s=g.valley,e=g.enemies[0]
  if(s.side&&e){
   const dx=e.x-a.x
   g.tick({jump:a.floor&&(e.kind==='owl'||a.y>e.y+28)||!a.floor&&a.airJump&&a.vy>0&&a.y>e.y+24,down:a.floor&&a.y<e.home-30&&i%12===0,holdingJump:true,axis:Math.abs(dx)>70||Math.sign(dx)!==a.face?Math.sign(dx):0,holdingFire:true,fire:i%14===0,pulse:i%500===50,skill:i%640===65})
   continue
  }
  const x=s.side?570:s.relics===0?1190:s.relics===1?3710:5340
  const jump=a.floor&&g.map.blocks.some(b=>!b.ledge&&b.left-a.x>0&&b.left-a.x<48&&b.top<a.y)
  const near=Math.abs(x-a.x)<19
  const drop=near&&a.floor&&a.y<276
  g.tick({axis:near?0:Math.sign(x-a.x),secret:near&&!!g.vaultAction,jump:jump||drop,down:drop,holdingJump:true,holdingFire:true,fire:i%16===0,skill:i%970===150})
 }
 console.log(run,g.mode,g.valley.relics,g.player.x,g.player.y,g.player.hp,g.valley.side,g.enemies.length,p.ore)
 if(g.valley.arena){assert.equal(g.valley.relics,3);fightPass(g,true,10)}
 console.log('result',g.mode,g.boss?.hp,g.player.hp,g.player.melee,p.ore-start)
 assert(!g.invincible)
 if(g.mode==='won'){assert(j.bless(9,2));console.log('END',p.stats.clears);break}
 if(g.mode!=='dying')throw Error('route stalled')
 for(let i=0;i<10;i++)for(const k of ['attack','life','blade'])j.upgrade(k,k==='blade'?p.forge.blade:p.stats[k])
 if(p.forge.blade===90)j.learn('blade',2,p.stats.skills.blade[2])
 j.sync();boot()
}
assert.equal(p.stats.clears,10)
`)
