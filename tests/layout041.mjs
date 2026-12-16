import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const code=buildSync({stdin:{contents:`
 export {buildArea} from './maps'
 export {worlds} from './expedition'
 export {theatre} from './theatre'
 export {valley,cliffs,drafts} from './valley'
 export {vents as flowers} from './bloom'
 export {drums} from './cloud'
 export {columns} from './zenith'
 export {castle,seals,vents} from './finale'
 `,resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'esm',write:false})
const {buildArea,worlds,theatre,valley,cliffs,drafts,flowers,drums,columns,castle,seals,vents}=await import('data:text/javascript;base64,'+Buffer.from(code.outputFiles[0].contents).toString('base64'))
let checked=0
function inspect(m,extra=[]){
 const points=[...m.boxes,...m.foes.map(([,x,y])=>[x,y]),...extra]
 if(m.cache)points.push(m.cache)
 for(const {x,y} of [...m.sites??[],...m.traps??[],...m.devices??[],...m.gifts??[]])points.push([x,y])
 for(const [x,y] of points){
   assert(m.blocks.some(b=>b.top===y&&b.left<=x&&b.right>=x),m.name+' unsupported '+[x,y])
   checked++
 }
 for(const b of m.blocks)assert(b.left>=0&&b.left<b.right&&b.right<=m.width)
 for(const b of m.blocks.filter(b=>!b.ledge))
   assert(!m.blocks.some(c=>!c.ledge&&b!==c&&c.left<b.right&&c.right>b.left),m.name+' ground overlap')
 console.log(m.name,m.blocks.length,m.foes.length)
}
for(const area of ['street','roof','drain'])for(const alt of [false,true])inspect(buildArea(area,alt))
for(const m of worlds.flat())inspect(m)
inspect(theatre().map)
for(let i=5;i<=10;i++){
 const {map,route}=valley(false,i)
 const ground=[...route.flags,...({5:[...drafts,...cliffs],6:flowers,8:drums,9:columns,10:[...seals,...vents]}[i]??[])]
 inspect(map,[...route.items,...ground.map(x=>[x,276])])
}
for(const side of [1,2])inspect(castle(false,side))
console.log(checked,'supported points')
