// V0.17 shared palette for visual layers only. Stage is supplied by the host.
// No projectile type, hit state, damage or progression is derived here.
const entries = [
  ['prototype','原型', '#4375f6','#71ebff','#71ebff','#fff3b8','#fff6cb'],
  ['mint','石墨青', '#1d8079','#51edba','#2ca68e','#c2ffe6','#88eec9'],
  ['indigo','深靛银', '#3032b6','#647dff','#424ad1','#dfecff','#a8bcff'],
  ['jade','暗翡翠', '#086c49','#36ee83','#15975c','#dfffae','#9efaad'],
  ['ice','冰蓝钢', '#1269ba','#29dfff','#159ac8','#deffff','#a4efff'],
  ['amber','琥珀黑', '#9d4218','#ffad26','#d17b18','#fff0a4','#ffd573'],
  ['blood','暗绯血月', '#8e103d','#f62f49','#c81b40','#ffc2a2','#ff806d'],
  ['ember','余烬', '#8b3b28','#f9873c','#bd512d','#ffe2a0','#ffae70'],
  ['amethyst','铂白紫晶', '#6232a9','#b75dff','#8742cb','#f5dfff','#e29bff'],
  ['gold','金月', '#aa5918','#ffd34b','#d99518','#fff0a6','#ffdc7b']
];
const make=([key,label,shade,edge,tail,flare,spark])=>Object.freeze({
  key,label,shade,edge,tail,flare,spark,core:'#ffffed'
});
const palettes=Object.freeze(entries.map(make));
const nightRite=make(['night-rite','夜祀','#8f348a','#e5a3ff','#b968c4','#fff0b4','#fccb93']);
export function getWeaponFxPalette(stage, paletteKey) {
  if (paletteKey === 'night-rite') return nightRite;
  return Number.isInteger(stage) && stage>=0 && stage<=9 ? palettes[stage] : palettes[0];
}

function stageColorMix(a,b,t) {
  let out='#';
  for(let i=1;i<6;i+=2){
    const x=parseInt(a.slice(i,i+2),16), y=parseInt(b.slice(i,i+2),16);
    out+=Math.round(x+(y-x)*t).toString(16).padStart(2,'0');
  }
  return out;
}
export function getMoonEdgeColors(stage, normalizedAge, paletteKey) {
  const p=getWeaponFxPalette(stage,paletteKey);
  if(p.key==='prototype')return {bands:['#4375f691','#71ebff','#ffffed'],flare:p.flare,spark:p.spark};
  const u=Number.isFinite(normalizedAge)?Math.max(0,Math.min(1,(normalizedAge-.13)/.77)):0;
  const t=u*u*(3-2*u);
  return {
    bands:[stageColorMix(p.shade,p.tail,t*.23)+'91',stageColorMix(p.edge,p.tail,t*.77),p.core],
    flare:stageColorMix(p.flare,p.edge,t*.34),
    spark:stageColorMix(p.spark,p.tail,t*.52)
  };
}

// Keys retain the existing drawing roles. Never changes paths or opacity.
const projectileTints=new Map();
export function getStageProjectileInk(stage,paletteKey) {
  const p=getWeaponFxPalette(stage,paletteKey);
  if(p.key==='prototype')return null;
  if(!projectileTints.has(p.key))projectileTints.set(p.key,Object.freeze({
    w:'#fffff4', h:p.flare, g:p.spark, a:p.edge, c:p.tail, b:p.shade,
    r:p.edge, s:p.spark, p:p.flare, i:p.flare, u:p.edge, t:p.tail
  }));
  return projectileTints.get(p.key);
}
