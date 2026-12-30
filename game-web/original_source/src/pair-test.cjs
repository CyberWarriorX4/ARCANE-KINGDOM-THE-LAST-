module.exports=async({page,baseURL,outputDir})=>{
const fs=require('fs'),log=[],assert=require('assert')
page.on('pageerror',e=>log.push(e.message))
const shot=async n=>{await page.waitForTimeout(250);await page.screenshot({path:outputDir+'/'+n+'.png'})}
const click=async fn=>page.locator('button[onclick="'+fn+'"]').first().click({timeout:3000})
try{
 await page.setViewportSize({width:390,height:844})
 await page.goto(baseURL)
 await page.evaluate(()=>{language('id');showTitle()})
 await shot('title')
 await click('profile()')
 await shot('profile')
 let session=await page.context().newCDPSession(page)
 await session.send('Emulation.setTouchEmulationEnabled',{enabled:true})
 let btn=page.locator('button[onclick="rewards()"]'),box=await btn.boundingBox()
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+10,y:box.y+12}]})
 await page.waitForTimeout(55)
 assert(await btn.evaluate(b=>b.classList.contains('is-down')))
 await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
 assert(await btn.evaluate(b=>!b.classList.contains('is-down')))
 await click('rewards()')
 await shot('first')
 await page.setViewportSize({width:320,height:568})
 await click('rewards(9)');await shot('last')
 await click('forge(26)');await shot('forge')
 log.push(await page.evaluate(()=>{
 let old=structuredClone(defaults);old.research.length=old.highTier.length=17;old.heroMask|=secretMask(40);old.playerXP=8100;old.hero=23;old.stage=40;old.cleared=10;old.skill[23]=4
 let x=migrate(old,6)
 return [valid(x),x.heroMask>>>20,x.towerMask>>>17,x.skill[23],x.stage,desc.length,new Set(desc).size]
 }))
 for(let n=1;n<=10;n++){
 let res=await page.evaluate(n=>{
 data.playerXP=100*(10*n-1)**2-1
 let before=[pl(),heroOpen(n+19),towerOpen(n+16),product(0,n+19).allowed,product(2,n+16).allowed]
 stage=map=mode=0;start();summon(230,235)
 for(let j=0;j<15000&&running;j++){
 if(!live){for(let x of [1,2,3,5,4,6,7,0]){let p=pads[x],t=x===3?0:1;if(!p.l&&gold>=cost[t]){shop(p);buy(t)}}
 for(let x of [1,2,5,3]){let p=pads[x];while(p.l&&p.l<4&&gold>=price(p)){shop(p);buy(p.type)}}send()}
 step(1/60)
 if(mobs.length>=3&&!fire)cast(0)
 if(mobs.length>=2&&!ice)cast(1)
 }
 return [before,pl(),heroOpen(n+19),towerOpen(n+16),valid(data),wave,hp]
 },n)
 log.push(res)
 if(n===1||n===10)await shot('reward'+n)
 }
 await page.reload()
 log.push(await page.evaluate(()=>[pl(),data.heroMask>>>20,data.towerMask>>>17,valid(data)]))
 await page.setViewportSize({width:1366,height:768})
 await page.evaluate(()=>rewards(9));await shot('rewards')
 for(let n of [2,17,18,19,20,21,22,23,24,25,26]){
 log.push(await page.evaluate(n=>{
 data.hero=n===2?0:n+3;mode=map=stage=0;start()
 summon(220,235);summon(360,235)
 shop(pads[1]);buy(n);send()
 for(let j=0;j<600;j++){step(1/60);if(pads[1].shots>=3&&time-pads[1].fired>.08)break}
 draw()
 return [n,pads[1].shots,hero,valid(data),unit?.dash]
 },n))
 if(n===2||n===26)await shot('battle'+n)
 }
 await page.evaluate(()=>pauseGame());await shot('pause')
}catch(e){log.push(String(e));await shot('error')}
fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
