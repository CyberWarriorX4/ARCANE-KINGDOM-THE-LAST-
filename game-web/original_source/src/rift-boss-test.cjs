module.exports=async({page,baseURL,outputDir})=>{
 const fs=require('fs'),log=[],assert=require('assert')
 page.on('pageerror',e=>log.push(e.message))
 const shot=async n=>{await page.waitForTimeout(300);await page.screenshot({path:outputDir+'/'+n+'.png'})}
 const click=async fn=>page.locator('button[onclick="'+fn+'"]').first().click({timeout:3000})
 try{
 await page.setViewportSize({width:390,height:844})
 await page.goto(baseURL)
 await page.evaluate(()=>{language('id');showTitle()})
 await shot('title')
 await click('modeMenu()');await shot('room')
 let session=await page.context().newCDPSession(page)
 await session.send('Emulation.setTouchEmulationEnabled',{enabled:true})
 let btn=page.locator('button[onclick="riftMenu()"]'),box=await btn.boundingBox()
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+10,y:box.y+12}]})
 await page.waitForTimeout(60)
 assert(await btn.evaluate(b=>b.classList.contains('is-down')))
 await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
 assert(await btn.evaluate(b=>!b.classList.contains('is-down')))
 await click('riftMenu()')
 log.push(await page.evaluate(()=>{
 let old=structuredClone(defaults);old.xp.length=old.skill.length=10;old.research.length=old.highTier.length=7;old.hero=9;old.heroMask=1023;old.xp[9]=450;old.missions=15
 let next=migrate(old,3);return [valid(next),next.hero,next.xp[9],next.missions,classes.length,towers.length]
 }))
 for(let i=0;i<10;i++){
 if(i===1)await page.setViewportSize({width:320,height:568})
 if(i===2)await page.setViewportSize({width:1366,height:768})
 if(i===4)await page.setViewportSize({width:390,height:844})
 if(i)await page.evaluate(n=>riftMenu(n+4,n===9?1:n>=5?0:n%2),i)
 if(i===9)await shot('rift'+i)
 log.push(await page.evaluate(()=>Math.min(...Array.from(document.querySelectorAll('.panel button,.panel small'),b=>parseFloat(getComputedStyle(b).fontSize)))))
 await click('launchMission()')
 await page.waitForSelector('#board')
 await page.evaluate(()=>shop(pads[2]))
 if(i===0)await shot('shop')
 await click('buy('+(7+i)+')')
 await page.evaluate(()=>{for(let n of [1,3]){shop(pads[n]);buy(map>=5&&gold>=90?11:n===3?0:1)}send()})
 if(i===0){await shot('battle'+i);await page.evaluate(()=>pauseGame());await shot('pause'+i);await page.evaluate(()=>resume())}
 const advance=()=>page.evaluate(()=>{
 for(let j=0;j<16000&&running;j++){
 if(!live){for(let n of (map===9?[5,4,6]:[5,4,6,0,7])){let p=pads[n],t=map>=5?11:n===4?2:1;if(!p.l&&gold>=cost[t]){shop(p);buy(t)}}
 for(let n of (map===9?[1,5,3,4,6,2]:[1,3,5,2,4,6,0,7])){let p=pads[n];while(p.l&&p.l<4&&gold>=price(p)){shop(p);buy(p.type)}}send()}
 if(map>=5&&wave===4&&left===0){
 let m=mobs.find(o=>o.boss)
 if(m&&unit&&dist(unit,m)>2500)summon(m.x+8*m.face,m.y)
 for(let n of [5,1,3,6,4,2,7,0]){let p=pads[n];if(p.l&&p.l<4&&gold>=price(p)){shop(p);buy(p.type)}}
 }
 step(1/60)
 if(mobs.length>=(bossWave?1:4)&&!fire)cast(0)
 if(mobs.length>=(bossWave?1:3)&&!ice)cast(1)
 if(!unit&&respawn<=0)summon(250,240)
 if(mobs.some(m=>m.boss&&m.age>1&&!m.seen)){mobs.find(m=>m.boss).seen=true;draw();break}
 }
 return [hero,hp,wave,heroOpen(hero),towerOpen(hero-3),data.xp[hero],income,prizes,valid(data),running,bossId]
 })
 let r=await advance()
 if(r[9]){if(i===9)await shot('boss'+i);r=await advance()}
 log.push(r)
 if(i===0||i===9)await shot('result'+i)
 }
 await page.reload()
 log.push(await page.evaluate(()=>[data.missions,data.heroMask,data.towerMask,data.xp.length,data.money,data.gems]))
 await page.evaluate(()=>roster(19));await shot('heroes')
 await page.evaluate(()=>forge(16));await shot('forge')
 }catch(e){log.push(String(e));await shot('error')}
 fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
