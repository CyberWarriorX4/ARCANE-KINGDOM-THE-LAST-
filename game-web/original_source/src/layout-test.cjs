module.exports=async({page,baseURL,outputDir})=>{
const fs=require('fs'),log=[]
page.on('pageerror',e=>log.push(e.message))
const shot=async n=>{await page.waitForTimeout(350);await page.screenshot({path:outputDir+'/'+n+'.png'});log.push(await page.evaluate(()=>[innerWidth,innerHeight,document.querySelector('#board')?.getBoundingClientRect().width,...[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&(b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2||b.getBoundingClientRect().bottom>innerHeight+1)).map(b=>b.innerText)]))}
const pad=async(x,y)=>{let b=await page.locator('#board').boundingBox();await page.mouse.click(b.x+b.width*x/504,b.y+b.height*y/504)}
try{
page.setDefaultTimeout(3000)
await page.setViewportSize({width:1366,height:768});await page.goto(baseURL)
await page.evaluate(()=>{language('id');showTitle()})
await shot('judul')
await page.locator('[data-action=start]').click()
await page.locator('#armory button').nth(1).click();await pad(155,155)
await page.keyboard.press('1');await pad(240,155)
await page.keyboard.press('2');await pad(327,155)
await page.keyboard.press('q');await pad(200,235)
await page.keyboard.press('Space')
await page.waitForTimeout(1550)
await shot('pc')
log.push(await page.evaluate(()=>[wave,pads.map(p=>p.l),!!unit,live,gold]))
await page.keyboard.press('Escape');await shot('pause');await page.keyboard.press('Escape')
await page.keyboard.press('w');await page.keyboard.press('e')
log.push(await page.evaluate(()=>[fire,ice]))
for(let [width,height] of [[390,844],[320,568],[1024,768],[1920,1080]]){await page.setViewportSize({width,height});await shot('layout'+width)}
await pad(240,155);await shot('tower')
}catch(e){log.push(e.message);await shot('error')}
fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
