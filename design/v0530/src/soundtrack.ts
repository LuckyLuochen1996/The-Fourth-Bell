import {prelude} from './bells'
import {hoists,rigging} from './harbor'
import {hubs} from './cloud'
import {chapters,arrange,duration} from './chapterMusic'
import {bar,type Note} from './score'
import type {Run,Sound} from './run'
import {stageOf} from './forge'

type Bank=Record<string,[number,string]>
const raw=(window as unknown as {fernVoices:Bank}).fernVoices
const clamp=(x:number)=>Math.max(-1,Math.min(1,x))
function target(node:GainNode,v:number,t=.13){
 const at=node.context.currentTime
 node.gain.cancelScheduledValues(at);node.gain.setTargetAtTime(v,at,t)
}
function bus(parent:AudioNode,vol=1){
 const a=parent.context.createGain();a.gain.value=vol;a.connect(parent);return a
}
export class Night {
 master:GainNode
 music:GainNode
 ambient:GainNode
 fx:GainNode
 private scene:GainNode
 private layers:GainNode[]=[]
 private verb:ConvolverNode
 private rooms:GainNode[]=[]
 private sounds=new Map<string,AudioBuffer>()
 private chapter=0
 private localSource?:AudioBufferSourceNode
 private local?:GainNode
 private state=''
 private index=0
 private next=0
 private region=''
 private lastStep=0
 private onGround=true
 private nextGear=0
 private nextDetail=0
 private last=new Map<string,number>()
 private seed=471
 private fight=0
 private elite=0
 private duck=0
 private tension=-1

 private used=0
 private block=0
 private random(){return (this.seed=Math.imul(1664525,this.seed)+1013904223>>>0)/4294967296}
 constructor(public c:AudioContext,private g:Run){
   const limiter=c.createDynamicsCompressor()
   limiter.threshold.value=-9;limiter.knee.value=7;limiter.ratio.value=10
   limiter.attack.value=.001;limiter.release.value=.16;limiter.connect(c.destination)
   this.master=bus(limiter)
   this.music=bus(this.master)
   this.ambient=bus(this.master)
   this.fx=bus(this.master)
   this.scene=bus(this.music)
   this.verb=c.createConvolver()
   const ir=c.createBuffer(2,Math.floor(1.95*c.sampleRate),c.sampleRate)
   for(let ch=0;ch<2;ch++){
     const a=ir.getChannelData(ch)
     for(let i=800;i<a.length;i++)a[i]=(2*this.random()-1)*Math.exp(-6*i/a.length)
   }
   this.verb.buffer=ir;this.verb.connect(bus(this.music,.29))
   this.scene.connect(this.verb)
   this.rooms=['wind','sea','spray','pipe'].map((v,i)=>{
     const track=bus(this.ambient,0)
     this.voice(track,v,60-i*.93,c.currentTime,0,1,[-.36,.32,-.19,.13][i])
     return track
   })
 }
 mix(levels:number[],silent:boolean){
   ;[this.master,this.music,this.fx,this.ambient].forEach((n,i)=>target(n,silent&&!i?0:levels[i]/100,.018))
 }
 private buffer(v:string){
   let b=this.sounds.get(v)
   if(!b){
     const bytes=atob(raw[v][1])
     b=this.c.createBuffer(1,bytes.length/2,24000)
     const d=b.getChannelData(0)
     for(let i=0;i<d.length;i++)d[i]=((bytes.charCodeAt(i*2)|(bytes.charCodeAt(i*2+1)<<8))<<16>>16)/32768
     this.sounds.set(v,b)
   }
   return b
 }
 private voice(out:GainNode,v:string,key:number,t:number,d:number,vol:number,x:number,glide=0){
   const c=this.c,src=c.createBufferSource(),p=c.createStereoPanner(),amp=c.createGain()
   src.buffer=this.buffer(v);src.loop=!d
   const rate=2**((key-raw[v][0])/12)
   src.playbackRate.setValueAtTime(rate,t)
   if(glide)src.playbackRate.exponentialRampToValueAtTime(rate*2**(glide/12),t+d*.76)
   p.pan.value=clamp(x)
   src.connect(amp);amp.connect(p);p.connect(out)
   amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(vol,t+.002)
   src.start(t);if(!d&&v.startsWith("bed"))this.localSource=src
   if(d){
     const tail=Math.min(.42,d*.39)
     amp.gain.setValueAtTime(vol,t+d-tail)
     amp.gain.linearRampToValueAtTime(0,t+d)
     src.stop(t+d+.01)
   }

 }
 chime(kind:string){
  const t=this.c.currentTime
  this.duck=Math.max(this.duck,t+(kind==='fourth'?1.25:.55))
   if(kind==='fourth'){
   this.voice(this.fx,'steel',40,t,1.2,.17,0)
   ;[38,50,57,66,74].forEach((v,i)=>this.voice(this.fx,i===0?'bow':'glass',v,t+.014*i,4.5-i*.34,.205-i*.023,(i-2)*.11))
  }else [79,83].forEach((v,i)=>this.voice(this.fx,'glass',v,t+i*.25,1.25,.14,i?.3:-.3))
 }
 stationCue(up:number){
   const t=this.c.currentTime
   this.voice(this.fx,'felt',up?64:55,t,.34,.105,-.16)
   this.voice(this.fx,'harp',up?71:62,t+.052,.46,.075,.14)
   if(up===2)[64,67,71,76].forEach((v,i)=>this.voice(this.fx,'harp',v,t+.14*i,.97,.16,.12))
 }
 private note:Note=(v,k,t,d,a,x,z=0)=>this.voice(this.layers[z],v,k,t,d,a,x)
 private change(state:string){
   const t=this.c.currentTime+.024,old=this.scene
   target(old,0,.083)
   setTimeout(()=>old.disconnect(),4500)
   this.scene=bus(this.music,.001);this.scene.connect(this.verb)
   this.layers=[bus(this.scene),bus(this.scene,0),bus(this.scene,0)]
   this.state=state;this.index=0;this.next=t;this.tension=-1
   const cue=(v:string,k:number,at:number,d:number,a:number,x=0)=>this.note(v,k,t+at,d,a,x)
   const score=chapters[this.chapter]
   if(score&&(state==='intro'||state==='break')){
     const shift=state==='break'
     const [call,key,slide]=score.call
     cue('drum',shift?42:48,0,1.3,.24)
     cue(score.hunt.pad,score.hunt.key-12,0,shift?1.95:3.2,.15)
     this.voice(this.fx,call,key+(shift?3:0),t+.13,shift?1.79:2.5,.246,.18,slide)
     const phrase=shift?score.signature.slice().reverse():score.signature
     phrase.forEach((k,i)=>cue(shift?score.hunt.second:score.hunt.lead,k,.12+i*(shift?1.42:2.38)/phrase.length,.89,.177,(i%3-1)*.24))
     cue('wash',51,shift?1.31:2.42,.8,.126)
   }else if(state==='intro'){
     cue('drum',39,0,2,.34);cue('bow',38,0,3.25,.19)
     cue('glass',69,.19,2.6,.14);cue('glass',70,1.43,1.7,.14)
     this.voice(this.fx,'wolf',57,t+.44,2.5,.225,.19)
     cue('wash',46,2.42,.8,.14)
   }else if(state==='break'){
     cue('drum',43,0,1.4,.32)
     for(let i=0;i<6;i++)cue('short',[50,57,58,65,64,69][i],.52+i*.21,.44,.19,i%2?.25:-.25)
     this.voice(this.fx,'wolf',54,t,2,.28,.09,4)
   }else if(state==='won'||state==='dying'||state==='waking'){
     const win=state==='won'
     const keys=win&&score?[...score.signature,score.road.key+12]:win?[62,69,70,65,69,74,76,81,77,74]:state==='dying'?[69,65,61,50]:[50,57,62]
     keys.forEach((k,i)=>cue(win&&score?score.road.lead:'felt',k,i*(win&&score&&this.chapter!==10?.128:win?.265:.32),2.6,.22,(i%3-1)*.23))
     cue('mist',win?53:45,0,3.7,.16)
     if(win){cue('bow',score?score.road.key-24:38,0,4,.145);cue('glass',score?score.road.key+12:81,score?.52:1.86,3,.12)}
     if(win&&this.chapter===10)[69,76,77,72,74,69,65,72,69,67,64,62].forEach((k,i)=>cue('felt',k,2.8+i*.43,2.65,.21))
   }
 }
 update(intro:boolean,map:boolean,camp=0){
   const g=this.g,c=this.c,t=c.currentTime
   const b=g.boss??g.theatre?.director
   const state=camp?'camp':g.mode==='title'?'title':g.mode==='won'||g.mode==='dying'||g.mode==='waking'?g.mode:
     intro?'intro':b?.shift?'break':b?.awake?'rage':b||!g.chapter&&g.area==='tower'?'hunt':'road'
   const id=camp||(state==='title'?1:g.chapter+1),score=chapters[id]
   if(id!==this.chapter||state!==this.state){this.chapter=id;this.change(state)}
   const area=camp?'camp'+camp:state==='title'?'street':score?id+'-'+(g.journey?.layer??g.valley?.side??0)+'-'+(b?'boss':g.player.y<64?'high':'low'):g.inSideRoom?'inside':g.area
   if(area!==this.region){
     if(area==='inside')this.voice(this.ambient,'glass',55,t,2.4,.079,-.24)
     const altitudeOnly=!!score&&!camp&&area.includes('-')&&area.slice(0,area.lastIndexOf('-'))===this.region.slice(0,this.region.lastIndexOf('-'))
     this.region=area
     if(!altitudeOnly){
       this.nextDetail=t+.39
       this.fight=this.elite=0;this.lastStep=t;this.onGround=true
     }
     const v=area==='roof'?[.172,.042,.046,.017]:area==='drain'?[.016,.073,.051,.124]:area==='inside'?[.021,.024,.018,.114]:area==='tower'?[.079,.05,.02,0]:[.074,.107,.028,.018]
     if(this.local&&!altitudeOnly){
       const old=this.local;this.localSource?.stop(t+1.4)
       target(old,0,.17);setTimeout(()=>old.disconnect(),1500);this.local=undefined
     }
     if(score){
       const hidden=!camp&&(g.valley?.side||g.journey?.layer===3)
       const high=!camp&&(g.player.y<64||g.journey?.layer===1)
       const level=camp?.56:b?.52:hidden?.69:1
       for(let i=0;i<4;i++)v[i]=score.bed[i]*level*(high&&i===0?1.5:1)
       const bed=this.local??=bus(this.ambient,0)
       const key=hidden?55:high?62:60
       if(!altitudeOnly)this.voice(bed,'bed'+id,key,t,0,1,.17)
       else this.localSource?.playbackRate.setTargetAtTime(2**((key-60)/12),t,.33)
       target(bed,score.bed[4]*level,.35)
     }
     v.forEach((a,i)=>target(this.rooms[i],a,.48))
   }
   
   if(score&&t>=this.nextDetail){
     const x=this.random()*1.5-.75
     const i=Math.floor(this.random()*score.details.length)
     const [sound,key,level,glide,delay]=score.details[i]
     this.nextDetail=t+delay+this.random()*3.4
     this.voice(this.ambient,sound,key+this.random()*2,t,1.87,camp?level*.42:b?level*.38:level,x,glide)
     if(!camp){
      if(g.valley?.side===2)this.voice(this.ambient,'air',46,t+.39,.8,.133,-x)
     else if(g.valley?.side===1||g.journey?.layer===3)this.voice(this.ambient,'drop',50,t+.29,.9,.073,-x)
     else if(i===0&&!b)this.voice(this.ambient,sound,key+4,t+.28,1.32,level*.52,-x,glide)
     }
   }else if(t>=this.nextDetail){
     const wet=area==='drain'||area==='inside',x=this.random()*1.6-.8
     this.nextDetail=t+(wet?1.2:3.7)+this.random()*4
     if(area==='street'||area==='inside'){
       const hum=this.c.createOscillator(),a=bus(this.ambient,0)
       hum.type='triangle';hum.frequency.value=area==='street'?102:75
       hum.connect(a);a.gain.linearRampToValueAtTime(.018,t+.23)
       a.gain.linearRampToValueAtTime(.006,t+.35);a.gain.linearRampToValueAtTime(.023,t+.48)
       a.gain.linearRampToValueAtTime(0,t+1.9);hum.start();hum.stop(t+2)
     }
     if(wet){
       this.voice(this.ambient,'drop',56+this.random()*11,t,.42,.092,x)
       this.voice(this.ambient,'drop',52,t+.18,.5,.033,-x)
     }else if(area!=='tower'){
       this.voice(this.ambient,'steel',area==='roof'?41:48,t,1.2,.049,x)
       this.voice(this.ambient,'steel',50,t+.14,.62,.022,x)
     }
   }
   const p=g.player
   if(g.mode==='play'&&!intro){
     if((id===7||id===8)&&!b&&t>=this.nextGear){
       this.nextGear=t+.25
       const sites=id===8?hubs:p.y<20?rigging:hoists.map(x=>[x,244])
       const near=sites.find(([x,y])=>Math.abs(x-p.x)<235&&Math.abs(y+(id===7&&p.y<20?120:0)-p.y)<163)
       if(near){
         const side=(near[0]-p.x)/290,level=(1-Math.abs(side))*.13
         this.voice(this.ambient,id===7?'steel':'gear',id===7?46:56,t,.39,level,side,-2)
         this.voice(this.ambient,'wood',46,t+.086,.17,level*.58,side)
         this.nextGear=t+(id===7?.79:.43)
       }
     }
     if(p.floor&&!p.roll&&(!this.onGround||Math.abs(p.vx)>40&&t>this.lastStep+.285)){
       const ground=score?score.floor:area==='roof'?'steel':area==='inside'?'wood':'rock'
       const a=this.onGround?.092:.178
       this.voice(this.fx,ground,49+this.random()*4,t,.155,a,.06)
       this.voice(this.fx,area==='drain'?'grain':'dust',58,t,.14,a*.58,-.07)
       this.lastStep=t
     }
     this.onGround=p.floor
     if(state==='road')for(const e of g.enemies){
       const dx=Math.abs(e.x-p.x)
       if(e.hp>0&&dx<308&&(dx<157||e.phase!=='idle'||e.hp<e.max)){
         this.fight=t+2.4
         if(e.fxTier==='elite')this.elite=t+2.4
       }
     }
   }
   const level=map?4:g.mode==='choice'||g.mode==='trait'?3:this.elite>t?2:this.fight>t?1:0
   const mix=level+(this.duck>t?10:0)
   if(this.tension!==mix){
     this.tension=mix
     target(this.layers[1],level===1||level===2?1:0,.36)
     target(this.layers[2],level===2?1:0,.31)
     target(this.scene,(level===4?.33:level===3?.58:state==='road'?1.25:1.02)*(this.duck>t?.58:1),this.duck>t?.022:.18)
   }
   if(state==='camp'&&this.next<t+.29){
     if(this.next<t-.12)this.next=t+.02
     returnSong(this.index++,this.next,this.note,camp);this.next+=180/72
   }
   if(state==='title'&&this.next<t+.29){
     if(this.next<t-.12)this.next=t+.02
     prelude(this.index++,this.next,this.note);this.next+=240/68
   }
   if(state==='road'||state==='hunt'||state==='rage'){
     if(this.next<t-.12)this.next=t+.02
     if(this.next<t+.29){
       if(score){
         arrange(id,state,this.index++,this.next,this.note)
         this.next+=duration(state==='road'?score.road:score.hunt)
       }else{
         bar(this.index++,state,this.next,this.note)
         this.next+=240/(state==='road'?76:138)
       }
     }
   }
 }
 play(type:Sound|string,side=0){
   const t=this.c.currentTime,g=this.g
   const important=['hurt','armorPop','breakShield','howl','slam','danger','perfect','crit','finishCut','shatter'].includes(type)
   if(t>this.block){this.used=0;this.block=t+.045}
   if(t-(this.last.get(type)??-1)<.049||!important&&this.used>=6)return true
   this.used++;this.last.set(type,t)
   if(important)this.duck=Math.max(this.duck,t+.21)
   const jitter=this.random()*1.34-.67
   const hit=(v:string,k:number,a:number,d=.32,delay=0,glide=0,x=side)=>this.voice(this.fx,v,k+jitter,t+delay,d,a,x,glide)
   const tier=stageOf(g.forge[type==='fire'?'gun':'blade'])
   const wolf=g.boss
   const pan=wolf?clamp((wolf.x-g.player.x)/340)*.65:0
   const score=chapters[g.chapter+1],event=score?.hits[type]
   if(event){
     const [voice,key,a,slide]=event
     hit(voice,key,a,.78,0,slide,pan)
     if(wolf)this.duck=Math.max(this.duck,t+.14)
     if(type==='snarl'||type==='danger'||type==='gust')return true
   }
   switch(type){
    case 'slash':case 'lift':case 'finish':case 'cleave':{
     const heavy=type==='finish'||type==='cleave',up=type==='lift'
     hit('air',heavy?55:up?63:67,.46,.24,0,up?8:-9,g.player.face*.2)
     hit('steel',heavy?50:58,.145,.18,.028,up?4:-3)
     if(heavy)hit('dust',53,.31,.23)
     if(tier)hit('glass',76+tier,.048+tier*.006,.33,.035,-4)
     if(tier===9)hit('spark',60,.105,.28,.06)
     break
    }
    case 'fire':
     hit('grain',56,.59,.12);hit('thump',66,.365,.18);hit('rock',70,.244,.09,.014)
     hit('dust',52,.22,.28,.038);hit('steel',65,.102,.1,.07)
     if(tier)hit('spark',49+tier,.073+tier*.009,.19,.008,-7)
     if(tier===9)hit('glass',81,.088,.24,.017)
     break
    case 'reload':case 'switch':case 'empty':
     hit('steel',55,.18,.062);hit('rock',70,.23,.075)
     if(type!=='empty'){hit('steel',64,.15,.08,.084);hit('wood',65,.16,.09,.091)}
     break
    case 'metal':case 'clink':case 'armorPop':case 'breakShield':case 'perfect':
     hit('steel',type==='perfect'?67:54,.32,.32);hit('thump',69,.19,.116)
     if(important)for(let j=0;j<5;j++)hit('spark',64-j*2,.18,.39,j*.038,-4,(j-2)*.22)
     break
    case 'flesh':case 'slice':case 'hit':
     hit('thump',62,.31,.16);hit('dust',68,.35,.13);hit('grain',50,.26,.125,.014,-8);break
    case 'stone':hit('rock',55,.39,.16);hit('grain',60,.19,.14,.027);break
    case 'crit':hit('spark',61,.31,.24);hit('thump',60,.29,.2);hit('steel',64,.16,.15,.02);break
    case 'crack':case 'splinter':
     hit('wood',54,.51);hit('grain',51,.37)
     if(type==='splinter')for(let i=0;i<7;i++)hit('wood',46+this.random()*21,.25,.3,i*.038,0,this.random()-.5)
     break
    case 'hurt':hit('thump',55,.45);hit('snarl',69,.19,.23,0,-9);hit('grain',54,.32);break
    case 'jump':case 'boost':case 'roll':
     hit('dust',type==='roll'?49:61,.29,.24);hit('air',64,.18,.21,0,type==='roll'?-6:6)
     if(type==='boost')hit('glass',79,.1,.27,0,4)
     break
    case 'howl':case 'danger':case 'snarl':
     if(wolf&&!g.chapter&&type!=='snarl')hit(type==='howl'?'wolf':'snarl',wolf.awake?61:55,.34,type==='howl'?1.47:.53,0,-1,pan)
     else hit('snarl',67,.23,.38,0,1,side)
     break
    case 'slam':hit('drum',43,.43,.85,0,0,pan);hit('rock',45,.48,.31,0,0,pan);hit('dust',47,.39,.42);break
    case 'gust':hit('air',48,.38,.42,0,-6,pan);hit('snarl',54,.24,.32,0,-3,pan);break
    default:return false
   }
   return true
 }
}


// 《候车灯》 3/4，四段各八小节，手风弦底与拨弦问答
function returnSong(i:number,t:number,n:Note,camp:number){
 const q=30/72,m=i%8,v=(i>>3)%4
 const chords=[[40,55,59,66],[36,52,59,62],[43,55,62,69],[38,54,57,64],[33,52,55,60],[35,54,57,62],[36,55,59,64],[38,54,60,69]]
 const [b,l,h,a]=chords[m]
 const phrase=[[71,74,0,76,0,71],[67,0,64,0,62,0],[62,67,71,0,69,0],[66,0,0,64,62,0],[60,64,67,0,71,69],[66,0,62,0,59,0],[64,67,0,74,71,0],[69,0,66,0,0,0]][m]
 n('bow',b,t,6.2*q,.083,-.23)
 ;[l,h,a].forEach((x,j)=>n('mist',x,t+j*.085,6*q,.038,(j-1)*.26))
 ;[b+12,h,a,l,h,a].forEach((x,j)=>n('harp',x,t+q*j,1.28,j===0?.1:.052,-.38))
 phrase.forEach((x,j)=>{
  if(x&&!(v===3&&m%2))n(v===1?'flute':'felt',x,t+q*j,1.23,.127,.18)
  if(x&&v===2)n('bow',x-12,t+q*j+.1,1.04,.052,.29)
 })
 if(camp>5&&m%2===1)n('felt',a+12,t+4*q,1.4,.054,.42)
}
