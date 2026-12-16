import type {Run} from './run'

export function routeSummary(g:Run):string{
  if(g.boss||g.theatre?.director)return '首领场'
  const j=g.journey
  if(j)return (j.world===1?(j.depth===2?'捷径贯通　':j.depth===1?'暗门开启　':''):'')+ '封印 '+((j.keys&1)+(j.keys>>1&1))+'/2　巡卫箱 '+j.spent.filter(x=>x==='coffer'||x==='loft').length+'/2　点灯 '+j.lit.length
  if(g.theatre)return '悬丝已断 '+g.theatre.release.filter(v=>v>=0).length+'/'+g.theatre.release.length+'　'+(g.theatre.checkpoint?'幕间灯已记录':'前厅起点')
  const v=g.valley
  if(v?.id===10){
    const crystals=v.route.items.filter((_,i)=>v.plumes&(1<<i)).length
    const relics=(v.relics&1)+((v.relics>>1)&1)
    if(v.side)return '左侧返回王城　'+(g.enemies.length?'守卫 '+g.enemies.length:'右侧领取宝物')
    return '焰晶 '+crystals+'/3　护盾 '+g.shield+'　宝物 '+relics+'/2'+(relics?'　巨龙生命与攻击 −'+relics*10+'%':'')
  }
  if(v&&v.id<=9){
    const count=v.route.items.filter((_,i)=>v.plumes&(1<<i)).length
    const ports=g.loot.slice(-2).filter(b=>b.taken).length
    return ({5:'落石 · 金色易碎台',6:'花喷口',7:'吊货',8:'轮组',9:'光柱 · 星钟'} as Record<number,string>)[v.id]+'　'+v.route.gem+' '+count+'/3　护盾 '+g.shield+'　捷径 '+ports+'/2'
  }
  if(g.inSideRoom)return '支路 · '+g.cleared+' / '+g.map.required
  if(!g.chapter)return '击破 '+g.cleared+' / '+g.map.required+'　'+(g.bag.opened?'宝箱已开':'宝箱未开')+(g.shortcut?'　捷径贯通':'')
  return ''
}
export function purse(g:Run){
  return '星砂　库存 '+g.bag.stash.ore+'　随身 '+g.bag.pending+'　倒下可存 '+g.bag.retained
}
