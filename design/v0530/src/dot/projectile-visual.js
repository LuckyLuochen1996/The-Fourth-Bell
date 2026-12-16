import {getStageProjectileInk} from './fx-colors.js';
// 苔林巡卫 · 夜班 / 独立弹光试色。仅负责图像：不持有坐标、碰撞、弹道或时钟。
// 宿主在当前弹光（或确认过的命中）位置调用。两种 phase 各有独立的 [0, 1) 进度。
// 右向源图；(0,0) 是白芯的逻辑像素，余辉只在负 X。无效输入不会碰画布。
const ffShotInk = {
  w:'#fffff4', h:'#fff7c1', g:'#ffdb79', a:'#ffab3c', c:'#f27536', b:'#cb4332',
  r:'#ff5037', s:'#ff9060', p:'#ffce98', i:'#c6ffff', u:'#63f5eb', t:'#27b6d7'
}

// 亮芯的手绘色块。每行中的点为全透明。轮廓按像素造型，不按实体弹药造型。
const ffShotStudy = {
  standard: { left:-2, top:-1, tail:7, edge:'c', line:'a', peak:'g',
    rows:['.cga.', 'agwwh', '.cac.'] },
  heavy: { left:-3, top:-2, tail:12, edge:'b', line:'c', peak:'a',
    rows:['.caag..','agghhhg','ghwwwhh','aagggga','.bcac..'] },
  fracture: { left:-4, top:-3, tail:18, edge:'b', line:'r', peak:'s',
    rows:['...rr....','..cghs...','.apwhps..','rghwwhhgp','.rsapgr..','..brrs...','...b.....'] },
  lance: { left:-4, top:-1, tail:25, edge:'t', line:'u', peak:'i',
    rows:['.tuuigg..', 'uiiwwwwih', '.ttuuag..'] }
}

function ffPaintFlight(dot, art, style, age) {
  // 从芯后开始裁去近端的重复像素，远端只留一根细线。明暗纹理逐格走过留痕，
  // 不在前方留下亮点，不把余辉绘成第二个主体。
  const head = -art.left, span = art.tail - head
  const shimmer = Math.floor(age * 12)
  for (let k = art.tail; k > head; --k) {
    const weight = (art.tail - k + 1) / span
    const fleck = (art.tail - k + shimmer) % 7
    const band = fleck === 0 || fleck === 1 ? .08 : 0
    const core = weight > .66 ? art.peak : weight > .30 ? art.line : art.edge
    dot(core, -k, 0, 1, 1, (.13 + .76 * weight - band))
    if (style === 'heavy' && weight > .25) {
      dot('a', -k,-1,1,1, weight * .67)
      dot('c', -k, 1,1,1, weight * .72)
      if (weight > .73) {
        dot('b',-k,-2,1,1,weight * .33)
        dot('b',-k, 2,1,1,weight * .36)
      }
    } else if (style === 'fracture' && weight > .45) {
      dot('r', -k, -1, 1, 1, weight * .78)
      dot('b', -k, 1, 1, 1, weight * .84)
      if (weight > .75) dot('b',-k,-2,1,1,weight * .34)
    } else if (style === 'lance' && weight > .60) {
      dot('t', -k, -1, 1, 1, weight * .25)
      dot('g', -k, 1, 1, 1, weight * .32)
    }
  }
  // 压上单个冰白亮芯，边缘反射直接画在色块里，不叠加大光晕。
  for (let y = 0; y < art.rows.length; ++y) {
    const row = art.rows[y]
    for (let col = 0; col < row.length;) {
      const from = col, c = row[col++]
      while (row[col] === c) ++col
      if (c === '.') continue
      dot(c, art.left + from, art.top + y, col - from, 1, 1)
    }
  }
}

// 仅在明确传入 impact 时画装饰。所有片形都以一个接触点为中心，先亮后收，
// 没有自主触发、续发或在画面中留下的对象。尤其 fracture 不判断是否破盾。
function ffPaintContact(dot, style, age) {
  const tick = Math.floor(age * 6), thin = tick >= 3
  const a = Math.pow(1 - age, 1.25)
  const ink = (c,x,y,w=1,h=1,v=1) => dot(c,x,y,w,h,a*v)
  const pale = style === 'lance' ? 'i' : 'h'
  const warm = style === 'fracture' ? 'r' : style === 'lance' ? 'u' : 'a'
  if (style === 'standard') {
    // 两笔不对称的暖色碰光，中心最先退为铜点。
    ink('g',-2-tick,-2-tick,thin ? 1:2)
    ink('c',-3-tick,-3-tick)
    ink('a',-1-tick,2+tick)
    if (!thin) ink('h',-4-tick,1,2)
  } else if (style === 'heavy') {
    // 宽短的琥珀折面，外片转暗，中央只保留一个白核。
    for (const sign of [-1,1]) {
      const y = sign * (2 + tick)
      ink('c', -4-tick,y,thin ? 2:4)
      ink('a', -3-tick,y+sign,thin ? 1:3)
      ink('g', -2-tick,y,thin ? 1:2)
      ink('g', 1,y+sign,1,sign === 1 ? 2:1)
      if (!thin) ink('h', -1,y+sign*2)
    }
    if (tick < 3) ink('a', -5-tick,0,4-tick)
  } else if (style === 'fracture') {
    // 负形裂缝：两块错开的斜切琉璃向上下退开，空隙中始终可见原场景。
    const off = 2 + tick
    ink('r',-4,-off,3)
    ink('s',-3,-off-1,3)
    ink('p',-1,-off-2,2)
    ink('r', 1,-off-3,2)
    ink('b', 2,-off-2,1,2,.76)
    ink('r', 3, off-1,1,2)
    ink('s', 1, off+1,2)
    ink('p', 0, off+2,2)
    ink('r',-2, off+3,2)
    ink('b',-3, off+1,1,2,.74)
    if (!thin) {
      ink('g',-2,-off,2)
      ink('g', 1, off,2)
      ink('h',-4-tick,-3-tick)
      ink('s',-5-tick,2+tick)
    }
  } else {
    // 极细的两道斜切冰色亮屑；不沿正 X 延长任何连线。
    ink('u', -1,-3-tick,1,thin ? 1:2)
    ink('i', 0,-4-tick)
    ink('g', 1,3+tick)
    ink('u', 0,4+tick,1,thin ? 1:2)
    if (!thin) {
      ink('t',-3-tick,-1,2)
      ink('g',-4-tick,1)
    }
  }
  if (tick < 3) {
    const size = style === 'heavy' && !tick ? 2 : 1
    ink(warm, -size,-1,size+1)
    ink(warm, -size, 1,size+1)
    ink(pale, -size-1,0,size+3)
    ink('w', -size+1,0,size)
  } else if (tick === 3) ink(pale,0,0)
}

/**
 * @param {CanvasRenderingContext2D} pen
 * @param {{style:'standard'|'heavy'|'fracture'|'lance', phase:'flight'|'impact', age:number, stage?:number, paletteKey?:'night-rite'}} frame
 * @returns {boolean} 是否处理了本帧，不表示游戏命中。
 */
export function paintProjectileStudy(pen, frame) {
  if (!frame) return false
  const {style, phase, age} = frame
  if ((style !== 'standard' && style !== 'heavy' && style !== 'fracture' && style !== 'lance') ||
      (phase !== 'flight' && phase !== 'impact') ||
      !Number.isFinite(age) || age < 0 || age >= 1) return false
  const ink = getStageProjectileInk(frame.stage, frame.paletteKey) || ffShotInk
  const inherited = pen.globalAlpha
  const dot = (key,x,y,w,h,opacity) => {
    pen.globalAlpha = inherited * opacity
    pen.fillStyle = ink[key]
    pen.fillRect(x,y,w,h)
  }
  pen.save()
  try {
    if (phase === 'flight') ffPaintFlight(dot, ffShotStudy[style], style, age)
    else ffPaintContact(dot, style, age)
  } finally { pen.restore() }
  return true
}
