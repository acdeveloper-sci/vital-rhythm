import {test,expect,start,capture,fits} from './fixture'
for(const width of [320,390,1024,1440]){
  test('F03-TC10 F03-TC11 F03-TC12 ritmo '+width,async({page})=>{
    await page.setViewportSize({width,height:({320:720,390:844,1024:768,1440:900})[width]!})
    await start(page)
    for(const route of ['inicio','historial']){
      if(route==='historial') await page.getByRole('link',{name:'Historial'}).click()
      const dates=page.locator('[data-date]')
      await expect(dates).toHaveCount(14)
      await page.evaluate(()=>document.fonts.ready)
      await fits(page)
      expect(await dates.evaluateAll(ds=>ds.every(d=>d.getBoundingClientRect().width>=44))).toBe(true)
      await expect(dates.nth(2)).toHaveAccessibleName(/30 minutos.*35 minutos/)
      await expect(dates.nth(3)).toHaveAccessibleName(/Descanso registrado/)
      await expect(dates.nth(6)).toHaveAccessibleName(/Sin información/)
      await dates.first().click()
      for(let i=0;i<14;i++){
        if(i) await page.keyboard.press('Tab')
        const day=dates.nth(i)
        await expect(day).toBeFocused()
        await page.keyboard.press(i%2?'Enter':'Space')
        await expect(day).toHaveAttribute('aria-pressed','true')
        await expect(day).toBeFocused()
        await expect(page.locator('.sr[role=status]')).toContainText('sesiones')
        await expect(page.locator('[data-detail]')).toHaveAttribute('data-detail',(await day.getAttribute('data-date'))!)
      }
      await dates.nth(2).click()
      await expect(page.locator('[data-detail] [data-record]')).toHaveCount(2)
      await capture(page,route+'-detalle')
    }
  })
}
