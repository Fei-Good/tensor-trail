// Run with Playwright installed and Chrome available. Pass a site root as argv[2].
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const read=name=>JSON.parse(fs.readFileSync('courses/'+name+'.json'))
const quests=read('challenges')
const base=process.argv[2]||'http://127.0.0.1:8462/'
const runAll=process.argv.includes('--all')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  page.setDefaultTimeout(30000)
  const loc=s=>page.locator(s)
  const go=async url=>{await page.goto(base+'#/'+url);await page.waitForTimeout(80)}
  const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow '+page.url())
  const run=async()=>{
   await loc('#run').click()
   await page.waitForFunction(()=>document.querySelector('#run').textContent.includes('运行代码'),null,{timeout:60000})
   return loc('#console').innerText()
  }
  await page.goto(base)
  await loc('.card').first().waitFor()
  assert.equal(await loc('.card').count(),16)
  await loc('[data-phase="2"]').click()
  assert.equal(await loc('.card').count(),4)
  await loc('[data-layout="list"]').click()
  await loc('.rows .card').first().click()
  await loc('.lessonList .row').first().click()
  await loc('#code').waitFor()
  assert(page.url().endsWith('05-01'))
  await page.keyboard.press('/')
  await loc('#query').fill('多头注意力')
  await loc('#results a').first().click()
  assert(page.url().endsWith('06-04'))
  await go('learn/01-01')
  assert.equal(await run(),'3\n12 36')
  await loc('#code').fill('import numpy as np\nprint(np.sum([20,22]))')
  assert.equal(await run(),'42')
  await loc('[data-action="reset"]').click()
  assert.match(await loc('#code').inputValue(),/width, height/)
  await loc('#star').click()
  await loc('.note summary').click()
  await loc('#note').fill('复习 Tensor 形状')
  await loc('[data-answer="0"]').click()
  await go('me/wrong')
  assert.equal(await loc('.row').count(),1)
  await loc('.row').click()
  await loc('[data-answer="1"]').click()
  await loc('[data-answer="1"]').click()
  await page.reload()
  await loc('#star').waitFor()
  assert.equal(await loc('#star').getAttribute('aria-pressed'),'true')
  assert.equal(await loc('#note').inputValue(),'复习 Tensor 形状')
  assert.equal(await loc('.xp').innerText(),'10 XP')
  await go('me/wrong')
  assert.equal(await loc('.row').count(),0)
  console.log('Navigation, search, Python, NumPy, quiz, XP and persistence passed')
  for(const width of [320,390,800,1280]){
   await page.setViewportSize({width,height:840})
   for(const path of ['','module/3','learn/05-06','me','quest','quest/1','labs/4']){
    await go(path)
    await fits()
   }
  }
  for(let i=0;i<5;i++){
   await go('labs/'+i)
   await loc('.lab .lreset').click()
   assert(await loc('.lab .lmain').innerText())
   await loc('.labPage .spread a').first().click()
   await loc('#code').waitFor()
  }
  console.log('Responsive layout and five labs passed')
  for(const [i,q] of quests.entries()){
   if(!runAll && i>0)break
   await go('quest/'+(i+1))
   if(i===0)assert.match(await run(),/通过 0/)
   await loc('#code').fill(q.answer)
   assert((await run()).endsWith('通过 '+q.tests.length+' / '+q.tests.length),q.title)
   assert.equal(await loc('#bonus').innerText(),'已通过')
  }
  if(runAll){
   let count=0
   for(let i=1;i<=16;i++){
    const n=String(i).padStart(2,'0')
    for(const [j,l] of read(n).lessons.entries()){
     await go('learn/'+n+'-'+String(j+1).padStart(2,'0'))
     assert.equal(await loc('article h1').innerText(),l.title)
     assert.equal(await loc('#code').inputValue(),l.code)
     await loc('[data-answer="'+l.quiz[4]+'"]').click()
     assert.equal(await loc('#bonus').innerText(),'已通过')
     if(await loc('#run').count()){
      const output=await run()
      assert(!await loc('#console.error').count(),l.title+' '+output)
      count++
     }
    }
   }
   console.log('Web examples executed',count)
  }
  assert.deepEqual(errors,[])
  console.log('All browser checks passed at',base)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
