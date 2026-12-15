import {test,expect,capture,start,fits} from './fixture'
import type {Page,Locator} from '@playwright/test'

const sizes=[[320,720],[390,844],[1024,768],[1440,900]] as const
async function visibleFocus(page:Page,locator:Locator){
  await expect(locator).toBeFocused()
  expect(await locator.evaluate(el=>{
    const r=el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
  })).toBe(true)
}
async function keyboard(page:Page,locator:Locator,key='Enter'){
  for(let i=0;i<32&&!await locator.evaluate(el=>el===document.activeElement);i++) await page.keyboard.press('Tab')
  await visibleFocus(page,locator)
  await page.keyboard.press(key)
}
async function targets(page:Page){
  await fits(page)
  expect(await page.locator('button:visible,a:visible:not(.skip),label:has(input):visible').evaluateAll(items=>
    items.filter(el=>{
      const r=el.getBoundingClientRect()
      return r.x<0||r.right>innerWidth+0.1||r.width<43.9||r.height<43.9||el.scrollWidth>el.clientWidth+2
    }).map(el=>el.textContent?.trim().slice(0,25)))).toEqual([])
}
function ratio(a:string,b:string){
  function lum(s:string){
    const [r,g,b]=s.match(/\d+/g)!.map(c=>Number(c)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
    return .2126*r+.7152*g+.0722*b
  }
  return (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)
}
async function contrast(locator:Locator,min=4.5){
  const [fg,bg]=await locator.evaluate(el=>[getComputedStyle(el).color,getComputedStyle(el).backgroundColor])
  expect(ratio(fg,bg)).toBeGreaterThanOrEqual(min)
}
for(const [width,height] of sizes){
  test('F00-TC08 F00-TC10 F00-TC14 F00-TC15 editorial, focus and keyboard '+width,async({page})=>{
    await page.setViewportSize({width,height})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto('/')
    await expect(page.locator('.preview .staff')).toHaveCount(2)
    await page.evaluate(()=>document.fonts.ready)
    await targets(page)
    const rect=await page.locator('.preview').boundingBox()
    expect(rect!.x).toBeGreaterThanOrEqual(6)
    expect(rect!.x+rect!.width).toBeLessThanOrEqual(width-6)
    await capture(page,'welcome')
    const cta=page.getByRole('link',{name:'Explorar demostración'})
    await contrast(cta)
    await cta.hover()
    await contrast(cta)
    await keyboard(page,cta)
    await expect(page.getByText('Elige una demostración')).toBeFocused()
    await targets(page)
    await capture(page,'selector')
    await keyboard(page,page.getByRole('button',{name:/Carlos/}),'Space')
    await expect(page.getByText('Hola, Carlos')).toBeFocused()
    await targets(page)
    await contrast(page.locator('.idea'))
    for(const type of ['walk','light_jog','tai_chi','calisthenics'])await contrast(page.locator('.legend .'+type),3)
    await expect(page.locator('.legend li')).toHaveCount(6)
    await expect(page.locator('main')).toHaveCount(1)
    await expect(page.locator('nav [aria-current]')).toHaveText('Inicio')
    await expect(page.locator('html')).toHaveCSS('scroll-behavior','auto')
    await keyboard(page,page.locator('nav .btn'))
    await expect(page.locator('h1')).toBeFocused()
    const walk=page.getByLabel('Caminata',{exact:true})
    await keyboard(page,walk,'Space')
    await page.keyboard.press('ArrowRight')
    await expect(page.getByLabel('Trote suave',{exact:true})).toBeChecked()
    await keyboard(page,page.locator('#minutes'),'1')
    await keyboard(page,page.locator('input[name=effort]').first(),'Space')
    await keyboard(page,page.locator('input[name=discomfort]').first(),'Space')
    await targets(page)
    await keyboard(page,page.getByText('Guardar registro'))
    await expect(page.locator('[data-detail] h3')).toBeFocused()
    await expect(page.locator('.stats dd').first()).toHaveText('426')
    await targets(page)
  })
}
for(const width of [859,860,861]){
  test('F00-TC12 navigation transition '+width,async({page})=>{
    await page.setViewportSize({width,height:768})
    await start(page)
    const nav=page.getByRole('navigation')
    await page.locator('[data-date]').nth(2).click()
    await capture(page,'breakpoint')
    for(const w of [width,861,859,860]){
      await page.setViewportSize({width:w,height:768})
      await targets(page)
      await expect(nav).toHaveCount(1)
      await expect(nav.getByRole('link',{name:/Registrar/})).toHaveCount(1)
      await expect(page.locator('[aria-pressed=true]')).toHaveCount(1)
    }
    await nav.getByText('Historial').click()
    await page.goBack()
    await expect(page.locator('h1')).toHaveText('Hola, Carlos')
    await page.goForward()
    await expect(page.locator('h1')).toHaveText('Historial')
    await nav.locator('.btn').click()
    await page.getByLabel('Tai-chi',{exact:true}).check()
    await page.locator('#minutes').fill('18')
    for(const w of [861,859,860]){
      await page.setViewportSize({width:w,height:768})
      await expect(page.locator('#minutes')).toHaveValue('18')
    }
    page.once('dialog',dialog=>dialog.dismiss())
    await page.goBack()
    await expect(page.locator('#minutes')).toHaveValue('18')
    await page.getByText('Cancelar').click()
    await expect(nav.locator('.btn')).toBeFocused()
  })
}
test('F00-TC09 Spanish glyph coverage, local fonts, weight and grayscale',async({page})=>{
  await page.goto('/')
  await expect(page.locator('.preview')).toBeVisible()
  await expect(page.locator('h1')).toHaveCSS('font-family',/Manrope/)
  await expect(page.locator('h1')).toHaveCSS('font-weight','800')
  await expect(page.locator('body')).toHaveCSS('font-family',/DM Sans/)
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Emulation.setEmulatedVisionDeficiency',{type:'achromatopsia'})
  await capture(page,'mono')
  // Separate font specimen, without changing application interaction targets.
  await page.setContent(['manrope','dm-sans'].map(n=>'<style>@font-face{font-family:'+n+';src:url(/fonts/'+n+'.woff2)}</style><p id="'+n+'" style="font-family:'+n+'">áéíóúüñ¿¡ÁÉÍÓÚÜÑ</p>').join(''))
  await page.evaluate(()=>document.fonts.ready)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const {root}=await cdp.send('DOM.getDocument')
  for(const selector of ['#manrope','#dm-sans']){
    const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector})
    const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId})
    expect(fonts).toHaveLength(1)
    expect(fonts[0].isCustomFont).toBe(true)
    expect(fonts[0].glyphCount).toBe(16)
  }
})
for(const width of [320,1024]){
  test('F00-TC09 F00-TC14 withheld fonts, reflow '+width,async({page})=>{
    await page.setViewportSize({width,height:720})
    await page.route('**/*.woff2',route=>route.abort())
    await start(page)
    await targets(page)
    await capture(page,'fallback')
    await page.setViewportSize({width:width/2,height:360})
    await fits(page)
    await page.locator('[data-date]').nth(2).click()
    await expect(page.locator('[data-detail]')).toBeVisible()
  })
}
