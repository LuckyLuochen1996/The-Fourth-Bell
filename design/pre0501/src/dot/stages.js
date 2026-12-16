const paintPrevious = (()=>{
const paintAcceptedV4=(()=>{
const paintAcceptedV3 = (()=>{
// Fernfall Nightshift V0.17 | redesign review, 3 / 6 / 9

const paintAcceptedStage1 = (() => {
// Fernfall Nightshift V0.17 | batch 1 | node tools/build.cjs

const paintGun1 = (() => {
// 巡卫枪 Ⅰ · 合翎。四周用深墨封边，双折铜记与面罩的薄荷青分开明度。
// 行内每组 5 像素，起始 x = -6, -1, 4, 9, 14, 19, 24。点号为透空。
// 贴图仅在模块载入时拆成色段；绘制不读写场景、时间轴或缓存状态。
const gun1Ink = {
  k:'#09152c', a:'#132e47', b:'#22526a', c:'#3e8391', d:'#89caba',
  r:'#91443a', o:'#db7445', y:'#ffb759', h:'#fff2b4',
  t:'#109492', u:'#5de8d5', w:'#d5fff2'
}
const gun1Enamel = [
  '..... ..... ..... ..... .kkkk kk... .....',
  '..... ..... ..... ..... kyhdd cckkk .....',
  '..... ..... ..... ..... korab bbdcc ckk..',
  '.kkkk k...k kkkkk ddcba akkkk kkkka ayok.',
  'kdccb bkkkc dccca aaaky kakyk ttuuu ukokk',
  'kcbba acbba ktuuw utkaa ykaky aaaak kydck',
  'kbyok abbaa akttt takaa kyaky uwuuw wwuyk',
  'kaork kkkka aaaab aaako rkkor ttttt ttrak',
  'kaakk ...kk kbbba abakr akkra kkkkk kokk.',
  'kkk.. ..... .kkka aakbc cccba abccy yk...',
  '..... ..... ...kb bakkk bbbdc ccyok k....',
  '..... ..... ..kcb kk..k kkkkk kkk.. .....',
  '..... ..... ..kok k.... ..... ..... .....',
  '..... ..... ..kk. ..... ..... ..... .....'
].map(row => row.replace(/ /g, ''))

// 先铺一层墨底，再压珐琅与高光，防止旋转后色段之间露出背景。
const gun1Runs = []
for (let row = 0; row < gun1Enamel.length; ++row) {
  const line = gun1Enamel[row], y = row - 6
  for (let x = 0; x < line.length;) {
    if (line[x] === '.') { ++x; continue }
    let end = x + 1
    while (end < line.length && line[end] !== '.') ++end
    gun1Runs.push([gun1Ink.k, x - 6, y, end - x])
    while (x < end) {
      const first = x, key = line[x++]
      while (line[x] === key) ++x
      if (key !== 'k') gun1Runs.push([gun1Ink[key], first - 6, y, x - first])
    }
  }
}

// 第 0–6 步仅有一个白芯，从首帧开始回收；末两步留下不相连的微小余火。
// 一行即 y 方向的一个逻辑像素，起点 (29, 0)；各次出手相互独立。
const gun1Pulse = [
  ['....o', '...hy', '..uh', '.yhhhyo', 'hhwwwwwyhyo', 'wwwwwwwwwwwhhy', 'hhwwwwhyyo', '.uhhyo', '...th', '....o', '.....r'],
  ['.....o', '....y', '..uh', '..hhhy', 'hhwwwwyhyo', 'wwwwwwwwwhhy', 'hhwwwhyyo', '..uhyo', '....t', '.....o', '......r'],
  ['......o', '.....y', '...t', '..hhy', 'hhwwyhyo', 'wwwwwwwhhy', 'hhwwyyo', '...uy', '.....t', '', '.......o'],
  ['.......y', '', '....t', '..yo', 'hhwyy', 'wwwwhhy', 'hwwyo', '...t', '......t', '', '........o'],
  ['........o', '', '', '', '.yy', 'whhy', '.yo', '', '.......t', '', '.........r'],
  ['', '', '', '', '', 'yo', '', '', '........t', '', '..........o'],
  ['', '', '', '', '', 'o', '', '', '', '', '...........r']
]
function paintGun1(pen, frame) {
  if (frame.layer === 'gun') {
    pen.save()
    for (const [color, x, y, width] of gun1Runs) {
      pen.fillStyle = color
      pen.fillRect(x, y, width, 1)
    }
    pen.restore()
    return
  }
  if (frame.layer !== 'flash' || !(frame.shotAge >= 0 && frame.shotAge < .055)) return
  const tick = Math.min(6, Math.floor(frame.shotAge * 120 + 1e-6))
  const rows = gun1Pulse[tick]
  pen.save()
  const opacity = pen.globalAlpha * [1, .96, .89, .79, .63, .47, .31][tick]
  if (tick < 4) {
    // 近场暖边，逐步缩小；固定在白芯附近，不随余火移动。
    const radius = 9 - tick
    const glow = pen.createRadialGradient(31, 0, 0, 31, 0, radius)
    glow.addColorStop(0, '#ffbb59')
    glow.addColorStop(1, '#ff761600')
    pen.globalAlpha = opacity * (.48 - .07 * tick)
    pen.fillStyle = glow
    pen.fillRect(31-radius, -radius, radius*2, radius*2)
  }
  pen.globalAlpha = opacity
  for (let row = 0; row < rows.length; ++row) {
    const line = rows[row]
    for (let x = 0; x < line.length;) {
      const first = x, key = line[x++]
      while (line[x] === key) ++x
      if (key === '.') continue
      pen.fillStyle = key === 'w' ? '#fffef2' : gun1Ink[key]
      pen.fillRect(29 + first, row - 5, x - first, 1)
    }
  }
  pen.restore()
}
return paintGun1;
})();

const paintBlade1 = (() => {
/**
 * 月刃 1 阶 · 断月鳍。局部坐标，父级负责朝向、手臂、地形裁切与公共特效。
 * @param {CanvasRenderingContext2D} pen
 * @param {BladeState & { stage:number, horizontal:boolean }} frame
 */
function paintBlade1(pen, frame) {
  const f = frame
  const air = f.move === 'airUp' || f.move === 'airDown'
  const up = f.end < f.start
  const age = (f.elapsed - f.contact) * 120
  const alpha = pen.globalAlpha
  const ink = '#09152c', blue = '#1a405e', enamel = '#287686'
  const copper = '#dc7845', amber = '#ffbb62', pale = '#fff3c2'
  const white = '#edfff5', mint = '#70fbe4'
  const cold = air ? '#88dfff' : up ? '#66ffda' : '#68e6fb'
  function ease(x) {
    const t = Math.max(0,Math.min(1,x))
    return t*t*(3-2*t)
  }
  const flash = f.duration > 0 ? 1-ease(Math.abs(age)/(age<0?3.2:air?4.5:6)) : 0
  function dot(c,x,y,w=1,h=1,a=1) {
    pen.globalAlpha = alpha*a
    pen.fillStyle = c
    pen.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function poly(c,p,a=1) {
    pen.globalAlpha = alpha*a
    pen.fillStyle = c
    pen.beginPath()
    pen.moveTo(Math.round(p[0]),Math.round(p[1]))
    for (let i=2;i<p.length;i+=2) pen.lineTo(Math.round(p[i]),Math.round(p[i+1]))
    pen.closePath()
    pen.fill()
  }
  if (f.layer === 'blade') {
    // 横斩时主体有透视缩短，刃腹和鳍间距随实际传入长度一起收拢。
    const L = Math.round(f.length)
    const heel = L-13
    // 焦铜织带。中央给主工程的手套留出足够的覆盖面积。
    dot(ink,-11,-2,18,5)
    dot('#7c393a',-10,-1,14,3)
    dot(copper,-9,-1,11,1)
    for (let i=-8;i<=1;i+=3) {
      dot(amber,i,-1,1,2); dot(copper,i+1,1)
    }
    dot(ink,-11,-3,4,7); dot(copper,-11,-2,3,5)
    dot(amber,-11,-2,2,3); dot(pale,-11,-2); dot(blue,-9,-1,2,3); dot(mint,-9,0)
    // 深青底钢与冰白双切面；尖端不会跑到 length 以外。
    poly(ink,[5,-4,heel-2,-4, L-8,-6, L-4,-7, L,-10, L-2,-4, L-6,0, heel,2, 5,3])
    poly(blue,[6,-3,heel-2,-3,L-4,-6,L-1,-8,L-5,-2,heel,1,6,2])
    poly(enamel,[8,-2,heel,-3,L-4,-6,L-9,-2,heel-4,0,8,0])
    poly('#289da6',[7,0,heel,-2,L-5,-5,L-2,-7,L-6,-1,heel,1,7,2])
    poly(cold,[8,0,heel-2,0,L-8,-3,L,-10,L-3,-4,L-8,0,heel,1,8,2])
    poly(white,[9,1,heel-1,0,L-7,-2,L,-10,L-3,-4,L-7,-1,heel,1,9,2])
    dot('#dfffef',L-2,-8); dot('#eaffff',L-1,-9)
    // 三枚错位的月鳍。青珐琅应保持分段，运动只改变局部张角。
    const spacing = (L-20)/3
    for (let i=0;i<3;i++) {
      const x = Math.round(9+i*spacing)
      const tip = Math.round(9+(i+1)*spacing)
      const top = -8+i-Math.round((2-i*.55)*f.drive)
      poly(ink,[x-1,-2, x+1,top+1, tip+1,top-1, tip-2,-4, x+2,-2])
      poly(enamel,[x,-3,x+2,top+1,tip,top,tip-3,-4])
      poly(i ? '#65caca' : amber,[x,-3,x+1,top+1,tip,top,x+3,top+2,x+2,-3])
      dot(i?mint:pale,x+2,top+1,2)
      dot('#16394d',x,-3,2,2)
      dot(cold,x+1,-2,2,1,.76)
      // 沿脊走光，时序只来自相对判定时间。
      const glint = f.duration > 0 ? 1-ease(Math.abs(age+2-i*1.35)/2) : 0
      if (glint>.01) dot(white,x+2,top+1,2,1,glint)
    }
    // 向外张开的短护手和双折铜记，不预支下一阶段的护环。
    poly(ink,[1,-8,5,-8,8,-5,8,4,4,8,0,8,3,4,3,-4])
    poly('#944437',[2,-7,5,-7,7,-4,7,4,4,7,1,7,4,4,4,-4])
    poly(copper,[2,-7,5,-7,7,-4,6,4,4,7,2,7,4,4,4,-4])
    poly(amber,[2,-7,5,-7,7,-4,5,-4,4,-6])
    dot(pale,2,-7,2); dot(amber,2,6,2); dot(amber,4,5); dot(pale,2,6)
    dot(ink,4,-3,6,6); dot(blue,5,-2,4,4)
    dot(amber,4,-3,2,2); dot(copper,5,0,2,2)
    dot('#1c928f',6,-2,3,3); dot(mint,6,-2,2,2); dot(white,7,-2)
    dot(copper,10,-2,1,2); dot(amber,11,-1)
    if (flash>.01) {
      const x = Math.round(11+(L-16)*ease((age+3.5)/6.0))
      const y = x > L-9 ? -3 : x>heel ? -1 : 0
      dot(white,x-3,y,6,1,.83*flash)
      dot('#ffffff',x,y-1,1,3,flash)
    }
    return
  }
  if (f.layer !== 'arc' || !(f.elapsed >= 0 && f.elapsed < f.duration)) return
  const travelled = Math.abs(f.sweep-f.start)
  const dir = Math.sign(f.end-f.start)
  if (!dir || travelled < .002) return
  if (f.horizontal) {
    // 横斩主月牙、附魔与命中全部归主工程；这里只沿上下缘剥出两条薄丝。
    const retreat = ease(age/14)
    const fade = ease(travelled/.18)*(1-retreat)
    if (fade<.008) return
    const front = f.reach - 8 - 10*(1-ease(travelled/.2)) - 5*retreat
    const back = 20+9*retreat
    const tilt = f.sweep*17
    for (const side of [-1,1]) {
      const y = Math.round(tilt+side*(6+3*retreat))
      const lo = back+(side===1?7:0), hi = front-(side===1?4:0)
      poly(side===1 ? mint : '#b2ecff',[lo,y+side*2,hi-9,y,hi,y,hi-10,y+side],.78*fade)
      dot(side===1 ? pale : white,hi-7,y,4,1,fade)
      dot(amber,hi-17-8*retreat,y+side*3,2,1,.85*fade)
      dot(white,hi-22-12*retreat,y+side*4,1,1,.66*fade)
    }
    return
  }
  // 首刀按真实负角方向上挑，回刀下劈，空中薄丝为公共月牙留出负形。
  const retreat = ease(age/(air?8.8:16))
  const enter = ease(travelled/(up?.82:1.05))
  const fade = enter*(1-retreat)*(.74+.26*flash)
  if (fade<.006) return
  const span = Math.min(travelled,air?1.86:1.94)*(1-.41*retreat)
  const width = (air ? 3.4 : up ? 5.4 : 6.1) * (.5+.5*enter) * (1-.62*retreat)
  const trail = air ? '#4a74eb' : up ? '#008a9f' : '#208ece'
  function point(q,inset) {
    const a = f.sweep-dir*q*span
    const r = Math.min(f.reach-.65, f.reach-1.6-(air?12:14)*q*q-2*retreat-inset)
    return [Math.cos(a)*r,Math.sin(a)*r]
  }
  function weight(q) {
    const u = 1-q
    return (1-u**12)*Math.sqrt(Math.max(u,0))*(1-.40*q)
  }
  function ribbon(c,a,start,end,outer,inner) {
    const n = Math.max(4,Math.ceil((end-start)*span*21))
    const vs = []
    for (let i=0;i<=n;i++) {
      const q = start+(end-start)*i/n
      vs.push(...point(q,outer(q)))
    }
    for (let i=n;i>=0;i--) {
      const q = start+(end-start)*i/n
      vs.push(...point(q,inner(q)))
    }
    poly(c,vs,a*fade)
  }
  ribbon(trail,air?.28:.38,0,1,q=>-1.5*weight(q),q=>width*1.91*weight(q))
  ribbon(cold,.88,0,1,q=>-.60*weight(q),q=>width*weight(q))
  ribbon(white,.95,0,.93,q=>-.56*weight(q),q=>(width*.33+.5)*weight(q))
  // 内弦不是第二道攻击：贴着主光路、起止连回刃缘。
  const inset = q => width*weight(q)+(air?3.2:4.1)*Math.sin(Math.PI*q)
  ribbon(air?'#b9eaff':'#b2ffea',.95,.02,.94,inset,q=>inset(q)+1.55*weight(q))
  // 上挑时翘尖领先；补回刀尖到扫弧间的短接缝，防止判定步中段露出空隙。
  if (up && age<5 && Math.abs(f.angle-f.sweep)<.04) {
    const co=Math.cos(f.angle), si=Math.sin(f.angle)
    const x=f.handX+(f.length-1)*co+8*si, y=f.handY+(f.length-1)*si-8*co
    const [u,v]=point(0,0), [m,n]=point(.07,0), [j,k]=point(.07,width*.55)
    if (Math.hypot(x-u,y-v)<21) {
      const a=fade*(1-ease((age-1)/4))
      poly(cold,[x,y,u,v,m,n,j,k,u-3*co,v-3*si],a*.88)
      poly(white,[x,y,u,v,m,n,u-1.5*co,v-1.5*si],a)
    }
  }
  // 雨丝在内缘收拢；地面起手即使被裁切也保留刃尖的小段高光。
  if (flash>.04) {
    const [x,y]=point(0,1)
    dot(white,x-1,y-1,2,3,flash*fade*.84)
    dot('#ffffff',x,y,1,1,flash*fade)
  }
  for (let i=0;i<(air?3:5);i++) {
    const q=.105+.148*i+.064*retreat
    const [x,y]=point(q,inset(q)+2+i*5%4+retreat*4)
    const [u,v]=point(q+.035,inset(q)+2+i*5%4+retreat*4)
    const c=i===1 && !air ? pale : i%2 ? cold : white
    poly(c,[x,y,u,v,u-1,v+1,x-1,y+1],.65*fade)
    dot(c,x,y,1,1,.72*fade)
  }
}
return paintBlade1;
})();

/** V0.17 first delivery. Stage 1 owns exactly these four layers.
 * Returning true even on a transparent frame prevents the placeholder
 * renderer from replacing a deliberately culled effect. */
function paintStage(pen, frame) {
  if (frame.stage !== 1) return false;
  const layer = frame.layer;
  const isGun = layer === 'gun' || layer === 'flash';
  if (!isGun && layer !== 'blade' && layer !== 'arc') return false;
  if (layer === 'flash' && !(frame.shotAge >= 0 && frame.shotAge < .055)) return true;
  if (layer === 'arc' && (frame.move === 'idle' ||
      !(frame.elapsed >= 0 && frame.elapsed < frame.duration))) return true;

  pen.save();
  try {
    if (isGun) paintGun1(pen, frame);
    else paintBlade1(pen, frame);
  } finally {
    pen.restore();
  }
  return true;
}
return paintStage;
})();

const paintGunTrial = (() => {
// 巡卫枪 · 3 / 6 / 9 阶复核稿。枪层只画静态珐琅与金属，全部亮灭放入 flash。
// 每行八组，各组的局部起始 x：−11、−6、−1、4、9、14、19、24。点号是透明区。
// 让开蹲姿面罩：蹲姿的上缘中段压在 y=−3 以内；手背、握点与 (29,0) 仍由原动画对齐。
const trialGunColors = {
  k:'#09152c', a:'#12304a', b:'#24546c', c:'#3b8290', d:'#89caba', s:'#bef1dd',
  r:'#884037', o:'#d47642', y:'#ffb95f', g:'#ffdf88', h:'#fff4bf',
  t:'#148e9b', u:'#57efdb', w:'#d7fff5', p:'#5abbd0', i:'#31698b'
}

const trialGunLayout = {
  // Ⅲ：短阶护片，青金嵌条。双折铜记仍在原来位置。
  3: [
    '..... ..... ..... ..... .kkkk kkkkk kkk.. .....',
    '..... ..... ..... ..... .kddd dddcc ccykk .....',
    '..... .kkkk kk... ..... .kbcc cccbb bbykk k....',
    '....k kdddc ckkkk kkkkk kkbaa aaabb bbork kkk..',
    '....k cbbba akdcc dddcc ccaky kkyka kkkko dyk..',
    '....k byyok abbbc akutt ttakk ykkyk uuuut aykkk',
    '....k aorkk kbbba akktu utaka kykky wwwwu oyuck',
    '....k abbaa aaaak aakaa aaako rkkor ttttt arrak',
    '....k bbaak kkkkk kbbba abakr kkark bbbko oyk..',
    '....k akk.. ..... .kkka aakbc cbbaa arrko okk..',
    '....k kk... ..... ...kb bakkk ccccd dcokk .....',
    '..... ..... ..... ..kcb kk..k kkkkk kkkk. .....',
    '..... ..... ..... ..kok k.... ..... ..... .....',
    '..... ..... ..... ..kk. ..... ..... ..... .....'
  ],
  // Ⅵ：倒角包覆的青玻璃。亮色集中在斜面，水平留一线深槽。
  6: [
    '..... ..... ..... ..... ..kkk kkkkk kkk.. .....',
    '..... ..... ..... ..... .kgyy ddddc ccckk .....',
    '..... .kkkk k.... ..... kyobb ccccb bbbbk k....',
    '...kk kdddc bkk.. ....k oabbb bbbba aakka kkk..',
    '..kdc cbbaa akkkk kkkky ackkk kkktt puwwk bok..',
    '..kbb yakak cdddc cccba kkttu utipw wwuuk aykkk',
    '..kbo oakkb bbbbb bbaak kpuuw wwiuu uuttk koyck',
    '..kaa akkaa akkkk aaakt uuutt ttppi iiibk byuwk',
    '..kbb bbbba kkkka akaaa ttttt iiiib bbbak koybk',
    '..kba akkaa aaaak kbbba aaaak kkkkk kkkka aykkk',
    '...kr okkkk kkk.. .kkka aakbc ccccb bbbby okk..',
    '...kk kk... ..... ...kb bakkb bbbba aaack k....',
    '..... ..... ..... ..kcb kk.kk cccdd dcok. .....',
    '..... ..... ..... ..kok k...k kkkkk kkk.. .....',
    '..... ..... ..... ..kk. ..... ..... ..... .....'
  ],
  // Ⅸ：整块厚珐琅斜切罩，包金只走一道。侧缘的窄光带从深青金属中收尖。
  9: [
    '..... ..... ..... ....k kkkkk kkkkk kkk.. .....',
    '..... ..... ..... ...ky gghhs sdddd dcckk .....',
    '..... ..... ..... ..kyo bcccc ccccc cccbk k....',
    '..kkk kkkkk ..... .kyob bbbbb bbbba abbbb kk...',
    '.kddd dcccb kkk.. kyobb bbbba aaaak kkkka aok..',
    'kdccb bbbba akkkk yoccc bbaaa kkkku uuuga aykk.',
    'kcbba rkooy yyyyy obbaa kkkkt uuwwg yykka bykkk',
    'kbyyo kkaaa aaaak kkkkt uwwwg gyyok kaaaa byauk',
    'kboak kbbaa aakkt uwwwg gyyok kaaaa bbbbc cyhwk',
    'kbaaa abbba kkkka tttta aaaaa bbbbc ccccb byauk',
    'kcbba aaaaa kkkkk kbbba abbbb ccccb bbaaa aykkk',
    '.kbba akk.. ..... .kkka aakbc ccbba aaaao ykk..',
    '..kba ak... ..... ...kb bakkb baaaa accoy kk...',
    '...kk kk... ..... ..kcb kk.kk ddddy yyykk k....',
    '..... ..... ..... ..kok k...k kkkkk kkk.. .....',
    '..... ..... ..... ..kk. ..... ..... ..... .....'
  ]
}

// 初次载入把每段颜色转成横向扫线，局部先铺墨底，避免转角时漏出背景。
function compileTrialGun(rows) {
  const runs = []
  rows.forEach((raw, i) => {
    const row = raw.replace(/ /g, ''), y = i + 8 - rows.length
    for (let x = 0; x < row.length;) {
      if (row[x] === '.') { ++x; continue }
      let end = x + 1
      while (end < row.length && row[end] !== '.') ++end
      runs.push([trialGunColors.k, x - 11, y, end - x])
      while (x < end) {
        const start = x, key = row[x++]
        while (row[x] === key) ++x
        if (key !== 'k') runs.push([trialGunColors[key], start - 11, y, x - start])
      }
    }
  })
  return runs
}
const trialGunPaint = {
  3:compileTrialGun(trialGunLayout[3]), 6:compileTrialGun(trialGunLayout[6]),
  9:compileTrialGun(trialGunLayout[9])
}

function paintGunTrial(pen, frame) {
  const stage = frame.stage
  if (stage !== 3 && stage !== 6 && stage !== 9) return
  if (frame.layer === 'gun') {
    pen.save()
    for (const [color,x,y,width] of trialGunPaint[stage]) {
      if (frame.crouch && y < -3 && x + width > 3 && x < 14) {
        pen.fillStyle = color
        if (x < 3) pen.fillRect(x, y, 3 - x, 1)
        if (x + width > 14) pen.fillRect(14, y, x + width - 14, 1)
      } else {
        pen.fillStyle = color
        pen.fillRect(x, y, width, 1)
      }
    }
    pen.restore()
    return
  }
  if (frame.layer !== 'flash' || !(frame.shotAge >= 0 && frame.shotAge < .055)) return
  drawTrialPulse(pen, stage, Math.min(6, Math.floor(frame.shotAge * 120 + 1e-6)))
}

// 一次脉冲、一条中心线。逐行像素稿靠左贴在 (29,0)，无第二次高亮。
// Ⅲ 暖白折焰，Ⅵ 冰青切光，Ⅸ 白金收束。外沿只用短色块，不画弹体。
const trialFlashRows = {
  3: [
    ['.....o','....y','...hy','..hhyo','hhwwwwhhgyo','wwwwwwwwwwwhgy','hhwwwwhhgyo','..uhhyo','...th','....o',''],
    ['......o','.....y','...gy','..hhyo','hhwwwhhgy','wwwwwwwwwhgy','hhwwwhhgy','..uhyo','...t','.....o',''],
    ['.......y','','....g','..hyo','.hwwhgy','wwwwwwhgy','hhwwhgy','...uy','','......o',''],
    ['........o','','...g','..yo','.hwhy','wwwwhy','hwwhy','...u','','.......r',''],
    ['.........r','','','','.yy','whhy','.yo','','','........o',''],
    ['','','','','','hy','','','','.........o',''],
    ['','','','','','o','','','','','..........r']
  ],
  6: [
    ['.....p','....ug','...uwtt','..uwghhyo','.uwwwwhgytt','wwwwwwwwwwwwhu','..wwwwhhgup','...uwhgy','....ugh','.....t','.....p'],
    ['......p','....tu','...uwt','..uwhhgy','.uwwwhgytt','wwwwwwwwwwhu','..wwwhhgu','...uwgy','....uh','.....t','......p'],
    ['.......p','.....t','....u','..uwhgy','.uwwhhut','wwwwwwwwhu','..wwhgu','...uhg','.....u','','.......p'],
    ['........t','','....t','...ug','.uwhyu','wwwwwhu','.uwhg','....u','','','........t'],
    ['','','.....t','','.uy','wwgu','.ut','','.....t','',''],
    ['','','......p','','','hu','','','......t','',''],
    ['','','.......t','','','y','','','','','']
  ],
  9: [
    ['....y','...gh','..ughhy','..hwwwhgy','.hwwwwwhhgyu','wwwwwwwwwwwwhg','.hwwwwwhhgyu','..hwwwhgy','..ughhy','...gh','....y'],
    ['.....y','....g','...ughy','..hwwhgy','.hwwwwhhgyu','wwwwwwwwwwhg','.hwwwwhhgyu','..hwwhgy','...ughy','....g','.....y'],
    ['......g','','....uy','...whgy','.hwwwhhgu','wwwwwwwwhg','.hwwwhhgu','...whgy','....uy','','......g'],
    ['','','.....g','...uy','.hwwhgu','wwwwwwhg','.hwwhgu','...uy','.....g','',''],
    ['','','','....u','.hg','wwwhg','.hg','....u','','',''],
    ['','','','','..u','whg','..u','','','',''],
    ['','','','','','gy','','','','','']
  ]
}

function drawTrialPulse(pen, stage, tick) {
  const rows = trialFlashRows[stage][tick]
  const fade = [1,.96,.89,.79,.61,.42,.27][tick] * pen.globalAlpha
  pen.save()
  if (tick < 4) {
    const radius = (stage === 3 ? 9 : 10) - tick
    const cool = stage === 6
    const tint = pen.createRadialGradient(31,0,0,31,0,radius)
    tint.addColorStop(0, cool ? '#75ffed' : '#ffcc6b')
    tint.addColorStop(1, cool ? '#40b5f000' : '#ff961e00')
    pen.globalAlpha = fade * (.5 - .09*tick)
    pen.fillStyle = tint
    pen.fillRect(31-radius, -radius, radius*2, radius*2)
  }
  pen.globalAlpha = fade
  for (let row = 0; row < rows.length; ++row) {
    const strip = rows[row]
    for (let x = 0; x < strip.length;) {
      const first = x, key = strip[x++]
      while (strip[x] === key) ++x
      if (key === '.') continue
      pen.fillStyle = key === 'w' ? '#fffff1' : trialGunColors[key]
      pen.fillRect(29 + first, row - 5, x - first, 1)
    }
  }
  pen.restore()
}
return paintGunTrial;
})();

const paintBladeTrial = (() => {
// 月刃试装 · V0.17。每行 50 px；原点 (11,12)，每五列留一个编辑空格。
// k 深色轮廓，a/b/c/d 青钢，r/o/y/g/h 铜金，t/u/w 水玉与亮刃。点号为透明。
// 只伸缩刃腹，握点、护手和最后八像素的锋口不随透视移动。
const trialMoonRows = {
  3: [
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... ....w',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... ...uw',
    '..... ..... ..... ..kkk kk... ..... ..... ..... ..... ..uwk',
    '..... ..... ..... .kygg gk... ..... ..... ..... ..... kuwk.',
    '..... ..... ..... kyork ..kkk kk... ..... ..... .kkkk uwkk.',
    '..... ..... ....k yorkk kcccc cccck kkkkk kkkkk kcccu wkk..',
    '..... ..... ....k gykka abbbb bbbba ddccc ccccc ctcuw kk...',
    '..kk. ..... ....k ogyyo rroba aaaab bbabb bbbtt tuuwk .....',
    '.kyyk kkkkk kkkkk rouuu oykaa aaabb bbbbt tttuu uwwk. .....',
    'kgyor oyroy royok ryuwu ykkbb bccct ttttu uuuww wkk.. .....',
    'koyro yroyr oyrok rytua kbbbu uuuuu uuuuw wwwkk k.... .....',
    'krrkr rkrrk rrkrk oykkk aawww wwwww wwwwk kkk.. ..... .....',
    '.kork kkkkk kkkkk gyokk kkkkk kkkkk kkkk. ..... ..... .....',
    '..kk. ..... ..... kyyk. ..... ..... ..... ..... ..... .....',
    '..... ..... ..... krok. ..... ..... ..... ..... ..... .....',
    '..... ..... ..... .koyk k.... ..... ..... ..... ..... .....',
    '..... ..... ..... ..kgy gk... ..... ..... ..... ..... .....',
    '..... ..... ..... ...kk kk... ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....'
  ].map(s => s.replace(/ /g, '')),
  6: [
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....',
    '..... ..... ..... ...kk kkkkk kkkkk ..... ..... ..... .....',
    '..... ..... ..... .kkgy yyord ddddd kkkkk kkkkk kkkkk kkkkk',
    '..... ..... ..... kyyrr rkktt cccdd ddddd ddddd ddddd uuuuw',
    '..... ..... ..... kyork kaabb aabbb bbbbb bbbbb bbbbb uwwwk',
    '..kk. ..... ....k yroak kkkka aakaa aaaaa aabaa aattu wwkk.',
    '.kyyk kkkkk kkkkk ygkuu uukcc ttttb bbbbb bbbbb bttuw kk...',
    'kgyor oyroy royok ogkuw wuubc ccccc ctttt ttttt twwwk k....',
    'koyro yroyr oyrok gyotu uubbt ttttt tuuuu uuuuw wwkk. .....',
    'krrkr rkrrk rrkrk oyyrr rkkbu uuuuu uwwww wwwww kk... .....',
    '.kork kkkkk kkkkk gykkk kryyw wwwww wwkkk kkkkk ..... .....',
    '..kk. ..... ..... kyooo kkook kkkkk kk... ..... ..... .....',
    '..... ..... ..... .koyr ooook k.... ..... ..... ..... .....',
    '..... ..... ..... ..kgg yyok. ..... ..... ..... ..... .....',
    '..... ..... ..... ...kk gyokk k.... ..... ..... ..... .....',
    '..... ..... ..... ....k kggkk k.... ..... ..... ..... .....',
    '..... ..... ..... ..... .kkk. ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....'
  ].map(s => s.replace(/ /g, '')),
  9: [
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... ....w',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... ...uw',
    '..... ..... ..... ..kkk kkk.. ..... ..... ..... ..... ..uww',
    '..... ..... ..... .kggy oykkk kkk.. ..... ..... ..... kyuwk',
    '..... ..... ..... kgyry rkaag gggkk kkkk. ..... ..kky gtwk.',
    '..... ..... ..... kyrkk aabba abbgg ggggk kkkkk kyygt twk..',
    '..... ..... ....k gykka abaaa aaaaa aaaaa ggggg ggtuu wk...',
    '..... ..... ....k ykbaa aaaak kgggk aaaaa bbbbb ctuww k....',
    '..kkk ..... ....k yatta abakg yoork aaaaa bbbct tuwwk .....',
    '.kyyo kkkkk kkkkk yatuu ubakg okaaa aaabb bcctt uwwk. .....',
    'khguu rrror yrrok gawwu bbaky okaaa abbcc tuuuu wwk.. .....',
    'kgaub oyroy royok yktuu kaaak ggggk bcctt uwwww wk... .....',
    'koykk rrkrr krrkk yoktt aataa kkkkc tttuu wwkkk k.... .....',
    '.krro kkkkk kkkkk gykkk kattt uutuu uuuww kk... ..... .....',
    '..kkk ..... ..... kyorr yyyow wwwkk kkk.. ..... ..... .....',
    '..... ..... ..... .kyoo oryyk kkk.. ..... ..... ..... .....',
    '..... ..... ..... ..kkg yrrk. ..... ..... ..... ..... .....',
    '..... ..... ..... ....k gggk. ..... ..... ..... ..... .....',
    '..... ..... ..... ..... kkgy. ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..kk. ..... ..... ..... ..... .....',
    '..... ..... ..... ..... ..... ..... ..... ..... ..... .....'
  ].map(s => s.replace(/ /g, ''))
}
const trialMoonPalette = {
  k:'#09152c',a:'#18304e',b:'#225674',c:'#30999d',d:'#a0dbd4',
  r:'#873b35',o:'#dd7640',y:'#ffb452',g:'#ffe093',h:'#fff7d0',
  t:'#1dbdbb',u:'#64f5df',w:'#ecfff3'
}

/** 三阶「弯弦」、六阶「折霜」、九阶「金蚀」；只画当前画层。 */
function paintBladeTrial(pen, frame) {
  const f = frame, stage = f.stage
  if (stage !== 3 && stage !== 6 && stage !== 9) return
  const air = f.move === 'airUp' || f.move === 'airDown'
  const dt = (f.elapsed-f.contact)*120, up = f.end < f.start
  const alpha = pen.globalAlpha
  const ice = air ? '#aadcff' : up ? '#86ffe3' : '#76ecff'
  const silver = '#ebfff9', gold = '#ffd47c', ivory = '#fff4c6'
  const frost = stage === 6, gilt = stage === 9
  const pointHeight = frost ? 5 : gilt ? 10 : 9
  function ease(n) {
    const x = Math.max(0,Math.min(1,n))
    return x*x*(3-2*x)
  }
  function rect(c,x,y,w=1,h=1,a=1) {
    pen.globalAlpha = alpha*a
    pen.fillStyle = c
    pen.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function poly(c,v,a=1) {
    pen.globalAlpha = alpha*a
    pen.fillStyle = c
    pen.beginPath()
    pen.moveTo(Math.round(v[0]),Math.round(v[1]))
    for (let i=2;i<v.length;i+=2) pen.lineTo(Math.round(v[i]),Math.round(v[i+1]))
    pen.closePath()
    pen.fill()
  }
  const peak = f.duration>0 ? 1-ease(Math.abs(dt)/(dt<0?3.2:air?4.5:6.4)) : 0
  if (f.layer === 'blade') {
    const rows = trialMoonRows[stage]
    const L = Math.round(f.length)
    const anchor = L>=34 ? 20 : 12
    // 把模板的两个端点分别钉在手心和当前刀尖。横斩缩短时只挤压中段。
    function toX(i) {
      const x=i-11
      if (x<=anchor) return x
      if (x>=31) return x+L-39
      return anchor+Math.round((x-anchor)*(L-8-anchor)/(31-anchor))
    }
    // 先铺深色整片底钢，避免斜持时分色像素之间漏出背景。
    for (let j=0;j<rows.length;j++) {
      const row = rows[j]
      let i=0
      while (i<row.length) {
        if (row[i]==='.') { i++; continue }
        let end=i+1
        while (end<row.length && row[end]!=='.') end++
        const x0=toX(i), x1=toX(end)
        if (x1>x0) rect(trialMoonPalette.k,x0,j-12,x1-x0)
        while (i<end) {
          const index=row[i]
          let stop=i+1
          while (stop<end && row[stop]===index) stop++
          const x=toX(i), w=toX(stop)-x
          if (index!=='k' && w>0) {
            const tint = frost && index==='u' ? '#80e6ff' : frost && index==='t' ? '#339fcc' :
                         gilt && index==='t' ? '#30b9c5' : trialMoonPalette[index]
            rect(tint,x,j-12,w)
          }
          i=stop
        }
      }
    }
    // 入刃的一道扫亮，按透视后的实际轮廓落在钢面，不改变刀长或握点。
    if (peak>.005) {
      const run = ease((dt+3.2)/6.2)
      const center = 14+Math.round(run*20)
      for (let x=center-2;x<=center+2;x++) {
        const start=toX(x+11), stop=toX(x+12)
        if (start>=stop) continue
        for (let y=0;y<rows.length;y++) {
          const index=rows[y][x+11]
          const edge=index==='u' || index==='t' || index==='w'
          if (!edge && !(gilt && index==='g')) continue
          rect(edge ? '#ffffff' : ivory,start,y-12,stop-start,1,
               peak*(1-Math.abs(x-center)*.38))
        }
      }
      if (gilt) {
        rect(ivory,toX(26),-3,1,1,.85*peak)
        rect('#ffffff',toX(27),-4,2,1,peak)
      }
    }
    return
  }
  if (f.layer!=='arc' || !(f.elapsed>=0 && f.elapsed<f.duration)) return
  const dir = Math.sign(f.end-f.start)
  const travel = Math.max(0,dir*(f.sweep-f.start))
  if (!dir || travel<.002) return
  if (f.horizontal) {
    // 横斩中央留给公共月牙。三阶是一线银辉，六阶折出短切面，九阶退成金箔。
    const tail=ease(dt/14), a=ease(travel/.2)*(1-tail)*(.73+.27*peak)
    if (a<.006) return
    const front=f.reach-8-10*(1-ease(travel/.20))-5*tail
    for (const side of [-1,1]) {
      const y=Math.round(f.sweep*16+side*(7+3*tail))
      const lo=19+7*tail+(side>0?8:0), hi=front-(side>0?4:0)
      const tint=gilt ? side<0 ? gold : ivory : frost ? '#b8ebff' : silver
      poly(tint,[lo,y+side*2,hi-9,y,hi,y,hi-11,y+side],a*.85)
      rect(gilt?ivory:'#ffffff',hi-5,y,4,1,a)
      if (frost) poly(ice,[hi-13,y+side,hi-7,y+side*4,hi-10,y+side],a*.86)
      if (gilt) {
        for (let i=0;i<3;i++) {
          const x=hi-10-10*i-8*tail
          const v=y+side*(3+(i%2)*2+tail*(4+i))
          rect(i===1?gold:ivory,x,v,i===1?2:1,1,a)
          if (i===1) rect(gold,x-1,v+side,1,1,a*.75)
        }
      }
    }
    return
  }
  const retreat=ease(dt/(air?8.65:15.5))
  const enter=ease(travel/(up?.82:1.05))
  const fade=enter*(1-retreat)*(.71+.29*peak)
  if (fade<.006) return
  // 三阶柔弯、六阶折棱、九阶金丝。半径与收束均跟随主工程。
  const span=Math.min(travel,air?1.84:frost?1.73:1.96)*(1-.44*retreat)
  const width=(air?3.1:up?5.15:5.9)*(frost?1.06:1)*(.5+.5*enter)*(1-.56*retreat)
  function point(q,inset) {
    const a=f.sweep-dir*q*span
    const r=Math.min(f.reach-.75,f.reach-1.65-(air?12:14)*q*q-2*retreat-inset)
    return [Math.cos(a)*r,Math.sin(a)*r]
  }
  function weight(q) {
    if (frost) return Math.max(0,Math.min(q*6.5,.93-.31*q,1.63*(1-q)))
    const u=1-q
    return (1-u**12)*Math.sqrt(Math.max(u,0))*(1-.38*q)
  }
  function ribbon(c,a,start,end,outside,inside) {
    const n=Math.max(4,Math.ceil((end-start)*span*20))
    const p=[]
    for (let i=0;i<=n;i++) {
      const q=start+(end-start)*i/n
      p.push(...point(q,outside(q)))
    }
    for (let i=n;i>=0;i--) {
      const q=start+(end-start)*i/n
      p.push(...point(q,inside(q)))
    }
    poly(c,p,a*fade)
  }
  const tint=frost ? air?'#92cdff':'#7edcff' : ice
  ribbon(air?'#5275eb':up?'#05889b':'#2583c4',air?.25:.34,0,1,q=>-1.35*weight(q),q=>width*1.8*weight(q))
  ribbon(tint,.90,0,1,q=>-.56*weight(q),q=>width*weight(q))
  ribbon(silver,.98,0,.94,q=>-.58*weight(q),q=>(width*(gilt?.46:.31)+.5)*weight(q))
  const gap=q=>width*weight(q)+(air?2.9:frost?3.2:4.4)*Math.sin(Math.PI*q)
  if (frost) {
    // 同一折光的两个短切面，二者不形成完整第二道弧。
    ribbon('#b2e9ff',.95,.04,.43,gap,q=>gap(q)+1.7*weight(q))
    ribbon(ice,.77,.47,.87,gap,q=>gap(q)+1.5*weight(q))
  } else {
    ribbon(gilt?gold:silver,.93,.02,.93,gap,q=>gap(q)+(gilt?1.8:1.36)*weight(q))
  }
  // 上挑的刃尖先过正前方，对接细弦后随真实姿势断开。
  if (up && dt<5 && Math.abs(f.angle-f.sweep)<.04) {
    const co=Math.cos(f.angle), si=Math.sin(f.angle)
    const x=f.handX+(f.length-1)*co+pointHeight*si
    const y=f.handY+(f.length-1)*si-pointHeight*co
    const [u,v]=point(0,0),[m,n]=point(.07,0),[j,k]=point(.07,width*.55)
    if (Math.hypot(x-u,y-v)<21) {
      const a=fade*(1-ease((dt-1)/4))
      poly(tint,[x,y,u,v,m,n,j,k,u-3*co,v-3*si],a*.87)
      poly(silver,[x,y,u,v,m,n,u-1.5*co,v-1.5*si],a)
    }
  }
  if (peak>.04) {
    const [x,y]=point(0,1)
    rect(silver,x-1,y-1,2,3,peak*fade*.82)
    rect('#ffffff',x,y,1,1,peak*fade)
  }
  // 只向弧内收起的金属屑，随退光一起消失，不模拟额外命中。
  const count=air ? (gilt?4:2) : (gilt?6:frost?4:3)
  for (let i=0;i<count;i++) {
    const q=.12+.68*i/count+.046*retreat
    const inset=gap(q)+2+(i*7)%5+(gilt?8:4)*retreat
    const [x,y]=point(q,inset),[u,v]=point(q+.032,inset)
    const c=gilt ? i%2?gold:ivory : i%2?tint:silver
    const a=fade*(gilt?.91:.69)
    poly(c,[x,y,u,v,u-1,v+1,x-1,y+1],a)
    rect(c,x,y,1,1,a)
    if (gilt && i%3===1) rect(ivory,x-1,y-1,2,1,a*.86)
  }
}
return paintBladeTrial;
})();

// Review-only milestones. The accepted first stage is called unchanged.
function paintStage(pen, frame) {
  if (frame.stage === 1) return paintAcceptedStage1(pen, frame);
  if (frame.stage !== 3 && frame.stage !== 6 && frame.stage !== 9) return false;

  const layer = frame.layer;
  const isGun = layer === 'gun' || layer === 'flash';
  if (!isGun && layer !== 'blade' && layer !== 'arc') return false;
  if (layer === 'flash' && !(frame.shotAge >= 0 && frame.shotAge < .055)) return true;
  if (layer === 'arc' && (frame.move === 'idle' ||
      !(frame.elapsed >= 0 && frame.elapsed < frame.duration))) return true;

  pen.save();
  try {
    if (isGun) paintGunTrial(pen, frame);
    else paintBladeTrial(pen, frame);
  } finally {
    pen.restore();
  }
  return true;
}
return paintStage;
})();

const paintMoonV4 = (()=>{
/**
 * V0.17 · 六阶「血月」 / 九阶「金月」
 * 自绘 arc 层。姿势、裁切、朝向与后续公共月牙由外层处理。
 * 无历史帧；重放/跳步/中断不会留下色带。
 */
function paintMoonV4(pen, frame) {
  const f = frame
  if (f.layer !== 'arc' || (f.stage !== 6 && f.stage !== 9) ||
      f.move === 'idle' || !(f.elapsed >= 0 && f.elapsed < f.duration)) return
  const dir = Math.sign(f.end-f.start)
  const travel = (f.sweep-f.start)*dir
  if (!dir || travel < .002) return
  const air = f.move === 'airUp' || f.move === 'airDown'
  const gold = f.stage === 9, up = dir < 0
  const dt = (f.elapsed-f.contact)*120
  const alpha = pen.globalAlpha
  const shadow = gold ? '#de5b0b' : '#a00b46'
  const core = gold ? '#ffb00d' : '#fa123d'
  const light = gold ? '#ffdf40' : '#ff4734'
  const gleam = gold ? '#fff49a' : '#ffad7e'
  const white = gold ? '#fffde9' : '#fff2d6'
  const ease = n => { const s=Math.max(0,Math.min(1,n)); return s*s*(3-2*s) }
  const peak = 1-ease(Math.abs(dt)/(dt<0 ? (f.horizontal?4.2:3.1) : air?4.9:6.8))
  function fill(c,a) {
    pen.fillStyle=c
    pen.globalAlpha=alpha*a
  }
  function dot(c,x,y,w,h,a) {
    fill(c,a)
    pen.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function shape(c,a,xy) {
    fill(c,a)
    pen.beginPath()
    pen.moveTo(Math.round(xy[0]),Math.round(xy[1]))
    for (let i=2;i<xy.length;i+=2) pen.lineTo(Math.round(xy[i]),Math.round(xy[i+1]))
    pen.closePath()
    pen.fill()
  }
  // 由同一条基准曲线的相邻剖面包出尖端和内弦，不画实心扇区。
  function band(path,c,a,q0,q1,outer,inner,samples) {
    const pts=[]
    for (let i=0;i<=samples;i++) {
      const q=q0+(q1-q0)*i/samples
      pts.push(...path(q,outer(q)))
    }
    for (let i=samples;i>=0;i--) {
      const q=q0+(q1-q0)*i/samples
      pts.push(...path(q,inner(q)))
    }
    shape(c,a,pts)
  }
  if (f.horizontal) {
    // 公共横月的外包络：与公共层共用 235 ms 的退色相位。
    // 轴心留空给公共星芒，着色集中在弦月外缘，避免多一次攻击的错觉。
    const tail = ease(dt/26)
    const a = ease(travel/.205)*(1-tail)*(.69+.31*peak)
    if (a<.006) return
    const k = Math.sqrt(Math.max(0,dt/(120*.235)))
    const r = f.reach-9+8*k-8*(1-ease(travel/.21))
    const spread = (gold?7.65:7.4)*(1-.46*tail)
    function sheath(q,d) {
      const s=1-q
      const x=r-51*s*s*s+33*s*s*q+45*s*q*q-32*q*q*q
      const y=15*(-s*s*s-2.85*s*s*q+1.38*s*q*q+q*q*q)
      const dx=62*s*s+8*s*q-47*q*q, dy=15*(.05*s*s+2.82*s*q+.54*q*q)
      const len=Math.hypot(dx,dy)
      // 顺着外缘的法线扩出薄釉。始终约束在原 reach 内；不改主月牙坐标。
      const v=Math.max(-17,Math.min(17,y-d*dx/len*.78))
      const u=Math.min(x+d*dy/len,Math.sqrt((f.reach-1.15)**2-v*v))
      return [u,v]
    }
    const w=q=>spread*Math.pow(Math.sin(q*Math.PI),.88)
    band(sheath,shadow,.44*a,.02,.998,q=>1.5*w(q),q=>-1.65*w(q),44)
    band(sheath,core,.98*a,.03,.998,q=>1.04*w(q),q=>-1.27*w(q),44)
    band(sheath,light,.92*a,.06,.985,q=>.96*w(q),q=>.48*w(q),40)
    band(sheath,gleam,.96*a,.16,.93,q=>.86*w(q),q=>.63*w(q),36)
    band(sheath,white,.88*a,.42,.68,q=>.77*w(q),q=>.77*w(q)-1,14)
    // 横切时两道极窄拉丝在内侧向后分解，不复制主工程命中粒子。
    for (const sign of [-1,1]) {
      const y=sign*(7+3*tail)+f.sweep*9
      const front=r-8-5*tail-(sign>0?4:0)
      const back=19+7*tail+(sign>0?7:0)
      shape(core,.94*a,[back,y+2*sign,front,y,front-5,y+3*sign,back+8,y+3*sign])
      shape(gleam,a,[back,y+2*sign,front,y,front-3,y+sign,back+9,y+2*sign])
      for (let j=0;j<3;j++) {
        const offset=(j===1?5:3)+tail*j
        const x=front-5-9*j-6*tail
        dot(j===1?white:light,x,y+sign*offset,j===1?2:3,1,.9*a)
      }
    }
    const [x,y]=sheath(.57,w(.57)*.72)
    dot(white,x-1,y-1,2,3,a*peak)
    dot('#ffffff',x,y,1,1,a*peak)
    return
  }

  const tail=ease(dt/(air?9.1:16.8))
  const enter=ease(travel/(up?.89:1.1))
  const a=enter*(1-tail)*(.69+.31*peak)
  if (a<.006) return
  const span=Math.min(travel,air?2.12:gold?2.30:2.20)*(1-.42*tail)
  const width=(air?8.2:up?12.8:13.6)*(gold?1.09:1)*(.55+.45*enter)*(1-.59*tail)
  const count=Math.max(10,Math.ceil(span*23))
  function path(q,d) {
    const angle=f.sweep-dir*q*span
    const r=Math.min(f.reach-1.15,f.reach-1.85-(air?13:15)*q*q-2*tail-d)
    return [Math.cos(angle)*r,Math.sin(angle)*r]
  }
  function profile(q) {
    const u=1-q
    return (1-u**13)*Math.sqrt(Math.max(0,u))*(1-.26*q)
  }
  const w=q=>width*profile(q)
  // 由外到内：少量暗沿、饱和主色、冷暖反光面、内嵌亮丝。
  band(path,shadow,.46*a,0,1,q=>-.85*profile(q),q=>1.36*w(q),count)
  band(path,core,.99*a,0,1,q=>-.60*profile(q),w,count)
  band(path,light,.93*a,0,.97,q=>-.36*profile(q),q=>.49*w(q),count)
  band(path,gleam,.94*a,0,.96,q=>.032*w(q),q=>.24*w(q),count)
  band(path,white,.98*a,0,.85,q=>-.26*profile(q),q=>.11*w(q)+.36,count)
  const vein=q=>w(q)*(.69+.085*Math.sin(8*q-3.5*tail))
  band(path,gleam,.9*a,.048,.81,vein,q=>vein(q)+1.36*profile(q),count)
  // 金月一线回折，血月则呈尖锐的断缎；两者都只沿原轨迹向内卷起。
  const fillet=q=>w(q)+(air?2.6:4.05)*Math.sin(Math.PI*q)
  if (gold) {
    band(path,light,.87*a,.04,.94,fillet,q=>fillet(q)+1.85*profile(q),count)
    band(path,white,.9*a,.16,.47,fillet,q=>fillet(q)+.96*profile(q),Math.ceil(count*.4))
  } else {
    band(path,light,.88*a,.06,.40,fillet,q=>fillet(q)+1.58*profile(q),Math.ceil(count*.45))
    band(path,core,.85*a,.44,.89,fillet,q=>fillet(q)+1.95*profile(q),Math.ceil(count*.5))
  }
  // 上挑的翘尖略领先。将亮芯接回真实手心和刀尖，回收时不追刀。
  if (up && dt<5 && Math.abs(f.angle-f.sweep)<.04) {
    const co=Math.cos(f.angle), si=Math.sin(f.angle), h=gold?10:5
    const x=f.handX+(f.length-1)*co+h*si
    const y=f.handY+(f.length-1)*si-h*co
    const [u,v]=path(0,0), [m,n]=path(.085,0), [j,b]=path(.085,w(.085))
    if (Math.hypot(x-u,y-v)<21) {
      const cover=a*(1-ease((dt-1)/4))
      shape(core,.94*cover,[x,y,u,v,m,n,j,b,u-5*co,v-5*si])
      shape(light,.90*cover,[x,y,u,v,m,n,u-3*co,v-3*si])
      shape(white,cover,[x,y,u,v,m,n,u-1.5*co,v-1.5*si])
    }
  }
  // 仅在判定步的正前端达到纯白，其他亮片均不先于或亮过这一点。
  if (peak>.02) {
    const [x,y]=path(0,.8)
    dot(gleam,x-1,y-2,2,5,a*peak*.81)
    dot(white,x-1,y-1,2,3,a*peak*.98)
    dot('#ffffff',x,y,1,1,a*peak)
  }
  // 刃内碎屑。受年龄控制的短距离切向运动，不生成第二个发光中心。
  const flakes=air?4:gold?8:7
  for (let i=0;i<flakes;i++) {
    const q=.09+.74*((i*5+2)%flakes)/flakes+.061*tail
    const d=fillet(q)+2+(i*7)%6+tail*(4+i%3)
    const [x,y]=path(q,d), [u,v]=path(q+.025+.012*(i%3),d+.75)
    const c=i%3===1?gleam:gold?light:i%2?light:core
    shape(c,.88*a,[x,y,u,v,u-1,v+1,x-1,y+1])
    dot(c,x,y,1,1,.95*a)
    if (gold && i%4===1) {
      dot(gleam,x-1,y,3,1,.9*a)
      dot(white,x,y-1,1,3,.95*a)
    }
  }
}
return paintMoonV4;
})();

// V0.17 effects review: only the moonblade's 6/9 arc is replaced.
// The separate projectile concept painter is not called by this module.
function paintStage(pen, frame) {
  if (frame.layer !== 'arc' || (frame.stage !== 6 && frame.stage !== 9)) {
    return paintAcceptedV3(pen, frame);
  }
  if (frame.move === 'idle' || !(frame.elapsed >= 0 && frame.elapsed < frame.duration)) return true;
  pen.save();
  try {
    paintMoonV4(pen, frame);
  } finally {
    pen.restore();
  }
  return true;
}
return paintStage;
})();

const paintGunGap=(()=>{
// 巡卫枪 Ⅱ / Ⅳ / Ⅴ / Ⅶ / Ⅷ。色稿按游戏原尺寸绘制，点号为透明。
// 每行八组，起始 x：−11、−6、−1、4、9、14、19、24；末行固定 y=7。
// 明暗和空隙直接落到色稿中。旧有各阶、独立皮肤和弹光均不由此文件接管。
const ffGapGunInk = {
  k:'#09152c', a:'#12304a', b:'#24546c', c:'#3b8290', d:'#89caba', s:'#bef1dd',
  r:'#884037', o:'#d47642', y:'#ffb95f', g:'#ffdf88', h:'#fff4bf',
  t:'#148e9b', u:'#57efdb', w:'#d7fff5', p:'#5abbd0', i:'#31698b',
  f:'#ff6354', j:'#ffae82', l:'#a87857', n:'#e7cb97', m:'#fff0c9'
}
const ffGapGunArt = {
  // Ⅱ · 横汐：低而平的阶面，细青线延展至右侧铜箍。
  2: [
    '..... ..... ..... ..kkk kkkkk kkk.. ..... .....',
    '..... kkkkk kkk.. ..kdc ccccc ccykk kkkk. .....',
    '....k ddddc cckkk kkkaa aaaaa aabcc cccyk kkk..',
    '....k ccbba akdcc dddcc cccba aaoka bbbck koyk.',
    '....k kyook abbaa aktuu uuuut tkayk kkkka aykkk',
    '....k korkk kbbba akttt ttttt tkkyk tuuuw wwyck',
    '....k abbaa aaaak aaaaa aaako rarry ttttc arrak',
    '....k bbaaa aakkk kbbba abakr kkrrk aabbb bokk.',
    '....k kk... ..... .kkka aakkb bbbaa bbbco ok...',
    '..... ..... ..... ...kb bakkb ccccd ddokk k....',
    '..... ..... ..... ..kcb kk..k kkkkk kkk.. .....',
    '..... ..... ..... ..kok k.... ..... ..... .....',
    '..... ..... ..... ..kk. ..... ..... ..... .....'
  ],
  // Ⅳ · 斜照：整片斜切的蓝绿面，前缘收进一段短亮点。
  4: [
    '..... ..... ..... ..... ...kk kkkkk kkk.. .....',
    '..... ..kkk kk... ..... ..kyd dddcc cckk. .....',
    '....k kkddc ckk.. ..... .kyab cccbb bcck. .....',
    '...kd dccba akkkk kkkkk kyabb bbbba aaakk kkk..',
    '...kc bbaka kdddc cccba ykaab bbbak uuwuk koyk.',
    '...ko yokab aaabb baakg kabbc baktu wwuuk ayokk',
    '...ka rkaba aakkk kkkyk abcci aktuu uuttk cyuwk',
    '...kb bbbba abbaa aaaok bcibk kttti iikka ayokk',
    '...ka bakka kkkkk kbbaa cibka aaikk kkkka bokk.',
    '...kk kk... ..... .kkka aakcc bbbaa bbbbo ykk..',
    '..... ..... ..... ...kb bakkb aaaac cccyk k....',
    '..... ..... ..... ..kcb kk.kk cccdd dyok. .....',
    '..... ..... ..... ..kok k...k kkkkk kk... .....',
    '..... ..... ..... ..kk. ..... ..... ..... .....'
  ],
  // Ⅴ · 铜匣：窄金边落在凹入的深蓝长窗上，窗外保留大面积深色。
  5: [
    '..... ..... ..... ....k kkkkk kkkkk kk... .....',
    '..... ..kkk kk... ...kk ddddc ccccb cykk. .....',
    '....k kkddc ckk.. ...ky bbbba aaaab bokk. .....',
    '...kd dccba akkkk kkkky ggggg ggggg gykkk kk...',
    '...kc bbaka kdddc cccky kaaaa aaaak koakk koyk.',
    '...ky yorkb abaab baaky ktttt tuwww koabb bokkk',
    '...ka akabb aakkk kkkko ktuuw wwutt koaaa cyuwk',
    '...kb bbbba abbaa aaako kiiii ibbbb krabb bokkk',
    '...ka bakka kkkkk kbaao kaaaa aaaak krakk koyk.',
    '...kr okkkk ..... .kkko orrrr rrrro orkkk kk...',
    '...kk k.... ..... ...kb bbbbb bbbba aak.. .....',
    '..... ..... ..... ..kcb kkkkb cccdd dck.. .....',
    '..... ..... ..... ..kok k..kk kkkkk kkk.. .....',
    '..... ..... ..... ..kk. ..... ..... ..... .....'
  ],
  // Ⅶ · 赤缎：横向深青大面与低平的下折边，一根朱红线穿过中央。
  7: [
    '..... ..... ..... ..... .kkkk kkkkk kkkk. .....',
    '..... ..... ..... ..... kddds dddcc ccok. .....',
    '...kk kkkkk ..... ....k cbbbc cbbba aaok. .....',
    '..kdc cccbb kkk.. ...kc bbbba aaakk kkokk kkk..',
    '.kcbc bbbaa akkkk kkkbc bbaaa akttt uuuak aykk.',
    '.kybo oakaa cdddc ccbbb aakkk kkkka aaakk koykk',
    '.kboa akkkb bbbba aaaro oofff fjjgg ggggo arrak',
    '.kbaa bbbaa aakkk kaaaa aaaaa aaaaa aaabb cyuwk',
    '.kbbb aaaaa abbaa aabbb bbbbc ccccd ddddb koykk',
    '.kkbb kkkkk kkkkk kbbba aabbb bbbba aaaak aykk.',
    '..kok k.... ..... .kkka aakba aaaaa aaaaa akk..',
    '..kkk ..... ..... ...kb bakkc ccccb bbbbc cok..',
    '..... ..... ..... ..kcb kkkka bbbba aaaab bok..',
    '..... ..... ..... ..kok k.kkk dddcc ccook kk...',
    '..... ..... ..... ..kk. ..... kkkkk kkkk. .....'
  ],
  // Ⅷ · 曦冠：暖白缎面从右向左斜收，下层深蓝窄边与之错开。
  8: [
    '..... ..... ..... ..... ..kkk kkkkk kkk.. .....',
    '..... ..... ..... ..... kknmm mmmhg gykk. .....',
    '..... ..... ..... ...kk nhhgg gnnnn nylk. .....',
    '...kk kkkkk ..... .kknm ggnnn nllla alok. .....',
    '..kdd cccbb kkk.. knngn nllla aaakk kkokk kkk..',
    '.kdcb bbbaa akkkk llooa aaakk ktppp uuukb bykk.',
    '.kbyy ookak cdddc ccbba aaktt uuwww wutka koykk',
    '.kaoo akkkb bbbba akktt uwwwu tttti ibbka byokk',
    '.kbaa bbbaa aakkk kkaaa aaaai ibbbb baakk cyuwk',
    '.kbbb aaaaa abbaa aabbb bbbbc ccccd ddddb byokk',
    '.kkbb kkkkk kkkkk kbbba aabbb bbbba aaaak koykk',
    '..kok k.... ..... .kkka aakba aaaaa aaaaa cykk.',
    '..kkk ..... ..... ...kb bakcb bbbaa aaaac ykk..',
    '..... ..... ..... ..kcb kk.kc cccbb bbbcy kk...',
    '..... ..... ..... ..kok k..kk dddcc ccykk k....',
    '..... ..... ..... ..kk. ....k kkkkk kkk.. .....'
  ]
}

function ffGapCompile(rows) {
  const runs = []
  rows.forEach((strip, row) => {
    const y = row + 8 - rows.length, pixels = strip.replace(/ /g, '')
    for (let i = 0; i < pixels.length;) {
      if (pixels[i] === '.') { ++i; continue }
      let end = i + 1
      while (end < pixels.length && pixels[end] !== '.') ++end
      // 先铺连续墨底，避免旋转与缩放后各色之间出现细缝。
      runs.push([ffGapGunInk.k, i - 11, y, end - i])
      while (i < end) {
        const left = i, key = pixels[i++]
        while (pixels[i] === key) ++i
        if (key !== 'k') runs.push([ffGapGunInk[key], left - 11, y, i - left])
      }
    }
  })
  return runs
}
const ffGapGunRuns = {
  2:ffGapCompile(ffGapGunArt[2]), 4:ffGapCompile(ffGapGunArt[4]),
  5:ffGapCompile(ffGapGunArt[5]), 7:ffGapCompile(ffGapGunArt[7]),
  8:ffGapCompile(ffGapGunArt[8])
}
function paintGunGap(pen, frame) {
  const stage = frame.stage
  if (stage !== 2 && stage !== 4 && stage !== 5 && stage !== 7 && stage !== 8) return
  if (frame.layer === 'gun') {
    pen.save()
    for (const [color,x,y,width] of ffGapGunRuns[stage]) {
      pen.fillStyle = color
      // 蹲姿的面罩在枪层后方，留出原人物的可见区域。
      if (frame.crouch && y < -3 && x + width > 3 && x < 14) {
        if (x < 3) pen.fillRect(x, y, 3 - x, 1)
        if (x + width > 14) pen.fillRect(14, y, x + width - 14, 1)
      } else pen.fillRect(x,y,width,1)
    }
    pen.restore()
    return
  }
  if (frame.layer !== 'flash' || !(frame.shotAge >= 0 && frame.shotAge < .055)) return
  ffGapFlash(pen, stage, Math.min(6, Math.floor(frame.shotAge * 120 + 1e-6)))
}

// 各阶独立首帧。列 0 对齐局部 x=29，第 5 行对齐 y=0。
// 同一白芯逐行内收，不重启闪光。余色只由 flash 层画，场景遮挡时一并消失。
const ffGapPulses = {
  2: {
    color:'#ffb357', cool:'#fb772500',
    art:['','.....y','....gg','...ghhyo','hhwwwwhhhyo','wwwwwwwwwwwhgo','hhwwwwhgy','..yhhyo','..u','...t',''],
    embers:[[5,-4,'y'],[3,3,'t']]
  },
  4: {
    color:'#84ffe6', cool:'#45ced500',
    art:['.......p','......u','....uwg','...uwwhy','..uwwwwhygu','wwwwwwwwwwwhgu','uwwwwwhgu','uuhhgy','..tp','...t',''],
    embers:[[7,-5,'p'],[3,4,'t']]
  },
  5: {
    color:'#ffc369', cool:'#eb692100',
    art:['...o','...yg','..yhho','..yhhgyo','.hwwwwwwhhgo','wwwwwwwwwwwwhg','.hwwwwwwhhgo','..yhhgyo','..ygho','...yo','...o'],
    embers:[[4,-4,'g'],[4,4,'o']]
  },
  7: {
    color:'#ff8965', cool:'#e8382400',
    art:['....f','...jf','..jhgyf','.jhhwwhjf','jhwwwwwwhgjf','wwwwwwwwwwwwhg','jhwwwwwhgjf','..jhwhgf','...jgyf','.....j','......f'],
    embers:[[4,-5,'j'],[6,5,'f']]
  },
  8: {
    color:'#ffe1a2', cool:'#76dec500',
    art:['......g','.....hg','....hwhg','...uwwwhgm','.uwwwwwwhhgg','wwwwwwwwwwwwhu','hwwwwwwhhgu','..hwwhhgu','...ghgu','...hu','...t'],
    embers:[[6,-5,'g'],[3,5,'u']]
  }
}
function ffGapFlash(pen, stage, tick) {
  const pulse = ffGapPulses[stage]
  const fade = [1,.96,.88,.77,.59,.42,.24][tick] * pen.globalAlpha
  pen.save()
  if (tick < 4) {
    const radius = (stage < 5 ? 9 : 10) - tick
    const glow = pen.createRadialGradient(31,0,0,31,0,radius)
    glow.addColorStop(0,pulse.color)
    glow.addColorStop(1,pulse.cool)
    pen.globalAlpha = fade * (.49 - .08*tick)
    pen.fillStyle = glow
    pen.fillRect(31-radius,-radius,2*radius,2*radius)
  }
  pen.globalAlpha = fade
  const reach = [14,12,10,7,4,2,1][tick]
  const half = [5,4,3,2,1,0,0][tick]
  for (let y = -half; y <= half; ++y) {
    const row = pulse.art[y+5]
    const stop = Math.min(row.length, reach - Math.min(2,Math.abs(y)))
    for (let x = 0; x < stop;) {
      const first = x, key = row[x++]
      while (x < stop && row[x] === key) ++x
      if (key === '.') continue
      pen.fillStyle = key === 'w' ? (tick >= 5 ? ffGapGunInk.g : '#fffff1') : ffGapGunInk[key]
      pen.fillRect(29 + first, y, x - first, 1)
    }
  }
  if (tick > 0) {
    for (let i = 0; i < (tick < 6 ? 2 : 1); ++i) {
      const [x,y,key] = pulse.embers[i]
      pen.fillStyle = ffGapGunInk[key]
      pen.fillRect(29+x+tick,y+Math.sign(y)*(tick >> 1),1,1)
    }
  }
  pen.restore()
}
return paintGunGap;
})();

const paintBladeGap=(()=>{
// 月刃 · 五个补完阶位。角色、握点、现有公共月牙与附魔均由宿主负责。
// 50 × 24 原生点阵，握点 (11,13)。. 为透明，k 为描边，a–d 为背钢，
// r/o/y/g/h 为金属包边，t/u/w 为亮刃。每五个像素留一空格，方便改稿。
const gapBase = {"k":"#09152c","a":"#18304e","b":"#225674","c":"#30999d","d":"#a0dbd4","r":"#873b35","o":"#dd7640","y":"#ffb452","g":"#ffe093","h":"#fff7d0","t":"#1dbdbb","u":"#64f5df","w":"#ecfff3"}
const gapColors = {
  2: { ...gapBase, "c":"#2a868a","d":"#8cdcca","t":"#18b2ad","u":"#73ffdc","w":"#e8fffa" },
  4: { ...gapBase, "b":"#265b87","c":"#347fbb","d":"#82c9f2","t":"#4c91ef","u":"#77d6ff","w":"#edffff" },
  5: { ...gapBase, "b":"#175c69","c":"#198779","d":"#92e5cd","t":"#15c596","u":"#72ffcb","w":"#effff7" },
  7: { ...gapBase, "a":"#25233b","b":"#45314a","c":"#983b3a","d":"#ff9157","t":"#ed502a","u":"#ffa04a","w":"#fff7c8" },
  8: { ...gapBase, "a":"#283454","b":"#485477","c":"#677ea5","d":"#aabbdf","t":"#9fc6eb","u":"#d5edff","w":"#ffffff","o":"#b47a50","y":"#e5b560","g":"#ffe3a6","h":"#fff6cf" }
}
const gapBladeRows = {
  2: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..kkk kk... ..... ..... ..... .....",
    "..... ..... ..... ..kkk kkccd ddddk k.... ..... ..... .kkuw",
    "..... ..... ..... .kgyk kkdcc ddddd kk... ..... .kkkk kduw.",
    "..... ..... ..... kgoyk baabb acccb bbkkk kkkkk kdddd uuwu.",
    "..kk. ..... ....k yyrak akatu uuuaa abddd ddddd dtttt tuwk.",
    ".kyyk kkkkk kkkkk oryoo aattb bccct ttttt ttttt uuuww kk...",
    "kgyrr oyroy royrk ytuwu btttt ttuuu uuuuu uuuuu wwwkk .....",
    "kouro yroyr oyrok orutk auuuu uuwww wwwww wwwww kkk.. .....",
    "krrkr rkrrk rrkrk gorak kwwww wwkkk kkkkk kkkkk ..... .....",
    ".kokk kkkkk kkkkk yokkk kkkkk kk... ..... ..... ..... .....",
    "..kk. ..... ....k ork.. ..... ..... ..... ..... ..... .....",
    "..... ..... ....k yk... ..... ..... ..... ..... ..... .....",
    "..... ..... ....k gk... ..... ..... ..... ..... ..... .....",
    "..... ..... ....k k.... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, "")),
  4: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ...kk k....",
    "..... ..... ...kk k.... ..... ..... ..... ...kk kkkdd dkk..",
    "..... ..... ....k yyk.. .kk.. kkkk. ..... ..... kkddd ddck.",
    "..... ..... ....k goykk kkkkd ddddk kkkkk ddddd ccccc ctuuw",
    "..... ..... ..... kggoy bbddd bbbbd dbbbb cbcbb bbbaa ccww.",
    "..kk. ..... ..... koyro kgbcb aaaaa aabbb bbbaa actuu wkk..",
    ".kyyk kkkkk kkkkr krokt tbycc cddcc cbbba aaatt tuuwk k....",
    "kgyrr oyroy roykk yykuu wbaac cccct ttttt tttuu wwkk. .....",
    "kouro yroyr oyrkk gorkt ukaut ttttt ttttu uwwww kk... .....",
    "krrkr rkrrk rrkkk oyyyk kkwwu uuuuu uuuuu wwwkk ..... .....",
    ".kokk kkkkk kkkkr krooy yokkw wwwww wwwwk kkkk. ..... .....",
    "..kk. ..... ..... .kkgy yyk.k kkkkk kkkk. ..... ..... .....",
    "..... ..... ..... ..kro yk... ..... ..... ..... ..... .....",
    "..... ..... ..... ...ko yk... ..... ..... ..... ..... .....",
    "..... ..... ..... ....k gk... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... kk... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, "")),
  5: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..kkk ..... ..... ..... ..... ..... .....",
    "..... ..... ..... .kyyk ..... ..... .kkkk kkkk. ..... ....w",
    "..... ..... ..... kykkk kk... kkkkk kdddd ddddc ddddk k.kku",
    "..... ..... ....k gyrrk kdkkk ddddd dbbbb bbbaa cbacc ckuww",
    "..... ..... ....k yyooy ybccc ccddc cccaa aaaab bbbbd uuwk.",
    "..kk. ..... ....k rokkk ayykk ttttu ucktt tccba aaatt uuw..",
    ".kyyk kkkkk kkkkk kgkuu ubttt uddwu ututt tuubb tttuu wwk..",
    "kgyrr oyroy roykk yykww ukaaa abttc cabbc ccctt uuuww kk...",
    "kouro yroyr oyrkk oryuu tabbb baaba abbtt tttuu wwwkk .....",
    "krrkr rkrrk rrkkk ygooy kaawu uuuuu uuuuu uwwww kkk.. .....",
    ".kokk kkkkk kkkkk gkkrr oyykw wwwww wwwww wkkkk ..... .....",
    "..kk. ..... ....k yrk.. ....k kkkkk kkkkk k.... ..... .....",
    "..... ..... ..... kyyk. ..... ..... ..... ..... ..... .....",
    "..... ..... ..... .kgk. ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..kyk ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..kkk ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, "")),
  7: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....w",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ...kw",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ..kuw",
    "..... ..... ..... kkk.. ..... ..... ..... ..... ..... .ktuw",
    "..... ..... ..... kyk.. ..... .k... ..... ..... ...kk kkuw.",
    "..... ..... ....k yrook k.kkk kkk.. ..... ..... kkkdd dktw.",
    "..... ..... ....k ggroy ykctc ddddk kkkkk kkkkk dddbb ctuw.",
    "..... ..... ....k oryrr rbbba aodoc ddddd kdddd bbbab tuwk.",
    ".kkk. ..... ....k ykkbb cbbck kobbb bbbbb dbbbb aaaab tuuw.",
    ".kgyk kkkkk kkkkk rokuu uutbo oucca bbbcc bttta bbbbt uuk..",
    "kgtoo ryroy roykk yroow wtkab aabbb cccct ttttu uuttt uwk..",
    "kuuyr oroyr oyrkk ggkyt uokat ttuut bbbaa bbcct tuuuw k....",
    "kroyk rkrrk rrkkk yrokk kkawu uuttt ttttt tttuu uwwww k....",
    ".kkok kkkkk kkkkk oyyro orykw wwuwu uuutt uuwuu uwwk. .....",
    ".kkk. ..... ....k grkk. ..... kk.kk wwwww wwwww kkk.. .....",
    "..... ..... ....k yok.. ..... ....k kkkkw wkkkk k.... .....",
    "..... ..... ...ky yk... ..... ..... ..... ..... ..... .....",
    "..... ..... ...kg yk... ..... ..... ..... ..... ..... .....",
    "..... ..... ...k. ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, "")),
  8: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ....k kkk.. ..... ..... ..... ..... ..... ..kkw",
    "..... ..... ....k gyyk. .kk.. ..kkk kkkk. ..... ..... kkddw",
    "..... ..... ..... kgyrk kkkkk kkddd ddddk kk... ...kk dduuw",
    "..... ..... ..... kryyy cdccc cdbbb bbbbd ddkkk kkkdd bbuwk",
    "..... ..... ..... kgyro kaacb ccccd dddcb bbddd dddbb atuwk",
    ".kkk. ..... ..... kkyoo yykaa ccbbb bbbbb cccdd dbbac tuuwk",
    ".kgyk kkkkk kkkkk gokcd uubaa ryygg ggyoo rbbbc ddddt tuwk.",
    "khyyo ryroy roykk yoauw wdkbc ccbbb aaabb ooyyy gogtt uwk..",
    "kyudr oroyr oyrkk gykdd uukkt tbbbb bbbcc ttttt tttuw k....",
    "kroyk rkrrk rrkkk yyoou ooguk wwwww uuutu ttuuu uuwwk .....",
    ".kkok kkkkk kkkkk gyroo ory.. kkkkk wwwwu uuuww wwwk. .....",
    ".kkk. ..... ....k gykky gkk.. ..... kkkww wwwww wk... .....",
    "..... ..... ..... kyyk. ..... ..... ....k kkkkk ..... .....",
    "..... ..... ..... .koyk ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..kgg yk... ..... ..... ..... ..... .....",
    "..... ..... ..... ...kk gk... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... kkk.. ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, ""))
}

// 2 楔青 · 4 斜霁 · 5 翠汐 · 7 余烬 · 8 银晖
function paintBladeGap(pen, frame) {
  const f=frame, stage=f.stage
  if (stage!==2 && stage!==4 && stage!==5 && stage!==7 && stage!==8) return
  if (f.layer==='arc' && stage>=7) {
    paintHighGapArc(pen,f)
    return
  }
  const air = f.move === 'airUp' || f.move === 'airDown'
  const dt = (f.elapsed-f.contact)*120, up = f.end < f.start
  const alpha = pen.globalAlpha
  const frost = stage===4, jade = stage===5
  const ice = jade ? (air?'#7bfde0':'#42ffb3') : frost ? '#6bcaff' : air ? '#9de6ff' : '#73ffe4'
  const silver = jade?'#ceffeb':frost?'#d5f6ff':'#e9fffa'
  const pointHeight = frost?5:jade?7:6
  function ease(n) {
    const x = Math.max(0,Math.min(1,n))
    return x*x*(3-2*x)
  }
  function rect(c,x,y,w=1,h=1,a=1) {
    pen.globalAlpha = alpha*a
    pen.fillStyle = c
    pen.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function poly(c,v,a=1) {
    pen.globalAlpha = alpha*a
    pen.fillStyle = c
    pen.beginPath()
    pen.moveTo(Math.round(v[0]),Math.round(v[1]))
    for (let i=2;i<v.length;i+=2) pen.lineTo(Math.round(v[i]),Math.round(v[i+1]))
    pen.closePath()
    pen.fill()
  }
  const peak = f.duration>0 ? 1-ease(Math.abs(dt)/(dt<0?3.2:air?4.5:6.4)) : 0
  if (f.layer === 'blade') {
    const rows = gapBladeRows[stage], inks=gapColors[stage]
    const L = Math.round(f.length)
    const anchor = 13
    // 把模板的两个端点分别钉在手心和当前刀尖。横斩缩短时只挤压中段。
    function toX(i) {
      const x=i-11
      if (x<=anchor) return x
      if (x>=31) return x+L-39
      return anchor+Math.round((x-anchor)*(L-8-anchor)/(31-anchor))
    }
    // 先铺深色整片底钢，避免斜持时分色像素之间漏出背景。
    for (let j=0;j<rows.length;j++) {
      const row = rows[j]
      let i=0
      while (i<row.length) {
        if (row[i]==='.') { i++; continue }
        let end=i+1
        while (end<row.length && row[end]!=='.') end++
        const x0=toX(i), x1=toX(end)
        if (x1>x0) rect(inks.k,x0,j-13,x1-x0)
        while (i<end) {
          const index=row[i]
          let stop=i+1
          while (stop<end && row[stop]===index) stop++
          const x=toX(i), w=toX(stop)-x
          if (index!=='k' && w>0) {
            const tint = inks[index]
            rect(tint,x,j-13,w)
          }
          i=stop
        }
      }
    }
    // 入刃的一道扫亮，按透视后的实际轮廓落在钢面，不改变刀长或握点。
    if (peak>.005) {
      const phase = ease((dt+3.2)/6.2)
      const run = stage===5 ? 1-phase : phase
      const center = 14+Math.round(run*20)
      for (let x=center-2;x<=center+2;x++) {
        const start=toX(x+11), stop=toX(x+12)
        if (start>=stop) continue
        for (let y=0;y<rows.length;y++) {
          const index=rows[y][x+11]
          const edge=index==='u' || index==='t' || index==='w'
          if (!edge && !(stage>=7 && index==='g')) continue
          rect(edge ? '#ffffff' : '#fff0bf',start,y-13,stop-start,1,
               peak*(1-Math.abs(x-center)*.38))
        }
      }
    }
    return
  }
  if (f.layer!=='arc' || f.move==='idle' || !(f.elapsed>=0 && f.elapsed<f.duration)) return
  const dir = Math.sign(f.end-f.start)
  const travel = Math.max(0,dir*(f.sweep-f.start))
  if (!dir || travel<.002) return
  if (f.horizontal) {
    // 横斩中央留给公共月牙。楔青拉一线，斜霁折棱，翠汐收回嵌玉碎光。
    const tail=ease(dt/14), a=ease(travel/.2)*(1-tail)*(.73+.27*peak)
    if (a<.006) return
    const front=f.reach-8-10*(1-ease(travel/.20))-5*tail
    if (stage===2) {
      // 一条楔形银丝从下沿收起；上沿保持干净，让后续双边银辉有明确晋升。
      const y=Math.round(f.sweep*13+6+3*tail), hi=front-5
      poly(ice,[24+8*tail,y+2,hi-6,y,hi,y,hi-8,y+1],.92*a)
      rect(silver,hi-4,y,3,1,a)
      rect(ice,hi-15-6*tail,y+3,2,1,.72*a)
      return
    }
    for (const side of [-1,1]) {
      const y=Math.round(f.sweep*16+side*(7+3*tail))
      const lo=19+7*tail+(side>0?8:0), hi=front-(side>0?4:0)
      const tint=jade ? ice : frost ? '#89cfff' : silver
      poly(tint,[lo,y+side*2,hi-9,y,hi,y,hi-11,y+side],a*.85)
      rect('#ffffff',hi-5,y,4,1,a)
      if (frost) poly(ice,[hi-13,y+side,hi-7,y+side*4,hi-10,y+side],a*.86)
      if (jade) {
        for (let i=0;i<3;i++) {
          const x=hi-10-10*i+3*tail
          const v=y+side*(3+(i%2)*2+tail*(4+i))
          rect(i===1?ice:silver,x,v,i===1?2:1,1,a)
          if (i===1) rect(ice,x-1,v+side,1,1,a*.75)
        }
      }
    }
    return
  }
  const retreat=ease(dt/(air?8.65:15.5))
  const enter=ease(travel/(up?.82:1.05))
  const fade=enter*(1-retreat)*(.71+.29*peak)
  if (fade<.006) return
  // 二阶窄、四阶折棱、五阶碧纹回卷。半径与收束均跟随主工程。
  const span=Math.min(travel,air?1.88:frost?1.85:jade?2.12:1.77)*(1-.44*retreat)
  const width=(air?3.2:up?5.1:5.8)*(frost?1.36:jade?1.84:.94)*(.5+.5*enter)*(1-.56*retreat)
  function point(q,inset) {
    const a=f.sweep-dir*q*span
    const r=Math.min(f.reach-.75,f.reach-1.65-(air?12:14)*q*q-2*retreat-inset)
    return [Math.cos(a)*r,Math.sin(a)*r]
  }
  function weight(q) {
    if (frost) return Math.max(0,Math.min(q*6.5,.93-.31*q,1.63*(1-q)))
    const u=1-q
    return (1-u**12)*Math.sqrt(Math.max(u,0))*(1-.38*q)
  }
  function ribbon(c,a,start,end,outside,inside) {
    const n=Math.max(4,Math.ceil((end-start)*span*20))
    const p=[]
    for (let i=0;i<=n;i++) {
      const q=start+(end-start)*i/n
      p.push(...point(q,outside(q)))
    }
    for (let i=n;i>=0;i--) {
      const q=start+(end-start)*i/n
      p.push(...point(q,inside(q)))
    }
    poly(c,p,a*fade)
  }
  const tint=frost ? air?'#70b8ff':'#4691fb' : ice
  ribbon(jade?'#009266':air?'#5275eb':up?'#05889b':'#2583c4',air?.25:.34,0,1,q=>-1.35*weight(q),q=>width*1.8*weight(q))
  ribbon(tint,.90,0,1,q=>-.56*weight(q),q=>width*weight(q))
  ribbon(silver,.98,0,.94,q=>-.58*weight(q),q=>(width*(jade?.29:.34)+.5)*weight(q))
  const gap=q=>width*weight(q)+(air?2.9:frost?3.2:jade?3.5:2.7)*Math.sin(Math.PI*q)
  if (jade) {
    // 贴在主刃内的回流纹，随刀弧退色，不重复画公共月牙。
    const flow = q=>width*weight(q)*(.65+.14*Math.sin(10*q+retreat*6))
    ribbon(silver,.95,.10,.85,flow,q=>flow(q)+1.4*weight(q))
  }
  if (frost) {
    // 同一折光的两个短切面，二者不形成完整第二道弧。
    ribbon('#b2e9ff',.95,.04,.43,gap,q=>gap(q)+1.7*weight(q))
    ribbon(ice,.77,.47,.87,gap,q=>gap(q)+1.5*weight(q))
  } else {
    ribbon(jade?ice:silver,.93,.02,.93,gap,q=>gap(q)+(jade?2.0:1.18)*weight(q))
  }
  // 上挑的刃尖先过正前方，对接细弦后随真实姿势断开。
  if (up && dt<5 && Math.abs(f.angle-f.sweep)<.04) {
    const co=Math.cos(f.angle), si=Math.sin(f.angle)
    const x=f.handX+(f.length-1)*co+pointHeight*si
    const y=f.handY+(f.length-1)*si-pointHeight*co
    const [u,v]=point(0,0),[m,n]=point(.07,0),[j,k]=point(.07,width*.55)
    if (Math.hypot(x-u,y-v)<21) {
      const a=fade*(1-ease((dt-1)/4))
      poly(tint,[x,y,u,v,m,n,j,k,u-3*co,v-3*si],a*.87)
      poly(silver,[x,y,u,v,m,n,u-1.5*co,v-1.5*si],a)
    }
  }
  if (peak>.04) {
    const [x,y]=point(0,1)
    rect(silver,x-1,y-1,2,3,peak*fade*.82)
    rect('#ffffff',x,y,1,1,peak*fade)
  }
  // 只向弧内收起的金属屑，随退光一起消失，不模拟额外命中。
  const count=air ? (jade?4:2) : (jade?6:frost?5:3)
  for (let i=0;i<count;i++) {
    const q=.12+.68*i/count+(jade?-.085:.046)*retreat
    const inset=gap(q)+2+(i*7)%5+(jade?-1:4)*retreat
    const [x,y]=point(q,inset),[u,v]=point(q+.032,inset)
    const c=jade ? i%2?ice:silver : i%2?tint:silver
    const a=fade*(jade?.91:.69)
    poly(c,[x,y,u,v,u-1,v+1,x-1,y+1],a)
    rect(c,x,y,1,1,a)
    if (jade && i%3===1) rect(silver,x-1,y-1,2,1,a*.86)
  }
}

// 余烬、银晖共用主工程月牙的包络，不增判定。
function paintHighGapArc(pen, frame) {
  const f = frame
  if (f.layer !== 'arc' || (f.stage !== 7 && f.stage !== 8) ||
      f.move === 'idle' || !(f.elapsed >= 0 && f.elapsed < f.duration)) return
  const dir = Math.sign(f.end-f.start)
  const travel = (f.sweep-f.start)*dir
  if (!dir || travel < .002) return
  const air = f.move === 'airUp' || f.move === 'airDown'
  const platinum = f.stage === 8, up = dir < 0
  const dt = (f.elapsed-f.contact)*120
  const alpha = pen.globalAlpha
  const shadow = platinum ? '#537bae' : '#a82527'
  const core = platinum ? '#91c4ec' : '#ff4b19'
  const light = platinum ? '#d5efff' : '#ff802d'
  const gleam = platinum ? '#ffe1a2' : '#ffd686'
  const white = platinum ? '#fffdf5' : '#fff1c9'
  const ease = n => { const s=Math.max(0,Math.min(1,n)); return s*s*(3-2*s) }
  const peak = 1-ease(Math.abs(dt)/(dt<0 ? (f.horizontal?4.2:3.1) : air?4.9:6.8))
  function fill(c,a) {
    pen.fillStyle=c
    pen.globalAlpha=alpha*a
  }
  function dot(c,x,y,w,h,a) {
    fill(c,a)
    pen.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function shape(c,a,xy) {
    fill(c,a)
    pen.beginPath()
    pen.moveTo(Math.round(xy[0]),Math.round(xy[1]))
    for (let i=2;i<xy.length;i+=2) pen.lineTo(Math.round(xy[i]),Math.round(xy[i+1]))
    pen.closePath()
    pen.fill()
  }
  // 由同一条基准曲线的相邻剖面包出尖端和内弦，不画实心扇区。
  function band(path,c,a,q0,q1,outer,inner,samples) {
    const pts=[]
    for (let i=0;i<=samples;i++) {
      const q=q0+(q1-q0)*i/samples
      pts.push(...path(q,outer(q)))
    }
    for (let i=samples;i>=0;i--) {
      const q=q0+(q1-q0)*i/samples
      pts.push(...path(q,inner(q)))
    }
    shape(c,a,pts)
  }
  if (f.horizontal) {
    // 公共横月的外包络：与公共层共用 235 ms 的退色相位。
    // 轴心留空给公共星芒，着色集中在弦月外缘，避免多一次攻击的错觉。
    const tail = ease(dt/26)
    const a = ease(travel/.205)*(1-tail)*(.69+.31*peak)
    if (a<.006) return
    const k = Math.sqrt(Math.max(0,dt/(120*.235)))
    const r = f.reach-9+8*k-8*(1-ease(travel/.21))
    const spread = (platinum?7.8:7.25)*(1-.46*tail)
    function sheath(q,d) {
      const s=1-q
      const x=r-51*s*s*s+33*s*s*q+45*s*q*q-32*q*q*q
      const y=15*(-s*s*s-2.85*s*s*q+1.38*s*q*q+q*q*q)
      const dx=62*s*s+8*s*q-47*q*q, dy=15*(.05*s*s+2.82*s*q+.54*q*q)
      const len=Math.hypot(dx,dy)
      // 顺着外缘的法线扩出薄釉。始终约束在原 reach 内；不改主月牙坐标。
      const v=Math.max(-17,Math.min(17,y-d*dx/len*.78))
      const u=Math.min(x+d*dy/len,Math.sqrt((f.reach-1.15)**2-v*v))
      return [u,v]
    }
    const w=q=>spread*Math.pow(Math.sin(q*Math.PI),.88)
    band(sheath,shadow,.44*a,.02,.998,q=>1.5*w(q),q=>-1.65*w(q),44)
    band(sheath,core,.98*a,.03,.998,q=>1.04*w(q),q=>-1.27*w(q),44)
    band(sheath,light,.92*a,.06,.985,q=>.96*w(q),q=>.48*w(q),40)
    band(sheath,gleam,.96*a,.16,.93,q=>.86*w(q),q=>.63*w(q),36)
    band(sheath,white,.88*a,.42,.68,q=>.77*w(q),q=>.77*w(q)-1,14)
    // 横切时两道极窄拉丝在内侧向后分解，不复制主工程命中粒子。
    for (const sign of [-1,1]) {
      const y=sign*(7+3*tail)+f.sweep*9
      const front=r-8-5*tail-(sign>0?4:0)
      const back=19+7*tail+(sign>0?7:0)
      shape(core,.94*a,[back,y+2*sign,front,y,front-5,y+3*sign,back+8,y+3*sign])
      shape(gleam,a,[back,y+2*sign,front,y,front-3,y+sign,back+9,y+2*sign])
      for (let j=0;j<3;j++) {
        const offset=(j===1?5:3)+tail*j
        const x=front-5-9*j-6*tail
        dot(j===1?white:light,x,y+sign*offset,j===1?2:3,1,.9*a)
      }
    }
    const [x,y]=sheath(.57,w(.57)*.72)
    dot(white,x-1,y-1,2,3,a*peak)
    dot('#ffffff',x,y,1,1,a*peak)
    return
  }

  const tail=ease(dt/(air?9.1:16.8))
  const enter=ease(travel/(up?.89:1.1))
  const a=enter*(1-tail)*(.69+.31*peak)
  if (a<.006) return
  const span=Math.min(travel,air?2.12:platinum?2.23:2.15)*(1-.42*tail)
  const width=(air?8.2:up?12.8:13.6)*(platinum?1.05:1.01)*(.55+.45*enter)*(1-.59*tail)
  const count=Math.max(10,Math.ceil(span*23))
  function path(q,d) {
    const angle=f.sweep-dir*q*span
    const r=Math.min(f.reach-1.15,f.reach-1.85-(air?13:15)*q*q-2*tail-d)
    return [Math.cos(angle)*r,Math.sin(angle)*r]
  }
  function profile(q) {
    const u=1-q
    if (platinum) return Math.max(0,Math.min(6.2*q,.88-.35*q,1.45*u))
    return (1-u**11)*Math.sqrt(Math.max(0,u))*(1-.35*q+.11*Math.sin(9*q-3*tail))
  }
  const w=q=>width*profile(q)
  // 由外到内：少量暗沿、饱和主色、冷暖反光面、内嵌亮丝。
  band(path,shadow,.46*a,0,1,q=>-.85*profile(q),q=>1.36*w(q),count)
  band(path,core,.99*a,0,1,q=>-.60*profile(q),w,count)
  band(path,light,.93*a,0,.97,q=>-.36*profile(q),q=>.49*w(q),count)
  band(path,gleam,.94*a,0,.96,q=>.032*w(q),q=>.24*w(q),count)
  band(path,white,.98*a,0,.85,q=>-.26*profile(q),q=>.11*w(q)+.36,count)
  const vein=q=>w(q)*(.69+.085*Math.sin(8*q-3.5*tail))
  band(path,gleam,.9*a,.048,.81,vein,q=>vein(q)+1.36*profile(q),count)
  // 银晖一线回折，余烬收成两段短焰；两者都只沿原轨迹向内卷起。
  const fillet=q=>w(q)+(air?2.6:4.05)*Math.sin(Math.PI*q)
  if (platinum) {
    band(path,gleam,.94*a,.04,.94,fillet,q=>fillet(q)+1.85*profile(q),count)
    band(path,white,.9*a,.16,.47,fillet,q=>fillet(q)+.96*profile(q),Math.ceil(count*.4))
  } else {
    band(path,light,.88*a,.06,.40,fillet,q=>fillet(q)+1.58*profile(q),Math.ceil(count*.45))
    band(path,core,.85*a,.44,.89,fillet,q=>fillet(q)+1.95*profile(q),Math.ceil(count*.5))
  }
  // 上挑的翘尖略领先。将亮芯接回真实手心和刀尖，回收时不追刀。
  if (up && dt<5 && Math.abs(f.angle-f.sweep)<.04) {
    const co=Math.cos(f.angle), si=Math.sin(f.angle), h=platinum?8:10
    const x=f.handX+(f.length-1)*co+h*si
    const y=f.handY+(f.length-1)*si-h*co
    const [u,v]=path(0,0), [m,n]=path(.085,0), [j,b]=path(.085,w(.085))
    if (Math.hypot(x-u,y-v)<21) {
      const cover=a*(1-ease((dt-1)/4))
      shape(core,.94*cover,[x,y,u,v,m,n,j,b,u-5*co,v-5*si])
      shape(light,.90*cover,[x,y,u,v,m,n,u-3*co,v-3*si])
      shape(white,cover,[x,y,u,v,m,n,u-1.5*co,v-1.5*si])
    }
  }
  // 仅在判定步的正前端达到纯白，其他亮片均不先于或亮过这一点。
  if (peak>.02) {
    const [x,y]=path(0,.8)
    dot(gleam,x-1,y-2,2,5,a*peak*.81)
    dot(white,x-1,y-1,2,3,a*peak*.98)
    dot('#ffffff',x,y,1,1,a*peak)
  }
  // 刃内碎屑。受年龄控制的短距离切向运动，不生成第二个发光中心。
  const flakes=air?4:platinum?7:9
  for (let i=0;i<flakes;i++) {
    const q=.09+.74*((i*5+2)%flakes)/flakes+.061*tail
    const d=fillet(q)+2+(i*7)%6+tail*(4+i%3)
    const [x,y]=path(q,d), [u,v]=path(q+.025+.012*(i%3),d+.75)
    const c=i%3===1?gleam:platinum?white:i%2?light:core
    shape(c,.88*a,[x,y,u,v,u-1,v+1,x-1,y+1])
    dot(c,x,y,1,1,.95*a)
    if (!platinum && i%2===0) {
      const [bx,by]=path(q+.059,d+3*tail)
      dot(gleam,bx,by,1,1,.76*a)
    }
    if (platinum && i%4===1) {
      dot(gleam,x-1,y,3,1,.9*a)
      dot(white,x,y-1,1,3,.95*a)
    }
  }
}
return paintBladeGap;
})();

// V0.17: fill only the five stages absent from the accepted V4 art.
function paintStage(pen, frame) {
  const stage = frame.stage;
  if (stage !== 2 && stage !== 4 && stage !== 5 && stage !== 7 && stage !== 8) {
    return paintAcceptedV4(pen, frame);
  }
  const layer = frame.layer;
  const gun = layer === 'gun' || layer === 'flash';
  if (!gun && layer !== 'blade' && layer !== 'arc') return false;
  if (layer === 'flash' && !(frame.shotAge >= 0 && frame.shotAge < .055)) return true;
  if (layer === 'arc' && (frame.move === 'idle' ||
      !(frame.elapsed >= 0 && frame.elapsed < frame.duration))) return true;

  pen.save();
  try {
    if (gun) paintGunGap(pen, frame);
    else paintBladeGap(pen, frame);
  } finally {
    pen.restore();
  }
  return true;
}
return paintStage;
})();

const paintGunBold = (()=>{
// 巡卫枪 · 七幅重绘色稿。0 / 7 / 9 及夜祀、弹光均由宿主原有路径处理。
// 每行是一个逻辑像素高。八组的局部 x 为 -11、-6、-1、4、9、14、19、24。
// 末行 y=7；每个点号是透明区域。颜色按明度 / 主材质 / 镶色 / 亮芯分开。
//   k 墨底　a b c d e 主材质暗至亮　r o y h 镶色　t u w 内光
const boldGunStudy = {
  // Ⅰ · 薄荷灰。低平灰钢上缘与短收角，留出大片暗面托住微光。
  1: {
    ink:['091323','182337','334259','566679','91a4ab','d8e6df',
         '77483c','bb7446','f9ac68','ffdda4','188b87','55f6c2','dbfff2'],
    body:[
      '..... .kkkk k.... ..... ..... ..kkk kkkkk kk...',
      '..... kedcc bkkkk kkkkk kkkkk kkddd ddddc ckk..',
      '..... kbbba akdcc cccbb bbbbb bbaaa aaaak koakk',
      '..... kyoka abbaa aaaak ktttu uuuuw wwwuu utywk',
      '..... krobb baakk kbbaa aaaaa aaktt ttttt obakk',
      '..... kbakk kk... kkbba abbbc ccccc ccbba kk...',
      '..... kkk.. ..... .kkka aakbb bbbaa acccb k....',
      '..... ..... ..... ...kb bakkk kaaaa aabkk .....',
      '..... ..... ..... ..kcb kk... kkkko okk.. .....',
      '..... ..... ..... ..kok k.... ....k kk... .....',
      '..... ..... ..... ..kk. ..... ..... ..... .....'
    ]
  },
  // Ⅱ · 靛帆。上重下轻：整道银白斜面压住一块浓靛蓝，前缘有清晰的直角台阶。
  2: {
    ink:['0a1026','141b43','202979','3448b3','5677dc','80b1fb',
         '3e527e','859ac9','c1d8ff','f2f7ff','257ad9','75ccff','e8ffff'],
    body:[
      '..... ..... ..... ..... .kkkk kkkkk kkkk. .....',
      '..... ..... ..... ....k khhhh hyyyy yyyk. .....',
      '..... ..... ..... ..kkh hhyyy yyyyy oook. .....',
      '..... ..... ..... .koyy oooob bbbbb bbbk. .....',
      '..... .kkkk kk... koobb bbbbc ccccc ccckk kk...',
      '....k kyyee dkkkk bbbbc cccdd ddddd ddddc ck...',
      '....k obccb bdddc cddde eeecc ccccb bbbbb akkkk',
      '....k aabbb bbbba aaabb bbbaa aaakk kttuu uwwwk',
      '....k cbbaa akkkk kbaaa aaakk kkkkk kkkkk kkaok',
      '....k kkkk. ..... kkbba aabbb cccck ..... .kkk.',
      '..... ..... ..... .kkka aakkk kkkkk ..... .....',
      '..... ..... ..... ...kb bak.. ..... ..... .....',
      '..... ..... ..... ..kcb kk... ..... ..... .....',
      '..... ..... ..... ..kok k.... ..... ..... .....',
      '..... ..... ..... ..kk. ..... ..... ..... .....'
    ]
  },
  // Ⅲ · 玉玦。碧玉下腹从铜边向上收，透明台阶隔开手套和主色块。
  3: {
    ink:['081925','0b2b2f','0c493f','146753','25a56f','7bd993',
         '8a4030','d77945','ffb460','ffe09c','109576','58fec0','e2ffdf'],
    body:[
      '..... .kkkk kkk.. ..... ..... ..... .kkkk kkk..',
      '....k kddcc cbbkk kkkkk kkkkk kkkkk kyyhh yyk..',
      '...kd cbbba akedd ddddc cccco yyyyy yooor rok..',
      '...kb aayok kbbba aaaab aakkk kkkka aaabb bykkk',
      '...ky orkab baaaa aaabb aaktt uwwww wwwuu uyotk',
      '...ka akkbb bbakk kbbba aakbb ccccc dddcc coakk',
      '...kc bbakk kk... kkbba aakaa bbccc cccbb boyk.',
      '...kb akk.. ..... .kkka aak.. kabbb bbbbc cyok.',
      '...kk k.... ..... ...kb bak.. kbcbb bcccd yok..',
      '..... ..... ..... ..kcb kk... .kdcc ddddo ok...',
      '..... ..... ..... ..kok k.... ..koy yyook k....',
      '..... ..... ..... ..kk. ..... ...kk kkkk. .....'
    ]
  },
  // Ⅳ · 冰崖。冰青亮峰置于中段，短亮窗下切，最右侧刻意收薄。
  4: {
    ink:['08162d','112443','173c62','24628c','3ab7df','9decff',
         '395e89','74a4be','b8eff1','f4fff8','1684ac','62faff','dfffff'],
    body:[
      '..... ..... ..... ..... ..... kkkkk k.... .....',
      '..... ..... ..... ..... ....k hhhhe dk... .....',
      '..... ..... ..... ..... ...kh eeeed dck.. .....',
      '..... ..... ..... ..... ..khe eeddd dcck. .....',
      '..... .kkkk k.... ..... .khee ddddc cccck .....',
      '....k kyyee dk... ..... keedd dddcc cbbbk k....',
      '...ke ddccb bkkkk kkkkk ddddc cccbb baaak kkkk.',
      '..kcc bbbba kkddc ccccd dcccb bbaaa kkkkb bcdkk',
      '..kbb aayok kbbba abbbc cbbba akttu uwwwu tccok',
      '..kdd ccccb bbaaa aaaaa akktt uwwwu uuttk kaywk',
      '..kcb bbaaa akkkk kabbb bbbbb aakkk kkkka abrok',
      '..kkk kkkk. ..... kkbba aakbb ccccb baaak kkkk.',
      '..... ..... ..... .kkka aakbc bbbbb abck. .....',
      '..... ..... ..... ...kb bakkk ccccd dck.. .....',
      '..... ..... ..... ..kcb kk..k kkkkk kk... .....',
      '..... ..... ..... ..kok k.... ..... ..... .....',
      '..... ..... ..... ..kk. ..... ..... ..... .....'
    ]
  },
  // Ⅴ · 琥珀印。黑曜低脊下悬一块平底蜜蜡色面，窄金线只落在外缘。
  5: {
    ink:['121225','201c2b','352b37','564042','a7653b','dea351',
         '904025','db6722','ffab32','ffe796','d87513','ffc446','fff8cf'],
    body:[
      '..... ..... ..... ..... ..... ..... kkkkk kkkk.',
      '...kk kkkkk kk... ..... ..kkk kkkkk khyyy yyok.',
      '..ked ddccc cbkkk kkkkk kkyyy yyhhh hyoor rook.',
      '..kbb bbaaa akedd dddcc cbbba aaaaa aaaaa akokk',
      '..kko yokbb bbbba aaaab bbbaa aktuu uwwww wyowk',
      '..kbb babba aakkk kkbbb bbaak kkkkk kkkka arokk',
      '..kbb bbbbb bbaaa aaaab bbbyy hhhhh hhyyy yyok.',
      '..kcb baaak kkkkk kkbba aakko yyhhh yyyyo yook.',
      '..kba akkk. ..... .kkka aak.k oyyyy yyooo orok.',
      '..kok k.... ..... ...kb bak.k oyyyo ooorr rok..',
      '..kkk ..... ..... ..kcb kk..k ooorr rrrbb ok...',
      '..... ..... ..... ..kok k...k rbbbb bbbbk k....',
      '..... ..... ..... ..kk. ....k kkkkk kkkk. .....'
    ]
  },
  // Ⅵ · 血月。深桑色整面向前收尖，玫红内光贴着厚背的弯边。
  6: {
    ink:['170e25','2c122b','481636','721f3d','a02b45','d75061',
         '602137','a84c58','de8490','ffbcaf','af2543','ff6974','fff2dc'],
    body:[
      '..... ..... ..... ..... kkkkk kkkkk ..... .....',
      '..... ..... ..... ...kk kyhhh yyyyo kkk.. .....',
      '..... ..... ..... ..kky yooee edddd ddkk. .....',
      '..kkk kkkkk kk... .kkyo ddddc ccccc ccddk k....',
      '..kkh yyooo ookkk kkodd dcccb bbbbb bbbbc kk...',
      '..kye eeddd cccbb bbbcd cccbb bbaaa aaabb bkk..',
      '.kocb bbbba aakcc ccccb bbaaa aakkt ttuuk kyykk',
      '.kbbk kyokb bbbba aaaak akktt uuwww wwukt tocwk',
      '.kbaa aaabb baaak kbbba kttuu uuutt tkkab bkkok',
      '..kcc bbbba akkkk kbbba aaabb bbbbc cdddc cckk.',
      '..kkc bbaak k.... .kkka aakbc ccddd ddedd kk...',
      '..kkk kkkk. ..... ...kb bakbc dddde eeyoo kk...',
      '..... ..... ..... ..kcb kkkko dhyyy yokkk k....',
      '..... ..... ..... ..kok k..kk kkkkk k.... .....',
      '..... ..... ..... ..kk. ..... ..... ..... .....'
    ]
  },
  // Ⅷ · 紫曜。斜面从后下方向前上方打开，亮铂面与紫晶暗面共享一条折线。
  8: {
    ink:['100f27','22183e','38246c','563895','8657c5','ba8be7',
         '504e79','9494bd','d3d8f5','fffafa','7944bd','de99ff','fff2ff'],
    body:[
      '..... ..... ..... ..... ..... ..... ...kk kk...',
      '..... ..... ..... ..... ..... ..... kkhhh yk...',
      '..... ..... ..... ..... ..... ...kk hhyyy ok...',
      '..... ..... ..... ..... ..... kkhhh hyyyy ok...',
      '..... ..... ..... ..... ...kk hhyyy yyooo rk...',
      '..... ..... ..... ..... .kkhh yyyyy ooorb bk...',
      '..... ..... ..... ....k khhyy yyoor rrbbc ckk..',
      '...kk kkkk. ..... ..kkh hyyyy yooor rrbbc cck..',
      '..kyh hyyok kkkkk kkyyy yyooo rrbbb bcddd dek..',
      '.kyoo obbak kyhhh hyyoo orrbb bccdd eeeuu uekkk',
      'koydd ddbbb bbboo oorrb bbcdd eeeuu uwwwu uwwyk',
      'kocbb bbbaa aaakk kkbbb bcdde uuuut ttttk kroyk',
      'kbbba abbbb bbbaa aabcc ccccb baaaa aaaak kooyk',
      '.kbbb bbbbb aakkk kbbba aabbb aaaaa bbbbc cckk.',
      '..kyo oooak k.... .kkka akbbb bbccc ccddd ekk..',
      '...kk kkkk. ..... ...kb bakbc ccddd deeyy yk...',
      '..... ..... ..... ..kcb kk.ky yyhhh hyyoo k....',
      '..... ..... ..... ..kok k..kk kkkkk kkkk. .....',
      '..... ..... ..... ..kk. ..... ..... ..... .....'
    ]
  }
}

// 模块载入时展开像素色稿。先连续铺墨底，再覆盖亮色，旋转缩放时不同颜色不漏缝。
function boldGunScan(study) {
  const colors = Object.fromEntries(Array.from('kabcderoyhtuw', (key,i) => [key,'#'+study.ink[i]]))
  const runs = []
  study.body.forEach((strip,row) => {
    const y = row + 8 - study.body.length, data = strip.replace(/ /g,'')
    for (let x = 0; x < data.length;) {
      if (data[x] === '.') { ++x; continue }
      let right = x+1
      while (right < data.length && data[right] !== '.') ++right
      runs.push([colors.k,x-11,y,right-x])
      while (x < right) {
        const left = x, key = data[x++]
        while (data[x] === key) ++x
        if (key !== 'k') runs.push([colors[key], left-11,y,x-left])
      }
    }
  })
  return {colors, runs}
}
const boldGunPaint = Object.fromEntries(Object.entries(boldGunStudy).map(([stage,art]) => [stage,boldGunScan(art)]))
function paintGunBold(pen,frame) {
  const stage = frame.stage
  if (![1,2,3,4,5,6,8].includes(stage)) return
  const art = boldGunPaint[stage]
  if (frame.layer === 'gun') {
    pen.save()
    for (const [color,x,y,width] of art.runs) {
      pen.fillStyle = color
      if (frame.crouch && y < -3 && x + width > 3 && x < 14) {
        if (x < 3) pen.fillRect(x,y,3-x,1)
        if (x + width > 14) pen.fillRect(14,y,x+width-14,1)
      } else pen.fillRect(x,y,width,1)
    }
    pen.restore()
    return
  }
  if (frame.layer !== 'flash' || !(frame.shotAge >= 0 && frame.shotAge < .055)) return
  boldGunPulse(pen,stage,art.colors,Math.min(6,Math.floor(frame.shotAge*120+1e-6)))
}

// 原点 (29,0)；每个色块表只有一条向前的中心线。第六行是 y=0。
// h/y/o、u/t 继承对应枪身的金属与内光，W 是整套共用的白芯。
// 火光窗内只减不增；微屑随当前采样步退场，不启动新的动作。
const boldPulseKeys = {
  1: {
    tint:'#89ffcf', shade:'#42e4bd00',
    rows:['','....o','...uh','..huhy','hWWWWwhhyo','WWWWWWWWWWWhyo','hWWWWwhuy','..uwh','...t','...o',''],
    motes:[[4,-4,'y'],[3,4,'t']]
  },
  2: {
    tint:'#99baff', shade:'#436aff00',
    rows:['......u','.....hy','....hhyo','..uWhhhy','uwhWWWWWhhu','WWWWWWWWWWWhyu','whWWWwhyu','..why','..t','',''],
    motes:[[6,-5,'u'],[2,3,'y']]
  },
  3: {
    tint:'#7bf4ac', shade:'#2dcb8200',
    rows:['','...t','...uh','..uhhyy','..hWWWWWho','WWWWWWWWWWWhhu','whWWWWWhyu','..huwhhy','...uyyo','....u','.....o'],
    motes:[[3,-4,'t'],[5,5,'y']]
  },
  4: {
    tint:'#88efff', shade:'#2fadea00',
    rows:['.....u','....wh','...uwhh','..uWWwho','.hWWWWWwhhu','WWWWWWWWWWWWwu','uhWWWWwho','..twhu','...tu','...t',''],
    motes:[[5,-5,'h'],[3,4,'t']]
  },
  5: {
    tint:'#ffbd4b', shade:'#f3731100',
    rows:['...o','..yhy','..hwhy','.yhWWwhyo','.hWWWWWWhhyo','WWWWWWWWWWWhhy','.hWWWWWWhhyo','.yhWWwhyo','..hwhy','..yhy','...o'],
    motes:[[3,-5,'y'],[3,5,'y']]
  },
  6: {
    tint:'#ff667c', shade:'#ee174700',
    rows:['.......u','......hu','....uhwh','..uhWWWhu','.uWWWWWWwhhu','WWWWWWWWWWWwhu','uwWWWWwhyu','..whhu','..yh','..u','..t'],
    motes:[[7,-5,'u'],[2,5,'y']]
  },
  8: {
    tint:'#dfbeff', shade:'#994cfa00',
    rows:['.....y','....uhh','...uwWhh','..hwWWWhhu','.uWWWWWWwhhy','WWWWWWWWWWWWwu','.uWWWWWWhhhy','..hwWWWwu','...uwhhu','....uh','.....y'],
    motes:[[5,-5,'u'],[5,5,'h']]
  }
}

function boldGunPulse(pen,stage,colors,tick) {
  const pulse = boldPulseKeys[stage]
  const fade = pen.globalAlpha * [1,.96,.87,.74,.55,.36,.22][tick]
  pen.save()
  if (tick < 4) {
    const r = (stage <= 3 ? 9 : 10) - tick
    const bloom = pen.createRadialGradient(31,0,0,31,0,r)
    bloom.addColorStop(0,pulse.tint)
    bloom.addColorStop(1,pulse.shade)
    pen.globalAlpha = fade * (.48 - tick*.08)
    pen.fillStyle = bloom
    pen.fillRect(31-r,-r,r*2,r*2)
  }
  pen.globalAlpha = fade
  const span = [14,12,10,7,4,2,1][tick], height = 5 - Math.min(5,tick)
  for (let y = -height; y <= height; ++y) {
    const pixels = pulse.rows[y+5]
    const end = Math.min(pixels.length, span - Math.min(2,Math.abs(y)))
    for (let x = 0; x < end;) {
      const key = pixels[x], left = x++
      while (x < end && pixels[x] === key) ++x
      if (key === '.') continue
      pen.fillStyle = key === 'W' ? (tick < 5 ? '#fffff6' : colors.y) : colors[key]
      pen.fillRect(29+left,y,x-left,1)
    }
  }
  if (tick > 0) {
    for (let index=0; index < (tick < 6 ? 2 : 1); ++index) {
      const [x,y,key] = pulse.motes[index]
      pen.fillStyle = colors[key]
      pen.fillRect(29+x+tick,y+Math.sign(y)*(tick>>1),1,1)
    }
  }
  pen.restore()
}
return paintGunBold;
})();

const paintBladeBold = (()=>{
// V0.17 · 月刃独立轨迹。静态点阵 50×26；握点 (11,14)。
// k 轮廓、a/b/c/d 背钢、r/o/y/g/h 镶边、t/u/w 刃光，. 透明。
// 1 炭青 · 2 靛锋 · 3 翡翠钩 · 4 冰棱 · 5 琥珀 · 6 血月 · 8 紫晶
const boldMoonInks = {
  1: {"k":"#10192b","a":"#162435","b":"#28404e","c":"#43767c","d":"#7dbeb7","r":"#925343","o":"#cd7746","y":"#ffbd65","g":"#ffe0af","h":"#fffad5","t":"#1da992","u":"#58f7c6","w":"#e0fff4"},
  2: {"k":"#0d0d29","a":"#181746","b":"#262a8b","c":"#3448d9","d":"#748bed","r":"#414871","o":"#808cbc","y":"#bcccf5","g":"#e5f7ff","h":"#ffffff","t":"#304dfe","u":"#88abff","w":"#f5faff"},
  3: {"k":"#091924","a":"#0d2930","b":"#075243","c":"#007961","d":"#3cbb84","r":"#973b29","o":"#d46524","y":"#ffb052","g":"#ffe194","h":"#fff6dd","t":"#00ad56","u":"#33fa9d","w":"#d4ffe5"},
  4: {"k":"#0a102d","a":"#102b55","b":"#114980","c":"#087cb8","d":"#54cdfe","r":"#24458e","o":"#468fce","y":"#99e0ff","g":"#d8ffff","h":"#ffffff","t":"#00bded","u":"#18f9ff","w":"#efffff"},
  5: {"k":"#160f20","a":"#291d31","b":"#4c2b33","c":"#8e4d23","d":"#c4772c","r":"#854436","o":"#be6729","y":"#ffa83f","g":"#ffe49a","h":"#fff8c2","t":"#f48a00","u":"#ffc427","w":"#fffac4"},
  6: {"k":"#1b0c20","a":"#340f2c","b":"#5b1032","c":"#991741","d":"#e12a4d","r":"#63283b","o":"#a63b40","y":"#ff8067","g":"#ffc898","h":"#ffefe5","t":"#ed0a34","u":"#ff4150","w":"#ffeacb"},
  8: {"k":"#130d2b","a":"#28124e","b":"#4f2090","c":"#7f34e2","d":"#b48aff","r":"#504375","o":"#826ca3","y":"#c6bce0","g":"#f0eaff","h":"#ffffff","t":"#a642f6","u":"#e494ff","w":"#fffaff"}
}
const boldMoonRows = {
  1: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ...kk k.... ..... kkkk. ..... ..... ..... ..kkw",
    "..... ..... ....k yyk.. ...kk ddddk k.... ..... ....k kkuw.",
    "..... ..... ....k grokk kkacc bdddb dkkkk kkkkk kkkkb buwu.",
    ".kkk. ..... ....k yrokd ddbbb bbbbb aaadb ddccc cbbbu uwu..",
    ".kyyk kkkkk kkkkk ooggk bbctt cbbbb bbbbt ttttt tuuuw wk...",
    "kgyra orayr ayrkk rktuu utttt tttuu uuuuu uuuuu uwwwk k....",
    "kouyr aryar yarkk yktuw wuuuu uuuww wwwww wwwww wkkk. .....",
    "krrka arkar rarkk yobtt bwwww wwwkk kkkkk kkkkk k.... .....",
    ".kork kkkkk kkkkk gyrka bkkkk kkk.. ..... ..... ..... .....",
    ".kkk. ..... ....k gykk. ..... ..... ..... ..... ..... .....",
    "..... ..... ....k yk... ..... ..... ..... ..... ..... .....",
    "..... ..... ...ky k.... ..... ..... ..... ..... ..... .....",
    "..... ..... ...kk ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, "")),
  2: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..kkk ..... ..... ..kkk kkkkk k.... ..... .....",
    "..... ..... ...kg yk... ..... .kddd ddddd dkk.. ..... .....",
    "..... ..... ....k ook.. ..... kdccc ccccc cuukk ..... .....",
    "..... ..... ....k yrkk. ....k dcccc ccccc cccuu kk... .....",
    "..... ..... ....k gorkk kkkkk tuuud ddctt tcccc uukk. .....",
    ".kkk. ..... ....k yygrb ddcaa bcctt ttttt ttttt ttttu uwk..",
    ".kyyk kkkkk kkkgk kyott uukab bbbaa aaaaa aaaaa aaaat uuwww",
    "kgyra orayr aykyk kdauw waaao ooooy yyggg ggggg ggggg wggu.",
    "kouyr aryar yakyk kdaut tbbyg ggggg ggggg ggggg ggwwk kk...",
    "krrka arkar rakor kbbkk akkww wwwww wwwww wwwww wwkk. .....",
    ".kork kkkkk kkkrk kygyy kkkkk kkkkk kkkkk kkkkk kk... .....",
    ".kkk. ..... ...ky yorkk ..... ..... ..... ..... ..... .....",
    "..... ..... ..kgg yk... ..... ..... ..... ..... ..... .....",
    "..... ..... ..kyo k.... ..... ..... ..... ..... ..... .....",
    "..... ..... ..kk. ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, "")),
  3: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....w",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ...kw",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ..kgw",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .kgu.",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... kgrw.",
    "..... ..... ..... .kkkk ..... ..... ..... ..... ...kk grtu.",
    "..... ..... ..... kgyyo k.... ..... ..... ..... .kkgg rcu..",
    "..... ..... ....k gyork ..... ..... ..... ...kk kyyrr btw..",
    "..... ..... ....k yookk kkkk. ..... ..kkk kkkyy yrrbc cuu..",
    ".kkk. ..... ....k ggoyy ykyyk kkkkk kkyyy yyyrr rbcct tw...",
    ".kyyk kkkkk kkkkk ykrrr ookay yyyyy yyrrr rrrbb ccttu uk...",
    "kgyra orayr ayrkk oyktu uutbr bbctt tuukb bbccc ttuuw w....",
    "kouyr aryar yarkk ryguw wtkku bcttt tuutu cccdt ttuuk k....",
    "krrka arkar rarkk roykt tbbtw ttttt uuuuu utuuu wwkk. .....",
    ".kork kkkkk kkkkk ygokk kyyyk kkwww wwwuu uuwww kk... .....",
    ".kkk. ..... ....k yorro o.... ..kkk kkkww wwkkk ..... .....",
    "..... ..... ..... kgoyk k.... ..... ...kk kk... ..... .....",
    "..... ..... ..... .kgyy kkk.. ..... ..... ..... ..... .....",
    "..... ..... ..... ..krg y.... ..... ..... ..... ..... .....",
    "..... ..... ..... ....k kk... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, "")),
  4: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... .kkkk ..... ..... ..... ..... ..... .....",
    "..... ..... ..... kgygg k.... kkkkk kkkkk kkkkk kkk.. .....",
    "..... ..... ....k oyork .kkky wwwww wwwww wwwww wwuk. .....",
    "..... ..... ....k gokkk kwkww uuuuu uuuuu uuuuu uuduu k....",
    "..... ..... ....k ykckw wuwub aaabc ddddd tttcc bbatt uuk..",
    ".kkk. ..... ....k ykaak kauba aaaab bcccd ddabb bbbbc ctukk",
    ".kyyk kkkkk kkkkk goktt ttcba aaaaa abccc ddttt ttttt tuuuw",
    "kgyra orayr ayrkk yoktu wwcca bcccc ccttt ttuuu uuuww wwkk.",
    "kouyr aryar yarkk yyktu ucabu uuuuu uuuuu uuwww wwwkk .....",
    "krrka arkar rarkk orykk kaggw wwwww wwwww wwuww wkkk. .....",
    ".kork kkkkk kkkkk gyygg gg..k kkkkk kkkkk kkkkk k.... .....",
    ".kkk. ..... ....k ooyyk kk... ..... ..... ..... ..... .....",
    "..... ..... ....k koyyk ..... ..... ..... ..... ..... .....",
    "..... ..... ..... kkyyy k.... ..... ..... ..... ..... .....",
    "..... ..... ..... ..kkk k.... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, "")),
  5: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ....k kkk.. ..... ..... ..... ..... ..... .....",
    "..... ..... ....k gyyyk ..... ...kk kkkkk kkkkk ..... ...kw",
    "..... ..... ....k yooyr k...k kkkcc ccccc cyyyy kkkkk kkkyw",
    ".kkk. ..... ....k ryyoo okkkc cccaa aaaab bbbbb yyyyy kyyu.",
    ".kyyk kkkkk kkkkk grokk agaaa gtyor aaaaa aabba cddbb ybdw.",
    "kgyra orayr ayrkk gykuu ucbba abcdy yttoo ooorr raaco oywu.",
    "kouyr aryar yarkk yoauw wuaba bcbbb baatt tccct toocd tuk..",
    "krrka arkar rarkk yoatu ukaat utttd cccbb ccccc cctdt uwk..",
    ".kork kkkkk kkkkk goykk kbccw wwwuu tttcc ccccd dddtu wk...",
    ".kkk. ..... ....k oyyyy oorrk kkkww uuutt ttttt tttuw k....",
    "..... ..... ....k yorkk kk... ...kk wwwuu uuuuu uuuwk .....",
    "..... ..... ....k grok. ..... ..... kkkww wwwww wwwww k....",
    "..... ..... ...kg yyk.. ..... ..... ..kkk kkkkk kkkkk .....",
    "..... ..... ...kk k.... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, "")),
  6: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....w",
    "..... ..... ..... ..... ..... ..... ..... ..... ..kkk kuwww",
    "..... ..... ..... ..... ..... ..... ..... ..... kkkdd ttuwk",
    "..... ..... ...kk k.... ..... ..... ..... .kkkk uudtt tuwk.",
    "..... ..... ....k gyk.. ..... ..... ...kk kuuuu ddctt uuwk.",
    "..... ..... ....k yyrk. ...kk kkkk. .kkdd ucccc acctt uwk..",
    "..... ..... ....k roykk .kkdd ddddk kddcc caaaa actct uwk..",
    "..... ..... ....k gyyrr okdcc ccccd dccaa aaaaa ttctt uwk..",
    ".kkk. ..... ....k yrkkr orryk aaaac caaaa aaaac cccuw wk...",
    ".kyyk kkkkk kkkkk roktu uuctu ubuua aactt ttutt tttuu wk...",
    "kgyra orayr ayrkk yoguw httct tabtt tuuuu uucct uwwww k....",
    "kouyr aryar yarkk rykuu tkabu tbbcc ctttt ttuuw wwkkk .....",
    "krrka arkar rarkk gyykr kawww uuuuu uuuuu uwwwk kk... .....",
    ".kork kkkkk kkkkk gyooo okkkk wwwww wwwww wkkk. ..... .....",
    ".kkk. ..... ....k yrokk kk... kkkkk kkkkk k.... ..... .....",
    "..... ..... ...ky rkk.. ..... ..... ..... ..... ..... .....",
    "..... ..... ...kg ok... ..... ..... ..... ..... ..... .....",
    "..... ..... ...ky k.... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, "")),
  8: [
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....w",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ...kw",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ..kyw",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... kkug.",
    "..... ..... ..... ..kk. ..... ..... ..... ..... ..... uucw.",
    "..... ..... ..... .kghg ..... ..... .kkkk k.... ...kk cuuuw",
    "..... ..... ..... kgyoo kkk.. ...kk kdddd dkk.. kkkuu tuuw.",
    "..... ..... ....k ghyok ..... kkkdd dcccc cddkk uuucc tuwk.",
    "..... ..... ....k gookk kkkcc dddcc cbbbb bccuu ccctt ttgk.",
    "..... ..... ....k rygyy ggdda bbctt tbbab bbbcc uuttt tuwk.",
    ".kkk. ..... ....k goaak kokya bctuu uukbb bbbbu utttt tgk..",
    ".kyyk kkkkk kkkkk yakut tuucc ccdut cctbb bbccc utuuy gk...",
    "kgyra orayr ayrkk yktuw uubbb ccddt tttcb bbcct uutww k....",
    "kouyr aryar yarkk oaktu tktbt tttuu uuuut tuutt uywwk k....",
    "krrka arkar rarkk gyakk oyrgg ggytt ttttu uttuy wwkk. .....",
    ".kork kkkkk kkkkk oggyy go.kk wwwgg ggggg gggww kk... .....",
    ".kkk. ..... ....k ookkk k.... ..kkk wwwww wkkk. ..... .....",
    "..... ..... ...ky gk... ..... ..... kkkkk kk... ..... .....",
    "..... ..... ...kg k.... ..... ..... ..... ..... ..... .....",
    "..... ..... ...kk ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... .....",
    "..... ..... ..... ..... ..... ..... ..... ..... ..... ....."
  ].map(s => s.replace(/ /g, ""))
}

// 颜色由暗到亮；后续为尖端偏高、弧长、弧宽、横斩包边及碎光数。
// 选用不同弧面与收束节奏，阶段 0/7/9 不在本模块接管。
const boldMoonFx = {
  1: ['#1e7284','#14998e','#50edbc','#a8ffdf','#ecfff6',6,1.72,6.2,3.6,3],
  2: ['#1e28ad','#3337ed','#516fff','#afccff','#f8fcff',2,1.97,10.9,5.6,4],
  3: ['#056748','#08b463','#34ef81','#ffd57a','#ebfff4',11,2.09,10.2,5.2,5],
  4: ['#0962be','#008fdc','#0be6ff','#92fbff','#f5ffff',2,1.91,12.0,6.5,4],
  5: ['#8b3710','#e77004','#ffa411','#ffdd73','#fff6ca',5,2.24,13.2,7.2,6],
  6: ['#820944','#e90936','#ff2a38','#ff9c78','#fff1d8',10,2.20,13.6,7.4,7],
  8: ['#5023a9','#8022ef','#b247ff','#ecafff','#fffaff',12,2.28,14.4,7.8,8]
}
function paintBladeBold(pen, frame) {
  const f=frame, stage=f.stage
  if (stage!==1 && stage!==2 && stage!==3 && stage!==4 &&
      stage!==5 && stage!==6 && stage!==8) return
  const [shadow,core,light,gleam,white,h,angleLimit,breadth,trim,flakeCount] = boldMoonFx[stage]
  const air = f.move==='airUp' || f.move==='airDown'
  const dt = (f.elapsed-f.contact)*120
  const alpha = pen.globalAlpha
  const ease = n => { const s=Math.max(0,Math.min(1,n)); return s*s*(3-2*s) }
  const peak = f.duration>0 ? 1-ease(Math.abs(dt)/(dt<0 ? (f.horizontal?4.2:3.1) : air?4.9:6.8)) : 0
  function rect(c,x,y,w=1,h=1,a=1) {
    fill(c,a)
    pen.fillRect(x,y,w,h)
  }
  if (f.layer === 'blade') {
    const rows = boldMoonRows[stage], inks=boldMoonInks[stage]
    const L = Math.round(f.length)
    const anchor = 13
    // 把模板的两个端点分别钉在手心和当前刀尖。横斩缩短时只挤压中段。
    function toX(i) {
      const x=i-11
      if (x<=anchor) return x
      if (x>=31) return x+L-39
      return anchor+Math.round((x-anchor)*(L-8-anchor)/(31-anchor))
    }
    // 先铺深色整片底钢，避免斜持时分色像素之间漏出背景。
    for (let j=0;j<rows.length;j++) {
      const row = rows[j]
      let i=0
      while (i<row.length) {
        if (row[i]==='.') { i++; continue }
        let end=i+1
        while (end<row.length && row[end]!=='.') end++
        const x0=toX(i), x1=toX(end)
        if (x1>x0) rect(inks.k,x0,j-14,x1-x0)
        while (i<end) {
          const index=row[i]
          let stop=i+1
          while (stop<end && row[stop]===index) stop++
          const x=toX(i), w=toX(stop)-x
          if (index!=='k' && w>0) {
            const tint = inks[index]
            rect(tint,x,j-14,w)
          }
          i=stop
        }
      }
    }
    // 入刃的一道扫亮，按透视后的实际轮廓落在钢面，不改变刀长或握点。
    if (peak>.005) {
      const phase = ease((dt+3.2)/6.2)
      const run = stage===3 || stage===5 ? 1-phase : phase
      const center = 14+Math.round(run*20)
      for (let x=center-2;x<=center+2;x++) {
        const start=toX(x+11), stop=toX(x+12)
        if (start>=stop) continue
        for (let y=0;y<rows.length;y++) {
          const index=rows[y][x+11]
          const edge=index==='u' || index==='t' || index==='w'
          if (!edge && !(stage>=7 && index==='g')) continue
          rect(edge ? '#ffffff' : '#fff0bf',start,y-14,stop-start,1,
               peak*(1-Math.abs(x-center)*.38))
        }
      }
    }
    return
  }
  if (f.layer!=='arc' || f.move==='idle' || !(f.elapsed>=0 && f.elapsed<f.duration)) return
  const dir = Math.sign(f.end-f.start), up=dir<0
  const travel=(f.sweep-f.start)*dir
  if (!dir || travel<.002) return
  function fill(c,a) {
    pen.fillStyle=c
    pen.globalAlpha=alpha*a
  }
  function dot(c,x,y,w,h,a) {
    fill(c,a)
    pen.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function shape(c,a,xy) {
    fill(c,a)
    pen.beginPath()
    pen.moveTo(Math.round(xy[0]),Math.round(xy[1]))
    for (let i=2;i<xy.length;i+=2) pen.lineTo(Math.round(xy[i]),Math.round(xy[i+1]))
    pen.closePath()
    pen.fill()
  }
  // 由同一条基准曲线的相邻剖面包出尖端和内弦，不画实心扇区。
  function band(path,c,a,q0,q1,outer,inner,samples) {
    const pts=[]
    for (let i=0;i<=samples;i++) {
      const q=q0+(q1-q0)*i/samples
      pts.push(...path(q,outer(q)))
    }
    for (let i=samples;i>=0;i--) {
      const q=q0+(q1-q0)*i/samples
      pts.push(...path(q,inner(q)))
    }
    shape(c,a,pts)
  }
  if (f.horizontal) {
    // 公共横月的外包络：与公共层共用 235 ms 的退色相位。
    // 轴心留空给公共星芒，着色集中在弦月外缘，避免多一次攻击的错觉。
    const tail = ease(dt/(stage<4?18+stage:stage===8?25:26))
    const a = ease(travel/.205)*(1-tail)*(.69+.31*peak)
    if (a<.006) return
    const k = Math.sqrt(Math.max(0,dt/(120*.235)))
    const r = f.reach-9+8*k-8*(1-ease(travel/.21))
    const spread = trim*(1-.46*tail)
    function sheath(q,d) {
      const s=1-q
      const x=r-51*s*s*s+33*s*s*q+45*s*q*q-32*q*q*q
      const y=15*(-s*s*s-2.85*s*s*q+1.38*s*q*q+q*q*q)
      const dx=62*s*s+8*s*q-47*q*q, dy=15*(.05*s*s+2.82*s*q+.54*q*q)
      const len=Math.hypot(dx,dy)
      // 顺着外缘的法线扩出薄釉。始终约束在原 reach 内；不改主月牙坐标。
      const v=Math.max(-17,Math.min(17,y-d*dx/len*.78))
      const u=Math.min(x+d*dy/len,Math.sqrt((f.reach-1.15)**2-v*v))
      return [u,v]
    }
    const w=q=>spread*Math.pow(Math.sin(q*Math.PI),stage===4?.74:stage===2?1.18:.88)
    band(sheath,shadow,.44*a,.02,.998,q=>1.5*w(q),q=>-1.65*w(q),44)
    band(sheath,core,.98*a,.03,.998,q=>1.04*w(q),q=>-1.27*w(q),44)
    band(sheath,light,.92*a,.06,.985,q=>.96*w(q),q=>.48*w(q),40)
    band(sheath,gleam,.96*a,.16,.93,q=>.86*w(q),q=>.63*w(q),36)
    band(sheath,white,.88*a,.42,.68,q=>.77*w(q),q=>.77*w(q)-1,14)
    // 横切时两道极窄拉丝在内侧向后分解，不复制主工程命中粒子。
    for (const sign of stage===1?[1]:stage===2?[-1]:[-1,1]) {
      const y=sign*(7+3*tail)+f.sweep*9
      const front=r-8-5*tail-(sign>0?4:0)-Math.max(0,5-stage)
      const back=19+7*tail+(sign>0?7:0)
      shape(core,.94*a,[back,y+2*sign,front,y,front-5,y+3*sign,back+8,y+3*sign])
      shape(gleam,a,[back,y+2*sign,front,y,front-3,y+sign,back+9,y+2*sign])
      for (let j=0;j<(stage===1?0:stage<4?1:stage===5?2:3);j++) {
        const offset=(j===1?5:3)+tail*j
        const x=front-5-9*j-6*tail
        dot(j===1?white:light,x,y+sign*offset,j===1?2:3,1,.9*a)
      }
    }
    const [x,y]=sheath(.57,Math.max(4.8,w(.57)*.72))
    dot(white,x-1,y-1,2,3,a*peak)
    dot('#ffffff',x,y,1,1,a*peak)
    return
  }

  const tail=ease(dt/(air?8.4+.1*stage:14.8+.34*stage))
  const enter=ease(travel/(up?.89:1.1))
  const a=enter*(1-tail)*(.69+.31*peak)
  if (a<.006) return
  const span=Math.min(travel,air?Math.min(2.16,angleLimit):angleLimit)*(1-.42*tail)
  const width=breadth*(air?.61:up?.94:1)*(.55+.45*enter)*(1-.59*tail)
  const count=Math.max(10,Math.ceil(span*23))
  function path(q,d) {
    const angle=f.sweep-dir*q*span
    const r=Math.min(f.reach-1.15,f.reach-1.85-(air?13:15)*q*q-2*tail-d)
    return [Math.cos(angle)*r,Math.sin(angle)*r]
  }
  function profile(q) {
    const u=1-q
    if (stage===2) return Math.max(0,Math.min(6*q,.92-.43*q,1.1*u))
    if (stage===4) return Math.max(0,Math.min(8*q,.86-.2*q,1.8*u))
    if (stage===5) return Math.max(0,Math.sin(Math.PI*q))**.64*(1-.32*q)
    if (stage===8) return (1-u**14)*Math.sqrt(Math.max(0,u))*(1-.28*q+.09*Math.sin(11*q-2*tail))
    return (1-u**13)*Math.sqrt(Math.max(0,u))*(1-.26*q)
  }
  const w=q=>width*profile(q)
  // 由外到内：少量暗沿、饱和主色、冷暖反光面、内嵌亮丝。
  band(path,shadow,.46*a,0,1,q=>-.85*profile(q),q=>1.36*w(q),count)
  band(path,core,.99*a,0,1,q=>-.60*profile(q),w,count)
  band(path,light,.93*a,0,.97,q=>-.36*profile(q),q=>.49*w(q),count)
  band(path,gleam,.94*a,0,.96,q=>.032*w(q),q=>.24*w(q),count)
  band(path,white,.98*a,0,.85,q=>-.26*profile(q),q=>.11*w(q)+.36,count)
  const vein=q=>w(q)*(.69+.085*Math.sin(8*q-3.5*tail))
  if (stage>1) band(path,gleam,.9*a,.048,.81,vein,q=>vein(q)+1.36*profile(q),count)
  // 独立的短内纹：薄丝、斜切折面、铜色回钩、琥珀反光、红缎和铂白棱光。
  const fillet=q=>w(q)+(air?2.6:4.05)*Math.sin(Math.PI*q)
  if (stage===1) {
    band(path,gleam,.75*a,.09,.63,fillet,q=>fillet(q)+1.18*profile(q),count)
  } else if (stage===2 || stage===4) {
    const facets=stage===2?[[.04,.39],[.45,.70]]:[[.065,.27],[.32,.53],[.58,.88]]
    for (const [lo,hi] of facets) {
      band(path,stage===4?white:gleam,.93*a,lo,hi,fillet,
        q=>fillet(q)+(stage===4?3.2:2.4)*(hi-q)/(hi-lo),Math.ceil(count*.40))
    }
  } else if (stage===3 || stage===5) {
    const coil=q=>fillet(q)+Math.sin(Math.PI*q)*(stage===3?3.2:1.7)*(1-tail)
    band(path,gleam,.89*a,.06,.84,fillet,coil,count)
    if (stage===5) band(path,light,.82*a,.15,.88,coil,q=>coil(q)+1.36*profile(q),count)
  } else if (stage===8) {
    band(path,white,.9*a,.04,.94,fillet,q=>fillet(q)+1.85*profile(q),count)
    band(path,white,.9*a,.16,.47,fillet,q=>fillet(q)+.96*profile(q),Math.ceil(count*.4))
  } else {
    band(path,light,.88*a,.06,.40,fillet,q=>fillet(q)+1.58*profile(q),Math.ceil(count*.45))
    band(path,core,.85*a,.44,.89,fillet,q=>fillet(q)+1.95*profile(q),Math.ceil(count*.5))
  }
  // 上挑的翘尖略领先。将亮芯接回真实手心和刀尖，回收时不追刀。
  if (up && dt<5 && Math.abs(f.angle-f.sweep)<.04) {
    const co=Math.cos(f.angle), si=Math.sin(f.angle)
    const x=f.handX+(f.length-1)*co+h*si
    const y=f.handY+(f.length-1)*si-h*co
    const [u,v]=path(0,0), [m,n]=path(.085,0), [j,b]=path(.085,w(.085))
    if (Math.hypot(x-u,y-v)<21) {
      const cover=a*(1-ease((dt-1)/4))
      shape(core,.94*cover,[x,y,u,v,m,n,j,b,u-5*co,v-5*si])
      shape(light,.90*cover,[x,y,u,v,m,n,u-3*co,v-3*si])
      shape(white,cover,[x,y,u,v,m,n,u-1.5*co,v-1.5*si])
    }
  }
  // 仅在判定步的正前端达到纯白，其他亮片均不先于或亮过这一点。
  if (peak>.02) {
    const [x,y]=path(0,.8)
    dot(gleam,x-1,y-2,2,5,a*peak*.81)
    dot(white,x-1,y-1,2,3,a*peak*.98)
    dot('#ffffff',x,y,1,1,a*peak)
  }
  // 刃内碎屑。受年龄控制的短距离切向运动，不生成第二个发光中心。
  const flakes=air?Math.ceil(flakeCount/2):flakeCount
  for (let i=0;i<flakes;i++) {
    const q=.09+.74*((i+2)%flakes)/flakes+.061*tail
    const d=fillet(q)+2+(i*7)%6+tail*(4+i%3)
    const [x,y]=path(q,d), [u,v]=path(q+.025+.012*(i%3),d+.75)
    const c=i%3===1?gleam:stage===8?white:i%2?light:core
    shape(c,.88*a,[x,y,u,v,u-1,v+1,x-1,y+1])
    dot(c,x,y,1,1,.95*a)
    if (stage===8 && i%4===1) {
      dot(gleam,x-1,y,3,1,.9*a)
      dot(white,x,y-1,1,3,.95*a)
    }
  }
}
return paintBladeBold;
})();

// V0.17 bold art pass. Keep prototype, 7, 9, and unsupported layers intact.
export function paintStage(pen, frame) {
  const stage = frame.stage;
  if (stage !== 1 && stage !== 2 && stage !== 3 && stage !== 4 &&
      stage !== 5 && stage !== 6 && stage !== 8) return paintPrevious(pen,frame);
  const layer = frame.layer;
  const gun = layer === 'gun' || layer === 'flash';
  if (!gun && layer !== 'blade' && layer !== 'arc') return false;
  if (layer === 'flash' && !(frame.shotAge >= 0 && frame.shotAge < .055)) return true;
  if (layer === 'arc' && (frame.move === 'idle' ||
      !(frame.elapsed >= 0 && frame.elapsed < frame.duration))) return true;
  pen.save();
  try {
    if (gun) paintGunBold(pen,frame);
    else paintBladeBold(pen,frame);
  } finally {
    pen.restore();
  }
  return true;
}
