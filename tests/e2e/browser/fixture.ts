import { test as base, expect, type Page } from '@playwright/test'
export {expect}
export const test=base.extend<{guard:void}>({
  guard:[async({context},use)=>{
    const errors:string[]=[]
    context.on('weberror',e=>errors.push(e.error().message))
    context.on('request',r=>{
      const url=new URL(r.url())
      if(url.protocol.startsWith('http')&&url.hostname!=='127.0.0.1') errors.push('Unexpected origin')
      if(url.pathname.startsWith('/api/') && (url.pathname!=='/api/v1/demo/dashboard'||
        r.method()!=='POST'||r.headers().cookie||r.headers().authorization||r.headers()['x-state-version'])) errors.push('Unexpected API request')
    })
    await use()
    expect(errors).toEqual([])
  },{auto:true}]
})
export async function start(page:Page,name='Carlos'){
  await page.goto('/#/demo')
  await page.getByRole('button',{name:new RegExp(name)}).click()
  await expect(page.getByRole('heading',{name:'Hola, '+name})).toBeVisible()
}
export async function fits(page:Page){
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(0)
}
export async function capture(page:Page,state:string){
  await page.evaluate(()=>document.fonts.ready)
  await fits(page)
  const focusTarget:Record<string,string>={
    'historial-detalle':'[data-detail]','inicio-detalle':'[data-detail]',delete:'.record .notice',
    errors:'#minutes-error',form:'#minutes',Carlos:'.rhythm',Luis:'.idea',Elena:'.idea',success:'[data-detail]'
  }
  if(focusTarget[state]&&[320,390,1440].includes(page.viewportSize()!.width)){
    await page.locator(focusTarget[state]).first().evaluate(el=>el.scrollIntoView({block:'center'}))
    await page.screenshot({path:'../../.scratch/ui-lead/review/'+page.viewportSize()!.width+'-'+state+'-detail.png'})
  }
  await page.evaluate(()=>scrollTo(0,0))
  if(['Carlos','form','closure','welcome','errors','retry','historial-detalle','alarm','insights','profile','selector','success','delete'].includes(state)){
    const target=page.locator('dialog[open]').first()
    if(await target.count())await target.evaluate(el=>el.scrollTop=0)
    await page.screenshot({path:'../../.scratch/ui-lead/review/'+page.viewportSize()!.width+'-'+state+'-view.png'})
  }
  await page.screenshot({path:'../../.scratch/ui-lead/review/'+page.viewportSize()!.width+'-'+state+'.png',fullPage:true})
}
