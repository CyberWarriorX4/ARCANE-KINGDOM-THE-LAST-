module.exports=async({page,baseURL,outputDir})=>{
const fs=require('fs'),assert=require('assert'),log=[]
page.on('pageerror',e=>log.push('ERROR '+e.message))
const shot=async n=>{await page.waitForTimeout(330);await page.screenshot({path:outputDir+'/'+n+'.png'})}
page.setDefaultTimeout(3000)
try{
 const session=await page.context().newCDPSession(page)
 await session.send('Emulation.setTouchEmulationEnabled',{enabled:true})
 const touch=async(x,y,type='touchEnd')=>{
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
  await page.waitForTimeout(60)
  if(type==='touchCancel')assert(await page.evaluate(()=>!!document.querySelector('.is-down')))
  await session.send('Input.dispatchTouchEvent',{type,touchPoints:[]})
  await page.waitForTimeout(140)
  if(type==='touchCancel')assert(await page.evaluate(()=>!document.querySelector('.is-down')))
 }
 const tap=async (s,t)=>{let b=await page.locator(s).first().boundingBox();assert(b,s);await touch(b.x+b.width/2,b.y+b.height/2,t)}
 const pad=async n=>{let [x,y]=await page.evaluate(n=>{let r=cv.getBoundingClientRect();return [r.x+pads[n].x*r.width/504,r.y+pads[n].y*r.height/504]},n);await touch(x,y)}
 const view=async(width,height,name)=>{
  await page.setViewportSize({width,height})
  await shot(name)
  const info=await page.evaluate(()=>{
   let stageRect=document.querySelector('[data-stage]').getBoundingClientRect()
   let controls=[...document.querySelectorAll('#home button,#mapname button,#tray button,.sound-toggle')].filter(b=>b.offsetWidth)
   let bad=controls.filter(b=>{let r=b.getBoundingClientRect();return r.x<0||r.y<0||r.right>innerWidth+1||r.bottom>innerHeight+1||b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2||parseFloat(getComputedStyle(b).fontSize)<16}).map(b=>b.innerText)
   return [innerWidth,innerHeight,phoneWide,stageRect.width,stageRect.height,wave,pads?.[1]?.l,pads?.[6]?.l,!!unit,bad]
  })
  log.push(info)
  assert(Math.abs(info[3]-width)<1&&Math.abs(info[4]-height)<1&&!info[9].length)
 }
 await page.setViewportSize({width:390,height:844});await page.goto(baseURL)
 await page.evaluate(()=>{language('id');showTitle()})
 await view(390,844,'title')
 await view(568,320,'titleSmall')
 await view(844,390,'titleWide')
 await tap('[data-action=start]','touchCancel')
 await tap('[data-action=start]')
 await view(844,390,'play')
 await pad(1)
 await shot('shop')
 await tap('.store button:nth-child(2)')
 await tap('#actions button')
 await pad(5)
 await tap('#advance button')
 await view(390,844,'portrait')
 await pad(6)
 await view(568,320,'rotateShop')
 await tap('.store button')
 await view(568,320,'battleSmall')
 await tap('button[onclick="pauseGame()"]')
 await shot('pause')
 await view(320,568,'short')
 await tap('button[onclick="resume()"]')
 await view(844,390,'battle')
 assert(await page.evaluate(()=>running&&wave===1&&unit&&pads[1].l===1&&pads[6].l===1))
 await page.evaluate(()=>{for(let n=0;n<18000&&running;n++){if(!live)send();step(1/60)}})
 await shot('result')
 log.push(await page.evaluate(()=>[ui.dataset.screen,hp,wave]))
}catch(e){log.push(String(e));await shot('error')}
fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
