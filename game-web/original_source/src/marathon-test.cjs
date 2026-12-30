module.exports=async({page,baseURL,outputDir})=>{
const fs=require('fs'),log=[],assert=require('assert')
page.on('pageerror',e=>log.push(e.message))
const shot=async n=>{await page.waitForTimeout(250);await page.screenshot({path:outputDir+'/'+n+'.png'})}
const click=async fn=>page.locator('button:enabled[onclick="'+fn+'"]').first().click({timeout:3000})
try{
 await page.setViewportSize({width:390,height:844})
 await page.goto(baseURL)
 await page.evaluate(()=>{language('id');showTitle()})
 await shot('title')
 await click('profile()')
 await shot('profile')
 let session=await page.context().newCDPSession(page)
 await session.send('Emulation.setTouchEmulationEnabled',{enabled:true})
 let btn=page.locator('button:enabled[onclick="rewards()"]'),box=await btn.boundingBox()
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+10,y:box.y+12}]})
 await page.waitForTimeout(55)
 assert(await btn.evaluate(b=>b.classList.contains('is-down')))
 await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
 assert(await btn.evaluate(b=>!b.classList.contains('is-down')))
 log.push(await page.evaluate(()=>{
 let old=structuredClone(defaults);delete old.streak;old.awards.length=100;old.awards[99]=1;old.playerXP=1225;old.heroMask|=1<<20;old.xp[20]=175;old.skill[20]=2;old.hero=20;old.stage=10;old.cleared=3;old.rush=3;old.lang='id'
 data=migrate(old,7)
 let check=[valid(data),pl(),heroOpen(20),data.hero,data.xp[20],data.skill[20],data.rush,data.awards[99],badges().length]
 let later=grantPairs({...data,playerXP:8100})
 roster(20)
 return [...check,!!(later.heroMask&1<<20),!!(later.towerMask&1<<17),later.xp[20]]
 }))
 await shot('locked')
 await page.evaluate(()=>pickMode(3));await shot('group')
 await page.setViewportSize({width:320,height:568})
 await shot('short')
 await click('toggleRush()')
 await shot('challenge')
 await page.evaluate(()=>{data.towerMask|=1<<11;data.research[11]=3;data.hero=2;data.xp[2]=10000;data.skill[2]=5;map=0})
 await click('prepare()');await page.waitForSelector('#board')
 await page.evaluate(()=>{summon(250,240);shop(pads[2]);buy(11)})
 await shot('play')
 await page.evaluate(()=>pauseGame());await shot('pause');await page.evaluate(()=>resume())
 const run=async stop=>page.evaluate(stop=>{
 for(let j=0;j<145000&&running;j++){
 if(!live){
 for(let n of [2,1,3,5,4,6,0,7]){let p=pads[n];if(!p.l&&gold>=90){shop(p);buy(11)}}
 for(let n of [2,1,3,5,4,6,0,7]){let p=pads[n];while(p.l&&p.l<4&&gold>=price(p)){shop(p);buy(p.type)}}
 send()
 }
 step(1/60)
 if(!unit&&!respawn)summon(250,240)
 if(mobs.length&&!fire)cast(0)
 if(mobs.length&&!ice)cast(1)
 if(stop&&wave===50&&mobs.some(m=>m.age>2)){draw();break}
 }
 return [limit,wave,hp,data.rush,data.streak,valid(data),badges().slice(100),running]
 },stop)
 log.push(await run(true))
 await shot('boss')
 log.push(await run(false))
 await shot('result')
 await page.setViewportSize({width:1366,height:768})
 await page.evaluate(()=>groupBoss(9));await shot('desktop')
 await page.evaluate(()=>records(21));await shot('badges')
 log.push(await page.evaluate(()=>{let n=data.gems;claimBadge(109);claimBadge(109);return [data.gems-n,data.awards[109]]}))
 await page.waitForTimeout(400);await page.reload()
 log.push(await page.evaluate(()=>[data.rush,data.streak,data.awards[109],data.xp[20],valid(data)]))
}catch(e){log.push(String(e));await shot('error')}
fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
