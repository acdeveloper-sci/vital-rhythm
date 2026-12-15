import {test,expect,start} from './fixture'
import type {Page} from '@playwright/test'
const endpoint='/api/v1/demo/dashboard'
const api='**'+endpoint
const btn=(page:Page,name:string)=>page.getByRole('button',{name,exact:true})
async function rest(page:Page){
  await page.getByRole('link',{name:/Registrar/}).click()
  await page.getByLabel('Descanso',{exact:true}).check()
  await btn(page,'Guardar registro').click()
}
async function seed(page:Page,n=0){
  const reference_date='2026-12-13'
  const entry={activity_type:'rest',activity_date:reference_date}
  const op={op:'add',entry}
  const data={version:1,scenario:'DEMO-01',timezone:'America/Bogota',reference_date,operations:Array(n).fill(op)}
  const res=await page.request.post(endpoint,{data})
  expect(res.status()).toBe(200)
  await page.goto('/#/demo')
  await page.evaluate(data=>sessionStorage.setItem('ritmo:v1:'+crypto.randomUUID(),JSON.stringify(data)),data)
  await page.reload()
  await btn(page,'Retomar demostración').click()
  await expect(page.getByText(n+' de 32 cambios',{exact:true})).toBeVisible()
  return {op,data}
}
test('F05-TC16 31/32/33 real replay, block, alarm barrier and reset',async({page})=>{
  const {data,op}=await seed(page,31)
  await expect(page.getByText('Queda un cambio disponible.')).toBeVisible()
  const posts:string[]=[]
  page.on('request',r=>{if(r.url().endsWith(endpoint))posts.push(r.postData()!)})
  await rest(page)
  await expect(page.getByText(/Llegaste al límite/)).toBeVisible()
  expect(JSON.parse(posts[0]).operations).toEqual([...data.operations,op])
  await page.getByRole('link',{name:/Registrar/}).click()
  await expect(page.getByText('Guardar registro')).toHaveCount(0)
  await btn(page,'Comunicar señal de alarma').click()
  await page.getByLabel('Grave',{exact:true}).check()
  await btn(page,'Comunicar').click()
  await expect(page.locator('[data-alarm]')).toContainText('Mantén las precauciones')
  await expect(page.locator('[data-decision]')).toHaveCount(0)
  expect(posts).toHaveLength(1)
  const rejected=await page.request.post(endpoint,{data:{...data,operations:Array(33).fill(op)}})
  expect(rejected.status()).toBe(422)
  expect((await rejected.json()).code).toBe('demo_operation_limit')
  await btn(page,'Restablecer demostración').click()
  await btn(page,'Restablecer').click()
  await expect(page.getByText('0 de 32 cambios')).toBeVisible()
  await expect(page.locator('[data-decision]')).toContainText('Referencia histórica')
})
test('F05-TC17 fresh contexts, child tabs, simulated duplicate and lock contention',async({page,context,browser})=>{
  await start(page)
  await rest(page)
  await expect(page.getByText('1 de 32 cambios')).toBeVisible()
  const envelope=await page.evaluate(()=>Object.entries(sessionStorage)[0])
  const separate=await browser.newPage()
  const sibling=await context.newPage()
  for(const tab of [separate,sibling]){
    await tab.goto('http://127.0.0.1:4173/#/demo')
    await tab.getByRole('button',{name:/Luis/}).click()
    await expect(tab.getByText('0 de 32 cambios')).toBeVisible()
    await rest(tab)
    await expect(tab.getByText('1 de 32 cambios')).toBeVisible()
    await btn(tab,'Restablecer demostración').click()
    await btn(tab,'Restablecer').click()
    await expect(tab.getByText('0 de 32 cambios')).toBeVisible()
    await tab.close()
  }
  for(const features of ['opener','noopener']){
    const next=context.waitForEvent('page')
    await page.evaluate(f=>{window.open('/#/demo','_blank',f)},features)
    const child=await next
    await expect(child.getByRole('button',{name:/Carlos/})).toBeEnabled()
    await expect(btn(child,'Retomar demostración')).toHaveCount(0)
    await child.close()
  }
  const copy=await context.newPage()
  await copy.addInitScript(([k,v])=>sessionStorage.setItem(k,v),envelope)
  await copy.goto('/#/demo')
  await expect(copy.getByText(/No pudimos recuperar/)).toBeVisible()
  await copy.reload()
  await expect(copy.getByText(/No pudimos recuperar/)).toBeVisible()
  await copy.getByRole('button',{name:/Carlos/}).click()
  await expect(copy.getByText('0 de 32 cambios')).toBeVisible()
  await copy.close()
  expect(await page.evaluate(()=>Object.entries(sessionStorage)[0])).toEqual(envelope)
  await page.reload()
  await btn(page,'Retomar demostración').click()
  await expect(page.getByText('1 de 32 cambios')).toBeVisible()
})
for(const fault of ['denied','quota','locks','corrupt']){
  test('F05-TC17 memory fallback '+fault,async({page})=>{
    await page.addInitScript(f=>{
      if(f==='denied')Object.defineProperty(window,'sessionStorage',{get(){throw new DOMException('Denied','SecurityError')}})
      if(f==='quota')Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')}
      if(f==='locks')Object.defineProperty(navigator,'locks',{value:undefined})
    },fault)
    if(fault==='corrupt'){
      await page.goto('/#/demo')
      await page.evaluate(()=>sessionStorage.setItem('ritmo:v1:'+crypto.randomUUID(),'{'))
      await page.reload()
      await expect(page.getByText(/se perderán al recargar/)).toBeVisible()
      await page.getByRole('button',{name:/Carlos/}).click()
    }else await start(page)
    await expect(page.getByText(/se perderán al recargar/)).toBeVisible()
    await rest(page)
    await expect(page.getByText('1 de 32 cambios')).toBeVisible()
  })
}
test('F05-TC14 F05-TC19 F02-TC33 late alarm after exit and new scenario',async({page})=>{
  await start(page)
  let release!:()=>void
  const gate=new Promise<void>(resolve=>{release=resolve})
  let ready!:()=>void
  const fetched=new Promise<void>(resolve=>{ready=resolve})
  let done!:()=>void
  const finished=new Promise<void>(resolve=>{done=resolve})
  await page.route(api,async route=>{
    const response=await route.fetch()
    ready()
    await gate
    try{await route.fulfill({response})}finally{done()}
  },{times:1})
  await btn(page,'Comunicar señal de alarma').click()
  await page.getByLabel('Actual',{exact:true}).check()
  await btn(page,'Comunicar').click()
  await fetched
  await expect(page.locator('[data-decision]')).toHaveCount(0)
  await btn(page,'Salir de la demostración').click()
  await btn(page,'Salir').click()
  await page.goBack()
  await expect(page.locator('.stats')).toHaveCount(0)
  await start(page,'Luis')
  await rest(page)
  await expect(page.getByText('1 de 32 cambios')).toBeVisible()
  release()
  await finished
  await expect(page.getByText('Hola, Luis')).toBeVisible()
  await expect(page.locator('[data-alarm]')).toHaveCount(0)
  expect(await page.evaluate(()=>JSON.parse(Object.values(sessionStorage)[0]).scenario)).toBe('DEMO-03')
})
test('F05-TC18 F02-TC33 offline reset, quarantine and real conflict',async({page,context})=>{
  const {data}=await seed(page)
  await rest(page)
  await expect(page.getByText('1 de 32 cambios')).toBeVisible()
  await btn(page,'Comunicar señal de alarma').click()
  await page.getByLabel('Actual',{exact:true}).check()
  await btn(page,'Comunicar').click()
  await expect(page.getByText('2 de 32 cambios')).toBeVisible()
  await btn(page,'Restablecer demostración').click()
  await btn(page,'Cancelar').click()
  await context.setOffline(true)
  await btn(page,'Restablecer demostración').click()
  await btn(page,'Restablecer').click()
  await expect(btn(page,'Reintentar')).toBeVisible()
  await expect(btn(page,'Cerrar señal de alarma')).toBeVisible()
  await context.setOffline(false)
  const reset=page.waitForResponse(api)
  await btn(page,'Reintentar').click()
  expect((await reset).request().postDataJSON()).toEqual(data)
  await expect(page.locator('.stats dd').first()).toHaveText('425')
  await page.route(api,route=>{
    const request=route.request().postDataJSON()
    request.operations=[{op:'delete',activity_id:'new-1',revision:1,original_date:data.reference_date}]
    return route.continue({postData:JSON.stringify(request)})
  },{times:1})
  await btn(page,'Comunicar señal de alarma').click()
  await page.getByLabel('Grave',{exact:true}).check()
  await btn(page,'Comunicar').click()
  await btn(page,'Actualizar registros').click()
  await expect(page.getByText(/El cambio sigue sin confirmar/)).toBeVisible()
  await expect(page.locator('[data-decision]')).toHaveCount(0)
  await page.reload()
  await expect(page.getByText(/Mantén las precauciones/)).toBeVisible()
  await expect(btn(page,'Retomar demostración')).toHaveCount(0)
})
test('F01-TC15 F05-TC11 F03-TC10 anchor and simulated midnight',async({page})=>{
  // Limit the clock fixture to Date. Playwright's full clock replaces navigation timing.
  await page.addInitScript(()=>{
    const Native=Date
    window.Date=new Proxy(Native,{construct(target,args){
      return Reflect.construct(target,args.length?args:[sessionStorage.getItem('test-clock')??'2026-12-13T23:59:00-05:00'])
    }})
  })
  await seed(page)
  for(const [i,day] of [[2,'02'],[3,'03'],[6,'06'],[9,'09']] as const)
    await expect(page.locator('[data-date]').nth(i)).toHaveAttribute('data-date','2026-12-'+day)
  await page.getByRole('link',{name:/Registrar/}).click()
  const date=page.locator('#date')
  await expect(date).toHaveAttribute('min','2026-11-30')
  await page.getByText('Ayer',{exact:true}).click()
  await expect(date).toHaveValue('2026-12-12')
  await page.getByText('Hoy',{exact:true}).click()
  await expect(date).toHaveValue('2026-12-13')
  for(const invalid of ['2026-11-29','2026-12-14']){
    await date.fill(invalid)
    await btn(page,'Guardar registro').click()
    await expect(date).toHaveAttribute('aria-invalid','true')
  }
  await page.evaluate(()=>sessionStorage.setItem('test-clock','2026-12-14T00:01:00-05:00'))
  await page.reload()
  await btn(page,'Retomar demostración').click()
  await expect(page.locator('[data-decision]')).toContainText('Ejemplo con fecha fija')
  await page.getByRole('link',{name:/Registrar/}).click()
  await expect(date).toHaveValue('2026-12-13')
  await btn(page,'Día anterior').click()
  await expect(date).toHaveValue('2026-12-12')
})

test('F05-TC17 F05-TC19 restored document cannot inherit a session',async({page})=>{
  await start(page)
  await rest(page)
  await expect(page.getByText('1 de 32 cambios')).toBeVisible()
  await page.goto('/?other-document#/demo')
  await page.goBack()
  await expect(page.locator('.stats')).toHaveCount(0)
  await expect(btn(page,'Retomar demostración')).toHaveCount(0)
  await page.goto('/#/demo')
  await page.getByRole('button',{name:/Carlos/}).click()
  await expect(page.getByText('0 de 32 cambios')).toBeVisible()
})
