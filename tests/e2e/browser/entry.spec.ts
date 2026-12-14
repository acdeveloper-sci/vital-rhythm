import { test, expect } from '@playwright/test'

for (const width of [320,1024]) {
  test('F00-TC11 entrada '+width, async ({browser})=>{
    for(const how of ['mouse','Enter','tap']){
      const page=await browser.newPage({viewport:{width,height:780},hasTouch:how==='tap'})
      await page.goto('http://127.0.0.1:4173/')
      const cta=page.getByRole('link',{name:'Explorar demostración'})
      await cta.scrollIntoViewIfNeeded()
      expect(await cta.evaluate(el=>{
        const r=el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      })).toBe(true)
      if(how==='tap') await cta.tap()
      else if(how==='mouse') await cta.click()
      else {
        for(let i=0;i<5 && !(await cta.evaluate(el=>el===document.activeElement));i++)
          await page.keyboard.press('Tab')
        await expect(cta).toBeFocused()
        await page.keyboard.press('Enter')
      }
      await expect(page.getByRole('heading',{name:'Elige una demostración'})).toBeVisible()
      await expect(page.getByRole('button',{name:/Carlos|Elena|Luis/})).toHaveCount(3)
      await page.close()
    }
  })
}
