module.exports=async({page,baseURL,outputDir})=>{
const fs=require('fs'),out=[]
page.on('pageerror',e=>out.push(e.message))
await page.goto(baseURL)
const click=t=>page.getByRole('button',{name:t}).first().click({timeout:3000})
const shot=async n=>page.screenshot({path:outputDir+'/'+n+'.png'})
try{
for(let width of [390,320]){
await page.setViewportSize({width,height:width===390?844:568})
await page.waitForTimeout(350)
await shot('title'+width)
await click(/^PLAY$/)
let pad=async(x,y)=>{let b=await page.locator('#board').boundingBox();await page.mouse.click(b.x+b.width*x/504,b.y+b.height*y/504)}
await pad(240,155);await click(/Mage/)
await pad(155,155);await click(/Archer/)
await pad(327,155);await click(/Mage/)
await click(/Summon/);await pad(240,235);await click(/Start wave/)
await page.waitForTimeout(1500);await shot('wave'+width)
await click(/Pause/);await shot('pause'+width);await click(/Resume/)
await page.evaluate(()=>{for(let j=0;j<4;j++){if(!live)send();for(let i=0;i<3800&&live&&running;i++)step(1/60);if(!running)break}})
await shot('result'+width)
out.push(await page.evaluate(()=>[wave,hp,data.kills,data.cleared,ui.dataset.screen]))
await page.reload();await page.waitForTimeout(400)
out.push(await page.evaluate(()=>[data.kills,data.cleared]))
}
}catch(e){out.push(e.message);await shot('error')}
fs.writeFileSync(outputDir+'/result.json',JSON.stringify(out))
}
