// Fernfall Nightshift | build: node tools/build.cjs
/// <reference path="./contract.d.ts" />
/**
 * 巡卫枪 / local sprite, 1 unit = one game pixel.
 * @param {CanvasRenderingContext2D} pen
 * @param {GunState} frame
 * @param {'base'|'upgrade'|'skin'} variant
 */
function drawFernfallGun(pen, frame, variant) {
  const wing = variant === 'upgrade', jewel = variant === 'skin'
  if (frame.layer === 'gun') {
    pen.save()
    // Five-column clusters start at -6, -1, 4, 9, 14, 19 and 24.
    // Ink • enamel • copper • light; dots are genuine cutouts.
    const palette = jewel ? {
      k:'#100d2b', a:'#30144e', b:'#5c318d', c:'#995cdb', d:'#daa0ff',
      r:'#9a3c5c', o:'#d9794b', y:'#ffdf84', h:'#fffae4',
      t:'#df4389', u:'#f6a4ff', w:'#fff2ff'
    } : {
      k:'#09152c', a:'#16344b', b:'#24596b', c:'#468995', d:'#a1e0d3',
      r:'#8e443c', o:'#da7541', y:'#ffb65a', h:'#ffedaf',
      t:'#138894', u:'#4ae7d4', w:'#cefff0'
    }
    const sprite = jewel ? [
      '..... ..... ..... ..... ..... ..... ...kk',
      '..... ..... ..... ..... ..kkk ..... .kkhk',
      '..... ..... ..... ...kk kkyhk k..kk kydkk',
      '..kkk k.... ..... .kkyo oyhyk kkkoy cbk..',
      '...ky ykkk. .kkkk kydcb byook hyccb akk..',
      'kk..k ohyyk kyyhd dcbak rytka bbbak k.kkk',
      'kykkk raccd dbbak aaakb uwhub akkkk kkoyk',
      'koyyo oabbc cccoy ykauw wwwuu dddcc ddwhk',
      '.krbb akkkk aaaak kbbkb uwhub akkkk kkook',
      '..kkk kkk.. .kkko rbakk rytka ccbak k.kkk',
      '..... ..... ..kkk baokb oyook hyyoc bkk..',
      '..... ..... ...kb bakkb okyhk kk.kk yokk.',
      '..... ..... ..kca kk.kk .kyok ..... kkyhk',
      '..... ..... ..kyk ..... .ktk. ..... ...kk',
      '..... ..... ..kk. ..... .kkk. ..... .....'
    ] : wing ? [
      '..... ..... ..... ....k kkkkk kk... ..kkk',
      '..... ..... ..kkk kkkky hyddd dckkk kkyhk',
      '.kkkk ..... kkddc bbbco orrrb bbbdd dcyk.',
      'kkddc kkkkk kcbba aakba kkaak kkkkk kok..',
      'kcbba kddcc baaku uwaay akyak k...k akkkk',
      'kbyok abbbb akutu ttaak ykkyk uuwww wwuyk',
      'kaork akkkk aaakk kbaaa kykky ttuuu uutok',
      'kbbak k...k kbbba abbar okkok kkkkk kkkak',
      'kkkkk ..... .kaba aaaok rkara akkkk kok..',
      '..... ..... ..kka aakbc ccccy orrra bbyk.',
      '..... ..... ...kb bakkk bbbbo yyycc ccohk',
      '..... ..... ..kca kk..k kkkkk kkkkk kkkkk',
      '..... ..... ..kok ..... ..... ..... .....',
      '..... ..... ..kk. ..... ..... ..... .....'
    ] : [
      '..... ..... ..kkk kkkkk kkkkk k.... .....',
      '.kkkk k.... kkddc ccccb bbbbd ck... .....',
      'kddcc bkkkk kcbbk kkkay akyak bk... .kkk.',
      'kcbba akdcc bbatw uubak ykkyk ckkkk kyokk',
      'kcyok kbbba aaaat ttbaa kykky aattt tobkk',
      'kbork akkkk aabbb abbar okkok kkkkk krakk',
      'kaakk k...k kbaaa aaaok rkara k.... .kkk.',
      'kkk.. ..... .kkkb bbaak ..... ..... .....',
      '..... ..... ...ka acck. ..... ..... .....',
      '..... ..... ...kb bok.. ..... ..... .....',
      '..... ..... ..kcb ak... ..... ..... .....',
      '..... ..... ..kok k.... ..... ..... .....',
      '..... ..... ..kk. ..... ..... ..... .....'
    ]
    const top = jewel ? -7 : wing ? -6 : -4
    // Back the enamel with an ink run so that a rotated sprite has no bright seams.
    for (let row = 0; row < sprite.length; row++) {
      const strip = sprite[row].replace(/ /g, '')
      const y = top + row
      for (let x = 0; x < strip.length;) {
        if (strip[x] === '.') { x++; continue }
        let end = x + 1
        while (end < strip.length && strip[end] !== '.') end++
        pen.fillStyle = palette.k
        pen.fillRect(x - 6, y, end - x, 1)
        while (x < end) {
          const left = x, color = strip[x++]
          while (strip[x] === color) x++
          if (color !== 'k') {
            pen.fillStyle = palette[/** @type {keyof typeof palette} */(color)]
            pen.fillRect(left - 6, y, x - left, 1)
          }
        }
      }
    }
    pen.restore()
    return
  }
  // All moving glints belong to the flash layer. Blocking it leaves a quiet sprite.
  if (frame.layer !== 'flash' || !(frame.shotAge >= 0 && frame.shotAge < .055)) return
  const f = Math.min(6, Math.floor(frame.shotAge * 120 + 1e-6))
  const strength = [1, .97, .91, .76, .62, .44, .27][f]
  const amber = jewel ? '#ff78be' : '#ff883e'
  const gold = jewel ? '#ffdb7b' : '#ffd255'
  const light = jewel ? '#f3b3ff' : '#ffed92'
  const rim = jewel ? '#be72ff' : '#65faff'
  const white = jewel ? '#fffaff' : '#fffde5'
  const alpha = pen.globalAlpha * strength
  /**
   * @param {string} color @param {number} x @param {number} y
   * @param {number} [width] @param {number} [height]
   */
  function bar(color, x, y, width = 1, height = 1) {
    pen.fillStyle = color
    pen.fillRect(x, y, width, height)
  }
  pen.save()
  // Near-field kick only. The simulated age is the sole clock, also when scrubbing.
  if (f < 5) {
    const radius = (jewel ? 13 : wing ? 12 : 9) - f
    const glow = pen.createRadialGradient(32, 0, 1, 32, 0, radius)
    glow.addColorStop(0, jewel ? '#ff76cf' : '#ffbb45')
    glow.addColorStop(1, jewel ? '#e44dff00' : '#ff762100')
    pen.globalAlpha = alpha * (.52 - f * .06)
    pen.fillStyle = glow
    pen.fillRect(32 - radius, -radius, radius * 2, radius * 2)
  }
  pen.globalAlpha = alpha
  if (f < 4) {
    // A single pointed core. The white centre retracts *before* the outer rays.
    const reach = [14, 12, 9, 5][f]
    const near = [6, 5, 4, 3][f]
    for (const s of [-1, 1]) {
      if (f < 3) {
        bar(amber, 31, s * 3, Math.max(1, near - (wing ? 3 : 4)))
        bar(gold, 30, s * 2, near)
        bar(light, 31, s * 2, near - 2)
      }
      bar(amber, 29, s, Math.min(reach, near + 4))
      bar(light, 29, s, near + 2)
      bar(white, 30, s, near - (jewel ? 1 : 2))
    }
    bar(gold, 29, 0, reach)
    bar(white, 29, 0, reach - 2)
  } else if (f === 4) {
    bar(gold, 29, 0, 3)
    bar(light, 30, 0)
  }
  // Different silhouettes read at normal speed: a torn flame, folded prism or orchid.
  if (jewel) {
    if (f < 5) {
      const x = 32 + (f >> 1), h = [8, 7, 6, 4, 2][f]
      for (const s of [-1, 1]) {
        bar(rim, x, s > 0 ? 2 : -h, 1, h - 1)
        if (f < 3) {
          bar(amber, x - 1, s * 4, 3)
          bar(gold, x, s > 0 ? 1 : -5, 1, 5)
          bar(white, x, s > 0 ? 1 : -3, 1, 3)
          bar(light, x + 2, s * 3, 2)
          bar(gold, x + 4, s * 4, 2)
          bar(amber, x + 6, s * 5)
          bar(rim, x - 3, s * 5, 2)
          bar(gold, x - 4, s * 6)
        }
      }
    }
    const x = 36 + f, y = -6 - (f >> 1)
    bar(gold, x, y)
    if (f < 4) {
      bar(light, x - 1, y, 3)
      bar(white, x, y - 1, 1, 3)
    }
    if (f >= 2) {
      bar(rim, 38 + (f >> 1), 2 + f, 1, f < 5 ? 2 : 1)
      bar(gold, 37 + (f >> 1), 3 + f)
      bar(amber, 32 - (f >> 1), 4 + f)
    }
  } else if (wing) {
    // Short, broken refraction planes; no second hot core.
    for (const s of [-1, 1]) {
      if (f < 4) {
        const shift = f >> 1
        bar(rim, 29, s * (3 + shift), 2)
        bar(rim, 30, s * (4 + shift), 3)
        bar(white, 32, s * (5 + shift), 2)
        bar(gold, 34, s * (4 + shift), 2)
        bar(amber, 36, s * (3 + shift), 2)
      }
      if (f < 5) bar(rim, 37 + f, s * 2, 2)
    }
    bar(gold, 33 + f, -6 - (f >> 1), f < 3 ? 3 : 1)
    bar(rim, 31 - (f >> 1), 5 + (f >> 1))
    if (f > 1) bar(amber, 32 + f, 3 + (f >> 1), f < 5 ? 2 : 1)
  } else {
    if (f < 3) {
      bar(gold, 32, -4, 2)
      bar(amber, 34, -5, 2)
      bar(gold, 31, 3, 2)
      bar(amber, 31, 4)
    }
    bar(gold, 36 + f, -2 - (f >> 1), f < 3 ? 2 : 1)
    bar(amber, 32 + f, 4 + (f >> 1))
    if (f > 1 && f < 6) bar(light, 30 + f, -3 - f)
  }
  pen.restore()
}

function drawFernfallBlade(pen, frame, variant) {
  // Fernfall • 画面只取当前帧。局部坐标已经镜像，不能再反向。
  const f = frame, ornate = variant === 'skin', raised = variant === 'upgrade'
  const air = f.move === 'airUp' || f.move === 'airDown', last = f.move === 'finish'
  const returning = f.move === 'return' || f.move === 'airUp'
  const clamp = x => Math.max(0, Math.min(x, 1))
  function ease(x) { x = clamp(x); return x*x*(3-2*x) }
  const dt = (f.elapsed-f.contact)*120
  const peak = f.move === 'idle' ? 0 : 1-ease(Math.abs(dt)/(dt < 0 ? 2.7 : 5))
  const ambient = pen.globalAlpha
  function ink(c, a = 1) {
    pen.globalAlpha = ambient * a
    pen.fillStyle = c
  }
  function px(c,x,y,w=1,h=1,a=1) {
    ink(c,a)
    pen.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function shape(c,v,a=1) {
    ink(c,a)
    pen.beginPath()
    for(let i=0; i<v.length; i+=2) pen.lineTo(Math.round(v[i]),Math.round(v[i+1]))
    pen.closePath()
    pen.fill()
  }
  function star(c,x,y,s,a) {
    px(c,x-s,y,2*s+1,1,a)
    px(c,x,y-s,1,s*2+1,a)
    px('#ffffeb',x,y,1,1,a)
  }
  const dark = '#09152c', brass = '#cd6d3e', amber = '#ffb65a', gilt = '#ffdf84', ivory = '#fffae4'
  const edge = ornate ? (last ? '#fff2b6' : '#fbe9ff') : last ? '#ffefa9' : air ? '#c7faff' : '#adfff1'
  const neon = ornate ? (last ? '#ffac76' : air ? '#be99ff' : '#ee91ff') :
               last ? '#ffb142' : air ? '#66dbff' : returning ? '#50efff' : '#4effc6'
  const shade = ornate ? (last ? '#d54198' : air ? '#6451ed' : '#a33bea') :
                last ? '#fc512b' : air ? '#3269ee' : returning ? '#1e8ed3' : '#008c9f'

  if (f.layer === 'blade') {
    const L = Math.round(f.length), inkBlue = ornate ? '#211439' : dark
    pen.save()
    // 织带、铜尾扣。中间留给主工程已有的手套。
    px(inkBlue,-11,-2,20,5)
    px(ornate ? '#643973' : '#7b383a',-10,-1,16,3)
    px(ornate ? '#dc85df' : '#dc7350',-9,-1,14,1)
    for(let x=-8; x<=0; x+=3) {
      px(ornate?gilt:amber,x,-1,1,2)
      px(ornate?brass:'#e28b47',x+1,1)
    }
    px(brass,-11,-2,3,5); px(gilt,-11,-2,2,3)
    px(ornate?'#e392ff':'#52e4d0',-10,0,2,1)
    if (ornate) {
      // 紫晶镂空：上弦金脊、下弦琉璃；空窗始终透出实景。
      shape(inkBlue,[5,-3,14,-4,L-15,-3,L-7,-6,L,-10,L-4,-2,L-10,2,19,4,9,3,5,1])
      shape('#6845ad',[7,-2,14,-3,L-15,-2,L-7,-5,L-2,-8,L-5,-2,L-10,1,19,3,9,2])
      shape('#b573ea',[9,1,L-14,-1,L-5,-4,L-10,0,L-15,1,19,3])
      shape(edge,[8,1,18,2,L-12,0,L-6,-3,L-1,-9,L-4,-2,L-10,1,19,3])
      shape('#fff8ff',[16,2,L-10,0,L-5,-3,L-10,1,19,3])
      // 一条分离的弦线，末端在翘起的刃尖汇合。
      shape(inkBlue,[7,-4,13,-8,19,-7,L-14,-6,L-9,-7,L,-10,L-5,-5,L-14,-4,16,-5,10,-1])
      shape(brass,[7,-4,14,-8,19,-7,L-14,-6,L-8,-7,L,-10,L-6,-6,L-14,-5,15,-6,10,-2])
      shape(gilt,[8,-4,14,-8,19,-7,L-14,-6,14,-7,10,-3])
      shape(gilt,[L-14,-6,L-7,-8,L,-10,L-6,-7,L-14,-5])
      px(ivory,L-3,-9,2); px('#ffd2f8',L-1,-10)
      for(let j=0;j<3;j++) {
        const x = 13 + j * Math.floor((L-21)/3)
        px('#3e2c78',x,-2,2,2)
        px(j===1?gilt:'#ffaff2',x,-2)
        px('#f4e9ff',x+1,-1)
      }
      // 金萼四瓣，雕出长短不一的两道尾羽，避免压到面罩。
      shape(inkBlue,[2,-1,1,-6,5,-5,10,-10,14,-10,11,-6,7,-2,13,-1,10,2,7,3,11,7,8,9,4,6,3,3])
      shape('#c05a57',[3,-1,2,-5,5,-4,10,-9,13,-9,7,-2,12,-1,6,2,10,7,8,8,4,5])
      shape(gilt,[2,-5,5,-4,10,-9,13,-9,8,-6,5,-2,4,2,9,7,8,8,4,5])
      shape('#7946bd',[4,0,6,-4,9,-1,6,3])
      px('#f6a4ff',5,-2,3,3); px(ivory,6,-2,1,2)
      px(gilt,10,-2,2); px('#ea8dd8',10,3,2); px(gilt,12,4)
      // 小绦在刀尾挽回；位置由当次出刀控制，不需要任何计时器。
      const lift = Math.round(f.drive*2)
      shape('#b96d58',[-10,1,-9,4,-6,5-lift,-4,4-lift,-6,7-lift,-10,5])
      px(gilt,-10,3); px('#ed95ed',-7,5-lift,2,2)
    } else {
      // 薄钢弧背。亮刃只占下缘，轮廓由深青色压住。
      shape(dark,[5,-3,11,-4,L-15,-4,L-7,-6,L,-9,L-3,-3,L-8,0,L-15,2,5,3])
      shape('#225876',[6,-2,11,-3,L-14,-3,L-6,-5,L-1,-8,L-4,-3,L-10,0,L-17,1,6,2])
      shape('#50a1ab',[8,-3,L-15,-3,L-6,-5,L-13,-2,14,-1])
      shape(neon,[7,0,L-15,-1,L-8,-3,L,-9,L-4,-3,L-10,0,L-16,1,7,2],.92)
      shape(edge,[8,1,L-13,0,L-6,-3,L,-9,L-4,-3,L-9,0,L-15,1,8,2])
      px('#e3ffff',10,1,Math.max(1,L-27)); px('#b1f4e2',10,-3,6)
      px('#f3fffb',L-2,-7); px('#d7fff3',L-1,-8)
      if (raised) {
        // 分段月鳍：两片留隙短鳍、一片修长的梭尖，形成起伏节奏。
        for(let i=0;i<3;i++) {
          const x = 9 + Math.round(i*(L-21)/3), w = Math.floor((L-21)/3)
          const top = -6 - (i===0?2:i===1?1:0) - Math.round(f.drive*(3-i)*.66)
          shape(dark,[x-1,-2,x+2,top+1,x+w+1,top,x+w-3,-2])
          shape('#2d7988',[x,-3,x+2,top+2,x+w,top+1,x+w-3,-3])
          shape(i===0?gilt:neon,[x,-3,x+2,top+1,x+w,top,x+3,top+2,x+2,-3])
          px(ivory,x+2,top+1,2); px('#70e4d2',x+1,-2,2)
        }
        shape(dark,[2,-3,2,-8,0,-10,5,-9,8,-5,8,4,4,9,0,9,3,5])
        shape(brass,[3,-3,3,-7,1,-9,5,-8,7,-5,7,4,4,8,1,8,4,5])
        shape(gilt,[1,-9,5,-8,7,-4,5,-5,4,-7])
        shape(amber,[1,8,4,6,6,2,7,4,4,8])
        px('#f5ad54',-11,-3,3); px('#ffd999',-10,3,2)
      } else {
        shape(dark,[2,-5,4,-7,9,-6,6,-3,6,5,3,6,2,4])
        px(brass,3,-5,3,10); px(amber,3,-5,2,8)
        px(gilt,4,-6,4,2); px(ivory,5,-6,2); px('#ff7952',4,4,2)
      }
      // 巡卫共用的错位铜双折标。
      px(dark,4,-3,6,5); px(raised?gilt:amber,4,-3,2,2)
      px(brass,5,0,2,2); px('#3eafaf',6,-2,3,3)
      px('#baffed',7,-2,1,2); px('#df873f',10,-2,1,2); px(amber,11,-1)
    }
    // 细小的沿刃走光，仅在出手期间。
    if (peak>.01) {
      const gleam = Math.round(11+(L-16)*clamp((dt+2.5)/4.8))
      const y = gleam>=L-10 ? -2 : 0
      px('#ffffff',gleam-3,y,6,1,.83*peak)
      if (raised || ornate) star(ornate ? gilt : ivory,gleam,y,2,.92*peak)
    }
    pen.restore()
    return
  }

  if (f.layer!=='arc' || !f.duration || f.elapsed<0 || f.elapsed>=f.duration) return
  const sign = Math.sign(f.end-f.start)
  const travelled = Math.max(0,(f.sweep-f.start)*sign)
  const clearAt = air ? 9.8 : last ? 13.8 : 11.6
  if (!sign || travelled<.002 || dt>=clearAt) return
  const retreat = ease(dt/clearAt), enter = ease(travelled/.95)
  const alpha = enter * (1-retreat) * (.72+.28*peak)
  if (alpha < .007) return
  pen.save()
  const reach = f.reach
  const span = Math.min(travelled, (air?2.00:last?2.39:1.88) * (1-.47*retreat))
  const width = (air ? 4.5 : last ? 8.5 : 6.25) * (ornate?1.08:1)
                    * (.53+.47*enter) * (1-.62*retreat)
  // q=0 : 锋端；q=1 : 丝尾。朝内弯折而非铺满扇区。
  function point(q,inset) {
    const a = f.sweep-sign*q*span
    const r = Math.min(reach-.8,reach-1.7-(air?14:12)*q*q-2*retreat-inset)
    return [Math.cos(a)*r,Math.sin(a)*r]
  }
  function profile(q) {
    const u = 1-q
    return (1-u**11)*Math.sqrt(Math.max(0,u)) * (1-.35*q)
  }
  // 分别描出暗锥、色带、瓷白锋和独立的留白内轮廓。
  function ribbon(c,a,start,end,outer,inner) {
    const n = Math.max(4, Math.ceil((end-start)*span*21))
    const vs = []
    for(let j=0;j<=n;j++) {
      const q = start+(end-start)*j/n
      vs.push(...point(q,outer(q)))
    }
    for(let j=n;j>=0;j--) {
      const q = start+(end-start)*j/n
      vs.push(...point(q,inner(q)))
    }
    shape(c,vs,a*alpha)
  }
  ribbon(shade, .40, 0, 1, q=>-1.8*profile(q), q=>width*1.84*profile(q))
  ribbon(neon, .87, 0, 1, q=>-.65*profile(q), q=>width*profile(q))
  ribbon(edge, .96, 0, .94, q=>-.9*profile(q), q=>width*.51*profile(q))
  ribbon('#fffff6', 1, 0, .72, q=>-.35*profile(q), q=>.8+width*.18*profile(q))
  if (raised || ornate) {
    // 游丝与主弧之间始终留出透明水隙；高级款为贴刃复线，华服为穿插的金丝。
    const braid = q => (ornate ? (4+4*Math.sin(8*q+retreat*3)) : 4.3)*Math.sin(Math.PI*q)
    const seam = q => width*profile(q)+braid(q)
    ribbon(ornate?gilt:edge, .95, .02,.91, seam, q=>seam(q)+1.8*profile(q))
    if (ornate) {
      const thread = q => width*profile(q)+4.2*Math.sin(Math.PI*q)*(1-Math.sin(q*8+3*retreat))
      ribbon('#fff1c7', .85, .11,.8, thread,q=>thread(q)+1.15*profile(q))
    }
  }
  // 上挑时，翘起的刃尖会略微领先正向判定点。用收窄的水丝把两者接起，
  // 绝不另造命中爆花；回收时 angle 不再跟随 sweep，水丝自动解开。
  if (returning && Math.abs(f.angle-f.sweep)<.04 && dt<5) {
    const tipY = ornate ? -9 : -8, co = Math.cos(f.angle), si = Math.sin(f.angle)
    const tx = f.handX+(f.length-1)*co-tipY*si
    const ty = f.handY+(f.length-1)*si+tipY*co
    const [x,y] = point(0,0)
    const [u,v] = point(.067,0)
    const [s,t] = point(.067,width*.55)
    const a = alpha*(1-ease((dt-1)/4))
    if (Math.hypot(tx-x,ty-y)<22) {
      shape(neon,[tx,ty,x,y,u,v,s,t,x-co*3,y-si*3],a*.83)
      shape(edge,[tx,ty,x,y,u,v,x-co*1.6,y-si*1.6],a)
    }
  }
  if (peak>.08) {
    const [x,y] = point(0,1)
    px(edge,x-1,y-1,2,3,peak*alpha*.65)
    px('#fffffc',x,y,1,1,peak*alpha)
  }
  if (ornate) {
    // 一对反卷的花瓣，中心为空，与佩刀上弦的金线相呼应。
    for (let i=0;i<2;i++) {
      const mid = .36+.35*i + .105*retreat
      const base = width+9+4*i+retreat*5
      const [x,y] = point(mid-.073,base-1)
      const [u,v] = point(mid+.085,base+6)
      const [m,n] = point(mid-.016,base+5)
      const [j,k] = point(mid+.021,base+1)
      const a = alpha*(i===0?.96:.75)
      shape('#de7cff',[x,y,m,n,u,v,j,k],a*.72)
      shape(gilt,[x,y,m,n,u,v,(m+x+u)/3,(n+y+v)/3],a)
      px(ivory,x,y,1,1,a)
    }
  }
  // 雨线被切开。每组短划沿轨迹滑走，交错的上下挑有各自的疏密。
  const count = ornate?8:raised?7:4
  for(let i=0;i<count;i++) {
    const q = .10 + .77 * ((i*5+(returning?4:1))%11)/11
    const drift = Math.max(0,dt-i%3)
    const p = q+.014*drift
    const inset = width*profile(q)+4+i*11%8+drift*.45
    const [x,y] = point(p,inset)
    const [u,v] = point(p+.025+.014*(i%3),inset+.8)
    const a = alpha*(.88-.32*q)
    const c = ornate && i%2===0 ? gilt : i%3===0 ? edge : neon
    if (ornate && i%3===0) {
      if (i===0 || i===6) star(gilt,x,y,i===0?2:1,a)
      else shape('#ffcaec',[x-2,y,x,y-3,x+2,y,x,y+3],a)
    } else {
      shape(c,[x,y,u,v,u-1,v+1,x-1,y+1],a)
      px(c,x,y,1,1,a)
    }
  }
  if (last && (raised || ornate)) {
    // 收尾碎片从第三刀的内侧褪去，始终落在原弧内。
    const split = ease((dt+.3)/5)
    for (let i=0; i<8; i++) {
      const q = .18+.086*i
      const [x,y] = point(q,width*profile(q)+split*(6+i*5%13))
      const a = split*(1-retreat)*.97
      const k = i%3===0 ? 2 : 1
      shape(i%2===0 ? ivory : (ornate ? '#ffb2ea' : gilt),
        [x-k,y,x+1,y-k*1.6,x+k,y,x,y+k],a)
    }
  }
  pen.restore()
}

// Render-only entry. The original WeaponFrame schema remains unchanged.
/** @type {WeaponArtRenderer} */
function weaponArt(pen, frame) {
  drawFernfallVariant(pen, frame, frame.tier === 'upgrade' ? 'upgrade' : 'base');
}

/**
 * Select cosmetic art independently from gameplay tier. Recreate or pick a
 * cached renderer when equipment changes, not on every draw call.
 * @param {{gunSkin?: boolean, bladeSkin?: boolean}} [cosmetics]
 * @returns {WeaponArtRenderer}
 */
function createFernfallWeaponArt(cosmetics = {}) {
  const { gunSkin = false, bladeSkin = false } = cosmetics;
  return function (pen, frame) {
    const gun = frame.layer === 'gun' || frame.layer === 'flash';
    const skin = gun ? gunSkin : bladeSkin;
    drawFernfallVariant(pen, frame, skin ? 'skin' : frame.tier === 'upgrade' ? 'upgrade' : 'base');
  };
}

function drawFernfallVariant(pen, frame, variant) {
  if (frame.layer === 'flash' && !(frame.shotAge >= 0 && frame.shotAge < .055)) return;
  if (frame.layer === 'arc' && (frame.move === 'idle' || !(frame.elapsed >= 0 && frame.elapsed < frame.duration))) return;
  pen.save();
  try {
    switch (frame.layer) {
      case 'gun':
      case 'flash':
        drawFernfallGun(pen, frame, variant);
        break;
      case 'blade':
      case 'arc':
        drawFernfallBlade(pen, frame, variant);
        break;
    }
  } finally {
    pen.restore();
  }
}

export {createFernfallWeaponArt}
