module.exports=async({page,baseURL,outputDir})=>{
 const log=[],fs=require('fs')
 page.on('pageerror',e=>log.push(e.message))
 await page.setViewportSize({width:1366,height:768})
 await page.goto(baseURL)
 await page.locator('[data-action=start]').click()
 await page.waitForTimeout(400)
 log.push(await page.evaluate(()=>[wideLayout,lastInput,screenChosen,!!document.fullscreenElement,document.fullscreenEnabled]))
 await page.screenshot({path:outputDir+'/pc.png'})
 await page.evaluate(async()=>{if(document.fullscreenElement)await document.exitFullscreen()})
 for(let i=20;i<30;i++){
 log.push(await page.evaluate(i=>{
 data.stage=100;data.cleared=10;data.heroMask|=secretMask(100);data.stars.fill(3)
 roster(i);chooseHero();pickMode(0);selectMap(0);stage=0;start();summon(140,76);shop(pads[5]);buy(0);send()
 for(let n=0;n<600&&running;n++)step(1/60)
 draw();return [hero,unit?.shots,dead,valid(data)]
 },i))
 if(i===29)await page.screenshot({path:outputDir+'/hero.png'})
 }
 fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
