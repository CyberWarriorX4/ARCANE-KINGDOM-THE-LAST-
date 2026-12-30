module.exports=async({page,baseURL,outputDir})=>{
 const fs=require('fs'),log=[],assert=require('assert')
 page.on('pageerror',e=>log.push(e.message))
 const shot=async n=>{await page.waitForTimeout(350);await page.screenshot({path:outputDir+'/'+n+'.png'})}
 try{
 await page.setViewportSize({width:390,height:844});await page.goto(baseURL)
 await page.evaluate(()=>{language('id');showTitle()});await shot('title')
 log.push(await page.evaluate(async()=>{
 const dict=portableLanguages(),counts={}
 const canvas=document.createElement('canvas');canvas.width=canvas.height=180
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 let missing=[],blank=[],staticKeys=[]
 for(let code of dict.locales){
 dict.setLocale(code)
 counts[code]=Object.values(lex).filter(k=>dict.t(k)===k).length
 }
 dict.setLocale('id')
 let original=frameInfo
 const keys=Object.keys(sprites)
 try{
 frameInfo=k=>original(k,undefined)
 for(let key of keys){
 let im=pic(sprites[key])
 try{await im.decode()}catch{missing.push(key);continue}
 let image=''
 let changed=false
 for(let t of [0,.17,.34,.49]){
 ctx.clearRect(0,0,180,180);actor(ctx,key,90,160,110,1,t,key.endsWith('strike'))
 let px=ctx.getImageData(0,0,180,180).data
 if(!px.some((v,i)=>i%4===3&&v>0))blank.push(key)
 let next=canvas.toDataURL()
 if(image&&image!==next)changed=true
 image=next
 }
 if(!changed)staticKeys.push(key)
 }
 }finally{frameInfo=original}
 for(let [i,u] of fortUrls.entries()){
 try{let a=pic(u);await a.decode();if(!a.naturalWidth)missing.push(i)}catch{missing.push(i)}
 }
 return [keys.length,fortUrls.length,missing,blank,staticKeys,counts,dict.t(lex.Knight)]
 }))
 await page.evaluate(()=>roster(0));await shot('knight')
 await page.evaluate(()=>settings());await shot('language')
 await page.setViewportSize({width:1366,height:768})
 await page.evaluate(()=>{play();summon(235,235);shop(pads[1]);buy(0);send()})
 await page.waitForTimeout(1600);await shot('battle')
 await page.evaluate(()=>pauseGame());await shot('pause')
 await page.evaluate(()=>{resume();for(let i=0;i<19000&&running;i++){if(!live)send();step(1/60)}});await shot('result')
 await page.reload();log.push(await page.evaluate(()=>[data.lang,L('Knight'),data.kills]))
 }catch(e){log.push(String(e));await shot('error')}
 fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
