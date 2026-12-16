// Original procedural one-shots. Render each distinct material/beat once, then
// let the combat clock trigger one buffer per collision, even after a pause.
const rate=32000
const tau=2*Math.PI
export function dragonSound(context:BaseAudioContext,fire:boolean,beat:number){
 const launch=beat<0,head=beat===0,tail=beat===5
 const accent=head||tail
 const length=launch?.39:tail?(fire?1.10:.85):head?.45:.25
 const buffer=context.createBuffer(1,Math.ceil(rate*length),rate)
 const data=buffer.getChannelData(0)
 let state=(fire?38191:71797)+beat*581
 const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
 const noise=()=>rand()*2-1
 // Damped resonances. An exponential bend supplies the initial air pressure.
 function mode(at:number,hz:number,fall:number,level:number,bend=0){
   const start=Math.round(at*rate),end=Math.min(data.length-start,Math.ceil(rate*fall*6))
   const decay=Math.exp(-1/(rate*fall)),slope=Math.exp(-1/(rate*.012))
   let phase=0
   for(let j=0;j<end;j++){
     phase+=tau*(hz+bend)/rate
     data[start+j]+=Math.sin(phase)*level*Math.min(1,j/16)
     bend*=slope;level*=decay
   }
 }
 // A burst of noise between two cutoff frequencies with soft onset and decay.
 function rush(at:number,hp:number,lp:number,attack:number,fall:number,level:number,flutter=false){
   const start=Math.round(at*rate),end=Math.min(data.length-start,Math.ceil(rate*fall*6))
   const a=1-Math.exp(-tau*hp/rate),b=1-Math.exp(-tau*lp/rate)
   const decay=Math.exp(-1/(rate*fall))
   let lo=0,hi=0,wind=1,aim=1
   for(let j=0;j<end;j++){
     const x=noise()
     lo+=a*(x-lo);hi+=b*(x-hi)
     if(flutter&&j%710===0)aim=.36+rand()*1.22
     wind+=.003*(aim-wind)
     data[start+j]+=(hi-lo)*level*wind*Math.min(1,j/(rate*attack))
     level*=decay
   }
 }
 // A shard has its own size, attack and irregularly spaced partials.
 function chip(at:number,hz:number,level:number,fall:number){
   rush(at,1400,10300,.0003,.0025,level*.93)
   mode(at,hz,fall,level,.008*hz)
   mode(at,hz*(1.48+rand()*.31),fall*.53,level*.63)
   mode(at,hz*2.31,fall*.33,level*.42)
 }
 if(launch){
   rush(0,65,fire?425:1160,.075,.105,1.18,true)
   rush(.028,fire?410:2100,fire?1850:7900,.094,.087,.32,true)
   if(fire)rush(.027,28,200,.098,.09,1.48,true)
   else for(let i=0;i<13;i++)chip(.014+i*.013,1540+rand()*2270,.048,.014)
 }else if(fire){
   // Short "pum", then a low rolling flame front, airy hiss and ember snaps.
   const k=head?1:tail?.81:.33+rand()*.14
   mode(0,head?58:tail?53:74+rand()*21,accent?.064:.031,.52*k,125)
   mode(.003,134+noise()*19,.028,.19*k,147)
   rush(0,90,accent?1450:800,.002,.016,1.09*k)
   rush(.004,620,4050,.001,.007,(accent?.39:.18)*k)
   rush(.005,32,345,.019,tail?.42:head?.151:.082,accent?1.66:1.13,true)
   rush(.012,180,950,.038,tail?.4:head?.18:.105,accent?.46:.29,true)
   rush(.023,2700,8100,.05,tail?.4:.137,accent?.097:.052,true)
   if(tail){
     rush(.071,35,244,.119,.29,1.38,true)
     rush(.192,55,480,.13,.19,.83,true)
   }
   for(let i=0;i<(tail?55:head?13:6);i++){
     const t=.031+rand()**1.4*(tail?.92:head?.28:.15)
     const v=(.079+rand()**2*(tail?.33:.20))*Math.exp(-t*1.21)
     rush(t,720,3500+rand()*6300,.0003,.001+rand()*.005,v)
     mode(t,430+rand()*1690,.0021,v*.43,440)
     if(rand()<.36)rush(t+.007,1750,8500,.0003,.0015,v*.71)
   }
 }else{
   // A thick slab snaps, branching fractures spread, then separate splinters
   // strike and bounce. Avoid downward pitch sweeps on the crystal partials.
   const k=head?1:tail?.94:.52+rand()*.13
   rush(0,115,1400,.0004,.021,1.5*k)
   rush(.001,1000,11500,.0004,.0055,.64*k)
   mode(0,176+noise()*37,.026,.39*k,156)
   for(const hz of [355,629,1214])mode(.001,hz*(1+noise()*.27),.009,.125*k)
   for(let i=0;i<(accent?19:8);i++){
     const t=.002+rand()**1.9*.078
     rush(t,570,3500+rand()*7200,.0003,.001+rand()*.003,k*(.14+rand()*.31))
     mode(t,640+rand()*1360,.0035,.081*k)
   }
   for(let i=0;i<(tail?69:head?32:13);i++){
     const t=.008+rand()**2*(tail?.52:head?.2:.105)
     const hz=1680+rand()*3170
     const v=(.026+rand()*.079)*k*Math.exp(-t*2.7)
     chip(t,hz,v,.006+rand()*.017)
     if(accent&&i%3===0)chip(t+.04+rand()*.082,hz*1.003,v*.52,.016)
   }
   if(accent)for(let i=data.length-1;i>=rate*.072;i--)data[i]+=data[i-rate*.072]*.134
 }
 // Soft saturation keeps the initial crack clear and leaves room for other effects.
 for(let i=0;i<data.length;i++){
   data[i]=Math.tanh(data[i]*1.32)*(launch?.52:.76)*Math.min(1,(data.length-1-i)/650)
 }
 return buffer
}
