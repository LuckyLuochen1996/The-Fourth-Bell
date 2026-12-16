// Original scores, Lucky / Fernfall 049. One cell = one eighth note.
// Pitch numbers are MIDI notes. No samples, soundfonts or external sequences.
export type Note=(voice:string,pitch:number,start:number,length:number,level:number,pan:number,layer?:number)=>void
// D minor with suspended ninths, rising sixth and falling semitone.
const harmony:Record<string,number[]>={
 d:[38,53,57,62,64],b:[34,53,57,62,65],f:[41,53,57,60,67],
 c:[36,52,55,60,62],g:[31,50,55,58,65],a:[33,52,57,61,67],
 s:[33,52,55,57,62],e:[40,52,55,58,62],h:[34,50,53,58,64],
 t:[36,51,55,60,67],r:[39,51,55,58,65],m:[38,50,53,57,62]
}
const tide=['dbfcsbg a','dhfcgbsa','bfcdgeb a','gbfdhsad','mrbtgbsa','bdfcghea','dfcbgsad','hfgbdsam'].map(x=>x.replace(/ /g,''))
const hunt=['mdbrgm sa','mbcdghea','drdcbgsa','gdbcebsa','bfcdrgsa','mdhrgbsa','dbfcegsa','rbmgheam','dbgdbrsa'].map(x=>x.replace(/ /g,''))
// Each two-bar phrase is deliberately asymmetric. Rests leave room for Foley.
const lines=[
 '0:69 3:76 4:77 7:72 10:74 14:69','1:65 4:72 6:69 9:67 12:64',
 '0:62 2:69 5:70 6:74 11:72 13:70','0:67 3:65 5:62 8:64 12:61',
 '0:77 3:81 6:79 8:76 10:72 15:69','0:74 4:72 5:70 8:69 12:65',
 '2:67 6:74 7:77 9:76 12:70','0:69 3:64 6:67 8:65 13:62',
 '0:74 2:81 3:82 6:77 8:79 11:75 14:74','0:70 4:65 8:67 10:63 12:60',
 '1:72 4:70 6:69 9:65 11:67 15:69','0:74 5:70 8:69 10:67 13:61',
 '0:81 3:88 4:89 7:84 10:86 14:81','0:79 3:76 6:72 8:77 12:74',
 '0:70 2:74 4:77 7:79 10:74 12:70','0:69 5:67 6:64 8:62'
].map(s=>s.split(' ').map(k=>k.split(':').map(Number)))
const wolf=[
 '0:50 3:57 4:58 6:53 8:50 11:57 14:62','0:65 2:62 4:58 8:63 11:62 13:58',
 '0:55 3:62 5:65 7:67 8:65 10:62 13:57','0:52 3:55 6:57 8:61 12:64 14:61',
 '0:74 3:77 4:76 7:72 10:70 12:69','0:67 2:70 3:72 6:76 8:77 12:74',
 '0:70 2:65 5:69 8:67 11:62 14:58','0:64 4:67 6:70 8:69 10:64 13:61'
].map(s=>s.split(' ').map(k=>k.split(':').map(Number)))
export function bar(b:number,state:string,time:number,n:Note){
 const boss=state==='hunt'||state==='rage',rage=state==='rage',u=30/(boss?138:76)
 const section=Math.floor(b/8)%(boss?18:8),i=b%8
 const progression=boss?hunt[(section+(rage?3:0))%9]:tide[section%8]
 const [bass,p,q,r,s]=harmony[progression[i]]
 const play=(v:string,k:number,j:number,l:number,a:number,x=0,z=0)=>n(v,k,time+j*u,l*u,a,x,z)
 const part=(boss?wolf:lines)[(boss?section%2:Math.floor(section/2)%4)*4+Math.floor(i/2)]
 for(const [idx,[pos,key]] of part.entries()){
   const j=pos-(i%2)*8
   if(j<0||j>=8)continue
   const len=Math.min(6,(part[idx+1]?.[0]??16)-pos)
   if(boss){
     play('horn',key,j,len*.91,.133,-.16)
     if(rage||section%3===2)play('bow',key+12,j,len,.086,.29)
   }else{
     play(section===4?'glass':'felt',key,j,len+1,.178,.1)
     if([2,3,6].includes(section))play('bow',key-12,j+.06,len,.073,-.24)
   }
 }
 play('bow',bass,0,8.2,boss?.112:.083,-.1)
 if(!boss){
   const sparse=section===0||section===7
   play('felt',bass+12,0,5,.105,-.32)
   for(const [k,pitch] of [p,q,r].entries())play('mist',pitch,k*.08,8.3,sparse?.034:.051,(k-1)*.52)
   const arp=i%2?[q,r,s,r,p,q,r,q]:[p,q,r,q,s,r,q,p]
   arp.forEach((key,j)=>{
     if((!sparse&&section%2&&j%2)||j===2||j===5)
       play('harp',key,j+.04,2.7,.065,.36)
     if(j%2===0||j===7)play('short',j===0?bass+12:key-12,j,1.12,.095,-.18,1)
     if(j===0||j===5||j===3)play('drum',j===3?55:48,j,2,j===0?.155:.094,.04,1)
     if(j%2)play('sand',60,j,1,.044,.45,1)
     if(j===0||j===3||j===6)play('horn',j===3?q:p,j,1.55,.094,.19,2)
     if(j%2===0)play('drum',60,j+.5,.9,.082,-.38,2)
   })
   if(i===7||i===3)play('glass',r+12,5,4,.058,-.43)
   if(!sparse&&i%2===0)play('drum',42,0,3,.07)
 }else{
   for(const [k,pitch] of [p,q,r].entries())play('mist',pitch,0,8,.044,(k-1)*.48)
   const ost=[bass+12,q,p,r,bass+12,q,s,r]
   ost.forEach((key,j)=>{
     play('short',key,j,.91,j%3===0?.14:.083,-.32)
     if(rage||section===5||i===7)play('short',[p,q,r,q][j%4]+12,j+.5,.58,.065,.37)
     if(j===0||j===3||j===6||rage&&j===5)play('drum',j===3?55:46,j,2,j===0?.234:.146)
     if(j===2||j===6)play('snare',60,j,1.55,.123,.24)
     if(j%2||rage)play('sand',60,j,1,.048,-.42)
     if(rage&&(j===0||j===5))play('horn',bass+12,j,2,.135,.21)
   })
   if(i===0||i===4)play('wash',60,0,6,.098,.25)
   if(i===7)for(const j of [5,6,6.5,7,7.5])play('drum',54+j,j,1,.111,-.25)
 }
}
