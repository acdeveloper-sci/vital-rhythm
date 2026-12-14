import {test,expect,capture} from './fixture'
const fixtures=[
  ['Carlos','DEMO-01',425,12,11,2,1,4,'activity'],
  ['Elena','DEMO-02',225,7,7,1,6,4,'rest'],
  ['Luis','DEMO-03',70,3,3,1,10,2,'caution']
] as const
for(const width of [320,390,1024,1440]){
  test('F02-TC25 F03-TC12 F00-TC13 F05-TC10 scenarios '+width,async({page})=>{
    await page.setViewportSize({width,height:({320:720,390:844,1024:768,1440:900})[width]!})
    for(const [name,id,min,n,active,rest,missing,types,kind] of fixtures){
      await page.goto('/#/demo')
      const result=page.waitForResponse('**/api/v1/demo/dashboard')
      const option=page.getByRole('button',{name:new RegExp(name)})
      await option.focus()
      await page.keyboard.press('Enter')
      const response=await result
      expect(response.request().postDataJSON().scenario).toBe(id)
      const {profile,dashboard:d}=await response.json()
      expect(d.recommendation.kind).toBe(kind)
      const stats=page.locator('.stats dd')
      await expect(stats).toHaveText([min,n,active,types].map(String))
      const panel=page.locator('[data-decision]')
      await expect(panel).toContainText(d.recommendation.explanation)
      await expect(page.locator('.demo')).toBeVisible()
      await capture(page,name)
      const link=(name:string)=>page.getByRole('navigation').getByRole('link',{name}).click()
      await link('Historial')
      await expect(stats).toHaveText([min,n,active,rest,missing].map(String))
      const list=page.locator('.history section').first()
      await expect(list.locator('.distribution')).toHaveCount(4)
      for(const [i,v] of Object.values<any>(d.timeline.by_type).entries()){
        const row=list.locator('.distribution').nth(i)
        await expect(row).toContainText(v.minutes+' min')
        await expect(row).toContainText(v.sessions+' sesiones')
      }
      await expect(list).toContainText('al cierre · '+d.timeline.trailing_run)
      await expect(list).toContainText('serie de días activos · '+d.timeline.longest_run)
      await link('Insights')
      await expect(panel).toContainText(d.recommendation.explanation)
      if(name==='Carlos')await capture(page,'insights')
      await link('Perfil')
      const values=page.locator('.facts dd')
      await expect(values).toContainText([name,String(profile.age),profile.timezone])
      const names:Record<string,string>={walk:'Caminata',light_jog:'Trote suave',tai_chi:'Tai-chi',calisthenics:'Calistenia'}
      await expect(values.nth(2)).toHaveText(profile.preferred_activities.map((t:string)=>names[t]).join(', '))
      if(name==='Carlos')await capture(page,'profile')
      await page.getByText('Restablecer demostración',{exact:true}).click()
      await page.getByText('Restablecer',{exact:true}).click()
      await expect(stats).toHaveText([min,n,active,types].map(String))
      await link('Perfil')
      await page.getByText('Salir de la demostración').click()
      await page.getByText('Salir',{exact:true}).click()
      await expect(page.getByText('Explorar demostración')).toBeVisible()
    }
  })
}
