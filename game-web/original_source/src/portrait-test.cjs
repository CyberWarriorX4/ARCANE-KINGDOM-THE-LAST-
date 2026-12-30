module.exports=async({page,baseURL,outputDir})=>{
 const log=[],errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.setViewportSize({width:393,height:852})
 await page.goto(baseURL)
 page.setDefaultTimeout(3500)
 const shot=async n=>{await page.waitForTimeout(480);await page.screenshot({path:outputDir+'/'+n+'.png'})}
 const pad=async(x,y)=>{let b=await page.locator('#board').boundingBox();await page.mouse.click(b.x+b.width*x/504,b.y+b.height*y/504)}
 try{
 await page.evaluate(()=>{language('id');showTitle()})
 await shot('title')
 await page.locator('[data-action=start]').click()
 await shot('before')
 await pad(155,155);await page.locator('.store button').nth(1).click()
 await pad(340,320);await page.locator('.store button').nth(0).click()
 await page.locator('#actions button').first().click();await pad(220,235)
 await page.locator('#advance button').click()
 for(let [width,height] of [[393,852],[320,568],[360,800],[430,932],[1366,768]]){
 await page.setViewportSize({width,height});await shot('w'+width)
 log.push(await page.evaluate(()=>[innerWidth,innerHeight,document.querySelector('#board').getBoundingClientRect().height,wave,pads[1].l,pads[6].l,!!unit,...[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&(b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2||b.getBoundingClientRect().bottom>innerHeight+1)).map(b=>b.innerText)]))
 }
 }catch(e){errors.push(e.message);await shot('error')}
 require('fs').writeFileSync(outputDir+'/log.json',JSON.stringify({log,errors}))
}
