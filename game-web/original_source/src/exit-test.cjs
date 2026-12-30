module.exports=async({page,baseURL,outputDir})=>{
 await page.goto(baseURL)
 await page.waitForSelector('#home .exit')
 await page.evaluate(()=>{window.ArcaneHost={exit(){window.calls=(window.calls||0)+1}}})
 await page.click('#home .exit')
 if(!await page.evaluate(()=>window.calls===1&&document.querySelector('#ui').dataset.screen==='title'&&!document.querySelector('#modal').childElementCount))throw Error('exit')
 await page.evaluate(()=>{delete window.ArcaneHost;window.close=()=>window.calls++})
 await page.click('#home .exit')
 if(!await page.evaluate(()=>window.calls===2&&document.body.classList.contains('royalMenu')))throw Error('fallback')
 await page.screenshot({path:outputDir+'/exit.png'})
}
