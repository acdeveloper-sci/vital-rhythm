import { test,expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { decode, failure, validRequest } from '../../../frontend/src/api/demo'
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
