import { test,expect } from '@playwright/test'
import { Owner, Sessions } from '../../../frontend/src/auth/session'
import { profile, command, execute, page, dashboard } from '../../../frontend/src/api/personal'
import { Workspace } from '../../../frontend/src/personal/workspace'
import { auth, owner, identity, origin, oracle, deferred } from '../harness/oracle'
import { readFileSync } from 'node:fs'
const examples=JSON.parse(readFileSync(new URL('../../../docs/openapi.json',import.meta.url),'utf8')).components.schemas
export const data=examples.ProfileInput.example
const ok=()=>Response.json(examples.Profile.example)
const denied=()=>new Response('',{status:401})

test('F00-TC27 F00-TC28 one refresh, same subject and bounded reads',async()=>{
  let count=0,forced=0
  const o=owner(async()=>++count<=2?denied():ok(),{session:async force=>{
    if(force)forced++
    return {...identity(),token:forced?'renewed':'initial'}
  }})
  await Promise.all([profile(o),profile(o)])
  expect([count,forced]).toEqual([4,1])
  for(const session of [async()=>undefined,async()=>({idToken:true}),async()=>({...identity(),sub:'bad'}),
    async()=>({...identity(),expires:1}),async()=>{throw Error()},async(force:boolean)=>identity(force?'b':'a'),async()=>identity()]){
    let n=0
    const invalid=owner(async()=>{n++;return denied()},{session})
    await expect(profile(invalid)).rejects.toThrow()
    expect(!invalid.live&&n<=2).toBe(true)
  }
})

test('F00-TC23 F00-TC29 drain delayed SDK sign-in and renewal before replacement',async()=>{
  for(const renewal of [false,true]){
    const start=deferred(),end=deferred()
    let marker=''
    const queue=new Sessions({origin,send:async()=>ok(),auth:{...auth,
      async act(_,input){if(!input.email){start.open();await end.wait;marker='old'}
        else{expect(marker).toBe('');marker='new'}return 'signedIn'},
      async session(){start.open();await end.wait;marker='old';return identity()},
      async clear(){marker=''}}})
    const a=new Owner(queue,()=>{}),b=new Owner(queue,()=>{})
    const empty={email:'',password:'',code:''}
    const result=(renewal?a.access():a.act('entrar',empty)).catch(()=>{})
    await start.wait
    const clean=a.retire(true)
    const next=b.act('entrar',{...empty,email:'b'})
    end.open()
    await Promise.all([clean,result,next])
    expect(marker).toBe('new')
  }
})

test('F00-TC30 F00-TC33 F00-TC34 F00-TC35 F00-TC36 typed onboarding, lost commit, eviction, conflicts and GET-only recovery',async()=>{
  const api=oracle()
  try{
    let lose=true,failRead=false,writes=0,first=''
    const w=new Workspace(owner(async(url,init)=>{
      const r=await api.send(url,init)
      if(init.method==='GET'&&failRead)throw Error()
      if(init.method!=='GET'){
        writes++
        const wire=JSON.stringify([url,init.method,init.headers,init.body])
        if(writes===1)first=wire
        if(writes===2)expect(first===wire).toBe(true)
        if(lose){lose=false;throw Error()}
      }
      return r
    }))
    expect(await w.refresh()&&w.onboarding).toBe(true)
    const intent={op:'profile' as const,data}
    await Promise.all([w.write(intent),w.write(intent)])
    expect(writes===1&&!!w.pending).toBe(true)
    const replay=w.pending!
    expect(await w.write()).toBe(true)
    await expect(execute({...replay,body:JSON.stringify({...data,age:65})})).rejects.toMatchObject({code:'duplicate_key'})
    failRead=true
    expect(await w.write(intent)).toBe(false)
    expect(!!w.saved&&!w.pending).toBe(true)
    failRead=false
    const before=writes
    expect(await w.refresh()&&before===writes).toBe(true)
    await expect(execute(replay)).rejects.toMatchObject({code:'stale_state'})
    const other=new Workspace(owner(api.send))
    await other.refresh()
    const results=await Promise.all([other.write(intent),w.write(intent)])
    expect(results.filter(Boolean)).toHaveLength(1)
    expect(w.profile?.state_version).toBe(other.profile?.state_version)
    expect(w.review||other.review).toBe(true)
  }finally{api.close()}
})
test('F00-TC31 F00-TC36 F03-TC16 fail closed on malformed or unexpected wire results',async()=>{
  const p=examples.Profile.example
  for(const raw of [null,{...p,x:true},{...p,age:null},{...p,reference_date:'2026-02-30'},'<html>']){
    await expect(profile(owner(async()=>Response.json(raw)))).rejects.toThrow()
  }
  for(const status of [201,302,400,403,404,409,413,415,422,429,500,503]){
    const w=new Workspace(owner(async()=>new Response('bad',{status})))
    expect(await w.refresh()||w.onboarding||w.ready).toBe(false)
  }
  const o=owner(async()=>ok())
  for(const extra of [{owner:'foreign'},{age:true},{display_name:'x'.repeat(8193)}])
    expect(()=>command(o,0,{op:'profile',data:{...data,...extra}})).toThrow()
  expect(()=>page(o,{limit:101})).toThrow()
  await expect(dashboard(o)).rejects.toThrow()
})

test('F00-TC18 F00-TC24 F00-TC29 refuse reuse if local cleanup cannot be verified',async()=>{
  let calls=0
  const queue=new Sessions({origin,send:async()=>ok(),auth:{...auth,
    async session(){calls++;return identity()},
    async clear(){throw Error('storage denied')}}})
  const first=new Owner(queue,()=>{})
  expect(await first.retire(true)).toBe(false)
  const second=new Owner(queue,()=>{})
  await expect(second.access()).rejects.toThrow()
  expect(queue.blocked&&!second.live&&calls===0).toBe(true)
})
