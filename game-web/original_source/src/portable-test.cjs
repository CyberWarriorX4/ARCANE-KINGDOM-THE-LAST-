module.exports=async({page,baseURL,outputDir})=>{
const fs=require('fs'),log=[],assert=require('assert')
page.on('pageerror',e=>log.push('ERROR '+e.message))
const shot=async n=>{await page.waitForTimeout(250);await page.screenshot({path:outputDir+'/'+n+'.png'})}
try{
 await page.setViewportSize({width:390,height:844})
 await page.goto(baseURL)
 await shot('title')
 log.push(await page.evaluate(()=>{
  const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
  let temp=structuredClone(data)
  const opt={schemaVersion:8,validate:valid,migrate,capture:()=>temp,restore:d=>temp=d}
  let s=localProgress(opt,storage);temp.money=725;s.commit();temp.money=845;s.commit()
  temp=null;localProgress(opt,storage)
  let balance=temp.money
  storage.setItem('arcane:local:v1','bad')
  temp=null;localProgress(opt,storage)
  return [balance,temp.money,valid(temp)]
 }))
 await page.evaluate(()=>{padControl(1);padControl(32768);padControl(1);padControl(8192);padControl(1)})
 await shot('battle')
 log.push(await page.evaluate(()=>{padControl(4);padControl(1);padControl(32);return [running,!!unit,pads[1].l,wave]}))
 await page.evaluate(()=>window.arcanePause());await shot('pause')
 await page.evaluate(()=>window.arcaneBack())
 await page.setViewportSize({width:320,height:568})
 await shot('small')
 await page.setViewportSize({width:1366,height:768})
 await shot('desktop')
 log.push(await page.evaluate(()=>{
 for(let n=0;n<18000&&running;n++){
 if(!live)send()
 step(1/60)
 }
 return [ui.dataset.screen,dead,hp,data.xp[0],data.kills]
 }))
 await shot('result')
 await page.reload()
 log.push(await page.evaluate(()=>[data.xp[0],data.kills,valid(data)]))
}catch(e){log.push(String(e));await shot('error')}
fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
