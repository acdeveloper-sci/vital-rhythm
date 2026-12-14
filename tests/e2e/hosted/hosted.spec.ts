import { test, expect, type BrowserContext, type Page } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Synthetic hosted API. Every non-loopback request is intercepted. Demo replay is forwarded to the
// local accepted backend on 127.0.0.1:8000. Nothing reaches a real AWS endpoint.
const api='https://synthetic.execute-api.us-east-2.amazonaws.com'
const path='/api/v1/demo/dashboard'
const valid='http://127.0.0.1:4175', invalid='http://127.0.0.1:4176'
const root=fileURLToPath(new URL('../../../',import.meta.url))
const shots=root+'.scratch/hosted/review/'
type Seen={url:string;method:string;headers:Record<string,string>}

async function intercept(context:BrowserContext,origin:string,state:{fail:boolean}){
  const seen:Seen[]=[], blocked:string[]=[]
  context.on('request',r=>{
    const url=new URL(r.url())
    if(url.pathname.startsWith('/api/')) seen.push({url:url.origin+url.pathname,method:r.method(),headers:r.headers()})
  })
  await context.route(url=>url.hostname!=='127.0.0.1',async route=>{
    const r=route.request(), url=new URL(r.url())
    const cors={'access-control-allow-origin':origin,'vary':'Origin'}
    if(url.origin!==api||url.pathname!==path){blocked.push(url.origin+url.pathname);return route.abort()}
    if(state.fail)return route.fulfill({status:500,headers:cors,contentType:'application/json',
      body:JSON.stringify({code:'internal_error',message:'Error sintético.'})})
    const response=await route.fetch({url:'http://127.0.0.1:8000'+path})
    return route.fulfill({response,headers:{...response.headers(),...cors}})
  })
  return {seen,blocked}
}
function anonymous(seen:Seen[]){
  expect(seen.length).toBeGreaterThan(0)
  for(const r of seen){
    expect(r.url).toBe(api+path)
    expect(r.method).toBe('POST')
    for(const header of ['authorization','cookie','x-state-version','idempotency-key'])
      expect(r.headers[header],header).toBeUndefined()
  }
}
async function choose(page:Page,name:string){
  await page.getByRole('button',{name:new RegExp(name)}).click()
  await expect(page.getByRole('heading',{name:'Hola, '+name})).toBeVisible()
}

test('INFRA-TC13 hosted replay reaches the configured API anonymously',async({browser})=>{
  const context=await browser.newContext({locale:'es-CO',timezoneId:'America/Bogota'})
  const state={fail:false}
  const {seen,blocked}=await intercept(context,valid,state)
  const errors:string[]=[]
  context.on('weberror',e=>errors.push(e.error().message))
  for(const width of [320,1280]){
    const page=await context.newPage()
    await page.setViewportSize({width,height:width===320?720:900})
    await page.goto(valid+'/')
    await expect(page.getByText('Ejemplo con datos ficticios de Carlos')).toBeVisible()
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:shots+width+'-welcome.png',fullPage:true})
    await page.close()
  }
  for(const name of ['Carlos','Elena','Luis']){
    const page=await context.newPage()
    await page.goto(valid+'/#/demo')
    await choose(page,name)
    if(name==='Carlos'){
      await page.reload()
      await page.getByRole('button',{name:'Retomar demostración'}).click()
      await expect(page.getByRole('heading',{name:'Hola, Carlos'})).toBeVisible()
      await page.getByRole('button',{name:'Restablecer demostración'}).click()
      await page.getByRole('button',{name:'Restablecer',exact:true}).click()
      await expect(page.getByRole('heading',{name:'Hola, Carlos'})).toBeVisible()
      await page.screenshot({path:shots+'1280-carlos.png',fullPage:true})
    }
    await page.close()
  }
  const page=await context.newPage()
  await page.goto(valid+'/#/demo')
  state.fail=true
  await page.getByRole('button',{name:/Elena/}).click()
  await expect(page.getByRole('alert')).toContainText('No pudimos confirmar la solicitud')
  await page.screenshot({path:shots+'1280-error.png',fullPage:true})
  state.fail=false
  await page.getByRole('button',{name:'Reintentar'}).click()
  await expect(page.getByRole('heading',{name:'Hola, Elena'})).toBeVisible()
  anonymous(seen)
  expect(blocked).toEqual([])
  expect(errors).toEqual([])
  await context.close()
})

test('INFRA-TC13 invalid hosted inputs never fall back to the page origin',async({browser})=>{
  const context=await browser.newContext({locale:'es-CO',timezoneId:'America/Bogota'})
  const {seen,blocked}=await intercept(context,invalid,{fail:false})
  const page=await context.newPage()
  await page.goto(invalid+'/')
  await expect(page.getByRole('link',{name:'Explorar demostración'})).toBeVisible()
  await expect(page.getByText('Ejemplo con datos ficticios')).toHaveCount(0)
  await page.goto(invalid+'/#/demo')
  await page.getByRole('button',{name:/Carlos/}).click()
  await expect(page.getByRole('alert')).toContainText('no está disponible en esta publicación')
  await expect(page.getByRole('button',{name:'Reintentar'})).toHaveCount(0)
  await page.screenshot({path:shots+'1280-unavailable.png',fullPage:true})
  expect(seen).toEqual([])
  expect(blocked).toEqual([])
  await context.close()
})

test('INFRA-TC14 static output, public inputs only and direct hash routes',async({page})=>{
  const dist=root+'.scratch/hosted/valid/'
  expect(readdirSync(dist).sort()).toEqual(['assets','fonts','index.html'])
  const scripts=readdirSync(dist+'assets').filter(f=>f.endsWith('.js'))
  const bundle=scripts.map(f=>readFileSync(dist+'assets/'+f,'utf8')).join('')
  for(const value of [api,'us-east-2_Synthetic']) expect(bundle.includes(value),value).toBe(true)
  for(const marker of ['127.0.0.1','localhost:8000','testTransport','synthetic-access','personal.invalid',
    'VITE_MOCK','VITE_TEST','playwright','amplify_outputs','BEGIN PRIVATE KEY'])
    expect(bundle.includes(marker),marker).toBe(false)
  // The SDK names identityPoolId in library code. Reject only a configured identity pool value.
  expect(/AKIA[A-Z0-9]{16}|Bearer eyJ|us-east-2:[0-9a-f]{8}-[0-9a-f]{4}-/.test(bundle)).toBe(false)
  await page.goto(valid+'/#/demo')
  await expect(page.getByRole('heading',{name:'Elige una demostración'})).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading',{name:'Elige una demostración'})).toBeVisible()
  await page.goto(valid+'/#/historial')
  await expect(page.getByRole('heading',{name:'Elige una demostración'})).toBeVisible()
  const gate=(env:Record<string,string>)=>{
    try{execFileSync('node',['scripts/hosted.mjs','--check'],{cwd:root+'frontend',env:{...process.env,...env},stdio:'pipe'});return 0}
    catch(e){return (e as {status:number}).status}
  }
  const inputs={VITE_API_BASE_URL:api,VITE_USER_POOL_ID:'us-east-2_Synthetic',VITE_USER_POOL_CLIENT_ID:'synthetic',VITE_AWS_REGION:'us-east-2'}
  expect(gate(inputs)).toBe(0)
  for(const change of [{VITE_API_BASE_URL:'http://localhost'},{VITE_API_BASE_URL:api+'/'},{VITE_AWS_REGION:'us-west-1'},
    {VITE_USER_POOL_ID:''},{VITE_EXTRA:'x'}]) expect(gate({...inputs,...change}),JSON.stringify(change)).toBe(1)
})
