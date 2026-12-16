const fs=require('node:fs')
const channel=process.env.BELL_BROWSER
module.exports=channel==='chromium'?{}:channel?{channel}:process.platform==='win32'&&['ProgramFiles(x86)','ProgramFiles','LOCALAPPDATA'].some(k=>process.env[k]&&fs.existsSync(process.env[k]+'/Microsoft/Edge/Application/msedge.exe'))?{channel:'msedge'}:{}
