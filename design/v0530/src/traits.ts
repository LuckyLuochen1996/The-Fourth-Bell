export const growth={
  ember:{name:'火焰月刃',description:'月刃命中点燃敌人。每 0.4 秒造成 28% 月刃基础伤害，连斩延长燃烧。',badge:'燃刃'},
  vigor:{name:'生息之种',description:'提高 15 点生命上限，立即恢复 15 点生命。',badge:'生命 +15'},
  force:{name:'破锋石',description:'本次冒险的枪刀与元素伤害提高 12%。',badge:'攻击 +12%'},
  mag:{name:'扩容弹匣',description:'弹匣容量从 12 发提升到 16 发，立即补入 4 发。',badge:'弹匣 +4'}
}
export type Growth=keyof typeof growth
export const pickup:Record<Growth,'touch'|'crouch'>={
  vigor:'touch',ember:'crouch',mag:'crouch',force:'crouch'
}
export const isGrowth=(k:Trait):k is Growth=>Object.prototype.hasOwnProperty.call(growth,k)
export const traits={
  ...growth,
  life:{name:'生命果实',description:'生命上限与当前生命 +15。',badge:'生命 +15'},
  might:{name:'力量结晶',description:'本次冒险所有攻击伤害提高 12%。',badge:'攻击 +12%'},
  gun:{name:'枪火核心',description:'巡卫枪与火系技能伤害提高 20%。',badge:'枪伤 +20%'},
  blade:{name:'月刃碎片',description:'月刃与冰系技能伤害提高 20%。',badge:'刀伤 +20%'},
  eye:{name:'猎人之眼',description:'暴击率增加 5 个百分点。',badge:'暴击 +5%'},

  tide:{name:'断流',description:'挥刀时斩落正面的飞弹，脉冲冷却缩短 1 秒。每刀一次，无法斩断地波。',badge:'斩弹'},
  moon:{name:'追月',description:'第三刀和空中斩伤害 +1，命中缩短翻滚冷却 0.3 秒。',badge:'重斩'},
  weave:{name:'交锋',description:'1.2 秒内用枪和刀交替命中同一敌人，每次换招伤害 +1。',badge:'枪刀'},
  counter:{name:'低姿反击',description:'蹲下让高位弹擦身而过，下一次射击命中怪物额外造成 2 点伤害。',badge:'反击'},
  surge:{name:'脉冲过载',description:'每第 3 次射击命中额外造成 2 点伤害，潮汐脉冲伤害 +1。',badge:'高压'},
  vault:{name:'凌空猎手',description:'每次二段跳后，下一发命中造成 3 倍基础伤害。',badge:'空袭'},
  guard:{name:'应急屏障',description:'立即获得 2 层护盾，每层抵消一次敌人或地刺伤害。',badge:'防护'},
  slide:{name:'战术翻滚',description:'翻滚补入最多 6 发备弹。释放脉冲立即刷新翻滚。',badge:'机动'},
  repair:{name:'再生组织',description:'立即恢复 20 点生命，射击或挥刀累计命中 8 次再恢复 4 点。每刀最多计一次。',badge:'续航'}
}
export type Trait=keyof typeof traits
export const links:{pair:Trait[],name:string,detail:string}[]=[
  {pair:['tide','moon'],name:'回澜',detail:'斩落飞弹时立即刷新翻滚。'},
  {pair:['weave','slide'],name:'疾行',detail:'交替命中时翻滚冷却缩短 0.3 秒。'},
  {pair:['slide','surge'],name:'滚雷',detail:'翻滚后下一次射击命中额外造成 2 点伤害。'},
  {pair:['vault','surge'],name:'空鸣',detail:'凌空猎手和脉冲过载同时触发时，再追加 2 点伤害。'},
  {pair:['guard','repair'],name:'回流',detail:'满血触发再生时补充一层护盾，每关一次，最多补至 3 层。'}
]
export function linked(owned:Trait[]){
  return links.find(combo=>combo.pair.every(key=>owned.includes(key)))
}
export function offerTraits(owned:Trait[],previous:Trait[]=[]){
  // Legacy traits stay readable on old saves. New drafts give direct bonuses.
  const pool:Trait[]=['guard','repair','life','might','gun','blade','eye','ember','vigor','force','mag']
  const cards=pool.filter(k=>!previous.includes(k)&&!owned.includes(k))
  return draw(cards)
}
export function draw(pool:Trait[]){
  const cards:Trait[]=[]
  while(cards.length<3&&pool.length)cards.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
  return cards
}
