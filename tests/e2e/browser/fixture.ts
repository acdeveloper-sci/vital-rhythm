import { test as base, expect, type Page } from '@playwright/test'
export {expect}
export const test=base.extend<{guard:void}>({
  guard:[async({page},use)=>{
    const errors:string[]=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('request',r=>{
      const url=new URL(r.url())
      if(url.pathname.startsWith('/api/') && (url.pathname!=='/api/v1/demo/dashboard'||
        r.method()!=='POST'||r.headers().authorization||r.headers()['x-state-version'])) errors.push('Unexpected API request')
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
  await page.evaluate(()=>scrollTo(0,0))
  await page.screenshot({path:'../../.scratch/ui-lead/review/'+page.viewportSize()!.width+'-'+state+'.png',fullPage:true})
}
