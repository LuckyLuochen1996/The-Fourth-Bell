import type {Note} from './score'
export type Part={
 title:string, bpm:number, beats:number, key:number, scale:number[], tune:string[], bass:string,
 lead:string, second:string, pad:string, figure:string, drums:string, answer:string
}
export type Chapter={
 road:Part,hunt:Part, floor:string, bed:number[], details:[string,number,number,number,number][],
 hits:Record<string,[string,number,number,number]>, call:[string,number,number], signature:number[]
}
export const chapters:Record<number,Chapter>={}
// authored degree sequences, one symbol per eighth, dot = rest, dash = tie
const degree=(p:Part,i:number)=>p.key+12*Math.floor(i/7)+p.scale[(i%7+7)%7]
export function duration(p:Part){return 60*p.beats/p.bpm}
export function bars(p:Part,boss:boolean){return 8*Math.ceil((boss?132:184)/duration(p)/8)}
export function arrange(id:number,state:string,idx:number,t:number,n:Note){
 const spec=chapters[id],boss=state!=='road',rage=state==='rage'
 const p=boss?spec.hunt:spec.road
 const count=bars(p,boss),bar=idx%count,sect=Math.floor(bar/8),measure=bar%8
 const unit=30/p.bpm,size=2*p.beats,half=measure%2
 const root=+p.bass[bar%p.bass.length]
 const chord=(k:number)=>degree(p,root+k*2)
 const lead=(sect%4===2?p.second:p.lead)
 const play=(v:string,key:number,pos:number,d:number,vol:number,pan=0,z=0)=>
    n(v,key,t+pos*unit,d*unit,vol,pan,z)
 // four two-bar statements. The middle section trades soloists and the answer moves to the bass.
 const phrase=p.tune[(Math.floor(measure/2)+(sect%4===2?2:0))%4]
 const notes=phrase.split('')
 if(rage&&id===9){
   const heads=notes.filter(x=>/[0-9a-d]/.test(x))
   notes.forEach((v,i)=>{if(/[0-9a-d]/.test(v))notes[i]=heads.pop()!})
 }
 const sparse=!boss&&(sect===0||sect===4||sect===count/8-1)
 for(let j=0;j<size;j++){
   const at=j+size*half,sym=notes[at]
   if(sym&&sym!=='.'&&sym!=='-'){
     let len=1
     while(notes[at+len]==='-')len++
     const k=degree(p,parseInt(sym,16))
     play(lead,k,j,len+.21,boss?.177:.184,-.13)
     if(rage||sect%4===3&&!sparse)play(p.pad,k+(boss?12:-12),j+.035,len+.3,.072,.29)
   }
   const step=p.figure[j],beat=p.drums[j],reply=p.answer[j]
   if(step!=='.'&&(!sparse||j%2===0)){
     const pitch=chord(+step)
     play(p.second,pitch-12,j+.033,boss?1.18:2.46,boss?.102:.081,.35)
     if(rage)play('short',pitch,j+.5,.64,.073,-.36)
   }
   if(reply!=='.'&&(boss||!sparse&&sect%2===1)){
     play(p.pad,degree(p,+reply)-12,j,1.82,.065,-.41)
   }
   if(beat!=='.'){
     const high=beat==='x',mid=beat==='o'
     play(high?'sand':mid?'snare':'drum',high?58:mid?55:beat==='D'?45:53,j,high?.8:1.65,
      high?.065:mid?.105:beat==='D'?.206:.123,mid?.23:-.09,boss?0:1)
     if(!boss)play('short',chord(j%3)-12,j,1.33,.103,.1,1)
   }
   if((rage||!boss)&&j%2===0){
     play('drum',56,j+.5,.81,.086,-.22,boss?0:2)
     if(j===0||j===4)play('horn',chord(0)-12,j,1.6,.102,.23,boss?0:2)
   }
 }
 play('bow',chord(0)-24,0,size+.25,boss?.13:.093,-.05)
 for(let i=0;i<3;i++)play(p.pad,chord(i)-12,i*.04,size+.17,sparse?.032:.048,(i-1)*.6)
 if(measure===7){
   if(boss)for(const v of [0,1,1.5])play('drum',49+v*4,size-2+v,1.44,.106,.25)
   else play('glass',chord(1),size-2,3,.049,.42)
 }
 if(boss&&measure===0)play('wash',56,0,5,.101,-.26)
 if(rage&&id===10&&measure%4===0){
   ;[69,76,77,72,74].forEach((k,i)=>play('horn',k-12,[0,2,3,5,6][i],2.32,.16,-.23))
 }
}
// Parts begin
chapters[10]={
 "road": {
  "title": "长夜的尽头",
  "bpm": 86,
  "beats": 4,
  "key": 62,
  "scale": [
   0,
   2,
   3,
   5,
   7,
   8,
   10
  ],
  "tune": [
   "4--89--6..7--4-.",
   ".2--64--3--1.0-.",
   "7-6.4-23.5-4--1.",
   "0--4.67-0------."
  ],
  "bass": "05263140",
  "lead": "felt",
  "second": "glass",
  "pad": "choir",
  "figure": "0.21..31",
  "drums": "D..xd.o.",
  "answer": "4..2...0"
 },
 "hunt": {
  "title": "烬冕终焉",
  "bpm": 160,
  "beats": 4,
  "key": 50,
  "scale": [
   0,
   2,
   3,
   5,
   7,
   8,
   10
  ],
  "tune": [
   "07-4.87-529-7--.",
   "30--47.681-4.61.",
   "7-98.67-4-2.5-3.",
   "1-6.473-210-7--."
  ],
  "bass": "05623410",
  "lead": "crown",
  "second": "short",
  "pad": "chorus",
  "figure": "02132101",
  "drums": "DdoxDdoD",
  "answer": "0.4.2.1."
 },
 "floor": "rock",
 "bed": [
  0.083,
  0.027,
  0.038,
  0.071,
  0.135
 ],
 "details": [
  [
   "cinder",
   65,
   0.092,
   -7,
   2.2
  ],
  [
   "wyrm",
   42,
   0.081,
   -4,
   7.1
  ],
  [
   "rock",
   47,
   0.099,
   -7,
   3.8
  ],
  [
   "air",
   36,
   0.164,
   -5,
   3.5
  ]
 ],
 "hits": {
  "eclipse": [
   "wyrm",
   44,
   0.254,
   5
  ],
  "iceDragon": [
   "frost",
   54,
   0.225,
   -5
  ],
  "fireDragon": [
   "cinder",
   49,
   0.25,
   4
  ],
  "kiteWing": [
   "air",
   38,
   0.364,
   -4
  ],
  "snarl": [
   "wyrm",
   53,
   0.242,
   -4
  ],
  "collapse": [
   "granite",
   46,
   0.233,
   -7
  ],
  "slam": [
   "granite",
   43,
   0.21,
   -6
  ],
  "iceBreak": [
   "frost",
   66,
   0.24,
   6
  ]
 },
 "call": [
  "wyrm",
  51,
  -5
 ],
 "signature": [
  62,
  69,
  70,
  65,
  69,
  74,
  76,
  81,
  77,
  74
 ]
}
chapters[2]={
 "road": {
  "title": "风过千铃",
  "bpm": 88,
  "beats": 4,
  "key": 62,
  "scale": [
   0,
   2,
   4,
   6,
   7,
   9,
   11
  ],
  "tune": [
   "2--4.67-9--76-4-",
   ".42-10--4--26--.",
   "67-9b-97.46-2--.",
   "4--1.2-60-----.."
  ],
  "bass": "04512043",
  "lead": "reed",
  "second": "harp",
  "pad": "mist",
  "figure": "0.21.32.",
  "drums": "D..x.d.x",
  "answer": "..4...2."
 },
 "hunt": {
  "title": "鹿王的古老誓言",
  "bpm": 126,
  "beats": 4,
  "key": 55,
  "scale": [
   0,
   2,
   3,
   5,
   7,
   9,
   10
  ],
  "tune": [
   "0-47-56-4--2.1-.",
   "3--57--6.54-2--.",
   "9-87.45-6-47-5-.",
   "3--2.14-0------."
  ],
  "bass": "03524630",
  "lead": "horn",
  "second": "antler",
  "pad": "bow",
  "figure": "012.1321",
  "drums": "D.xd.ox.",
  "answer": "4..2..1."
 },
 "floor": "dust",
 "bed": [
  0.065,
  0.012,
  0.054,
  0.012,
  0.165
 ],
 "details": [
  [
   "reed",
   83,
   0.052,
   5,
   2.4
  ],
  [
   "antler",
   75,
   0.045,
   0,
   5
  ],
  [
   "air",
   40,
   0.083,
   -5,
   3
  ]
 ],
 "hits": {
  "bell": [
   "antler",
   58,
   0.215,
   -2
  ],
  "chime": [
   "antler",
   70,
   0.166,
   0
  ],
  "snarl": [
   "hart",
   62,
   0.21,
   4
  ],
  "gust": [
   "air",
   54,
   0.21,
   6
  ],
  "bolt": [
   "antler",
   77,
   0.114,
   -8
  ]
 },
 "call": [
  "hart",
  55,
  5
 ],
 "signature": [
  62,
  69,
  73,
  78,
  76
 ]
}
chapters[3]={
 "road": {
  "title": "熔铁潮声",
  "bpm": 104,
  "beats": 4,
  "key": 55,
  "scale": [
   0,
   1,
   3,
   5,
   7,
   8,
   10
  ],
  "tune": [
   "0--.04-3.1--4--.",
   "52-5.4--30-1.0-.",
   "7-76.54-31-3.4-.",
   "1--4.10-0--.0--."
  ],
  "bass": "01503614",
  "lead": "brass",
  "second": "anvil",
  "pad": "bow",
  "figure": "0.0.2.10",
  "drums": "D..do.xd",
  "answer": ".0.1..4."
 },
 "hunt": {
  "title": "永燃铸炉",
  "bpm": 148,
  "beats": 4,
  "key": 53,
  "scale": [
   0,
   2,
   3,
   5,
   6,
   8,
   10
  ],
  "tune": [
   "00.4-37-00.57-6.",
   "4-3.10-23-40--..",
   "67-6.43-1-34.76.",
   "5.40.31-0--00--."
  ],
  "bass": "00541361",
  "lead": "brass",
  "second": "short",
  "pad": "mist",
  "figure": "00210231",
  "drums": "Ddo.Dxod",
  "answer": "..0.3..1"
 },
 "floor": "steel",
 "bed": [
  0.022,
  0.028,
  0.041,
  0.108,
  0.153
 ],
 "details": [
  [
   "anvil",
   44,
   0.108,
   -1,
   3
  ],
  [
   "steam",
   59,
   0.079,
   -6,
   4
  ],
  [
   "steel",
   32,
   0.089,
   -4,
   1.7
  ]
 ],
 "hits": {
  "forge": [
   "anvil",
   47,
   0.248,
   -1
  ],
  "furnace": [
   "steam",
   57,
   0.264,
   -7
  ],
  "lift": [
   "anvil",
   38,
   0.169,
   4
  ],
  "slam": [
   "anvil",
   43,
   0.249,
   -4
  ],
  "coil": [
   "steel",
   54,
   0.185,
   6
  ],
  "flare": [
   "steam",
   64,
   0.139,
   -6
  ]
 },
 "call": [
  "anvil",
  42,
  -4
 ],
 "signature": [
  43,
  50,
  51,
  55,
  56,
  55
 ]
}
chapters[4]={
 "road": {
  "title": "无人谢幕",
  "bpm": 72,
  "beats": 3,
  "key": 57,
  "scale": [
   0,
   2,
   3,
   5,
   7,
   8,
   11
  ],
  "tune": [
   "7--.64.5-21.",
   "3-51..0---..",
   "4.67--9.8-6.",
   "2--1.60---.."
  ],
  "bass": "05431540",
  "lead": "box",
  "second": "pizz",
  "pad": "organ",
  "figure": "0.2.1.",
  "drums": "D.x.x.",
  "answer": "..4.6."
 },
 "hunt": {
  "title": "傀儡的最后一舞",
  "bpm": 150,
  "beats": 3,
  "key": 57,
  "scale": [
   0,
   2,
   3,
   5,
   7,
   8,
   11
  ],
  "tune": [
   "0-47.654-21.",
   "3.75-6.10-4.",
   "8-97.6a-764.",
   "53.21-60---."
  ],
  "bass": "03416540",
  "lead": "organ",
  "second": "box",
  "pad": "bow",
  "figure": "0.1212",
  "drums": "D.oxox",
  "answer": "0..4.2"
 },
 "floor": "wood",
 "bed": [
  0.014,
  0,
  0.011,
  0.035,
  0.092
 ],
 "details": [
  [
   "creak",
   52,
   0.095,
   -6,
   3.4
  ],
  [
   "pizz",
   55,
   0.048,
   4,
   4
  ],
  [
   "box",
   74,
   0.041,
   -1,
   6
  ]
 ],
 "hits": {
  "snapStrings": [
   "creak",
   69,
   0.26,
   -12
  ],
  "winch": [
   "creak",
   53,
   0.21,
   9
  ],
  "stageFall": [
   "wood",
   45,
   0.3,
   -6
  ],
  "coil": [
   "pizz",
   49,
   0.19,
   8
  ],
  "bronze": [
   "box",
   55,
   0.14,
   -5
  ],
  "cleave": [
   "creak",
   75,
   0.12,
   -8
  ],
  "slam": [
   "wood",
   51,
   0.21,
   -5
  ]
 },
 "call": [
  "creak",
  53,
  8
 ],
 "signature": [
  69,
  68,
  64,
  65,
  60,
  59
 ]
}
chapters[5]={
 "road": {
  "title": "逐风而上",
  "bpm": 112,
  "beats": 4,
  "key": 60,
  "scale": [
   0,
   2,
   4,
   5,
   7,
   9,
   11
  ],
  "tune": [
   "04-67-9-86-47--.",
   "3-45.67-42-1.0-.",
   ".24-79b-a9764--.",
   "35-42.1-0--47--."
  ],
  "bass": "04356041",
  "lead": "flute",
  "second": "harp",
  "pad": "mist",
  "figure": "0123.210",
  "drums": "D.x.do.x",
  "answer": "..2.4.6."
 },
 "hunt": {
  "title": "苍穹狩猎",
  "bpm": 156,
  "beats": 4,
  "key": 57,
  "scale": [
   0,
   2,
   3,
   5,
   7,
   9,
   10
  ],
  "tune": [
   "7.467-9-87.6452.",
   "0-2.456-7-46.5-.",
   "89b-a-79.6420--.",
   "31.46-71.0-47--."
  ],
  "bass": "03465241",
  "lead": "bow",
  "second": "flute",
  "pad": "horn",
  "figure": "02130214",
  "drums": "DxxoD.xd",
  "answer": ".4.1.3.0"
 },
 "floor": "rock",
 "bed": [
  0.177,
  0.021,
  0.025,
  0,
  0.136
 ],
 "details": [
  [
   "cry",
   74,
   0.049,
   -6,
   4.4
  ],
  [
   "pebble",
   46,
   0.08,
   -8,
   3.2
  ],
  [
   "air",
   39,
   0.139,
   8,
   2
  ]
 ],
 "hits": {
  "kiteRise": [
   "cry",
   64,
   0.218,
   8
  ],
  "kiteWing": [
   "air",
   46,
   0.43,
   -9
  ],
  "kiteDive": [
   "cry",
   63,
   0.217,
   -11
  ],
  "kiteVolley": [
   "pebble",
   77,
   0.127,
   -4
  ],
  "kiteFan": [
   "air",
   53,
   0.36,
   9
  ],
  "crack": [
   "pebble",
   59,
   0.173,
   -7
  ],
  "slam": [
   "pebble",
   44,
   0.293,
   -7
  ]
 },
 "call": [
  "cry",
  57,
  8
 ],
 "signature": [
  60,
  67,
  71,
  72,
  76,
  79
 ]
}
chapters[6]={
 "road": {
  "title": "金色花海",
  "bpm": 92,
  "beats": 4,
  "key": 65,
  "scale": [
   0,
   2,
   4,
   5,
   7,
   9,
   11
  ],
  "tune": [
   "4-2.1-0-52-4---.",
   ".02-451-2--0.1-.",
   "4--.57-98--74-2.",
   "3-2.1-4-0------."
  ],
  "bass": "05130430",
  "lead": "felt",
  "second": "petal",
  "pad": "mist",
  "figure": "0.12.13.",
  "drums": "D.x.d.x.",
  "answer": "2...4.5."
 },
 "hunt": {
  "title": "烈日之王",
  "bpm": 144,
  "beats": 4,
  "key": 58,
  "scale": [
   0,
   2,
   4,
   5,
   7,
   9,
   10
  ],
  "tune": [
   "0-20-47-6-54-2-.",
   "3--51-4-520-1--.",
   "7-9-864-5.47-9-.",
   "6-4.5-3-2-10---."
  ],
  "bass": "03645310",
  "lead": "sunhorn",
  "second": "short",
  "pad": "bow",
  "figure": "0201.321",
  "drums": "D.oxDdo.",
  "answer": "4.1.5.3."
 },
 "floor": "dust",
 "bed": [
  0.038,
  0.013,
  0.038,
  0,
  0.099
 ],
 "details": [
  [
   "bee",
   65,
   0.066,
   6,
   3.5
  ],
  [
   "petal",
   79,
   0.043,
   0,
   4
  ],
  [
   "spritz",
   48,
   0.062,
   3,
   2.7
  ]
 ],
 "hits": {
  "bloom": [
   "spritz",
   69,
   0.225,
   6
  ],
  "corona": [
   "sunhorn",
   47,
   0.21,
   7
  ],
  "prowl": [
   "lion",
   51,
   0.171,
   -4
  ],
  "pounce": [
   "lion",
   64,
   0.257,
   -7
  ],
  "slam": [
   "lion",
   49,
   0.182,
   -3
  ],
  "flare": [
   "spritz",
   48,
   0.21,
   -4
  ]
 },
 "call": [
  "lion",
  55,
  -3
 ],
 "signature": [
  58,
  62,
  65,
  70,
  69,
  65
 ]
}
chapters[7]={
 "road": {
  "title": "霞光与远帆",
  "bpm": 98,
  "beats": 3,
  "key": 62,
  "scale": [
   0,
   2,
   4,
   5,
   7,
   9,
   10
  ],
  "tune": [
   "0-2.457--54.",
   "6-.4321--4-.",
   "3-5.79a-975.",
   "427-210----."
  ],
  "bass": "03645140",
  "lead": "squeeze",
  "second": "lute",
  "pad": "bow",
  "figure": "0.21.2",
  "drums": "D..d.x",
  "answer": "..2.4."
 },
 "hunt": {
  "title": "深潮回响",
  "bpm": 136,
  "beats": 4,
  "key": 55,
  "scale": [
   0,
   2,
   3,
   5,
   7,
   8,
   10
  ],
  "tune": [
   "0---4-6.50-3--2.",
   ".1-04--67--54--.",
   "7--89-6.5--4.32.",
   "3-0.1-4-0--.00-."
  ],
  "bass": "06534150",
  "lead": "conch",
  "second": "lute",
  "pad": "mist",
  "figure": "0.120.21",
  "drums": "D..ox.dD",
  "answer": "..4..12."
 },
 "floor": "wood",
 "bed": [
  0.055,
  0.173,
  0.055,
  0.016,
  0.121
 ],
 "details": [
  [
   "gull",
   62,
   0.055,
   -6,
   4.6
  ],
  [
   "timber",
   53,
   0.071,
   -5,
   2.9
  ],
  [
   "steel",
   47,
   0.083,
   -4,
   2.6
  ],
  [
   "air",
   36,
   0.13,
   -4,
   3.4
  ]
 ],
 "hits": {
  "shell": [
   "conch",
   53,
   0.18,
   -6
  ],
  "undertow": [
   "conch",
   48,
   0.239,
   -5
  ],
  "peal": [
   "conch",
   65,
   0.206,
   4
  ],
  "surgeSea": [
   "wash",
   49,
   0.293,
   -4
  ],
  "slam": [
   "timber",
   51,
   0.197,
   -4
  ]
 },
 "call": [
  "conch",
  46,
  3
 ],
 "signature": [
  55,
  62,
  65,
  67,
  63,
  60
 ]
}
chapters[8]={
 "road": {
  "title": "云上灯市",
  "bpm": 116,
  "beats": 4,
  "key": 62,
  "scale": [
   0,
   2,
   4,
   5,
   7,
   9,
   11
  ],
  "tune": [
   "0245.74-9-87.52.",
   "4.57-425.2-10--.",
   ".4579-8-752.4-5.",
   "7-54.21-0---0-4."
  ],
  "bass": "05410345",
  "lead": "pipa",
  "second": "flute",
  "pad": "mist",
  "figure": "01.213.1",
  "drums": "D.xxod.x",
  "answer": "..2.4..1"
 },
 "hunt": {
  "title": "九尾织霞",
  "bpm": 162,
  "beats": 4,
  "key": 59,
  "scale": [
   0,
   2,
   3,
   5,
   7,
   8,
   10
  ],
  "tune": [
   "7.9a74-5.247-92.",
   "43.104-76.4521-.",
   "9b-9.746-7.4912.",
   "4.21.40-7-54.20."
  ],
  "bass": "04361540",
  "lead": "dizi",
  "second": "pipa",
  "pad": "bow",
  "figure": "10231201",
  "drums": "Dx.odxoD",
  "answer": "0.4.3.6."
 },
 "floor": "wood",
 "bed": [
  0.087,
  0.022,
  0.026,
  0,
  0.111
 ],
 "details": [
  [
   "bell8",
   74,
   0.068,
   0,
   4.7
  ],
  [
   "air",
   43,
   0.136,
   -3,
   2.6
  ],
  [
   "wood",
   47,
   0.063,
   0,
   4.1
  ]
 ],
 "hits": {
  "silk": [
   "air",
   69,
   0.281,
   7
  ],
  "rushFox": [
   "fox",
   68,
   0.204,
   7
  ],
  "nine": [
   "fox",
   71,
   0.231,
   -10
  ],
  "drum": [
   "gear",
   49,
   0.21,
   -5
  ],
  "slam": [
   "wood",
   42,
   0.197,
   -3
  ]
 },
 "call": [
  "fox",
  63,
  6
 ],
 "signature": [
  71,
  74,
  78,
  81,
  83,
  78,
  74
 ]
}
chapters[9]={
 "road": {
  "title": "星辰审判",
  "bpm": 84,
  "beats": 4,
  "key": 58,
  "scale": [
   0,
   1,
   3,
   5,
   7,
   9,
   10
  ],
  "tune": [
   "0---4.167---4--.",
   "1-3.5--42--1.0-.",
   "6---47-98--6.41.",
   "3--24-1-0------."
  ],
  "bass": "01634051",
  "lead": "organ",
  "second": "dial",
  "pad": "choir",
  "figure": "0..2.1.3",
  "drums": "D..x..od",
  "answer": "4...3..2"
 },
 "hunt": {
  "title": "逆时天衡",
  "bpm": 152,
  "beats": 4,
  "key": 53,
  "scale": [
   0,
   1,
   3,
   5,
   7,
   8,
   11
  ],
  "tune": [
   "0--4.16-7-60.4-.",
   "8.761-4-03-4-61.",
   "37--41.06-789--.",
   "6-4.1-37.01-0--."
  ],
  "bass": "01640531",
  "lead": "organ",
  "second": "dial",
  "pad": "choir",
  "figure": "020.3210",
  "drums": "D.oxd.Do",
  "answer": "..1.4.0."
 },
 "floor": "rock",
 "bed": [
  0.101,
  0.023,
  0.012,
  0.032,
  0.11
 ],
 "details": [
  [
   "dial",
   48,
   0.071,
   -1,
   4
  ],
  [
   "rock",
   41,
   0.082,
   -4,
   3.61
  ],
  [
   "air",
   37,
   0.098,
   3,
   4.3
  ]
 ],
 "hits": {
  "zenith": [
   "dial",
   42,
   0.223,
   -9
  ],
  "tickStar": [
   "dial",
   61,
   0.136,
   1
  ],
  "sunRay": [
   "beam",
   66,
   0.18,
   9
  ],
  "slam": [
   "granite",
   51,
   0.247,
   -3
  ]
 },
 "call": [
  "granite",
  46,
  4
 ],
 "signature": [
  53,
  60,
  54,
  64,
  65,
  64,
  54,
  60,
  53
 ]
}
