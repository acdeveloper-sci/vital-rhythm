import {test,expect,start,capture} from './fixture'
import type {Page} from '@playwright/test'

const api='**/api/v1/demo/dashboard'
const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true})
const nav=(page:Page,name:string)=>page.getByRole('link',{name,exact:true}).click()
const decision=(page:Page)=>page.locator('[data-decision]')
async function commit(page:Page,name:string){
  const waiting=page.waitForResponse(api)
  await button(page,name).click()
  const response=await waiting
  expect(response.status()).toBe(200)
  const log=response.request().postDataJSON()
  const {dashboard}=await response.json()
  expect(dashboard.state_version).toBe(log.operations.length)
  await expect(page.getByText(log.operations.length+' de 32 cambios',{exact:true})).toBeVisible()
  return {dashboard,last:log.operations.at(-1)}
}
async function report(page:Page,signal='Actual'){
  await button(page,'Comunicar señal de alarma').click()
  await page.getByLabel(signal,{exact:true}).check()
  const {dashboard}=await commit(page,'Comunicar')
  expect(dashboard.alarm_state).toBe('active')
  await expect(page.locator('[data-alarm]')).toContainText(dashboard.alarm_notice)
  await expect(decision(page)).not.toContainText('Referencia histórica')
  return dashboard
}
async function closeAlarm(page:Page){
  await button(page,'Cerrar señal de alarma').click()
  const boxes=page.getByRole('checkbox')
  for(const i of [0,1]){
    await expect(boxes.nth(i)).not.toBeChecked()
    await boxes.nth(i).check()
  }
  const {last,dashboard}=await commit(page,'Confirmar cierre')
  expect(last.answer).toMatchObject({kind:'alarm_closure',professional_guidance:true,signal_absent:true})
  expect(dashboard.alarm_state).toBe('closed_today')
  await expect(page.locator('[data-alarm]')).toContainText(dashboard.alarm_notice)
  await expect(decision(page)).not.toContainText('Referencia histórica')
  return dashboard.recommendation
}
async function reset(page:Page){
  await button(page,'Restablecer demostración').click()
  return (await commit(page,'Restablecer')).dashboard
}
async function mild(page:Page){
  await page.getByRole('link',{name:/Registrar/}).click()
  for(const label of ['Caminata','Normal','Leve']) await page.getByLabel(label,{exact:true}).check()
  await page.locator('#minutes').fill('10')
  return (await commit(page,'Guardar registro')).dashboard.recommendation
}
test('F02-TC27 F02-TC28 F02-TC32 mild independent locators, replacement and invalidation',async({page})=>{
  await start(page)
  await mild(page)
  const q=(await mild(page)).questions
  expect(q).toHaveLength(2)
  const respond=page.getByRole('button',{name:'Responder'}).first()
  await respond.click()
  await capture(page,'mild')
  await page.keyboard.press('Escape')
  await respond.click()
  await page.getByLabel('Todavía las siento').check()
  const {last}=await commit(page,'Enviar respuesta')
  const {activity_id,revision,original_date}=q[0]
  expect(last.answer).toMatchObject({activity_id,revision,original_date,reply:'present',replace_today:false})
  for(const cancel of [true,false]){
    await respond.click()
    await page.getByLabel('Ya no las siento').check()
    await button(page,'Enviar respuesta').click()
    await expect(page.getByText('¿Reemplazar la respuesta de hoy?')).toBeVisible()
    if(cancel) await button(page,'Cancelar').click()
  }
  const resolved=await commit(page,'Reemplazar')
  expect(resolved.last.answer).toMatchObject({activity_id,reply:'resolved',replace_today:true})
  expect(resolved.dashboard.recommendation.questions).toHaveLength(1)
  await expect(decision(page)).not.toContainText('Referencia histórica')
  const row=page.locator('[data-record="'+activity_id+'"]')
  await row.getByText('Revisar respuesta').click()
  await page.getByLabel('Han aumentado').check()
  await button(page,'Enviar respuesta').click()
  expect((await commit(page,'Reemplazar')).last.answer.reply).toBe('increased')
  await row.getByText('Editar').click()
  await page.locator('#minutes').fill('11')
  const edited=await commit(page,'Guardar cambios')
  expect(edited.dashboard.recommendation.questions.find((v:any)=>v.activity_id===activity_id).revision).toBe(revision+1)
  await expect(row.getByText('Revisar respuesta')).toHaveCount(0)
  await row.getByText('Eliminar').click()
  await row.getByRole('button',{name:'Eliminar'}).click()
  await expect(row).toHaveCount(0)
  await report(page)
  expect((await closeAlarm(page)).questions[0].activity_id).toBe(q[1].activity_id)
})
test('F02-TC29 F02-TC32 Luis gap, missing logs, independent restriction and insufficient history',async({page})=>{
  await start(page,'Luis')
  await report(page)
  expect((await closeAlarm(page)).reason).toBe('gap')
  for(const [name,reply] of [['Hice una pausa','return'],['Faltan registros','missing_logs']]){
    await button(page,'Responder').click()
    await page.getByRole('radio',{name,exact:true}).check()
    const {dashboard,last}=await commit(page,'Enviar respuesta')
    expect(last.answer.reply).toBe(reply)
    await expect(decision(page)).toContainText(dashboard.recommendation.explanation)
    await reset(page)
  }
  await nav(page,'Historial')
  const row=page.locator('[data-record]').last()
  await row.getByText('Eliminar').click()
  const result=page.waitForResponse(api)
  await row.getByRole('button',{name:'Eliminar'}).click()
  const {dashboard}=await (await result).json()
  expect(dashboard.recommendation.reason).toBe('insufficient_history')
  await expect(page.locator('.stats dd').first()).toHaveText('45')
  await nav(page,'Inicio')
  await expect(decision(page)).toContainText(dashboard.recommendation.explanation)
  await capture(page,'missing')
})
test('F02-TC29 F02-TC32 Elena effort and moderate/severe hold',async({page})=>{
  await start(page,'Elena')
  await report(page)
  expect((await closeAlarm(page)).kind).toBe('rest')
  for(const level of ['Moderada','Intensa']){
    await reset(page)
    await page.locator('[data-date]').last().click()
    await button(page,'Editar').click()
    await page.getByLabel(level,{exact:true}).check()
    const {dashboard}=await commit(page,'Guardar cambios')
    expect(dashboard.recommendation.reason).toBe('discomfort_hold')
    await report(page)
    const idea=await closeAlarm(page)
    expect(idea.reason).toBe('discomfort_hold')
    for(const p of idea.precautions) await expect(decision(page)).toContainText(p.text)
    await expect(button(page,'Responder')).toHaveCount(0)
  }
})
for(const width of [390,1440]){
  test('F02-TC30 F02-TC31 F02-TC32 alarm escalation and closure '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:900})
    await start(page)
    await report(page,'Anterior')
    await report(page)
    const severe=await report(page,'Grave')
    const lower=await report(page,'Anterior')
    expect(lower.recommendation.precautions).toEqual(severe.recommendation.precautions)
    await capture(page,'alarm')
    await page.reload()
    await button(page,'Retomar demostración').click()
    for(const name of ['Insights','Perfil','Historial','Inicio']){
      await nav(page,name)
      await expect(page.locator('[data-alarm]')).toContainText(lower.alarm_notice)
      await expect(page.locator('main')).not.toContainText('Referencia histórica')
    }
    await page.getByRole('link',{name:/Registrar/}).click()
    await expect(page.locator('[data-alarm]')).toBeVisible()
    await page.getByLabel('Descanso',{exact:true}).check()
    expect((await commit(page,'Guardar registro')).dashboard.alarm_state).toBe('active')
    await button(page,'Cerrar señal de alarma').click()
    const confirm=button(page,'Confirmar cierre')
    await expect(confirm).toBeDisabled()
    await expect(page.getByRole('dialog')).toContainText('no constituye una autorización médica')
    for(const box of await page.getByRole('checkbox').all()){
      await box.focus()
      await page.keyboard.press('Space')
      await expect(confirm).toBeDisabled()
      await box.uncheck()
    }
    await capture(page,'closure')
    await page.keyboard.press('Escape')
    await expect(button(page,'Cerrar señal de alarma')).toBeFocused()
    const choice=await closeAlarm(page)
    expect(choice.focus).toBe('gentle')
    expect(choice.minutes).toBeUndefined()
    await expect(decision(page)).toContainText(choice.explanation)
    await capture(page,'closed')
    await report(page)
  })
}
test('F02-TC33 report and closure lost after real upstream, retry only',async({page})=>{
  await start(page)
  for(const closing of [false,true]){
    let body=''
    await page.route(api,async route=>{
      body=route.request().postData()!
      expect((await route.fetch()).status()).toBe(200)
      await route.abort()
    },{times:1})
    if(closing){
      await button(page,'Cerrar señal de alarma').click()
      for(const b of await page.getByRole('checkbox').all())await b.check()
      await button(page,'Confirmar cierre').click()
    }else{
      await button(page,'Comunicar señal de alarma').click()
      await page.getByLabel('Actual',{exact:true}).check()
      await button(page,'Comunicar').click()
    }
    await expect(page.locator('[data-alarm]')).toContainText('No pudimos confirmar')
    await expect(decision(page)).toHaveCount(0)
    await nav(page,'Insights')
    await expect(decision(page)).toHaveCount(0)
    const wait=page.waitForResponse(api)
    await button(page,'Reintentar').click()
    const res=await wait
    expect(res.request().postData()).toBe(body)
    await expect(decision(page)).toBeVisible()
    await nav(page,'Inicio')
  }
})

for(const width of [390,1440]){
  test('F02-TC33 F05-TC13 offline before report and closure '+width,async({page,context})=>{
    await page.setViewportSize({width,height:width===390?844:900})
    await start(page)
    await mild(page)
    await button(page,'Responder').click()
    await capture(page,'confirmation')
    await page.getByLabel('Ya no las siento').check()
    const {dashboard}=await commit(page,'Enviar respuesta')
    expect(dashboard.recommendation.minutes).toBeUndefined()
    await expect(decision(page)).not.toContainText('Referencia histórica')
    await reset(page)
    for(const closing of [false,true]){
      await context.setOffline(true)
      if(closing){
        await button(page,'Cerrar señal de alarma').click()
        for(const box of await page.getByRole('checkbox').all()) await box.check()
        await button(page,'Confirmar cierre').click()
      }else{
        await button(page,'Comunicar señal de alarma').click()
        await page.getByLabel('Grave',{exact:true}).check()
        await button(page,'Comunicar').click()
      }
      await expect(button(page,'Reintentar')).toBeVisible()
      await expect(page.locator('[data-alarm]')).toContainText('urgente')
      await expect(decision(page)).toHaveCount(0)
      await expect(page.locator('main')).not.toContainText('Cierre registrado.')
      await context.setOffline(false)
      const {dashboard:d}=await commit(page,'Reintentar')
      expect(d.alarm_state).toBe(closing?'closed_today':'active')
    }
  })
}
