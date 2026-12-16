import {vary} from './patrol'
import type {MapData,Species} from './maps'
import type {Run} from './run'
import type {Growth} from './traits'

export type Form='glider'|'snail'|'warden'|'lantern'|'stag'|'moth'|'crab'|'ray'|'bell'|'kiln'
export type Site={x:number,y:number,kind:'lift'|'rope'|'seal'|'door'|'camp'|'gate'|'spring'|'pass'|'coffer',top?:number,id:number}
export type Trap={x:number,y:number,type:'saw'|'piston'|'vine'|'lava'|'steam',offset:number}
type Spawn=[Species|Form,number,number]
export type Zone=MapData & {ascent?:number,sites:Site[],traps:Trap[],forms:(Form|undefined)[],gifts:{x:number,y:number,key:Growth}[]}
const bodies:Record<Form,Species>={glider:'hound',snail:'sentry',warden:'sentry',lantern:'owl',stag:'hound',moth:'owl',crab:'sentry',ray:'owl',bell:'wolf',kiln:'wolf'}
const site=(kind:Site['kind'],x:number,y=276,id=0,top?:number):Site=>({kind,x,y,id,top})
const lift=(x:number,y:number,top:number)=>site('lift',x,y,0,top)
const rope=(x:number,y:number,top:number)=>site('rope',x,y,0,top)
const door=(x:number,id:number)=>site('door',x,276,id)
const seal=(x:number,y:number,id:number)=>site('seal',x,y,id)
const camp=(x:number)=>site('camp',x)
const trap=(type:Trap['type'],x:number,y=276,offset=x%7*.28):Trap=>({type,x,y,offset})
const pass=(x:number,y=276,id=0)=>site('pass',x,y,id)
type Deck=[number,number,number?,boolean?]
function zone(name:string,number:string,width:number,floors:Deck[],ledges:Deck[],foes:Spawn[],sites:Site[],traps:Trap[],boxes:Zone['boxes'],gifts:Zone['gifts']=[],spikes:Zone['spikes']=[]):Zone{
 const blocks=[floors,ledges].flatMap((rows,i)=>rows.map(([left,right,top=276,fragile])=>({left,right,top,ledge:i===1,fragile})))
 return {name,number,width,blocks,sites,traps,boxes,gifts,spikes,boards:[],required:2,
   foes:foes.map(([k,x,y])=>[bodies[k as Form]??k as Species,x,y]),
   forms:foes.map(([k])=>Object.prototype.hasOwnProperty.call(bodies,k)?k as Form:undefined)}
}
export const worlds=[
 [
 zone('风铎林海','Ⅰ',5440,
 [[0,760],[842,1650],[1730,2190],[2190,2420,222],[2420,2790],[2900,3760],[3840,4510],[4590,5440]],
 [[154,340,203],[387,551,142],[607,784,192],[840,1022,119],[1206,1435,183],[1481,1700,125],[1750,1912,176],[1960,2140,213],[2230,2380,142],[2468,2668,197],[2720,2940,141],[3050,3250,201],[3280,3377,148],[3390,3640,102],[3660,3810,164],[3890,4090,208],[4300,4490,204],[4520,4770,133],[4820,4920,205],[4990,5120,158]],
 [['stag',380,276],['eye',517,142],['moth',974,119],['hound',1344,276],['stag',1642,125],['owl',1825,176],['eye',2098,213],['sentry',2325,222],['moth',2525,197],['stag',3030,276],['hound',3328,148],['moth',3526,102],['eye',3712,164],['stag',4048,208],['sentry',4380,276],['moth',4590,133],['stag',4890,276],['hound',5095,276]],
 [rope(255,276,203),lift(687,276,192),door(1110,0),camp(1190),rope(1600,276,125),site('spring',2310,142),pass(2770,141),camp(3000),lift(3440,276,102),seal(3590,102,0),door(4190,1),rope(4670,276,133),camp(5180),site('gate',5350)],
 [trap('vine',491),trap('vine',625,276,1.6),trap('saw',1355),trap('vine',1950),trap('saw',2540,197),trap('vine',3120),trap('saw',3955),trap('vine',4830,276,.4),trap('vine',5030,276,1.85)],
 [[586,276],[1300,183],[1870,276],[2690,276],[3230,201],[4020,208],[4722,133]],
 [{key:'ember',x:455,y:142},{key:'mag',x:1550,y:125}],[[898,950,276],[2630,2685,276],[4410,4460,276]]),
 zone('苔井回廊','Ⅰ·下',3280,
 [[0,645],[716,1320],[1320,1510,218],[1510,2000],[2090,2580],[2660,3280]],
 [[179,373,197],[411,630,118],[684,830,170],[917,1080,205],[1130,1260,142],[1518,1738,176],[1807,2020,114],[2070,2305,170],[2350,2510,212],[2555,2756,130],[2820,3010,201]],
 [['moth',309,197],['stag',526,276],['sentry',812,276],['lantern',1026,205],['hound',1266,276],['stag',1440,218],['moth',1632,176],['owl',1826,114],['stag',2220,170],['hound',2475,276],['moth',2704,130],['stag',2900,276]],
 [door(90,0),rope(474,276,118),site('spring',579,118),camp(870),rope(1200,276,142),pass(1690,276,1),lift(1880,276,114),seal(1986,114,1),rope(2430,276,212),door(3170,1)],
 [trap('vine',375),trap('saw',965),trap('vine',1580),trap('saw',2210,170),trap('vine',2800)],
 [[602,276],[1010,205],[1770,276],[2710,276]],[{key:'vigor',x:1190,y:142}],[[1090,1155,276],[2390,2445,276]]),
 zone('万铃古庭','Ⅰ·主',640,[[0,640]],[],[['bell',487,276]],[],[],[[48,276],[592,276]]),
 zone('空心铃木','Ⅰ·隐',1120,
 [[0,1120]],
 [[144,280,203],[228,354,122],[407,546,126,true],[595,694,141,true],[738,894,112],[937,1000,192]],
 [['stag',484,276],['moth',842,112],['hound',875,276]],
 [pass(82),rope(183,276,203),rope(255,203,122),site('coffer',791,112),pass(1038,276,1)],
 [trap('vine',576)],[[517,276]])
 ],[
 zone('熔潮船坞','Ⅱ',6000,
 [[0,462],[530,1120],[1205,1940],[1940,2120,211],[2120,2570],[2670,3270],[3370,4090],[4150,4910],[5000,5480],[5540,6000]],
 [[115,288,205],[356,588,166],[662,855,110],[886,1075,185],[1124,1344,158],[1524,1734,201],[1776,1928,143],[1975,2120,113],[2186,2450,195],[2510,2720,122],[2820,3040,103],[3150,3335,160],[3386,3580,203],[3650,3810,148],[3930,4080,199],[4210,4440,111],[4520,4744,184],[4840,5050,143],[5090,5300,187],[5400,5560,153],[5640,5760,205]],
 [['crab',359,276],['ray',536,166],['sentry',658,276],['ray',798,110],['hound',1044,185],['crab',1218,276],['ray',1695,201],['crab',1901,143],['eye',2060,113],['stag',2256,195],['ray',2660,122],['crab',2698,276],['ray',2954,103],['sentry',3220,160],['owl',3422,203],['crab',4008,276],['eye',3954,199],['ray',4352,111],['crab',4586,184],['hound',4800,276],['sentry',5080,276],['ray',5250,187],['crab',5444,276],['stag',5626,276]],
 [lift(729,276,110),site('spring',820,110),door(1400,0),camp(1488),rope(1840,276,143),camp(2770),lift(2890,276,103),seal(3010,103,0),rope(3720,276,148),pass(3780,148),lift(4280,276,111),site('spring',4410,111),door(4670,1),camp(4790),rope(5470,276,153),camp(5770),site('gate',5910)],
 [trap('piston',230),trap('steam',622),trap('saw',977,185),trap('piston',1590,276,.25),trap('piston',1740,276,1.95),trap('saw',2030,211),trap('piston',2330),trap('steam',2422,276,1.7),trap('lava',3110),trap('piston',3590),trap('saw',4010,199),trap('lava',4480),trap('piston',5170),trap('steam',5280,276,2.1),trap('saw',5675)],
 [[196,205],[970,185],[1270,158],[2129,276],[2390,195],[2980,276],[3550,276],[4010,199],[4720,276],[5390,276]],
 [{key:'force',x:2010,y:113},{key:'mag',x:1590,y:201}],[[767,811,276],[3190,3250,276],[5330,5380,276]]),
 zone('赤锈沉舱','Ⅱ·下',3520,
 [[0,803],[890,1490],[1570,2170],[2240,2740],[2840,3520]],
 [[250,432,134],[492,711,160],[760,935,125],[1020,1260,183],[1340,1510,108],[1550,1756,158],[1784,1954,215],[2020,2180,121],[2250,2500,159],[2550,2710,112],[2730,2860,176],[2922,3168,197],[3260,3390,137]],
 [['crab',380,276],['ray',610,160],['sentry',725,276],['owl',849,125],['crab',1030,276],['ray',1232,183],['ray',1410,108],['stag',1668,158],['snail',1976,276],['eye',2110,121],['ray',2460,159],['crab',2550,276],['sentry',2980,276],['ray',3065,197],['crab',3311,276]],
 [door(90,0),lift(311,276,134),rope(1100,276,183),pass(1160,276,1),camp(1300),lift(1450,276,108),seal(1370,108,1),rope(2090,276,121),camp(2320),rope(2600,276,112),site('spring',2680,112),door(3440,1)],
 [trap('piston',488),trap('steam',637),trap('saw',946),trap('piston',1210),trap('lava',1620),trap('saw',1870,215),trap('piston',2270),trap('lava',2660),trap('saw',3000),trap('steam',3210)],
 [[322,134],[965,276],[1190,183],[1760,276],[2080,121],[2900,276],[3270,137]],
 [{key:'vigor',x:370,y:134},{key:'ember',x:2140,y:121}],[[680,735,276],[2400,2460,276]]),
 zone('沉星熔炉','Ⅱ·主',640,[[0,640]],[],[['kiln',482,276]],[],[trap('lava',316),trap('lava',543,276,1.7)],[[48,276],[592,276]]),
 zone('沉锚机室','Ⅱ·隐',1260,
 [[0,1260]],
 [[154,335,207],[273,430,116],[508,626,167],[699,821,122],[907,1062,101],[1080,1145,189]],
 [['crab',615,276],['ray',762,122],['crab',1020,276]],
 [pass(82),lift(208,276,207),lift(310,207,116),site('coffer',980,101),pass(1178,276,1)],
 [trap('steam',489),trap('piston',570,167),trap('steam',865,276,1.1)],[[730,276]])
 ]]
// Keep the original spawn and loot indices stable for saves from the two-layer build.
function approach(world:number,start:number,length:number,floors:Deck[],ledges:Deck[],foes:Spawn[],sites:Site[],traps:Trap[]){
 const z=worlds[world][0]
 z.width=start+length;z.ascent=start
 const tail=z.blocks.find(b=>!b.ledge&&b.right>start)!
 tail.right=start
 const part=zone('', '',length,floors,ledges,foes,sites,traps,[])
 for(const b of part.blocks)z.blocks.push({...b,left:b.left+start,right:b.right+start})
 for(const [species,x,y] of part.foes)z.foes.push([species,x+start,y])
 z.forms.push(...part.forms)
 for(const s of sites)z.sites.push({...s,x:s.x+start})
 for(const t of traps)z.traps.push({...t,x:t.x+start})
 z.sites.find(s=>s.kind==='gate')!.x=z.width-90
}
// The lower trail crosses the roots. Three climbs reach a wind-bell loft above it.
approach(0,5280,1380,
 [[0,401],[478,770],[770,904,225],[904,1070],[1142,1380]],
 [[52,280,119],[154,430,-44],[328,488,-140],[542,686,-109],[735,919,-136],[970,1122,-62],
  [1045,1202,32],[1128,1240,130],[300,455,199],[525,680,146],[764,892,81],[935,1053,164]],
 [['stag',301,276],['moth',627,146],['hound',709,276],['warden',995,276],['glider',775,-136]],
 [rope(112,276,119),rope(232,119,-44),rope(380,-44,-140),site('coffer',862,-136,1),rope(1174,276,130),rope(1115,32,-62)],
 [trap('vine',598),trap('saw',837,225)])
// A switchback freight lift, a suspended trolley deck and the furnace service road.
approach(1,5860,1540,
 [[0,461],[540,937],[937,1057,216],[1057,1235],[1310,1540]],
 [[84,349,134],[204,385,38],[145,295,-118],[359,497,-92],[565,728,-144],[793,949,-92],
  [1014,1194,-130],[1113,1282,-18],[1190,1362,90],[1314,1450,184],
  [403,588,183],[656,817,115],[894,1075,128]],
 [['snail',304,276],['lantern',491,183],['warden',762,115],['crab',1170,276],['ray',885,-92]],
 [lift(166,276,134),lift(314,134,38),lift(242,38,-118),site('coffer',1114,-130,1),
  lift(1337,276,90),lift(1240,90,-18),lift(1156,-18,-130)],
 [trap('steam',360),trap('piston',692),trap('steam',1002,216),trap('piston',660,-144)])
worlds[0][1].sites.push(camp(2840))
export function trapPose(h:Trap,t:number){
 const saw=h.type==='saw',piston=h.type==='piston',vine=h.type==='vine'
 const u=(t+h.offset)%(saw?3.1:vine?2.9:piston?3.4:2.65)
 const rise=Math.max(0,Math.min(1,(u-1.3)*6,(2.19-u)*4))
 return {x:h.x+(saw?Math.sin(u*2*Math.PI/3.1)*67:0),y:h.y,
   high:saw?24:Math.round(rise*(piston?74:vine?47:h.type==='steam'?94:59)),wind:u>.7&&u<1.3,half:saw?11:piston?19:14}
}
export const bosses=['风铎鹿王','熔心铸主']
export type Journey={patrol?:number,depth:0|1|2,lit:number[],credited:string[],seen:number[],world:number,layer:number,keys:number,spent:string[],slain:string[],taken:string[],ride?:{s:Site,from:number,to:number,age:number},spawn:number}
export const fresh=(world=0):Journey=>({depth:0,lit:[],credited:[],seen:[],world,layer:0,keys:0,spent:[],slain:[],taken:[],spawn:82})
const variants=new Map<number,Zone[]>()
export function regions(j:Journey){
 if(!j.patrol)return worlds[j.world]
 const key=j.world*10+j.patrol
 if(!variants.has(key))variants.set(key,worlds[j.world].map(z=>vary(z,j.patrol!)))
 return variants.get(key)!
}
export function zoneOf(j:Journey){return regions(j)[j.layer]}
// Original ground and canopy IDs stay readable. New heights use separate bands.
export const cell=(layer:number,x:number,y:number)=>layer*1000+(y>=180?0:y>=62?100:y>=-48?200:y>=-150?300:400)+Math.floor(x/128)
export const cofferKey=(s:Site)=>s.id?'loft':'coffer'
export function beacons(world:number){
 return worlds[world].flatMap((zone,layer)=>zone.sites.filter(s=>s.kind==='camp').map(s=>({layer,x:s.x})))
}
export function retreat(j:Journey){
 const lamps=beacons(j.world).filter(s=>s.layer===0)
 const last=[...j.lit].reverse().find(x=>lamps.some(s=>s.x===x))
 j.layer=0;j.spawn=last??lamps[lamps.length-1].x
 j.ride=undefined
}
export function survey(j:Journey,x:number,y:number){
 const key=cell(j.layer,x,y)
 if(j.seen.includes(key))return false
 j.seen.push(key);return true
}
export function latch(j:Journey){
 if(j.layer!==0||j.depth)return
 const s=zoneOf(j).sites.find(s=>s.kind==='pass')!
 return {x:s.x+(j.world?166:0),y:s.y-20}
}
export function passageOpen(j:Journey,s:Site){
 return j.layer===3||j.depth>s.id
}
export function action(g:Run){
 const j=g.journey
 if(!j||j.ride)return
 const a=g.player
 return zoneOf(j).sites.find(s=>(s.kind!=='pass'||passageOpen(j,s))&&Math.abs(s.x-a.x)<25&&((s.kind==='door'||s.kind==='pass')?a.y<=s.y+5&&a.y>s.y-54:a.floor&&(Math.abs(a.y-s.y)<3||s.top===a.y)))
}
export function label(g:Run){
 const j=g.journey!,s=action(g)
 if(!s)return ''
 switch(s.kind){
 case 'pass':
   if(j.layer===3)return s.id?(j.depth===2?'前往下层':'解开内锁'):'返回上层'
   if(j.depth===2&&g.player.crouch)return j.layer?'直达上层':'直达下层'
   return worlds[j.world][3].name
 case 'coffer':return j.spent.includes(cofferKey(s))?'':'开启巡卫箱'
 case 'door':return j.layer?'返回上层':'下层通道'
 case 'gate':return j.keys===3?'进入主庭':'双印未齐'
 case 'lift':return g.player.y===s.top?'电梯下行':'电梯上行'
 case 'rope':return g.player.y===s.top?'滑降':'攀绳'
 case 'camp':return !j.lit.includes(s.x)?'点灯':j.lit.length>1?'跃迁':'休整'
 case 'spring':return j.spent.includes(s.x+'')?'泉水已尽':'汲取泉水'
 case 'seal':return j.keys&(1<<s.id)?'已激活':'激活封印'
 }
}
