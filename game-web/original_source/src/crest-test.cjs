module.exports=async({page,baseURL,outputDir})=>{
const ctx=await page.context().browser().newContext({hasTouch:true,viewport:{width:390,height:844}})
const p=await ctx.newPage()
await p.goto(baseURL,{waitUntil:'domcontentloaded'})
await p.waitForTimeout(200)
await p.screenshot({path:outputDir+'/intro.png'})
await p.waitForTimeout(1100)
for(let [width,height] of [[390,844],[320,568],[844,390],[1366,768]]){
await p.setViewportSize({width,height})
await p.waitForTimeout(300)
await p.screenshot({path:outputDir+'/'+width+'.png'})
console.log(width,await p.evaluate(()=>[document.querySelector('#logo img').naturalWidth,document.querySelector('#home').getBoundingClientRect().bottom,document.querySelector('#logo').getBoundingClientRect().bottom]))
}
await p.locator('[data-action=start]').tap()
await p.waitForSelector('#board')
await ctx.close()
}
