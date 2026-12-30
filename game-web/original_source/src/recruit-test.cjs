module.exports=async({page,baseURL,outputDir})=>{
const fs=require('fs'),log=[],assert=require('assert')
page.on('pageerror',e=>log.push(e.message))
const shot=async n=>{await page.waitForTimeout(420);await page.screenshot({path:outputDir+'/'+n+'.png'})}
const click=async selector=>page.locator(selector).first().click({timeout:4000})
await page.setViewportSize({width:393,height:852})
await page.goto(baseURL)
try{
await page.evaluate(()=>{language('id');showTitle()})
await click('#home .grid button')
await click('.heroList button:nth-child(7)')
await shot('list')
await click('button[onclick="missionMenu(0)"]')
await shot('mission')
for(let i=0;i<4;i++){
if(i===1)await page.setViewportSize({width:320,height:568})
if(i===2)await page.setViewportSize({width:1366,height:768})
if(i===3)await page.setViewportSize({width:390,height:844})
if(i)await page.evaluate(n=>missionMenu(n),i)
await shot('mission'+i)
await click('button[onclick="launchMission()"]')
await page.waitForSelector('#board')
await page.evaluate(()=>{for(let n of [2,1,3]){shop(pads[n]);buy(n===3?0:1)}send()})
await shot('play'+i)
let r=await page.evaluate(()=>{
for(let j=0;j<13000&&running;j++){
if(!live){for(let n of [5,4,6,0,7]){let p=pads[n],t=[0,1,1,0,1,0,1,0][n];if(!p.l&&gold>=cost[t]){shop(p);buy(t)}}
for(let n of [2,1,3,5,4,6,0,7]){let p=pads[n];while(p.l&&p.l<4&&gold>=price(p)){shop(p);buy(p.type)}}send()}
step(1/60)
if(mobs.length>=(bossWave?1:4)&&!fire)cast(0)
if(mobs.length>=(bossWave?1:3)&&!ice)cast(1)
}
return [hero,hp,wave,heroOpen(hero),data.missions,data.xp[hero],income,prizes,valid(data)]
})
log.push(r)
await shot('result'+i)
assert(r[3]&&r[8]&&r[0]===i+6)
}
await page.reload()
let saved=await page.evaluate(()=>[data.missions,data.heroMask,data.xp.length,data.money,data.gems])
log.push(saved)
assert.equal(saved[0],15)
await page.evaluate(()=>roster(9))
await click('button[onclick="improve()"]')
await click('button[onclick="chooseHero()"]')
await click('[data-action=start]')
log.push(await page.evaluate(()=>[hero,data.skill[9],map,mode]))
}catch(e){log.push(e.message);await shot('error')}
fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
