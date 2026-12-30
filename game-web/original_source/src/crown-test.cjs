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
 await click('records()')
 await shot('records')
 let session=await page.context().newCDPSession(page)
 await session.send('Emulation.setTouchEmulationEnabled',{enabled:true})
 let btn=page.locator('button[onclick="records(1)"]'),box=await btn.boundingBox()
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+10,y:box.y+12}]})
 await page.waitForTimeout(55)
 assert(await btn.evaluate(b=>b.classList.contains('is-down')))
 await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
 assert(await btn.evaluate(b=>!b.classList.contains('is-down')))
 await page.evaluate(()=>pickMode(0))
 await click('regions()')
 await click('regions(true)')
 await shot('locked')
 log.push(await page.evaluate(()=>{
 let old=structuredClone(defaults);delete old.awards;old.stars=Array(30).fill(3);old.stage=old.wins=30;old.cleared=10;old.hero=2;old.kills=1300;old.bosses=30;old.heroMask=1048575;old.towerMask=131071;old.rush=5;old.claimed=17;old.xp[2]=8000;old.skill[2]=5;old.research.fill(3);old.lang='id'
 data=migrate(old,4)
 let v=[valid(data),data.awards[0],data.awards[4],badges().length,data.stars.length,totalStars()]
 claimBadge(0);v.push(data.gems);claimBadge(-1);v.push(data.gems);claimBadge(-1);v.push(data.gems)
 pickMode(0)
 return v
 }))
 await shot('stage31')
 await page.setViewportSize({width:320,height:568})
 await page.evaluate(()=>regions(true));await shot('regions')
 await click('selectMap(0,true)')
 const run=async(stop=false)=>page.evaluate(stop=>{
 for(let j=0;j<23000&&running;j++){
 if(!live){
 let order=[2,5,1,3,4,6,0,7]
 for(let n of order){let p=pads[n],t=mode===3?11:n===2?15:n===1?6:11
 if(!p.l&&gold>=cost[t]){shop(p);buy(t)}}
 for(let n of [5,3,1,2,4,6,0,7]){let p=pads[n];while(p.l&&p.l<4&&gold>=price(p)){shop(p);buy(p.type)}}
 send()
 }
 step(1/60)
 if(mobs.length>=(mode===3?1:5)&&!fire)cast(0)
 if(mobs.length>=(mode===3?1:4)&&!ice)cast(1)
 if(!unit&&!respawn)summon(250,240)
 if(stop&&mobs.some(m=>m.boss&&m.age>2)){draw();break}
 }
 return [stage,mode,hp,wave,bossId,data.stage,data.rush,valid(data),running]
 },stop)
 for(let n=30;n<50;n++){
 await page.evaluate(()=>{play();summon(250,240)})
 if(n===30){await shot('play');await page.evaluate(()=>pauseGame());await shot('pause');await page.evaluate(()=>resume())}
 let r=await run(n===49)
 if(r[8]){await shot('crown');r=await run()}
 log.push(r)
 if(n===49||r[2]<=0)await shot('result')
 if(r[2]<=0)break
 }
 await page.setViewportSize({width:1366,height:768})
 await page.evaluate(()=>{pickMode(3);selectMap(0)})
 for(let i=1;i<=3;i++){
 await click('groupBoss('+i+')')
 await shot('group'+i)
 await page.evaluate(()=>start())
 let r=await run()
 log.push(r)
 if(r[2]<=0)break
 }
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>records(19));await shot('last')
 log.push(await page.evaluate(()=>{
 let saved=data
 data={...data,kills:6000,bosses:150,wins:100,trialWins:20,perfect:true,missions:16383,stage:50,rush:20,best:30,stars:Array(50).fill(3),awards:zero(100)}
 let count=badges().filter(Boolean).length;claimBadge(-1);let balance=data.gems;claimBadge(-1)
 let check=[count,data.awards.reduce((a,b)=>a+b),balance===data.gems,valid(data)]
 data=saved;commit();return check
 }))
 await page.waitForTimeout(450)
 await page.reload()
 log.push(await page.evaluate(()=>[data.stage,data.rush,data.awards.reduce((a,b)=>a+b),data.gems,data.xp[2],totalStars(),valid(data)]))
}catch(e){log.push(String(e));await shot('error')}
fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
