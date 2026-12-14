import {test,expect,start,capture} from './fixture'
const api='**/api/v1/demo/dashboard'
test.use({timezoneId:'Europe/Madrid'})
for(const width of [390,1440]){
  test('F01-TC14 F01-TC16 F05-TC11 F05-TC13 bounds, omitted fields, upstream 422 '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:900})
    const result=page.waitForResponse(api)
    await start(page)
    const first=await result
    expect(first.request().postDataJSON().timezone).toBe('Europe/Madrid')
    const anchor=(await first.json()).dashboard.reference_date
    const requests:string[]=[]
    page.on('request',r=>{if(r.url().endsWith('/demo/dashboard'))requests.push(r.postData()!)})
    const submit=page.getByText('Guardar registro')
    const add=page.getByRole('link',{name:/Registrar/})
    await add.click()
    const pick=(label:string)=>page.getByLabel(label,{exact:true}).check()
    await pick('Caminata')
    const minutes=page.locator('#minutes')
    const km=page.locator('#distance')
    for(const value of ['0','1000000','2.5','']){
      await minutes.fill(value)
      await submit.click()
      await expect(minutes).toBeFocused()
      await expect(page.locator('#effort-error')).not.toBeEmpty()
      await expect(page.locator('#discomfort-error')).not.toBeEmpty()
    }
    await capture(page,'errors')
    await minutes.fill('1')
    await pick('Normal')
    await pick('Ninguna')
    for(const value of ['0','1.0001','1e2']){
      await km.fill(value)
      await submit.click()
      await expect(km).toBeFocused()
    }
    expect(requests).toHaveLength(0)
    await km.fill('999999.999')
    await page.route(api,route=>{
      const data=route.request().postDataJSON()
      data.operations.at(-1).entry.duration_minutes=0
      return route.continue({postData:JSON.stringify(data)})
    },{times:1})
    const rejected=page.waitForResponse(api)
    await submit.click()
    const res=await rejected
    expect(res.status()).toBe(422)
    const error=await res.json()
    expect(error.code).toBe('invalid_input')
    expect(error.fields.some((f:{path:string})=>f.path.endsWith('/duration_minutes'))).toBe(true)
    await expect(minutes).toBeFocused()
    await expect(page.getByText('Reintentar')).toBeVisible()
    await capture(page,'retry')
    const save=async()=>{
      const waiting=page.waitForResponse(api)
      await submit.click()
      const r=await waiting
      expect(r.status()).toBe(200)
      const body=r.request().postDataJSON()
      expect(body.reference_date).toBe(anchor)
      expect(Buffer.byteLength(r.request().postData()!)).toBeLessThanOrEqual(32768)
      await expect(page.getByText(body.operations.length+' de 32 cambios',{exact:true})).toBeVisible()
      return body.operations.at(-1).entry
    }
    expect((await save()).distance_km).toBe('999999.999')
    for(const [label,type] of [['Trote suave','light_jog'],['Tai-chi','tai_chi'],['Calistenia','calisthenics'],['Descanso','rest']]){
      await add.click()
      await pick('Caminata')
      await minutes.fill('1')
      await km.fill('12')
      await pick('Suave')
      await pick('Ninguna')
      await pick(label)
      if(type==='light_jog') await km.fill('')
      const entry=await save()
      expect(entry).toEqual({activity_date:anchor,activity_type:type,
        ...(type==='rest'?{}:{effort:'gentle',discomfort:'none',duration_minutes:1})})
    }
  })
  test('F05-TC12 F05-TC13 F03-TC14 rejected UI responses and clean recovery '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:900})
    await page.goto('/#/demo')
    for(const status of [503,429,413,200]){
      await page.route(api,r=>r.fulfill({status,body:'untrusted body'}),{times:1})
      await page.getByRole('button',{name:/Luis/}).click()
      await expect(page.getByRole('alert')).toBeVisible()
      await expect(page.getByRole('alert')).not.toContainText('untrusted')
      await expect(page.locator('.stats')).toHaveCount(0)
    }
    await page.getByText('Reintentar').click()
    await expect(page.getByText('Hola, Luis')).toBeVisible()
    await page.locator('nav').getByText('Historial').click()
    for(let i=4;i>0;i--){
      const row=page.locator('[data-record]').last()
      await row.getByText('Eliminar').click()
      await row.getByRole('button',{name:'Eliminar'}).click()
      await page.getByText('Ver todos los días').click()
      await expect(page.locator('[data-record]')).toHaveCount(i-1)
      if(i===4)await capture(page,'missing')
    }
    await capture(page,'empty')
    await page.locator('[data-date]').first().click()
    await page.getByText('Añadir un registro').click()
    await page.getByLabel('Descanso',{exact:true}).check()
    await page.getByText('Guardar registro').click()
    await expect(page.locator('[data-record]')).toHaveCount(1)
  })
}
