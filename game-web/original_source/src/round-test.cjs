module.exports=async({page,baseURL,outputDir})=>{
 const fs=require('fs'),assert=require('assert'),results=[]
 const save=()=>fs.writeFileSync(outputDir+'/result.json',JSON.stringify(results))
 await page.setViewportSize({width:390,height:844})
 await page.goto(baseURL)
 const button=name=>page.getByRole('button',{name}).first()
 const tap=async name=>button(name).click({timeout:4000})
 async function pad(x,y){let b=await page.locator('#board').boundingBox();await page.mouse.click(b.x+b.width*x/504,b.y+b.height*y/504)}
 async function result(victory){
 await page.waitForSelector('[data-screen=result] #standings',{timeout:18000})
 await page.waitForTimeout(450)
 const r=await page.evaluate(()=>({title:ui.querySelector('h2').innerText,summary:ui.innerText,wave,hp,dead,events:window.ends.slice(),active:running}))
 results.push(r);save()
 await page.screenshot({path:outputDir+(victory?'/won.png':'/lost.png')})
 assert.equal(r.title,victory?'Victory':'Defeat')
 assert.equal(r.events.length,results.length)
 assert.equal(r.events.at(-1).won,victory)
 assert.equal(r.events.at(-1).score,10*r.dead+(victory?500:0))
 assert.equal(r.hp>0,victory)
 assert(!r.active)
 }
 await page.evaluate(()=>{window.ends=[];const original=Mable.round.end;Mable.round.end=function(a){ends.push({score:a.score,won:a.won});return original.call(this,a)}})
 await tap(/^PLAY$/i);await tap(/1×/)
 for(const [x,n] of [[155,/Mage/],[240,/Archer/],[327,/Mage/]]){await pad(x,155);await tap(n)}
 await tap(/^Summon$/);await pad(200,235)
 await tap(/Start wave/)
 for(let w=2;w<=4;w++){
 await button(/Next wave/).waitFor({timeout:18000})
 for(const x of [155,240,327]){
 await pad(x,155)
 const u=button(/Upgrade/)
 if(await u.isEnabled())await u.click();else await tap(/^Back$/)
 }
 await tap(/Next wave/)
 }
 await result(true)
 await page.setViewportSize({width:320,height:568})
 await tap(/Play again/)
 await page.waitForSelector('#board')
 await tap(/1×/)
 await pad(70,155);await tap(/Archer/)
 await tap(/Start wave/);await pad(70,155);await tap(/Sell/)
 await button(/Next wave/).waitFor({state:'visible',timeout:20000})
 await pad(70,155);await tap(/Archer/);await tap(/Next wave/)
 await result(false)
}
