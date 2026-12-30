const {app,BrowserWindow,session,protocol}=require('electron')
const fs=require('node:fs'),path=require('node:path')
const entry='kingdom://local/index.html'
protocol.registerSchemesAsPrivileged([{scheme:'kingdom',privileges:{standard:true,secure:true,supportFetchAPI:true}}])
let win
function openGame(){
 win=new BrowserWindow({icon:path.join(__dirname,'icon.png'),title:'Arcane Kingdom',width:1366,height:768,minWidth:640,minHeight:480,autoHideMenuBar:true,backgroundColor:'#090a20',webPreferences:{sandbox:true,nodeIntegration:false,contextIsolation:true,webSecurity:true}})
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 win.webContents.on('will-navigate',e=>e.preventDefault())
 win.on('blur',()=>{if(!win.isDestroyed())win.webContents.executeJavaScript('window.arcanePause?.()').catch(()=>{})})
 win.loadURL(entry)
}
app.whenReady().then(()=>{
 const html=fs.readFileSync(path.join(__dirname,'web','index.html'))
 session.defaultSession.setPermissionRequestHandler((contents,name,respond)=>respond(name==='fullscreen'&&contents.getURL()===entry))
 session.defaultSession.webRequest.onBeforeRequest({urls:['https://*/*','http://*/*','ws://*/*','wss://*/*']},(_,cb)=>cb({cancel:true}))
 protocol.handle('kingdom',req=>req.url===entry?new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}):new Response(null,{status:404}))
 openGame()
 app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)openGame()})
})
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()})
