// Run against the app server with PORT=... node scripts/test-platform-change.mjs.
// Only actual keyboard or pointer actions trigger a walk and train change.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const base='http://127.0.0.1:'+Number(process.env.PORT||5287)
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader'],...(
  process.env.CHROME?{executablePath:process.env.CHROME}:existsSync(chromium.executablePath())?{}:{channel:'chrome'})})
try{
  for(const mobile of [false,true]){
    const page=await browser.newPage({
      viewport:mobile?{width:390,height:844}:{width:1280,height:760},
      isMobile:mobile,hasTouch:mobile,locale:'en-US'
    })
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const ready=async (line,id='635')=>{
      await page.waitForSelector('#view',{timeout:60000})
      await page.waitForSelector('#loading',{state:'hidden',timeout:120000})
      await page.waitForSelector('#game:visible [data-view="platform"][aria-pressed="true"]')
      assert.equal(await page.locator('#union-station').inputValue(),id)
      assert.equal(await page.locator('#railbar [aria-pressed="true"]').getAttribute('data-line'),'NYC'+line)
    }
    await page.goto(base+'/?line=6&station=635&lang=en')
    await page.locator('[data-do="ride"]:visible').first().click()
    await ready('6')
    const choice=page.locator('.change-trains')
    assert.equal(await choice.count(),0,'the aisle should be clear')
    if(mobile){
      const pad=await page.locator('.walk-pad').boundingBox()
      await page.mouse.move(pad.x+pad.width*.17,pad.y+pad.height*.5)
      await page.mouse.down()
      await choice.waitFor({state:'visible',timeout:12000})
      await page.mouse.up()
      await choice.tap()
    }else{
      await page.keyboard.down('a')
      await choice.waitFor({state:'visible',timeout:12000})
      await page.keyboard.up('a')
      await page.keyboard.press('x')
    }
    const choices=page.locator('.service-list button')
    await choices.first().waitFor()
    assert.equal(await choices.count(),2)
    assert.match(await choices.first().innerText(),/Utica Av/)
    assert.match(await choices.last().innerText(),/Flatbush Av/)
    const returnButton=page.locator('.board-train')
    assert.ok(await returnButton.isVisible())
    assert.equal(await returnButton.getAttribute('aria-label'),'Return to the 6 train')
    assert.equal(await returnButton.locator('.route-bullet').getAttribute('aria-label'),'6')
    const bounds=await page.locator('.service-list').boundingBox()
    const {width,height}=page.viewportSize()
    assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width&&bounds.y>=0&&bounds.y+bounds.height<=height)
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/choice-'+width+'.jpg',quality:92})
    if(mobile)await choices.first().tap()
    else{
      await page.keyboard.press('Escape')
      assert.equal(await choices.first().isVisible(),false)
      await page.keyboard.press('x')
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Enter')
    }
    const service=mobile?'4':'5'
    await page.waitForSelector('#railbar [data-line="NYC'+service+'"][aria-pressed="true"]',{state:'attached'})
    await ready(service)
    assert.match(await page.locator('#heads-up').innerText(),/Lexington Av Express/)
    console.log('Changed from 6 to '+service+' at Union Square · '+width+' × '+height)
    if(!mobile){
      await page.goto(base+'/?line=C&station=A31&lang=en')
      await page.locator('[data-do="ride"]:visible').first().click()
      await ready('C','A31')
      // A staggered platform or new stair can move the spawn close
      // enough to show the local E before we reach the express side.
      await page.keyboard.down('a')
      await choice.locator('[aria-label="A"]').waitFor({state:'visible',timeout:15000})
      await page.keyboard.up('a')
      await choice.click()
      await choices.first().waitFor()
      assert.equal(await choices.count(),2)
      assert.match(await choices.first().innerText(),/Far Rockaway/)
      assert.match(await choices.last().innerText(),/Lefferts Blvd/)
      assert.equal(await returnButton.getAttribute('aria-label'),'Return to the C train')
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/choice-branch.jpg',quality:92})
      await choices.last().click()
      await page.waitForSelector('#railbar [data-line="NYCA2"][aria-pressed="true"]',{state:'attached'})
      await ready('A2','A31')
      assert.match(await page.locator('#heads-up').innerText(),/Lefferts Blvd/)
      console.log('Changed from C to the Lefferts Blvd A at 14 St')
    }
    assert.deepEqual(errors,[])
    await page.close()
  }
}finally{await browser.close()}
