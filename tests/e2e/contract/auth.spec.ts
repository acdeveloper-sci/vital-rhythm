import { test, expect } from '@playwright/test'
import { publicConfig, tokenStorage } from '../../../frontend/src/auth/config'
import { provider } from '../../../frontend/src/auth/sdk'
import { Amplify } from '../../../frontend/node_modules/aws-amplify/dist/esm/index.mjs'

const env={VITE_API_BASE_URL:'https://offline.execute-api.us-east-2.amazonaws.com',
  VITE_USER_POOL_ID:'us-east-2_Offline',VITE_USER_POOL_CLIENT_ID:'offline',VITE_AWS_REGION:'us-east-2'}

test('F00-TC16 F00-TC17 public allowlist and denied storage',()=>{
  for(const key of Object.keys(env)) expect(publicConfig({...env,[key]:undefined})).toBeUndefined()
  for(const change of [{VITE_CLIENT_SECRET:'forbidden'},{VITE_AWS_REGION:'us-west-1'},
    {VITE_USER_POOL_ID:'eu-west-1_Bad'},...['http://localhost','https://foreign.invalid',
    env.VITE_API_BASE_URL+'/api/v1',env.VITE_API_BASE_URL+'?x'].map(VITE_API_BASE_URL=>({VITE_API_BASE_URL}))])
    expect(publicConfig({...env,...change})).toBeUndefined()
  for(const store of [{},{setItem(){throw Error('quota')}},{setItem(){},getItem(){return null},removeItem(){}}])
    expect(()=>tokenStorage(store as Storage,'offline')).toThrow()
})

test('F00-TC16 F00-TC18 installed singleton reads only scoped session storage',async()=>{
  const reads:string[]=[]
  const store={demo:'untouched',getItem(k:string){reads.push(k);return this[k]??null},
    setItem(k:string,v:string){this[k]=v},removeItem(k:string){delete this[k]}} as unknown as Storage
  const config=publicConfig(env)!
  const sdk=provider(config,store)
  expect(Amplify.getConfig().Auth?.Cognito).toMatchObject({userPoolId:config.userPoolId,userPoolClientId:'offline'})
  reads.length=0
  expect(await sdk.session()).toBeUndefined()
  expect(reads.length>0&&reads.every(k=>k.startsWith('ritmo:auth:offline:'))).toBe(true)
  await tokenStorage(store,'offline').setItem('test','opaque')
  await sdk.clear()
  expect(store.demo).toBe('untouched')
  expect(Object.keys(store).some(k=>k.startsWith('ritmo:'))).toBe(false)
})
