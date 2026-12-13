import {createRequire} from 'node:module'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
const {chromium}=require('playwright')
process.env.PORT='0'
const {server}=await import('../server.mjs')
if(!server.listening)await once(server,'listening')
let browser
try{
 browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
 const p=await browser.newPage({viewport:{width:1400,height:960}})
 p.setDefaultTimeout(3000)
 const errors=[]
 p.on('pageerror',err=>{errors.push(err.message);console.error(err)})
 p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
 await p.goto(process.env.OFFLINE?new URL('../dist/index.html',import.meta.url).href:'http://127.0.0.1:'+server.address().port)
 await p.waitForSelector('#overall')
 await p.evaluate(()=>document.fonts.ready)
 const snap=async name=>{if(process.env.SNAP)await p.screenshot({path:'tests/'+name+'.png'})}
 await snap('desktop')
 assert.match(await p.innerText('#overall'),/NaCl/)
 const click=action=>p.locator('[data-do="'+action+'"]').first().click()
 for(const k of ['stoich','thermo','learn','redox','visual','overview'])await click('tab:'+k)
 await click('tab:thermo')
 await p.locator('a[href="SOURCES.md"]').click()
 await p.waitForSelector('#dialog a')
 assert.ok(await p.locator('#dialog a').count()>=15)
 await click('close')
 await click('predict')
 await click('examples');await click('load:1')
 await click('edit:0');await p.fill('#formula','H2SO4');await p.locator('#editForm .primary').click()
 await click('remove:1')
 await click('add')
 await p.fill('#formula','KOH')
 await p.locator('#editForm .primary').click()
 await p.locator('[data-row=amount]').nth(1).fill('2')
 await p.waitForSelector('#overall')
 await click('tab:stoich')
 await p.fill('#actual','1')
 assert.match(await p.innerText('#yield'),/%/)
 await click('advanced')
 await p.selectOption('[name=medium]','basic')
 await p.locator('#advanced button').click()
 await click('tab:overview')
 await click('periodic')
 assert.equal(await p.locator('.el').count(),118)
 await click('inspect:Fe');await click('element:Fe')
 await click('reset');await click('examples');await click('load:0')
 for(const page of ['home','periodic','knowledge','thermo','electro','redox','stoichiometry','history','about','training']){
  await p.locator('nav a[href="#'+page+'"],.navfoot a[href="#'+page+'"]').click()
  await p.waitForURL('**#'+page)
  await p.waitForSelector('main h1')
  if(page==='stoichiometry'){
   await p.locator('#custom summary').click()
   await p.fill('#products','ZnSO4 + Cu')
   await p.waitForSelector('.warn')
   assert.match(await p.innerText('.warn'),/NOT VERIFIED/)
  }
  if(page==='redox'){await p.locator('.half summary').click();await p.locator('#halves button').click();assert.match(await p.innerText('#halfOut'),/5 e/)}
 }
 await p.fill('#answer','AgCl');await p.locator('#answerForm button').click();await p.waitForSelector('.feedback')
 await click('next');await p.selectOption('#topic','7')
 await p.locator('a[href="#simulator"]').click()
 await click('examples');await click('load:0')
 await p.setViewportSize({width:390,height:844})
 await snap('phone')
 for(const width of [320,390,768,820,912,981,1024,1120,1200,1255,1440]){
  await p.setViewportSize({width,height:840})
  const overflow=await p.evaluate(()=>[document.documentElement.scrollWidth>innerWidth, ...Array.from(document.querySelectorAll('.reactant,.condition,.workspace,.cardhead')).filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.className)])
  if(overflow[0]||overflow.length>1)console.log('overflow',width,overflow)
  if(width===1024)await snap('tablet')
 }
 await p.setViewportSize({width:390,height:844})
 await click('theme');await click('lang')
 await snap('arabic')
 await click('lang');await click('theme')
 await p.setViewportSize({width:1250,height:850})
 await p.evaluate(()=>{
  const fire=s=>{const b=document.querySelector('[data-do="'+s+'"]');if(!b)throw Error(s);b.click()}
  fire('examples')
  const loads=Array.from(document.querySelectorAll('[data-do^="load:"]'),e=>e.dataset.do)
  fire('close')
  for(const key of loads){
   fire('examples');fire(key)
   if(!document.getElementById('overall'))throw Error(key+' missed')
   for(const tab of ['overview','thermo','redox','stoich','learn','visual'])fire('tab:'+tab)
   const sel=document.getElementById('view')
   for(const item of sel.options){
    sel.value=item.value
    sel.dispatchEvent(new Event('change'))
   }
  }
 })
 assert.deepEqual(errors,[])
 console.log('UI passed')
}finally{
 await browser?.close()
 server.close()
}
