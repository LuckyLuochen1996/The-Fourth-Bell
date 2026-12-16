const fs=require('fs'),es=require('esbuild')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
;(async()=>{
const images=[]
for(const name of [...Array.from({length:10},(_,i)=>'camp-'+String(i+1).padStart(2,'0')),'attack','life','crit','forge','rail','dawn']){
 const cache=name+'.png.webp'
 if(!fs.existsSync(cache))throw Error('Missing '+cache)
 images.push('data:image/webp;base64,'+fs.readFileSync(cache).toString('base64'))
}
const js=es.buildSync({entryPoints:['src/main.ts'],bundle:true,minify:true,target:'es2020',write:false}).outputFiles[0].text
if(js.includes('无敌 · 开')||js.includes('#jumpGo'))throw Error('test picker still in bundle')
const sandbox=`const prefix=location.hash==='#collection'?'fourth050.sample.':'fourth050.';
const isolate=name=>({getItem:k=>window[name].getItem(prefix+k),setItem:(k,v)=>window[name].setItem(prefix+k,v),removeItem:k=>window[name].removeItem(prefix+k)})
const localStorage=isolate('localStorage'),sessionStorage=isolate('sessionStorage'),scenery=${JSON.stringify(images)};`
let html=read('index.html').replace(/<div id="trial"[^\n]+?<\/div>/,'').replaceAll('0.50.1','0.59.0').replace('巡卫手札','夜班档案')
.replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+['style','camp','forge','extra','touch'].map(f=>read(f+'.css')).join('\n')+'</style>')
for(const name of ['art-assets','voices','game']){
 const body=name==='game'?'(()=>{'+sandbox+js+'})();':read('../../'+name+'.js')
 html=html.replace('<script src="'+name+'.js"></script>',()=>'<script>'+body.replace(/<\/script/gi,'<\\/script')+'</script>')
}
fs.writeFileSync('Fourth.html',html)
if(!process.env.EXPORT_ANDROID)return
const folder='android/app/src/main/assets/'
fs.mkdirSync(folder,{recursive:true})
const files=images.map((data,i)=>{
 const name='camp'+i+'.webp'
 fs.writeFileSync(folder+name,Buffer.from(data.split(',')[1],'base64'));return name
})
const split=sandbox.replace(JSON.stringify(images),JSON.stringify(files))
fs.writeFileSync(folder+'game.js','(()=>{'+split+js+'})();')
const mobile=read('index.html').replace(/<div id="trial"[^\n]+?<\/div>/,'').replaceAll('0.50.1','0.59.0').replace('巡卫手札','夜班档案').replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+['style','camp','forge','extra','touch'].map(f=>read(f+'.css')).join('\n')+'#fullscreen{display:none!important}</style>')
fs.writeFileSync(folder+'index.html',mobile)
const sheets=read('../../art-assets.js').replace(/"([a-zA-Z0-9_-]+)":"data:image\/png;base64,([^"]+)"/g,(_,id,data)=>{
 fs.writeFileSync(folder+id+'.png',Buffer.from(data,'base64'));return JSON.stringify(id)+':'+JSON.stringify(id+'.png')
})
fs.writeFileSync(folder+'art-assets.js',sheets)
fs.copyFileSync('../../voices.js',folder+'voices.js')

})()
