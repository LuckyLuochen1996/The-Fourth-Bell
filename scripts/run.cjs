const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process')
const base=path.resolve(__dirname,'..'),game=path.join(base,'design','v0530')
const name=process.argv[2],args=process.argv.slice(3),gold=require('./baseline.json')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
process.chdir(game)
delete process.env.NODE_PATH
delete process.env.EXPORT_ANDROID
delete process.env.FULL
const groups={quick:['checks/chain','checks/progression'],combat:['checks/chain','checks/ten','cooldown','checks/progression'],growth:['checks/progression','checks/campaign'],visuals:['poses','visual','checks/sheet','checks/landscape'],browser:['controls','growth','legacy'],audio:['recover'],endings:['simulation','ending'],performance:['checks/live'],crown:['checks/drivers','checks/crown']}
function run(a,env={}){
 const argv=['checks/patrol53.mjs','../../tests/expedition.mjs'].includes(a[0])?['-r',path.join(__dirname,'seed.cjs'),...a]:a
 const r=spawnSync(process.execPath,argv,{env:{...process.env,...env},encoding:'utf8',maxBuffer:24000000,timeout:600000})
 const log=((r.stdout||'')+(r.stderr||'')).replace(/data:text\/javascript;base64,[a-z0-9+/=]+/gi,'[test module]')
 const dir=path.join(base,'reports',name)
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(path.join(dir,path.basename(a[0])+'.log'),log)
 if(r.error||r.status!==0){console.error(log.slice(-1600));throw r.error||Error('FAIL '+a.join(' '))}
 console.log('PASS',...a,log.trim().split('\n').at(-1).slice(0,100))
}
function assets(){
 const art=fs.readFileSync('../../assets/art.template','utf8').replace(/"@png:([\w-]+)@"/g,(_,id)=>'"data:image/png;base64,'+fs.readFileSync('../../assets/'+id+'.png').toString('base64')+'"')
 if(sha(art)!==gold['art-assets.js'])throw Error('Unexpected art content. Check assets/ or use the original baseline.')
 fs.writeFileSync('../../art-assets.js',art)
 fs.copyFileSync('../../voices.js','voices.js')
}
function verify(){
 for(const [key,digest] of Object.entries(gold)){
  const file=key==='art-assets.js'?'../../'+key:key
  if(sha(fs.readFileSync(file))!==digest)throw Error('Baseline differs: '+file)
 }
 console.log('PASS baseline: runtime sources, art, offline HTML, 48 Android assets')
}
function build(){assets();run(['build.cjs'],{EXPORT_ANDROID:'1'});verify()}
function check(){run([require.resolve('typescript/bin/tsc'),'--noEmit'])}
function test(){
 console.log('Patrol and expedition seed:',process.env.BELL_SEED||20261216)
 const rows=require('./regression.json')
 if(rows.length!==50||new Set(rows.map(x=>x[0])).size!==50)throw Error('Incomplete manifest')
 const failed=[]
 const selected=args.length&&name==='test'?rows.filter(row=>args.includes(path.basename(row[0],'.mjs'))):rows
 if(name==='test'&&args.length&&selected.length!==args.length)throw Error('Unknown or duplicate test name')
 for(const row of selected)try{run(row)}catch(e){failed.push(row[0]);console.error(e.message)}
 if(failed.length)throw Error('Failed: '+failed.join(', '))
 console.log('PASS '+selected.length+'/'+selected.length)
}
if(name==='doctor'){
 console.log('Node',process.version,process.platform,process.arch)
 if(+process.versions.node.split('.')[0]<24)throw Error('Use Node 24')
 for(const dep of ['typescript','phaser','esbuild','sharp','playwright'])console.log(dep,require.resolve(dep))
 console.log('Browser:',require('./browser.cjs').channel||'playwright chromium')
}else if(name==='assets')assets()
else if(name==='build')build()
else if(name==='check')check()
else if(name==='test'){assets();test()}
else if(name==='verify'){check();build();test();for(const f of groups.combat)run([f+'.cjs'])}
else if(name==='routes'){
 if(!['gun','blade','mixed'].includes(args[0]))throw Error('npm run routes -- gun | blade | mixed')
 assets();run(['checks/campaign.cjs'],{FULL:args[0]})
 const end=fs.readFileSync(path.join(base,'reports/routes/campaign.cjs.log'),'utf8').trim().split('\n').at(-1)
 if(!end.startsWith('END '+args[0]+' 10 '))throw Error('Incomplete route: '+end+'; check reports/routes. For blade see npm run crown.')
}else if(name==='mobile'){build();run(['checks/mobile59.cjs','android/app/src/main/assets'])}
else if(name==='android'){build();require('./android.cjs')}
else if(name==='serve'){
 build()
 const srv=require('http').createServer((q,res)=>{
  if(!['/','/Fourth.html'].includes(q.url)){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  fs.createReadStream('Fourth.html').pipe(res)
 })
 srv.listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/  Ctrl+C to stop'))
}else if(Object.hasOwn(groups,name)){
 if(['performance','browser'].includes(name))build();else assets()
 for(const f of groups[name])run([f+'.cjs'])
 if(name==='growth'){
 const lines=fs.readFileSync(path.join(base,'reports/growth/campaign.cjs.log'),'utf8')
 for(const route of ['blade','gun','mixed'])if(!lines.includes('END '+route+' 4 '))throw Error('Incomplete: '+route)
 }
}else throw Error('Unknown check')
