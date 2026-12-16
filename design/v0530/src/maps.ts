import type {Device} from './hazards'
export type Area = 'street' | 'roof' | 'drain' | 'tower'
export type Species = 'hound' | 'eye' | 'wolf' | 'sentry' | 'owl' | 'mantis'
export type BoardSpec = [left:number,bottom:number,height:number,reward?:'ammo'|'shield']
export type Block = {left:number, right:number, top:number, ledge:boolean, fragile?:boolean}
export type MapData = {
  name:string, number:string, width:number, blocks:Block[],
  spikes:[number,number,number][], foes:[Species,number,number][],
  boxes:[number,number][], required:number, cache?:[number,number], boards:BoardSpec[]
  devices?:Device[]
  relay?:[number,number]
}
const floor = (left:number,right:number,top=276):Block => ({left,right,top,ledge:false})
const ledge = (left:number,right:number,top:number):Block => ({left,right,top,ledge:true})

export const maps: Record<Area,MapData> = {
  street:{
    name:'汐灯街口', number:'01', width:3100, required:8, relay:[2178,121],
    blocks:[floor(0,430),floor(502,766),floor(766,895,226),floor(895,1140),
      floor(1218,1460),floor(1460,1580,220),floor(1580,1860),
      ledge(300,422,218),ledge(506,662,171),ledge(904,1092,172),ledge(1210,1352,202),ledge(1390,1552,128),
      ledge(1594,1748,193),ledge(1804,1930,132),ledge(1966,2080,162),ledge(2112,2245,121),
      ledge(2288,2448,146),ledge(2505,2637,203),ledge(2720,2848,153),
      floor(1860,2100),floor(2172,2330),floor(2330,2446,221),floor(2446,2650),
      floor(2720,2860,225),floor(2860,3100)],
    devices:[{kind:'vent',x:1643,y:276,offset:1.1},{kind:'vent',x:2356,y:221,offset:2.9}],
    spikes:[[646,694,276],[995,1048,276],[1330,1378,276],[1904,1954,276],[2530,2592,276],[2880,2924,276]],
    foes:[['hound',368,276],['eye',622,171],['sentry',594,276],['hound',835,226],['eye',957,172],
      ['hound',1282,202],['owl',1696,193],['hound',1778,276],['sentry',2020,276],
      ['eye',1988,162],['hound',2270,276],['sentry',2354,146],['hound',2504,276],
      ['eye',2780,153],['sentry',2974,276]],
    boards:[[232,276,76,'ammo'],[1091,276,89,'shield'],[2200,276,69,'ammo'],[2458,276,68,'shield']],
    boxes:[[560,276],[1500,220],[1874,132],[2738,225]]
  },
  roof:{
    name:'断电高架',number:'02A',width:2890,required:8,relay:[2045,109],
    blocks:[floor(0,258),floor(342,536,246),floor(615,755,216),floor(835,986,266),
      floor(1060,1160,220),floor(1230,1408,185),floor(1485,1640,243),
      ledge(365,513,183),ledge(634,744,108),ledge(833,975,201),ledge(994,1098,132),ledge(1412,1500,115),
      floor(1640,1800,243),floor(1880,2090,276),floor(2168,2320,232),floor(2396,2542,194),
      floor(2620,2890,250),ledge(1574,1692,135),ledge(1740,1858,187),ledge(1910,2010,165),
      ledge(2018,2126,109),ledge(2168,2358,140),ledge(2510,2626,128),ledge(2670,2760,172)],
    cache:[687,108],
    devices:[{kind:'coil',x:1117,y:220,offset:.4},{kind:'coil',x:2482,y:194,offset:2.2}],
    spikes:[[448,473,246],[878,922,266],[1315,1339,185],[1718,1754,243],[1976,2010,276],[2666,2700,250]],
    foes:[['sentry',194,276],['eye',432,183],['hound',710,216],['eye',914,201],['eye',1028,132],
      ['hound',1270,185],['sentry',1590,243],['owl',1795,187],['hound',1930,276],
      ['eye',1960,165],['sentry',2248,232],['eye',2325,140],['hound',2440,194],
      ['eye',2570,128],['sentry',2736,250],['eye',2715,172]],
    boards:[[133,276,66],[644,216,69,'ammo'],[1507,243,80,'shield'],[2028,276,68,'ammo']],
    boxes:[[939,201],[1630,135],[2608,128]]
  },
  drain:{
    name:'暗渠泵站',number:'02B',width:3000,required:9,relay:[2204,118],
    blocks:[floor(0,346),floor(346,490,219),floor(490,790),floor(856,1056),floor(1056,1180,222),
      floor(1180,1400),floor(1465,1710),ledge(140,251,213),ledge(516,723,216),
      ledge(866,1034,170),ledge(1190,1356,164),ledge(1420,1596,119),
      floor(1710,1930),floor(1930,2070,219),floor(2070,2345),floor(2415,2640),floor(2640,2755,211),floor(2755,3000),
      ledge(1660,1798,143),ledge(1818,1910,205),ledge(2030,2130,153),ledge(2156,2274,118),
      ledge(2326,2460,174),ledge(2520,2610,209),ledge(2752,2920,139)],
    devices:[{kind:'mud',x:530,y:276,width:58},{kind:'mud',x:1347,y:276,width:68},
      {kind:'mud',x:2500,y:276,width:72}],
    spikes:[[235,277,276],[560,607,276],[690,743,276],[949,1002,276],[1246,1303,276],[1528,1576,276],
      [1768,1826,276],[2134,2184,276],[2260,2302,276],[2540,2590,276],[2800,2844,276]],
    foes:[['eye',292,276],['hound',413,219],['hound',647,276],['eye',615,216],['hound',972,170],
      ['hound',1130,222],['eye',1323,164],['sentry',1557,119],['owl',1730,143],['hound',1865,276],
      ['sentry',1984,219],['eye',2080,153],['hound',2235,276],['sentry',2610,276],
      ['eye',2395,174],['hound',2710,211],['eye',2872,139],['hound',2910,276]],
    boards:[[156,276,63,'ammo'],[748,276,86,'shield'],[1475,276,71,'ammo'],[2080,276,76,'ammo'],[2770,276,77,'shield']],
    boxes:[[325,276],[880,276],[1210,276],[1860,205],[2464,276]]
  },
  tower:{
    name:'月蚀天台',number:'03',width:640,required:1,
    blocks:[floor(0,640)],
    spikes:[],foes:[['wolf',525,276]],boxes:[[48,276],[592,276]],boards:[]
  }
}
export const exitPoint = (map:MapData) => ({x:map.width-56,y:map.blocks.find(block=>!block.ledge&&block.right===map.width)!.top})

export const vault:MapData={
  name:'潮汐机房',number:'隐',width:640,required:1,
  blocks:[floor(0,640),ledge(120,255,211),ledge(276,385,146),ledge(438,562,210)],
  spikes:[],foes:[['owl',433,276]],boards:[],boxes:[[176,211]]
}

export const belfry:MapData={
  name:'沉钟铸坊',number:'隐',width:640,required:1,
  blocks:[floor(0,640)],spikes:[],foes:[['mantis',430,276]],boards:[],boxes:[]
}

type Room={from:number,to:number,blocks:Block[],foes:MapData['foes'],spikes:MapData['spikes'],boxes:MapData['boxes']}
const alternates:Partial<Record<Area,Room>>={
  street:{
    from:1580,to:2100,
    blocks:[floor(1580,1760),floor(1760,1900,225),floor(1900,2100),
      ledge(1600,1724,201),ledge(1750,1880,136),ledge(1940,2080,181)],
    foes:[['hound',1690,276],['owl',1812,136],['sentry',2030,276],['eye',1978,181]],
    spikes:[[1948,1990,276]],boxes:[[1800,225]]
  },
  roof:{
    from:1640,to:2090,
    blocks:[floor(1640,1776,243),floor(1840,1950,203),floor(1950,2090),
      ledge(1698,1822,166),ledge(1852,1960,121),ledge(2018,2126,109)],
    foes:[['owl',1754,166],['hound',1990,276],['eye',1890,121]],
    spikes:[[1705,1731,243]],boxes:[]
  },
  drain:{
    from:1660,to:2070,
    blocks:[floor(1710,1848),floor(1848,1950,228),floor(1950,2070),
      ledge(1682,1824,180),ledge(1858,1964,144),ledge(2030,2130,153)],
    foes:[['owl',1760,180],['hound',1904,228],['sentry',2020,276]],
    spikes:[[1750,1788,276]],boxes:[[1920,144]]
  }
}
export function buildArea(area:Area,alternate:boolean):MapData{
  const original=maps[area],room=alternates[area]
  if(!room||!alternate)return original
  const outside=(x:number)=>x<room.from||x>=room.to
  return {...original,
    blocks:original.blocks.filter(block=>outside(block.left)).concat(room.blocks),
    foes:original.foes.filter(([,x])=>outside(x)).concat(room.foes),
    spikes:original.spikes.filter(([x])=>outside(x)).concat(room.spikes),
    boxes:original.boxes.filter(([x])=>outside(x)).concat(room.boxes)}
}
