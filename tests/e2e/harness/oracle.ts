import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { Owner, Sessions } from '../../../frontend/src/auth/session'
import type { Access, Auth } from '../../../frontend/src/auth/config'

export const origin='https://personal.invalid'
export const identity=(key='a'):Access=>({sub:key.repeat(8)+'-1111-2222-3333-eeeeeeeeeeee',
  expires:Math.floor(Date.now()/1000)+3600,token:'synthetic-access-'+key})
export const auth:Auth={act:async()=>'signedIn',logout:async()=>{},clear:async()=>{},session:async()=>identity()}
export function owner(send:typeof fetch,overrides:Partial<Auth>={}){
  return new Owner(new Sessions({origin,send,auth:{...auth,...overrides}}),()=>{})
}
export function deferred(){
  let open!:()=>void
  const wait=new Promise<void>(r=>open=r)
  return {wait,open}
}
export function oracle(){
  const local=(p:string)=>fileURLToPath(new URL(p,import.meta.url))
  const child=spawn(local('../../../backend/.venv/'+(process.platform==='win32'?'Scripts/python.exe':'bin/python')),
    ['-B','-X','utf8',local('oracle.py')],{windowsHide:true,stdio:['pipe','pipe','ignore']})
  const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]()
  let tail=Promise.resolve()
  const api={
    instant:'2026-12-14T01:00:00Z',
    close:()=>child.stdin.end(),
    send:async(url:string,init:RequestInit)=>{
      const {method,body}=init
      const headers=new Headers(init.headers)
      const subject=['a','b'].find(k=>headers.get('Authorization')==='Bearer '+identity(k).token)
      if(!subject||!url.startsWith(origin+'/api/v1/')||init.credentials!=='omit'||
        init.redirect!=='error'||init.cache!=='no-store')throw Error('Unexpected test transport')
      headers.delete('Authorization')
      const request=JSON.stringify({subject,method,body,headers:Object.fromEntries(headers),
        path:url.slice(origin.length),instant:api.instant})
      const response=tail.then(async()=>{
        child.stdin.write(request+'\n')
        const result=await lines.next()
        if(result.done)throw Error('Offline oracle stopped')
        const [status,data]=JSON.parse(result.value)
        return Response.json(data,{status})
      })
      tail=response.then(()=>{},()=>{})
      return response
    }
  }
  return api
}
