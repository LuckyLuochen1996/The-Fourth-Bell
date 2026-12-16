const fs=require('fs')
const run=fs.readFileSync('build.cjs','utf8').replace("entryPoints:['src/main.ts']",`stdin:{contents:read('src/main.ts')+';window.finishTest=mask=>{prepareChapter(10);if(mask===3)revisitId=10;game.invincible=true;game.playValley(true,false,game.passEntry(false,10),10);game.valley.relics=mask;game.enemies=[];refresh()}',loader:'ts',resolveDir:__dirname+'/src'}`).replace("'Fourth.html'","'simulation.html'")
eval(run)
