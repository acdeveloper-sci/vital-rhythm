import { test,expect } from '@playwright/test'
test('F05-TC10 F05-TC11 F05-TC17 real anchored reload and exit',async({page})=>{
  await page.goto('/#/demo')
  const wait=page.waitForResponse(r=>r.url().endsWith('/demo/dashboard'))
  await page.getByRole('button',{name:/Carlos/}).click()
  const response=await wait
  expect(response.status()).toBe(200)
  expect(response.request().postDataJSON().reference_date).toBeUndefined()
  const d=(await response.json()).dashboard.reference_date
  await expect(page.getByRole('heading',{name:/Hola, Carlos/})).toBeVisible()
  await page.reload()
  const resumed=page.waitForResponse(r=>r.url().endsWith('/demo/dashboard'))
  await page.getByRole('button',{name:'Retomar demostración'}).click()
  expect((await resumed).request().postDataJSON().reference_date).toBe(d)
  await page.getByRole('button',{name:'Salir de la demostración'}).click()
  await page.getByRole('button',{name:'Salir',exact:true}).click()
  await expect(page.getByRole('link',{name:'Explorar demostración'})).toBeVisible()
})
