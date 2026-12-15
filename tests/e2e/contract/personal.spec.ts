import {test,expect} from '@playwright/test'
import {owner,identity,oracle,deferred} from '../harness/oracle'
import {Workspace} from '../../../frontend/src/personal/workspace'
import {validProfile,command,execute,dashboard,page,profile} from '../../../frontend/src/api/personal'
import {locator} from '../../../frontend/src/api/types'
import {offset} from '../../../frontend/src/app/dates'

const day='2026-12-13'
const data={display_name:'Aurora',age:68,timezone:'America/Bogota',preferred_activities:['walk']}
const entry={activity_type:'walk',activity_date:day,discomfort:'none',duration_minutes:25,effort:'normal'}
const start={op:'profile',data}
const add={op:'add',data:entry}
const answer=(kind:string,fields={},reference_date=day)=>({op:'answer',data:{kind,reference_date,...fields}})
const report=answer('alarm',{signal:'current'})
const close=answer('alarm_closure',{professional_guidance:true,signal_absent:true})
const rest={op:'add',data:{activity_date:day,activity_type:'rest'}}

test('F00-TC37 F00-TC38 exact profile bounds and distinct creation race',async()=>{
  for(const input of [{display_name:' '},{display_name:'\u0001'},{display_name:'x'.repeat(81)},{age:0},{age:1000},
    {preferred_activities:['walk','walk']},{timezone:'Invalid/Place'},{email:'forbidden'}])expect(validProfile({...data,...input})).toBe(false)
  for(const input of [{display_name:'a',age:1,preferred_activities:[]},{age:999,display_name:'á'.repeat(80),
    preferred_activities:['walk','light_jog','calisthenics','tai_chi']}])expect(validProfile({...data,...input})).toBe(true)
  const api=oracle()
  try{
    const writers=[new Workspace(owner(api.send)),new Workspace(owner(api.send))]
    await Promise.all(writers.map(w=>w.refresh()))
    expect((await Promise.all(writers.map(w=>w.write(start)))).filter(Boolean)).toHaveLength(1)
    expect(writers.every(w=>!w.onboarding&&w.profile?.state_version===1)).toBe(true)
  }finally{api.close()}
})

test('F00-TC29 F03-TC16 retired profile, dashboard, list, write and stale finalizer cannot publish',async()=>{
  const api=oracle()
  try{
    for(const k of ['a','b'])await execute(command(owner(api.send,{session:async()=>identity(k)}),0,{op:'profile',data:{...data,display_name:k}}))
    for(const key of ['a','b'])for(const type of ['profile','dashboard','activities','write']){
      const start=deferred(),end=deferred(),next=deferred()
      const first=new Workspace(owner(async(url,init)=>{
        if(type==='write'&&init.method==='POST'){start.open();await end.wait;throw Error()}
        const r=await api.send(url,init)
        if(url.split('?')[0].endsWith('/'+type)){start.open();await end.wait}
        return r
      }))
      if(type==='activities'||type==='write')await first.refresh()
      const late=type==='activities'?first.list({}):type==='write'?first.write(add):first.refresh()
      await start.wait
      await first.owner.retire()
      first.dispose()
      const fresh=new Workspace(owner(async(url,init)=>{await next.wait;return api.send(url,init)},{session:async()=>identity(key)}))
      const loading=fresh.refresh()
      end.open()
      await late
      expect(fresh.busy&&!first.profile&&!first.problem&&!first.pending&&!first.rows.length).toBe(true)
      next.open()
      await loading
      expect(fresh.profile?.display_name).toBe(key)
    }
  }finally{api.close()}
})

test('F01-TC19 F01-TC20 F01-TC21 F03-TC15 F03-TC17 F03-TC18 paged history, ranges and move/delete race',async()=>{
  test.setTimeout(90000)
  const api=oracle()
  let mode=''
  try{
    const o=owner(async(url,init)=>{
      if(mode&&url.includes('cursor=')){
        if(mode==='offline')throw Error()
        if(mode==='invalid')return Response.json({code:'invalid_input',fields:[],message:'invalid',request_id:'x'},{status:422})
        const r=await (await api.send(url,init)).json()
        if(mode==='repeat')r.next_cursor=new URL(url).searchParams.get('cursor')
        if(mode==='drift')r.state_version++
        return Response.json(r)
      }
      const result=await api.send(url,init)
      if(mode==='delete'&&init.method==='DELETE'){
        expect(!init.body&&!new Headers(init.headers).has('Content-Type')).toBe(true)
        mode=''
        throw Error()
      }
      return result
    })
    const w=new Workspace(o)
    await w.refresh()
    expect(await w.write(start)).toBe(true)
    for(let i=0;i<101;i++){
      const activity_type=['walk','light_jog','calisthenics','tai_chi'][i%4]
      const activity_date=offset(day,-[0,13,14,30][Math.floor(i/2)%4])
      const data=i===1?rest.data:{...entry,activity_date,activity_type,...(i===0?{distance_km:'1.25'}:{})}
      await execute(command(o,i+1,{op:'add',data}))
    }
    await w.refresh()
    expect(w.dashboard?.timeline.days.at(-1)?.rests).toBe(1)
    await expect(execute(command(o,102,{op:'add',data:{...entry,activity_date:offset(day,1)}}))).rejects.toThrow()
    for(const limit of [1,25,100]){
      await w.list({limit})
      while(w.cursor)await w.list({},true)
      expect(w.rows.length).toBe(101)
    }
    await w.list({from:day,to:day,limit:100})
    expect(w.rows.length>1&&w.rows.every(r=>r.entry.activity_date===day)).toBe(true)
    await w.list({to:'2025-01-01'})
    expect(w.rows).toHaveLength(0)
    for(mode of ['offline','repeat','drift','invalid']){
      await w.list({limit:1})
      await w.list({},true)
      expect(w.pageFailed).toBe(true)
      expect(w.rows.length).toBe(mode==='offline'?1:0)
    }
    mode=''
    const first=(await page(o,{limit:2})).items
    const target=locator(first[0])
    const edit={op:'edit',target,data:{...entry,activity_date:'2026-10-01'}}
    const loser=command(o,102,{op:'delete',target})
    expect(await w.write(edit)).toBe(true)
    await expect(execute(loser)).rejects.toMatchObject({code:'stale_state'})
    expect((await page(o,{limit:1})).items[0].activity_id===first[1].activity_id).toBe(true)
    const moved=(await page(o,{to:'2026-10-01'})).items[0]
    expect(moved.revision===2&&moved.activity_id===target.activity_id).toBe(true)
    await expect(execute(command(o,103,{op:'delete',target:{...locator(moved),revision:1}}))).rejects.toMatchObject({code:'revision_conflict'})
    mode='delete'
    expect(await w.write({op:'delete',target:locator(moved)})).toBe(false)
    expect(await w.write()).toBe(true)
    expect((await page(o,{limit:100})).items).toHaveLength(100)
  }finally{api.close()}
})

test('F02-TC34 F02-TC37 F02-TC38 F02-TC40 civil-day reversal, rollover, priority, exact duration and independent hold',async()=>{
  const api=oracle()
  try{
    const o=owner(api.send)
    let v=0
    const save=async i=>execute(command(o,v++,i))
    const zone=timezone=>save({op:'profile',data:{...data,timezone}})
    const utc='2026-12-14'
    const alarm=signal=>save(answer('alarm',{signal},utc))
    const closure=()=>save(answer('alarm_closure',{professional_guidance:true,signal_absent:true},utc))
    await save(start)
    for(let i=0;i<4;i++)await save({op:'add',data:{...entry,activity_date:offset(day,i-3),duration_minutes:20+i*5}})
    const initial=await dashboard(o)
    expect(initial.recommendation).toMatchObject({minutes:28,historical_minutes:'27.5'})
    const unsafe=structuredClone(initial)
    unsafe.recommendation.minutes=27
    await expect(dashboard(owner(async()=>Response.json(unsafe)))).rejects.toThrow()
    const dates=async()=>(await page(o,{})).items.map(r=>r.entry.activity_date)
    const before=await dates()
    await zone('UTC')
    for(const signal of ['prior','current','severe','prior'])await alarm(signal)
    const active=await dashboard(owner(api.send))
    expect(active.alarm_state).toBe('active')
    expect(active.recommendation.precautions.some(p=>p.code==='urgent_attention')).toBe(true)
    await closure()
    const closed=await dashboard(o)
    expect(closed.reference_date===utc&&closed.alarm_state==='closed_today'&&!!closed.alarm_notice).toBe(true)
    expect(closed.recommendation).toMatchObject({kind:'activity',focus:'gentle'})
    expect(closed.recommendation.restrictions).toContain('post_closure_today')
    expect(closed.recommendation.precautions.some(p=>p.code==='no_progression')).toBe(true)
    expect('minutes' in closed.recommendation||'historical_minutes' in closed.recommendation).toBe(false)
    await zone(data.timezone)
    const earlier=await dashboard(o)
    expect(earlier.reference_date===day&&earlier.alarm_state==='inactive').toBe(true)
    expect(earlier.recommendation.restrictions).not.toContain('post_closure_today')
    expect(await dates()).toEqual(before)
    await expect(execute(command(o,v,answer('alarm',{signal:'prior'},utc)))).rejects.toMatchObject({code:'date_changed'})
    await zone('UTC')
    expect((await dashboard(o)).alarm_state).toBe('closed_today')
    await zone(data.timezone)
    api.instant='2026-12-14T05:00:00Z'
    expect((await dashboard(o)).alarm_state).toBe('closed_today')
    await alarm('current')
    await save({...add,data:{...entry,discomfort:'severe'}})
    await zone('UTC')
    expect((await dashboard(o)).alarm_state).toBe('active')
    await closure()
    api.instant='2026-12-14T01:00:00Z'
    for(const tz of [data.timezone,'UTC']){
      await zone(tz)
      expect((await dashboard(o)).recommendation.reason).toBe('discomfort_hold')
    }
    await alarm('prior')
    await zone(data.timezone)
    expect((await dashboard(o)).alarm_state).toBe('active')
  }finally{api.close()}
})

test('F02-TC35 F02-TC36 F02-TC39 safety barriers before delivery, after commit and during reconciliation',async()=>{
  test.setTimeout(90000)
  for(const kind of ['alarm','alarm_closure','gap','discomfort']){
    const api=oracle()
    let fault=''
    try{
      const o=owner(async(url,init)=>{
        if(fault==='before'&&init.method==='POST')throw Error()
        const r=await api.send(url,init)
        if(fault==='after'&&init.method==='POST'||fault==='refresh'&&url.endsWith('dashboard'))throw Error()
        return r
      })
      const w=new Workspace(o)
      await w.refresh()
      await w.write(start)
      if(kind==='alarm_closure')await w.write(report)
      let intent=kind==='alarm'?report:close
      if(kind==='discomfort'||kind==='gap'){
        const target={...entry,activity_date:'2026-11-01',discomfort:kind==='gap'?'none':'mild'}
        expect(await w.write({op:'add',data:target})).toBe(true)
        const row=(await page(o,{})).items[0]
        intent=kind==='gap'?answer(kind,{reply:'return'}):answer(kind,{...locator(row),reply:'present',replace_today:false})
      }
      for(fault of ['before','after','refresh']){
        expect(await w.write(fault==='before'?intent:undefined)).toBe(false)
        expect(!!w.barrier&&!!(w.pending||w.saved)).toBe(true)
        expect(await w.write(rest)).toBe(false)
        if(fault==='before')expect(await w.refresh()).toBe(false)
      }
      fault=''
      expect(await w.refresh()&&!w.barrier).toBe(true)
      if(kind==='discomfort'){
        const reply={...intent.data,reply:'resolved'}
        expect(await w.write({op:'answer',data:reply})).toBe(false)
        expect(w.problem?.code).toBe('answer_conflict')
        expect(await w.write({op:'answer',data:{...reply,reply:'increased',replace_today:true}})).toBe(true)
        api.instant='2026-12-14T12:00:00Z'
        await w.refresh()
        expect(await w.write({op:'answer',data:{...reply,reference_date:'2026-12-14'}})).toBe(true)
        expect(w.dashboard?.recommendation.restrictions).toContain('resolved_today')
      }
      if(kind==='gap'){
        await w.write(start)
        expect(await w.write(answer('gap',{reply:'missing_logs'}))).toBe(true)
      }
      if(kind==='alarm_closure'){
        expect(await w.write(close)).toBe(false)
        expect(w.problem?.code).toBe('alarm_not_active')
        expect(!!w.barrier).toBe(true)
      }
    }finally{api.close()}
  }
})

test('F00-TC30 F00-TC31 F00-TC33 exact known errors and write renewal without replay',async()=>{
  const codes={400:'malformed_request',403:'forbidden',413:'payload_too_large',415:'unsupported_media',422:'invalid_input',429:'rate_limited',500:'internal_error',503:'unavailable'}
  for(const [status,code] of Object.entries(codes)){
    let refresh=0
    const o=owner(async()=>Response.json({code,request_id:'x',message:'test',fields:[]},{status:Number(status)}),
      {session:async force=>{if(force)refresh++;return identity()}})
    await expect(execute(command(o,0,start))).rejects.toMatchObject({code:Number(status)>=500?'unknown':code})
    expect(refresh).toBe(0)
  }
  let forced=0,count=0
  const o=owner(async()=>{count++;return new Response('',{status:401})},
    {session:async force=>{if(force)forced++;return identity()}})
  await expect(execute(command(o,0,start))).rejects.toThrow()
  expect([count,forced]).toEqual([1,1])
  for(const bad of [null,{state_version:1,items:[{activity_id:'new-1',entry,revision:1}]}])
    await expect(page(owner(async()=>Response.json(bad)),{})).rejects.toThrow()
  const wrong=owner(async()=>Response.json({...data,state_version:3,reference_date:day},{status:201}))
  await expect(execute(command(wrong,0,start))).rejects.toThrow()
  expect(()=>command(o,1,{op:'delete',target:{activity_id:'new-1',revision:1,original_date:day}})).toThrow()
  await expect(profile(owner(async()=>Response.json({...data,state_version:1,reference_date:day},{status:201})))).rejects.toThrow()
})

test('F02-TC37 F02-TC39 newer report wins during closure readback and stale report blocks guidance',async()=>{
  const api=oracle()
  try{
    const other=owner(api.send)
    let inject=false
    const w=new Workspace(owner(async(url,init)=>{
      const r=await api.send(url,init)
      if(inject&&url.endsWith('profile')){
        inject=false
        await execute(command(other,3,report))
      }
      return r
    }))
    await w.refresh()
    await w.write(start)
    await w.write(report)
    inject=true
    expect(await w.write(close)).toBe(true)
    expect(w.dashboard?.alarm_state).toBe('active')
    expect(w.notice).not.toContain('Cierre registrado')
    await execute(command(other,4,close))
    expect(await w.write(report)).toBe(false)
    expect(w.review&&!!w.barrier&&w.dashboard?.alarm_state==='closed_today').toBe(true)
    expect(await w.write(report)).toBe(true)
    expect(!w.barrier&&w.dashboard?.alarm_state==='active').toBe(true)
  }finally{api.close()}
})
