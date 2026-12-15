import { test,expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { decode, failure, validRequest, demoDashboard } from '../../../frontend/src/api/demo'
import { offset, validDate } from '../../../frontend/src/app/dates'
const schemas=JSON.parse(readFileSync('../../docs/openapi.json','utf8')).components.schemas
const q=schemas.DemoRequest.example
const example={scenario:q.scenario,fictional:true,version:1,profile:schemas.ProfileInput.example,dashboard:{...schemas.Dashboard.example,state_version:0}}
test('F05-TC11 F01-TC15 civil dates and input',()=>{
  expect(validRequest(q)).toBe(true)
  expect(validRequest({...q,user_id:'x'})).toBe(false)
  expect(validRequest({...q,operations:[{op:'add',entry:schemas.Entry.example}]})).toBe(false)
  expect(validDate('2024-02-29')).toBe(true)
  expect(validDate('2025-02-29')).toBe(false)
  expect(offset('0002-01-01',-1)).toBe('0001-12-31')
  expect(offset('2027-01-01',-1)).toBe('2026-12-31')
})
test('F05-TC12 malformed snapshots',()=>{
  expect(decode(q,example)).toEqual(example)
  for(const change of [{fictional:false},{version:2},{scenario:'DEMO-03'},{user:'x'}])
    expect(()=>decode(q,{...example,...change})).toThrow()
  for(const change of [{state_version:1},{timeline:{}},{alarm_state:'active'}, {recommendation:null}])
    expect(()=>decode(q,{...example,dashboard:{...example.dashboard,...change}})).toThrow()
})
test('F05-TC13 safe errors',()=>{
  for(const status of [400,409,413,415,422,429,500,503])
    expect(failure(status,'sensitive').message).not.toContain('sensitive')
  expect(failure(422,{...schemas.Error.example,code:'demo_operation_limit'}).code).toBe('limit')
})

test('F02-TC26 F02-TC27 F02-TC28 F05-TC12 paired duration and invalid locators',()=>{
  const d=example.dashboard
  const choice={...d.recommendation,kind:'activity',activity:'walk',reason:'weighted_selection',focus:'habitual',
    restrictions:[],minutes:28,historical_minutes:'27.5',explanation:'Referencia histórica: 28 min.',
    factors:{sessions:3,active_days:3,recent_intense:0,days_since_activity:0,preferred:true,days_since_type:0,
      weekly_type_sessions:3,weekly_sessions:3,history_type_sessions:3,duration_samples:3}}
  const parse=(change:object)=>decode(q,{...example,dashboard:{...d,recommendation:{...choice,...change}}})
  expect(parse({}).dashboard.recommendation).toEqual(choice)
  for(const change of [{minutes:27},{minutes:undefined},{historical_minutes:undefined},
    {restrictions:['resolved_today'],focus:'gentle'},{target_date:'2026-02-30'}])
    expect(()=>parse(change)).toThrow()
  const older={kind:'discomfort',activity_id:'DEMO-01-01',revision:1,original_date:'2026-11-29',
    reply:'present',reference_date:'2026-12-13',replace_today:false}
  const check=(patch:object)=>validRequest({...q,reference_date:older.reference_date,operations:[
    {op:'answer',answer:{...older,...patch}}]})
  expect(check({})).toBe(false)
  expect(check({original_date:'2026-12-01'})).toBe(true)
  expect(check({original_date:'2026-12-01',activity_id:'personal'})).toBe(false)
  expect(check({original_date:'2026-12-01',activity_id:'DEMO-02-01'})).toBe(false)
})

test('F05-TC13 transport deadline releases an unresponsive request',async()=>{
  let calls=0
  const stalled:typeof fetch=async(_,init)=>{
    calls++
    return new Promise((_,reject)=>init!.signal!.addEventListener('abort',()=>reject(new Error('Deadline'))))
  }
  const before=Date.now()
  await expect(demoDashboard(q,new AbortController().signal,stalled)).rejects.toThrow('Deadline')
  expect(Date.now()-before).toBeGreaterThanOrEqual(14900)
  expect(calls).toBe(1)
})
