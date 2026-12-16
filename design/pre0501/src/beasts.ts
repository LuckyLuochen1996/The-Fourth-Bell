import {rect as r,poly as f,line as l,glow,ink,gold,mint,type Pen} from './pixels'
import {newBody} from './menagerie'
import type {Enemy} from './run'
export function beast(p:Pen,e:Enemy,fall:number){
 const k=e.form,t=e.clock,big=e.kind==='wolf',wind=e.phase==='warn',rush=e.phase==='strike'
 const fire=k==='kiln'||k==='crab',rage=big&&e.awake
 const rim=wind?'#fff5ba':rage?'#ff683b':fire?'#ed9760':mint
 const shell=fire?'#883f42':'#21616a',dark=fire?'#452639':'#193249',spark=fire?'#ff6537':'#62e5e3'
 const bob=Math.round(Math.sin(t*5)*2),charge=wind?1-Math.min(1,e.time/(e.windup??1)):0
 const lift=charge*charge*(3-2*charge)
 const high=e.attack===1?!e.echo:e.echo
 const note=e.attack===0?0:high?-1:1
 const slam=big&&e.attack===2&&wind?Math.min(1,e.time/.115):1
 const spent=big&&e.phase==='rest'?Math.min(1,e.time*4):0
 p.save();p.scale(1,Math.max(.14,1-fall*.8))
 if(big){
  // The furnace opens in segments. The crown sways with the stag's stride.
  p.save();p.translate(fire?0:6,fire?-40:-63+bob+(e.attack===0?14:note*21)*lift)
  const turn=fire?t*(rage?1.7:.6)+(e.shift?e.shift*6:lift):Math.sin(t*2)*.12+(e.shift?e.shift*6:e.attack===0?lift*.7:0)
  const count=fire?16:9
  for(let i=0;i<count;i++){
   const a=turn+(fire?2*Math.PI*i/count:Math.PI*(1+i/8))
   const v=(fire?41:38)+lift*6+(e.shift?12:0)
   const x=v*Math.cos(a),y=v*Math.sin(a)
   if(fire){
    p.save();p.translate(x,y);p.rotate(a)
    r(p,ink,-12,-6,21,12);r(p,'#88424a',-10,-4,17,8)
    r(p,rage||wind?'#ffdd81':'#ef7350',4,-4,3,8);p.restore()
   }else{
    if(i)l(p,'#a9e5bc',v*Math.cos(a-Math.PI/8),v*Math.sin(a-Math.PI/8),x,y,2)
    if(wind&&e.attack!==0&&charge>i/11)glow(p,x,y,13,high?'#91fffdcf':'#ff992acf')
    f(p,rage?'#ff9861':gold,[x,y-6,x+4,y,x,y+6,x-4,y])
    l(p,'#fffbd1',x,y-3,x,y+2)
   }
  }
  p.restore()
 }
 if(k==='warden'||k==='lantern'||k==='snail'||k==='glider'){
  newBody(p,e)
 }else if(k==='ray'||k==='moth'){
  p.translate(0,-16+bob)
  for(const d of [-1,1]){
   const u=wind?-18:Math.sin(t*10)*13,x=d*(k==='ray'?27:20)
   f(p,ink,[0,5,x,u-8,x*.8,u+6,x*.52,12,0,9])
   f(p,k==='ray'?'#4d83bc':'#9583bd',[0,3,x,u-6,x*.64,u+6,x*.33,9])
   l(p,rim,0,2,x,u-6,2)
   l(p,'#332252',x*.4,5,x*.93,u-2,2)
   l(p,'#e5a6cf',x*.42,5,x*.73,u+5,1)
   l(p,rim,d*3,-5,d*8,-13,1);r(p,gold,x*.64,u,3,3)
   l(p,ink,0,3,d*6,15+bob,2)
  }
  f(p,ink,[-7,-5,3,-10,10,1,0,9,-6,4]);r(p,rim,3,-5,5,3)
  r(p,'#585797',-4,-4,5,9);r(p,'#f8e2aa',-3,0,4,1)
  if(k==='ray')for(let i=0;i<8;i++)r(p,'#75b5da',-5-i*3,4+Math.sin(i*.68+t*6)*3+i,4,2)
  if(wind)glow(p,4,0,12+charge*20,'#ffe395c9')
 }else if(fire){
  if(!big)p.scale(.54,.52)
  for(const d of [-1,1]){
   for(let i=0;i<(big?1:3);i++){
    const x=d*(12+i*9)
    l(p,ink,x,-21,x*1.4,-4,11);r(p,ink,x*1.4-7,-7,16,7);r(p,shell,x*1.4-7,-8,16,3)
   }
  }
  p.translate(0,bob+charge*(e.attack===0?11:-3))
  f(p,ink,[-27,-48,-13,-61,14,-61,29,-44,17,-12,-18,-12])
  for(const d of [-1,1]){
   r(p,dark,12*d-4,-69,10,21);r(p,rim,12*d-5,-68,12,3)
   for(let i=0;i<6;i++){
    const u=(i*.17+t*1.4)%1
    r(p,spark,12*d+Math.sin(u*6+i)*4,-68-u*(wind?42:14),3,4)
   }
   const x=d*(32+(big&&e.attack===1?lift*12:0)),y=-28+(big&&e.attack===2?-45*lift*slam+12*(1-slam):0)+d*bob+spent*12
   l(p,dark,16*d,-46,x,y,16)
   r(p,ink,x-12,y-15,25,31);r(p,shell,x-9,y-13,19,24);r(p,'#b96146',x-8,y-12,4,23);r(p,'#512435',x+6,y-12,3,23)
   for(let i=-11;i<12;i+=9)r(p,i===-11?rim:dark,x-9,y+i,19,3)
  }
  for(const d of [-1,1]){
   f(p,ink,[d*13,-60,d*34,-66,d*42,-41,d*19,-40])
   f(p,shell,[d*16,-57,d*32,-61,d*37,-46,d*24,-46])
   l(p,rim,d*15,-57,d*32,-61,2)
   r(p,gold,d*29-2,-54,4,4)
  }
  r(p,shell,-18,-53,36,32);r(p,ink,-16,-50,32,8)
  r(p,rim,2,-49,13,4);r(p,ink,-12,-38,26,19)
  if(big){
   f(p,ink,[-16,-60,-7,-73,9,-73,18,-58,12,-50,-12,-50])
   for(const d of [-1,1]){
    l(p,'#dc8751',0,-69,d*13,-57,4)
    l(p,rim,d*3,-54,d*10,-58,3)
    for(let i=0;i<3;i++)r(p,rage?'#fff097':'#d76539',d*23-3,-40+i*6,7,3)
   }
  }
  glow(p,0,-29,wind?47:24,'#ff6025e3')
  for(let i=-9;i<12;i+=5)r(p,wind?rim:gold,i,-35,3,13)
  if(big&&e.attack===1){
   const gap=rush?12:lift*12
   r(p,'#fff4af',-gap,-36,2*gap,15)
   for(const d of [-1,1]){
    const x=d*(6+gap)
    r(p,dark,x-6,-37,12,17);r(p,'#cb6842',x-5,-36,10,3)
    r(p,gold,x-4,-29,8,2)
   }
   if(wind)glow(p,3,-28,12+lift*26,'#fff6a9bb')
  }
 }else{
  if(!big)p.scale(.48,.48)
  for(const d of [-1,1])for(const i of [0,1]){
   const x=d*(16+i*8),u=x+(rush?d*14:Math.sin(t*8+i*3)*4)
   l(p,ink,x,-33,u,-4,7);r(p,rim,u-3,-6,8,4)
  }
  p.translate(0,bob+(big?(e.attack===0?11:note*8)*lift+spent*7:charge*10))
  for(let i=0;i<5;i++){
   const y=-46+i*6,x=-60+Math.sin(t*4+i)*8
   f(p,i%2?dark:shell,[-9,y,x,y-8+bob,-28,y+8])
   l(p,rim,x,y-8+bob,x+17,y-2,1)
  }
  f(p,ink,[-37,-38,-20,-50,11,-46,25,-64,37,-42,24,-21,-21,-20])
  f(p,shell,[-33,-37,-18,-47,9,-41,21,-56,10,-29,-19,-31])
  for(let i=0;i<6;i++)r(p,gold,-23+i*7,-41+i%2*6,3,3)
  for(let i=0;i<7;i++){
   const x=-8+i*5,y=-34+Math.sin(i*.7)*6
   f(p,i%2?'#376e72':'#45898a',[x,y-10,x+7,y-12,x+3,y+11])
   r(p,rim,x,y-7,4,2)
  }
  if(big&&wind&&e.attack===0){
   for(let i=0;i<9;i++){
     const u=(t*2+i*.19)%1
     const x=-19-u*34
     l(p,e.followUp?'#ff9351':gold,x,-u*10-5,x-4,-u*10-6,2)
   }
  }
  p.translate(25,rush?-37:big?-54+note*lift*10+spent*7:-54)
  if(rush||wind&&e.attack===0)p.rotate(rush||!big?.68:lift*.78)
  else if(big)p.rotate(note*.32*lift+spent*.22)
  for(const d of [-1,1]){
   l(p,rim,0,-5,d*20,-29,5);l(p,rim,d*20,-29,d*38,-38,3)
   for(let i=0;i<3;i++){
    const x=d*(11+i*8),y=-18-i*7
    l(p,rim,x,y,x-d*2,y-14,3)
    if(big){l(p,gold,x,y,x,y+10+bob);r(p,gold,x-3,y+9+bob,7,6)}
   }
  }
  f(p,ink,[-13,-12,11,-16,26,7,16,14,-11,8])
  f(p,'#e3dfb9',[-6,-10,9,-13,23,6,15,9,4,0])
  l(p,ink,1,0,14,-6,6);r(p,'#ff563a',6,-5,7,3)
  if(wind||rage)glow(p,7,-4,28+charge*25,'#ff8946bf')
 }
 p.restore()
}
