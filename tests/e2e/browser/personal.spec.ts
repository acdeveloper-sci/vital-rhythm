import {test,expect,type Page} from '@playwright/test'
import {oracle,owner,deferred} from '../harness/oracle'
import {command,execute,profile as readProfile} from '../../../frontend/src/api/personal'
import {resolve} from 'node:path'

const root='http://127.0.0.1:4174/'
const profile={display_name:'Aurora',age:67,timezone:'America/Bogota',preferred_activities:['walk']}
const email='a@example.invalid'
const secret=' '.repeat(2)+'s'.repeat(10)
const button=(p:Page,name:string)=>p.getByRole('button',{name,exact:true})
const link=(p:Page,name:string)=>p.getByRole('link',{name,exact:true})
const heading=(p:Page,name:string)=>expect(p.locator('h1')).toHaveText(name)
const go=(p:Page,name:string)=>p.locator('nav a[href="#/personal/'+name+'"]').click()
const shots=resolve('../../.scratch/auth/review')
async function shot(p:Page,name:string,full=true){
  const width=p.viewportSize()!.width
  await expect.poll(()=>p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true)
  if(width===320||width===1440)await p.screenshot({path:resolve(shots,width+'-'+name+'.png'),
    mask:[p.locator('#email,#code,#password,#repeat')],animations:'disabled',fullPage:full&&!await p.locator('dialog').count()})
}

async function setup(p:Page){
  const api=oracle(),faults:string[]=[],calls:string[]=[]
  const control={session:true,lose:false,failLogout:false,protected:0,replay:0,delay:undefined as ReturnType<typeof deferred>|undefined}
  p.on('pageerror',()=>faults.push('page'))
  await p.route('**/*',async route=>{
    const r=route.request()
    if(!r.url().startsWith(root)){faults.push('network');return route.abort()}
    if(r.url().includes('/api/')){
      control.replay++
      if(r.headers().authorization||r.headers()['x-state-version']||r.postData()?.match(/synthetic-access|Aurora|example.invalid/))faults.push('leak')
    }
    return route.continue()
  })
  await p.exposeFunction('testTransport',async(url:string,init:RequestInit)=>{
    control.protected++
    const r=await api.send(url,init)
    if(control.lose&&init.method!=='GET'){control.lose=false;throw Error('offline')}
    return [r.status,await r.json()]
  })
  await p.exposeFunction('testSession',()=>control.session)
  await p.exposeFunction('testAccount',async(action:string,id:string,correct:boolean)=>{
    calls.push(action)
    if(control.delay)await control.delay.wait
    if(action==='logout'&&control.failLogout)throw Error('offline')
    if(id==='slow')return 'error:LimitExceededException'
    if(id==='bad')return 'error:NotAuthorizedException'
    if(id==='expired')return 'error:ExpiredCodeException'
    if(id==='unknown')return 'error:UserNotFoundException'
    if(id==='duplicate')return 'error:UsernameExistsException'
    if(id==='offline')return 'error:TimeoutError'
    if(action==='entrar')return ['confirm','reset','unsupported'].includes(id)?id:'signedIn'
    if(action==='crear')return 'confirm'
    if(action==='reenviar')return 'sent'
    if(action==='recuperar')return 'code'
    return correct?'login':'error:CodeMismatchException'
  })
  return {api,control,calls,close(){api.close();expect(faults).toEqual([])}}
}
async function login(p:Page,address=email){
  await heading(p,'Iniciar sesión')
  await p.locator('#email').fill(address)
  await p.locator('#password').fill(secret)
  await p.keyboard.press('Enter')
}
async function walk(p:Page){
  await go(p,'registrar')
  await p.getByText('Caminata',{exact:true}).first().click()
  await p.locator('#minutes').fill('25')
  await p.getByText('Normal',{exact:true}).click()
  await p.getByText('Ninguna',{exact:true}).click()
  await button(p,'Guardar registro').click()
  await expect(p.locator('[data-success]')).toBeVisible()
}
for(const [width,height] of [[320,720],[390,844],[1024,768],[1440,900]]){
  test.describe('personal '+width,()=>{
    test.use({viewport:{width,height},hasTouch:width<=390,reducedMotion:'reduce'})
    test('F00-TC18 F00-TC19 F00-TC20 F00-TC22 F00-TC24 F00-TC25 F00-TC26 F00-TC36 F00-TC37 F00-TC38 F00-TC40 account and workspace',async({page:p})=>{
      test.setTimeout(120000)
      const {control,api,calls,close}=await setup(p)
      try{
        await p.goto(root)
        await expect(p.locator('.demo')).toHaveCount(0)
        await shot(p,'welcome')
        const create=link(p,'Crear cuenta')
        if(width<=390)await create.tap()
        else await create.click()
        await heading(p,'Crear cuenta')
        await shot(p,'create')
        await p.keyboard.press('Tab')
        await expect(p.locator('#email')).toBeFocused()
        await p.keyboard.type('bad')
        await p.keyboard.press('Enter')
        await expect(p.locator('#email')).toBeFocused()
        await shot(p,'invalid')
        await p.locator('#email').fill(email)
        await p.locator('#password').fill(secret.slice(1))
        await p.keyboard.press('Enter')
        await expect(p.locator('[role=alert]')).toContainText('12')
        await p.locator('#password').fill(secret)
        await p.keyboard.press('Enter')
        await expect(p.locator('#repeat')).toBeFocused()
        await p.locator('#repeat').fill(secret)
        await p.keyboard.press('Tab')
        await p.keyboard.press('Space')
        await expect(p.locator('#password')).toHaveAttribute('type','text')
        await p.keyboard.press('Tab')
        await p.keyboard.press('Enter')
        await heading(p,'Verifica tu correo')
        await shot(p,'confirm')
        await button(p,'Reenviar código').click()
        await expect(p.locator('form [role=status]')).toContainText('nuevo')
        await p.locator('#code').fill('000000')
        await p.keyboard.press('Enter')
        await expect(p.getByRole('alert')).toContainText('venció')
        await p.locator('#code').fill('000001')
        await p.keyboard.press('Enter')
        await heading(p,'Iniciar sesión')
        await shot(p,'login')
        await link(p,'¿Olvidaste tu contraseña?').click()
        await heading(p,'Recuperar acceso')
        await shot(p,'recover')
        await p.locator('#email').fill(email)
        await p.keyboard.press('Enter')
        await heading(p,'Restablecer contraseña')
        await shot(p,'reset')
        await p.locator('#code').fill('000001')
        await p.locator('#password').fill(secret)
        await p.locator('#repeat').fill(secret)
        await p.keyboard.press('Enter')
        await login(p)
        await heading(p,'Configura tu perfil')
        await shot(p,'onboard')
        expect(calls.filter(c=>c==='crear'||c==='reenviar')).toHaveLength(2)
        await expect(p.locator('form button.btn')).toHaveCSS('min-height','52px')
        await p.locator('#display_name').fill(' Aurora ')
        await p.locator('#age').fill('67')
        await p.getByLabel('Caminata').check()
        control.lose=true
        await button(p,'Guardar perfil').click()
        await expect(button(p,'Reintentar el mismo cambio')).toBeVisible()
        await shot(p,'retry')
        await button(p,'Reintentar el mismo cambio').click()
        await heading(p,'Hola, Aurora')
        await shot(p,'empty')
        await p.reload()
        await heading(p,'Hola, Aurora')
        await go(p,'perfil')
        await heading(p,'Perfil')
        await shot(p,'profile')
        await p.locator('#age').fill('68')
        await button(p,'Guardar perfil').click()
        await expect(p.locator('[data-success]')).toBeVisible()
        await walk(p)
        await go(p,'historial')
        await expect(p.locator('[data-count]')).toContainText('1')
        await button(p,'Editar').click()
        await heading(p,'Editar actividad')
        await shot(p,'edit')
        await p.locator('#minutes').fill('28')
        await button(p,'Guardar cambios').click()
        await expect(p.locator('[data-record]')).toContainText('28 min')
        await button(p,'Eliminar').click()
        await button(p,'Cancelar').click()
        await button(p,'Eliminar').click()
        await button(p,'Eliminar').click()
        await button(p,'Ver todos los días').click()
        await expect(p.locator('[data-count]')).toContainText('No hay')
        const o=owner(api.send)
        const initial=(await readProfile(o)).state_version
        expect(initial).toBe(5)
        for(let v=initial;v<initial+26;v++)await execute(command(o,v,{op:'add',data:{activity_type:'rest',activity_date:'2026-11-01'}}))
        await p.reload()
        await button(p,'Cargar más').click()
        await expect(p.locator('[data-record]')).toHaveCount(26)
        await shot(p,'long')
        await p.locator('[data-record]').last().scrollIntoViewIfNeeded()
        await shot(p,'list-end',false)
        await go(p,'inicio')
        await button(p,'Comunicar señal de alarma').click()
        await shot(p,'alarm')
        await p.getByLabel('Actual',{exact:true}).check()
        control.lose=true
        await button(p,'Comunicar').click()
        await expect(p.locator('[data-decision]')).toHaveCount(0)
        await button(p,'Reintentar el mismo cambio').click()
        await button(p,'Cerrar señal de alarma').click()
        await shot(p,'closure')
        const checks=p.getByRole('checkbox')
        await checks.first().check()
        await expect(button(p,'Confirmar cierre')).toBeDisabled()
        await p.keyboard.press('Escape')
        await button(p,'Cerrar señal de alarma').click()
        await checks.last().check()
        await expect(button(p,'Confirmar cierre')).toBeDisabled()
        await checks.first().check()
        await button(p,'Confirmar cierre').click()
        await expect(p.locator('[data-success]')).toHaveText('Cierre registrado.')
        await go(p,'perfil')
        await button(p,'Cerrar sesión').click()
        await expect(link(p,'Iniciar sesión')).toBeVisible()
        await p.goto(root+'#/personal/inicio')
        await heading(p,'Iniciar sesión')
        await expect(p.getByText(/Tu sesión venció/)).toBeVisible()
        await shot(p,'expired')
        expect(await p.evaluate(()=>!JSON.stringify([sessionStorage,localStorage,location.href]).match(/Aurora|synthetic-access|example.invalid|offline:subject/))).toBe(true)
      }finally{close()}
    })
  })
}

test('F00-TC32 anonymous personal route cannot reach storage',async({request})=>{
  const response=await request.get('http://127.0.0.1:8000/api/v1/profile')
  expect([401,403,503]).toContain(response.status())
  expect(await response.json()).not.toHaveProperty('display_name')
})

test('F00-TC17 F05-TC21 storage denied leaves selector available',async({page:p})=>{
  const {control,close}=await setup(p)
  try{
    await p.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{get(){throw Error('denied')}}))
    await p.goto(root)
    await expect(p.getByText(/no está disponible en este navegador/)).toBeVisible()
    await link(p,'Explorar demostración').click()
    await heading(p,'Elige una demostración')
    expect(control.protected).toBe(0)
  }finally{close()}
})

test('F00-TC20 F00-TC21 F00-TC22 F00-TC23 F00-TC25 F00-TC29 delayed provider, cancellation, unsupported and safe errors',async({page:p})=>{
  const {control,calls,close}=await setup(p)
  try{
    for(const id of ['bad','offline','slow','unsupported','confirm','reset']){
      await p.goto(root+'#/entrar')
      await login(p,id+'@example.invalid')
      if(id==='confirm')await heading(p,'Verifica tu correo')
      else if(id==='reset')await heading(p,'Recuperar acceso')
      else await expect(p.getByRole('alert')).toBeFocused()
      await button(p,'Volver al inicio').click()
    }
    await p.goto(root+'#/recuperar')
    await p.locator('#email').fill('unknown@example.invalid')
    await p.keyboard.press('Enter')
    await heading(p,'Restablecer contraseña')
    await expect(p.getByText(/Si corresponde/)).toBeVisible()
    expect(control.protected).toBe(0)
    await p.goto(root+'#/entrar')
    control.delay=deferred()
    const before=calls.length
    await login(p)
    await expect(p.getByText('Procesando solicitud…')).toBeVisible()
    await p.keyboard.press('Enter')
    await button(p,'Volver al inicio').click()
    await link(p,'Iniciar sesión').click()
    control.delay.open()
    await heading(p,'Iniciar sesión')
    expect(calls.length).toBe(before+1)
    expect(control.protected).toBe(0)
    await login(p,'b@example.invalid')
    await heading(p,'Configura tu perfil')
    await expect(p.getByText(/b@example.invalid/)).toBeVisible()
    expect(await p.evaluate(()=>Object.values(sessionStorage).includes('a'))).toBe(false)
  }finally{control.delay?.open();close()}
})

for(const width of [859,860,861]){
  test('F00-TC40 personal breakpoint '+width,async({page:p})=>{
    const {close}=await setup(p)
    try{
      await p.setViewportSize({width,height:768})
      await p.goto(root+'#/entrar')
      await login(p)
      await p.locator('#display_name').fill('Aurora')
      await p.setViewportSize({width:width===861?859:861,height:768})
      await expect(p.locator('#display_name')).toHaveValue('Aurora')
      await expect(p.locator('#display_name')).toBeFocused()
      expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
      p.once('dialog',d=>d.dismiss())
      await link(p,'Explorar demostración').click()
      await expect(p.locator('#display_name')).toHaveValue('Aurora')
    }finally{close()}
  })
}

for(const width of [320,390,1024,1440]){
  test('F00-TC24 F00-TC29 F02-TC35 F02-TC36 F02-TC39 F05-TC20 F05-TC21 personal questions and separate owners '+width,async({page:p})=>{
    test.setTimeout(90000)
    const {api,control,close}=await setup(p)
    try{
      await p.setViewportSize({width,height:width===320?720:width===390?844:width===1024?768:900})
      const o=owner(api.send)
      const old={activity_type:'walk',activity_date:'2026-11-01',duration_minutes:20,effort:'normal',discomfort:'mild'}
      await execute(command(o,0,{op:'profile',data:profile}))
      await execute(command(o,1,{op:'add',data:old}))
      await p.goto(root+'#/entrar')
      control.delay=deferred()
      await login(p)
      await expect(p.getByText('Procesando solicitud…')).toBeVisible()
      await shot(p,'loading')
      control.delay.open()
      await heading(p,'Hola, Aurora')
      await go(p,'insights')
      await heading(p,'Insights')
      await shot(p,'insights')
      await link(p,'Responder en Inicio').click()
      await button(p,'Responder').first().click()
      await shot(p,'question')
      await p.getByLabel('Todavía las siento').check()
      await button(p,'Enviar respuesta').click()
      await expect(p.locator('[data-success]')).toBeVisible()
      await go(p,'historial')
      await button(p,'Revisar respuesta').click()
      await p.getByLabel('Ya no las siento').check()
      await button(p,'Enviar respuesta').click()
      await button(p,'Cancelar').click()
      await button(p,'Revisar respuesta').click()
      await p.getByLabel('Ya no las siento').check()
      await button(p,'Enviar respuesta').click()
      await button(p,'Reemplazar').click()
      await expect(p.locator('[data-success]')).toBeVisible()
      await go(p,'inicio')
      await button(p,'Responder').first().click()
      await p.getByRole('radio',{name:'Faltan registros'}).check()
      await button(p,'Enviar respuesta').click()
      await expect(p.locator('[data-success]')).toBeVisible()
      const current=await readProfile(o)
      await execute(command(o,current.state_version,{op:'profile',data:{...profile,age:70}}))
      await go(p,'perfil')
      await p.locator('#age').fill('71')
      await button(p,'Guardar perfil').click()
      await expect(p.locator('[data-error]')).toBeVisible()
      await expect(p.locator('#age')).toHaveValue('70')
      await shot(p,'conflict')
      await link(p,'Explorar demostración').click()
      await p.getByRole('button',{name:/Carlos/}).click()
      await heading(p,'Hola, Carlos')
      await shot(p,'demo')
      await button(p,'Restablecer demostración').click()
      await button(p,'Restablecer').click()
      await expect(p.getByText('Demostración restablecida.')).toBeVisible()
      await button(p,'Salir de la demostración').click()
      await button(p,'Salir').click()
      await link(p,'Iniciar sesión').click()
      await heading(p,'Hola, Aurora')
      expect(control.replay>1).toBe(true)
      await go(p,'historial')
      control.failLogout=true
      await button(p,'Cerrar sesión').click()
      await expect(p.getByText(/cierre remoto/)).toBeVisible()
      await p.goBack()
      await expect(p.getByText(/Aurora/)).toHaveCount(0)
    }finally{control.delay?.open();close()}
  })
}

test('F05-TC20 F05-TC21 F00-TC29 F02-TC39 real demo mutations between A and B, safety barrier across views',async({page:p})=>{
  test.setTimeout(90000)
  const {control,api,close}=await setup(p)
  try{
    const o=owner(api.send)
    await execute(command(o,0,{op:'profile',data:profile}))
    await p.goto(root+'#/entrar')
    await login(p)
    await heading(p,'Hola, Aurora')
    for(const name of ['Carlos','Elena','Luis']){
      await link(p,'Explorar demostración').click()
      await p.getByRole('button',{name:new RegExp(name)}).click()
      await heading(p,'Hola, '+name)
      await p.locator('nav a[href="#/registrar"]').click()
      await p.getByText('Descanso',{exact:true}).first().click()
      await button(p,'Guardar registro').click()
      await expect(p.getByText('1 de 32 cambios')).toBeVisible()
      await button(p,'Salir de la demostración').click()
      await button(p,'Salir').click()
      await link(p,'Iniciar sesión').click()
      await heading(p,'Hola, Aurora')
      await expect(p.getByText('No hay registros en estas dos semanas.')).toBeVisible()
    }
    await button(p,'Comunicar señal de alarma').click()
    await p.getByLabel('Grave',{exact:true}).check()
    control.lose=true
    await button(p,'Comunicar').click()
    await expect(p.locator('[data-warning]')).toContainText('Mantén las precauciones')
    for(const view of ['insights','historial','perfil','inicio']){
      // The hash changes on click, before hashchange raises the unresolved-change confirm.
      // Own this iteration's dialog so a late one can never meet the next iteration's handler.
      const dialog=p.waitForEvent('dialog')
      await go(p,view)
      await (await dialog).accept()
      await expect(p).toHaveURL(new RegExp('personal/'+view+'$'))
      await expect(p.locator('[data-decision]')).toHaveCount(0)
      expect(await p.locator('main').ariaSnapshot()).not.toMatch(/Referencia histórica|Una idea para mañana/)
      await expect(p.locator('[data-warning]')).toContainText('atención urgente')
    }
    await button(p,'Reintentar el mismo cambio').click()
    await expect(button(p,'Cerrar señal de alarma')).toBeVisible()
    await button(p,'Cerrar sesión').click()
    await link(p,'Iniciar sesión').click()
    await login(p,'b@example.invalid')
    await heading(p,'Configura tu perfil')
    expect(await p.locator('body').ariaSnapshot()).not.toMatch(/Aurora|Carlos|Elena|Luis|Cerrar señal/)
    expect(control.replay>=6).toBe(true)
  }finally{close()}
})
