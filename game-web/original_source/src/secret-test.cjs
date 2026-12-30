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
 await page.locator('.awardNav select').selectOption('19')
 await shot('last')
 await page.evaluate(()=>roster(29))
 await shot('locked')
 log.push(await page.evaluate(()=>{
 let old=structuredClone(defaults);old.stars=Array(50).fill(3);old.xp.length=old.skill.length=20;old.stage=old.wins=50;old.cleared=10;old.hero=2;old.kills=1300;old.bosses=50;old.heroMask=1048575;old.towerMask=131071;old.rush=5;old.claimed=17;old.awards[99]=1;old.xp[2]=8000;old.skill[2]=5;old.research.fill(3);old.lang='id'
 data=migrate(old,5)
 let v=[valid(data),data.awards[99],badges().length,data.stars.length,totalStars(),data.heroMask>>>20,product(0,29).allowed,product(1,29).allowed]
 roster(20);return v
 }))
 await shot('unlocked')
 await page.evaluate(()=>pickMode(0))
 await shot('stage51')
 await page.setViewportSize({width:320,height:568})
 await page.evaluate(()=>regions(2));await shot('regions')
 await click('selectMap(0,2)')
 await click('prepare()')
 await page.waitForSelector('#board')
 await shot('mobile')
 await page.evaluate(()=>pauseGame());await shot('pause');await page.evaluate(()=>resume())
 for(let [width,height] of [[820,1180],[1366,768],[390,844]]){
 await page.setViewportSize({width,height});await shot('view'+width)
 log.push(await page.evaluate(()=>[innerWidth,wideLayout,document.querySelector('[data-stage]').getBoundingClientRect().width,!!document.fullscreenElement,stage]))
 }
 await page.evaluate(()=>summon(250,240))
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
 for(let n=50;n<100;n++){
 if(n!==50)await page.evaluate(()=>{play();summon(250,240)})
 let r=await run()
 if(n%10===9||r[2]<=0)log.push(r)
 if(n===99||r[2]<=0)await shot('result')
 if(r[2]<=0)break
 }
 await page.reload()
 log.push(await page.evaluate(()=>[data.stage,data.heroMask>>>20,valid(data),totalStars()]))
 await page.evaluate(()=>roster(29))
 await shot('dragon')
 await page.setViewportSize({width:1366,height:768})
 await session.send('Emulation.setTouchEmulationEnabled',{enabled:false})
 await page.evaluate(()=>showTitle())
 await click('play()');await shot('desktop')
 log.push(await page.evaluate(()=>[wideLayout,screenChosen,document.fullscreenEnabled,!!document.fullscreenElement]))
}catch(e){log.push(String(e));await shot('error')}
fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
