import type {Area,MapData} from './maps'
type Stop={x:number,y:number}
export type Detour={entry:Stop,exit:Stop,gem:Stop,hue:string,map:MapData}
const floor=(left:number,right:number,top=276)=>({left,right,top,ledge:false})
const rail=(left:number,right:number,top:number)=>({left,right,top,ledge:true})
export const detours:Partial<Record<Area,Detour>>={
  street:{
    entry:{x:1444,y:128},exit:{x:2272,y:211},gem:{x:522,y:111},hue:'#ffc078',
    map:{
      name:'旧灯市廊',number:'01 · 里',width:1056,required:3,
      blocks:[floor(0,426),floor(426,566,235),floor(566,820),floor(878,1056),
        rail(130,244,212),rail(285,393,157),rail(471,571,111),rail(640,765,163),rail(803,927,212)],
      foes:[['hound',325,276],['eye',366,157],['sentry',710,276]],
      devices:[{kind:'vent',x:505,y:235,offset:.6}],
      boxes:[],boards:[],spikes:[[604,640,276]]
    }
  },
  roof:{
    entry:{x:1456,y:115},exit:{x:2142,y:183},gem:{x:604,y:201},hue:'#c1a6ff',
    map:{
      name:'悬索换乘站',number:'02A · 里',width:1152,required:4,
      blocks:[floor(0,237),floor(313,472,245),floor(538,668),floor(738,896,225),floor(970,1152),
        rail(145,246,202),rail(304,418,132),rail(487,553,148),rail(573,643,201),
        rail(688,782,123),rail(875,994,165)],
      foes:[['eye',362,132],['hound',415,245],['owl',809,225],['eye',939,165]],
      devices:[{kind:'coil',x:857,y:225,offset:1.2}],
      boxes:[],boards:[],spikes:[]
    }
  },
  drain:{
    entry:{x:1182,y:119},exit:{x:2300,y:196},gem:{x:732,y:112},hue:'#7ae9b8',
    map:{
      name:'回流闸室',number:'02B · 里',width:1104,required:4,
      blocks:[floor(0,274),floor(274,421,225),floor(421,688),floor(756,911),floor(911,1104),
        rail(154,235,204),rail(301,406,150),rail(464,572,202),rail(593,660,151),
        rail(687,783,112),rail(816,899,190),rail(941,1024,142)],
      foes:[['sentry',370,225],['hound',596,276],['eye',534,202],['hound',851,276]],
      devices:[{kind:'mud',x:492,y:276,width:88},{kind:'mud',x:960,y:276,width:60}],
      boxes:[],boards:[],spikes:[[616,666,276]]
    }
  }
}
