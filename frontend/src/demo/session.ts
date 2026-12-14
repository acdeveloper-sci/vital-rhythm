import { computed, ref, shallowRef } from 'vue'
import type { DemoRequest, DemoResult, Operation, Scenario } from '../api/types'
import { demoDashboard, failure, limitMessage, Problem } from '../api/demo'
import { DemoStorage } from './storage'

type Snapshot={request:DemoRequest; result:DemoResult}
type Intent={request:DemoRequest; safety:boolean; kind:'start'|'reset'|'submit'|'refresh'}

export function useDemoSession(storage=new DemoStorage(),client=demoDashboard){
  const confirmed=shallowRef<Snapshot>()
  const resume=shallowRef<DemoRequest>()
  const problem=shallowRef<Problem>()
  const candidate=shallowRef<Intent>()
  const busy=ref(false), barrier=ref(false), notice=ref('')
  const data=computed(()=>confirmed.value?.result)
  const count=computed(()=>confirmed.value?.request.operations.length??0)
  const atLimit=computed(()=>count.value>=32 || problem.value?.code==='limit')
  let generation=0
  let controller:AbortController|undefined

  function invalidate(){
    generation++
    controller?.abort()
    busy.value=false
    problem.value=candidate.value=undefined
  }
  function exit(){
    invalidate()
    storage.exit()
    confirmed.value=resume.value=undefined
    barrier.value=false
    notice.value=''
  }
  async function init(){
    const owner=++generation
    busy.value=true
    const value=await storage.candidate()
    if(owner!==generation) return
    resume.value=value
    notice.value=storage.notice
    busy.value=false
  }
  async function run(intent:Intent, fresh=false){
    if(busy.value) return false
    const id=++generation
    const {request,safety,kind}=intent
    busy.value=true
    candidate.value=intent
    problem.value=undefined
    const ctrl=controller=new AbortController()
    try{
      if(fresh) await storage.fresh()
      if(generation!==id) return false
      if(safety && confirmed.value){
        barrier.value=true
        if(!storage.save(confirmed.value.request,true))
          throw new Problem('No pudimos proteger la sesión. Sal de la demostración e inicia otra.')
      }
      const result=await client(request,ctrl.signal)
      if(generation!==id) return false
      const log={...request,reference_date:result.dashboard.reference_date}
      if(kind==='reset'||kind==='start'||safety) barrier.value=false
      storage.save(log,barrier.value)
      confirmed.value={request:log,result}
      candidate.value=resume.value=undefined
      return true
    }catch(e){
      if(generation===id) problem.value=e instanceof Problem?e:failure(0,null)
      return false
    }finally{
      if(generation===id){busy.value=false;notice.value=storage.notice}
    }
  }
  function select(scenario:Scenario,timezone:string){
    if(busy.value) return
    exit()
    return run({request:{version:1,scenario,timezone,operations:[]},kind:'start',safety:false},true)
  }
  function recover(){
    if(resume.value) return run({request:resume.value,kind:'start',safety:false})
  }
  function retry(){
    if(candidate.value && problem.value?.code!=='conflict') return run(candidate.value)
  }
  function refresh(){
    if(confirmed.value) return run({request:confirmed.value.request,kind:'refresh',safety:false})
  }
  function reset(){
    if(!confirmed.value) return
    invalidate()
    return run({request:{...confirmed.value.request,operations:[]},kind:'reset',safety:false})
  }
  function discard(){
    if(!busy.value&&!barrier.value&&problem.value?.code!=='conflict'&&candidate.value?.kind==='submit') invalidate()
  }
  function submit(op:Operation){
    if(busy.value||!confirmed.value||barrier.value||problem.value?.code==='conflict') return
    const safety=op.op==='answer'||('entry' in op && op.entry.activity_type!=='rest'&&op.entry.discomfort!=='none')
    const base=confirmed.value.request
    if(atLimit.value){
      if(safety){barrier.value=true;storage.save(base,true)}
      problem.value=new Problem(limitMessage,'limit')
      return
    }
    return run({request:{...base,operations:[...base.operations,op]},kind:'submit',safety})
  }
  return {data,count,atLimit,barrier,notice,problem,busy,resume,candidate,
    init,select,recover,retry,reset,exit,discard,submit,refresh,dispose:()=>{invalidate();storage.dispose()}}
}
