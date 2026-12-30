module.exports=async({page,baseURL,outputDir})=>{
const fs=require('fs'),log=[]
page.on('pageerror',e=>log.push(e.message))
await page.setViewportSize({width:390,height:844})
await page.goto(baseURL)
const shot=async name=>{await page.waitForTimeout(350);await page.screenshot({path:outputDir+'/'+name+'.png'})}
const tap=async t=>page.getByRole('button',{name:t}).first().click({timeout:2200})
const run=async f=>log.push(await page.evaluate(f))
try{
await shot('start')
await tap(/Daily rewards/i);await tap(/Claim reward/i);await tap(/Okay/i);await tap(/Main menu/i)
await tap(/Shop/i);await shot('shop');await tap(/Resources/i);await tap(/120 G/);await tap(/Buy/i);await tap(/Okay/i)
await run(()=>[data.money,data.ore,data.login,valid(data)])
await page.reload()
await run(()=>[data.money,data.ore,data.login,valid(data)])
await tap(/War room/i);await tap(/Campaign/i);await shot('camp');await tap(/Defend/i)
await page.waitForSelector('#board')
await run(()=>{for(let i of [1,2,3]){shop(pads[i]);buy(i===2?0:1)}summon(200,235);send();return [gold,hp]})
await shot('battle')
await run(()=>{for(let i=0;i<16000&&running;i++){if(!live){for(let p of pads)if(p.l&&gold>=price(p)&&p.l<4){shop(p);buy(p.type)}send()}if(!fire&&mobs.length>=4)cast(0);step(1/60)}return [data.stage,data.stars[0],data.kills,valid(data)]})
await shot('victory')
await page.setViewportSize({width:320,height:568})
for(const name of ['roster','settings','market','records','collection','profile','daily','regions','historyPage','modeMenu','showTitle']){
await run(()=>showTitle())
await page.evaluate(n=>window[n](),name)
await shot(name)
}
await run(()=>{pickMode(2);trial=0;start();shop(pads[1]);buy(0);shop(pads[2]);buy(0);shop(pads[3]);let b=!running;resume();send();step(1/60);hp=0;step(1/60);return [b,closed,data.history.length]})
await shot('challenge')
await run(()=>{pickMode(3);start();shop(pads[1]);buy(1);send();step(1/60);return [bossWave,mobs[0].boss]})
await shot('boss')
await run(()=>{pickMode(1);start();wave=9;send();left=1;step(1/60);let elite=mobs[0].elite;wave=19;live=false;send();return [elite,bossWave]})
await run(()=>{let a=migrate({hero:4,cleared:6,xp:[1,2,3,4,300],skill:[0,0,0,0,2],kills:900,bosses:10,best:15,owned:7,skin:2,mute:true,fast:true,perfect:true},1);return [valid(a),a.stage,a.xp[4],a.towerMask,a.best]})
}catch(e){log.push(e.message);await shot('error')}
fs.writeFileSync(outputDir+'/log.json',JSON.stringify(log))
}
