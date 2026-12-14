<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowReactive, shallowRef, watch } from 'vue'
import { localToday } from '../app/dates'
import { accounts, type PrivateRoute } from '../app/navigation'
import { Owner, type Sessions } from '../auth/session'
import type { AccountRoute, Step } from '../auth/config'
import type { ActivityRecord, CheckIn, Question } from '../api/types'
import { locator } from '../api/types'
import type { Intent } from '../api/personal'
import BrandLockup from '../components/BrandLockup.vue'
import AppNavigation from '../components/AppNavigation.vue'
import AccountForm from '../views/AccountForm.vue'
import ProfileForm from '../views/ProfileForm.vue'
import ActivityOverview from '../views/ActivityOverview.vue'
import ActivityForm from '../views/ActivityForm.vue'
import SuggestionPanel from '../views/SuggestionPanel.vue'
import SafetyDialog from '../components/SafetyDialog.vue'
import { Workspace } from './workspace'

const props=defineProps<{route:PrivateRoute;sessions:Sessions;hidden:boolean}>()
const emit=defineEmits<{go:[PrivateRoute|''];dirty:[boolean];unresolved:[boolean];notice:[string]}>()
const account=computed(()=>Object.hasOwn(accounts,props.route)?props.route as AccountRoute:undefined)
const view=computed(()=>props.route.split('/')[1])
const editing=computed(()=>['registrar','editar'].includes(view.value))
const email=ref(''),status=ref(''),dirty=ref(false),checking=ref(false)
const selected=ref(''),date=ref(''),from=ref(''),to=ref('')
const row=shallowRef<ActivityRecord>()
const question=shallowRef<Question|'alarm'|'alarm_closure'>()
const back=ref<PrivateRoute>('personal/inicio')
const work=shallowRef<Workspace>()
const d=computed(()=>work.value?.dashboard)
const locked=computed(()=>!!(work.value?.busy||work.value?.pending||!work.value?.ready))
const warning=computed(()=>d.value?.alarm_state==='active'?d.value.recommendation.precautions.map(p=>p.text).join(' '):'')
const urgency='Si la señal es actual o grave, busca atención urgente.'
const unresolved=computed(()=>!!(work.value?.barrier||work.value?.pending||work.value?.saved))
let owner:Owner
let transition=false
let returning=false
let affected=''
let observedDay=''
const rollover=ref(false)
watch(d,snapshot=>{
  if(snapshot){
    observedDay=localToday(snapshot.timezone,new Date())
    rollover.value=false
  }
})
function recheck(){
  const w=work.value
  if(!w?.owner.live||document.hidden||!w.ready||!w.dashboard||w.busy)return
  if(w.owner.due)void w.owner.access().catch(()=>{})
  if(localToday(w.dashboard.timezone,new Date())!==observedDay)rollover.value=true
  if(rollover.value&&!dirty.value&&!unresolved.value&&!question.value&&!editing.value)void refresh()
}
const timer=window.setInterval(recheck,30000)
document.addEventListener('visibilitychange',recheck)
onBeforeUnmount(()=>{
  clearInterval(timer)
  document.removeEventListener('visibilitychange',recheck)
})
function focus(selector='main h1'){
  nextTick(()=>document.querySelector<HTMLElement>(selector)?.focus({preventScroll:false}))
}
function change(value=true){dirty.value=value;emit('dirty',value)}
watch(unresolved,v=>emit('unresolved',v),{flush:'sync'})
function discard(){
  rollover.value=false
  observedDay=affected=''
  work.value?.dispose()
  work.value=undefined
  email.value=selected.value=date.value=from.value=to.value=status.value=''
  row.value=question.value=undefined
  checking.value=false
  change(false)
}
function expired(){
  discard()
  status.value='Tu sesión venció. Vuelve a iniciar sesión.'
  emit('go','entrar')
}
function end(){
  void owner?.retire()
  discard()
}
function beforeUnload(event:BeforeUnloadEvent){
  if(dirty.value||unresolved.value){event.preventDefault();event.returnValue=true}
}
window.addEventListener('beforeunload',beforeUnload)
onBeforeUnmount(()=>{window.removeEventListener('beforeunload',beforeUnload);end()})
async function logout(){
  if((dirty.value||unresolved.value)&&!confirm(unresolved.value?
    'Si sales, perderás los datos sin confirmar. Mantén las precauciones y vuelve a informar cualquier señal. ¿Cerrar sesión?':
    '¿Descartar los cambios sin guardar y cerrar sesión?'))return
  const current=owner
  const done=current.retire(true)
  discard()
  checking.value=true
  const success=await done
  if(current!==owner||props.hidden||!checking.value)return
  emit('go','')
  emit('notice',props.sessions.blocked?'No pudimos borrar la sesión. Cierra esta pestaña antes de continuar.':
    success?'Sesión cerrada en esta pestaña.':'Se borró la sesión local. No pudimos confirmar el cierre remoto.')
}
function done(step:Step,address:string){
  email.value=address
  transition=true
  status.value=step==='code'?'Si corresponde, recibirás un código por correo.':
    step==='login'?'Listo. Inicia sesión para continuar.':step==='confirm'?'Escribe el código enviado a tu correo.':''
  emit('go',step==='signedIn'?'personal/inicio':step==='login'?'entrar':step==='code'?'restablecer':
    step==='reset'?'recuperar':'confirmar')
}
function routeReady(w:Workspace){
  if(!w.ready||!w.owner.live)return
  if(w.onboarding){
    if(view.value!=='configurar')emit('go','personal/configurar')
  }else if(view.value==='configurar')emit('go','personal/inicio')
  else if(view.value==='editar'&&!row.value)emit('go','personal/historial')
  else if(view.value==='historial'&&!w.listed&&!w.pageFailed)void list()
}
async function refresh(){
  const w=work.value!
  const saved=!!w.saved
  if(await w.refresh()&&w.owner.live){
    if(saved)afterWrite(w)
    else routeReady(w)
  }
  if(w.owner.live)focus(w.ready?'main h1':'[data-error]')
}
watch(()=>[props.route,props.hidden] as const,async([route,hidden],previous)=>{
  const prior=previous?.[0]
  if(hidden){end();return}
  question.value=undefined
  change(false)
  if(prior==='personal/inicio'||prior==='personal/historial')back.value=prior
  if(!editing.value){date.value='';row.value=undefined}
  if(account.value){
    if(!transition){
      const notice=status.value
      end()
      if(notice.startsWith('Tu sesión'))status.value=notice
    }else void owner?.retire()
    const current=owner=new Owner(props.sessions,expired)
    const probe=!transition&&account.value==='entrar'&&!status.value
    transition=false
    checking.value=probe
    if(probe){
      const auth=props.sessions.services.auth
      const available=await props.sessions.queue(()=>auth.session()).catch(()=>undefined)
      if(!current.live)return
      checking.value=false
      if(available){emit('go','personal/inicio');return}
      if(props.sessions.blocked){emit('go','');emit('notice','Cierra esta pestaña antes de continuar.');return}
    }
    focus()
    return
  }
  if(!work.value){
    if(transition){owner.adopt();void owner.retire()}
    else void owner?.retire()
    transition=false
    checking.value=false
    status.value=email.value=''
    owner=new Owner(props.sessions,expired)
    work.value=shallowReactive(new Workspace(owner))
    await refresh()
  }else{
    if(route!==prior){
      selected.value=''
      if(!returning)work.value.notice=''
      else selected.value=affected
      returning=false
    }
    routeReady(work.value)
  }
},{immediate:true})
async function list(more=false){
  const w=work.value!
  await w.list({from:from.value||undefined,to:to.value||undefined},more)
  if(w.owner.live&&view.value==='historial')focus(w.pageFailed?'[data-error]':'[data-count]')
}
function edit(day:string,item?:ActivityRecord){
  row.value=item
  date.value=day
  emit('go',item?'personal/editar':'personal/registrar')
}
function cancel(){
  const id=row.value?.activity_id
  change(false)
  emit('go',back.value)
  focus(id?'[data-record="'+id+'"] button':'nav a[href="#/personal/registrar"]')
}
function afterWrite(w:Workspace){
  change(false)
  selected.value=affected
  if(editing.value||view.value==='configurar'){
    returning=true
    emit('go',editing.value?back.value:'personal/inicio')
  }
  else routeReady(w)
  focus('[data-warning], [data-success]')
}
async function write(intent?:Intent){
  const w=work.value!
  if(w.busy)return
  if(intent){
    if(!w.dashboard&&intent.op!=='profile')return
    if(w.dashboard&&localToday(w.dashboard.timezone,new Date())!==observedDay){
      rollover.value=true
      return
    }
    const day=intent.op==='delete'?intent.target.original_date:
      intent.op==='edit'||intent.op==='add'?intent.data.activity_date:''
    affected=w.dashboard?.timeline.days.some(group=>group.date===day)?day:''
  }
  if(await w.write(intent)&&w.owner.live)afterWrite(w)
  else if(w.owner.live){
    if(w.review){
      selected.value=''
      change(false)
      if(view.value==='editar')emit('go','personal/historial')
      else routeReady(w)
    }
    if(!w.problem?.fields.length)focus('[data-error]')
  }
}
function reloadDay(){
  if(dirty.value&&!confirm('¿Descartar los cambios sin guardar y actualizar la fecha?'))return
  change(false)
  if(editing.value)emit('go',back.value)
  void refresh()
}
function answer(data:CheckIn){
  question.value=undefined
  void write({op:'answer',data})
}
function correct(item:ActivityRecord){
  question.value={kind:'discomfort',...locator(item),text:'¿Cómo están las molestias de este registro?',confirmation:item.confirmation}
}
</script>
<template>
  <div v-if="!hidden">
    <a class="skip" href="#contenido" @click.prevent="($refs.main as HTMLElement).focus()">Saltar al contenido</a>
    <header class="mast" :class="{active:!!work}">
      <div class="frame mast-in">
        <a :href="work?'#/personal/inicio':'#/'" aria-label="Ritmo Vital"><BrandLockup/></a>
        <AppNavigation v-if="work?.ready && d && !editing" personal :route="view"/>
      </div>
    </header>
    <main class="frame" id="contenido" ref="main" tabindex="-1">
      <p v-if="status" role="status" class="notice">{{status}}</p>
      <p v-if="checking" role="status">Comprobando sesión…</p>
      <AccountForm v-else-if="account" :key="account" :route="account" :email="email" :act="owner.act"
        @done="done" @cancel="emit('go','')"/>
      <template v-else-if="work">
        <div v-if="warning||work.barrier||d?.alarm_notice" data-warning tabindex="-1"
          :class="warning||work.barrier?'error':'notice'" :role="warning||work.barrier?'alert':'status'">
          <strong v-if="warning">{{warning}}</strong>
          <p v-if="work.barrier">{{work.busy?'Cambio pendiente. Mantén las precauciones.':'No pudimos confirmar el cambio. Mantén las precauciones.'}} {{urgency}}</p>
          <p v-if="warning||!work.barrier">{{d?.alarm_notice}}</p>
          <button v-if="warning" class="btn" :disabled="locked" @click="question='alarm_closure'">Cerrar señal de alarma</button>
        </div>
        <div v-if="rollover" class="notice" role="alert">
          Cambió el día. Actualiza los datos y revisa la fecha antes de guardar.
          <button class="link" :disabled="work.busy||!!work.pending" @click="reloadDay">Actualizar datos</button>
        </div>
        <div v-if="work.problem" role="alert" data-error tabindex="-1" class="error">
          {{work.problem.message}}
          <button class="link" v-if="work.pending" :disabled="work.busy" @click="write()">Reintentar el mismo cambio</button>
          <button class="link" v-else-if="!work.ready" :disabled="work.busy" @click="refresh">Reintentar</button>
          <button class="link" v-else-if="work.pageFailed" :disabled="work.busy" @click="list(!!work.cursor)">Reintentar historial</button>
        </div>
        <p v-if="work.busy" role="status">{{work.pending?'Guardando cambios…':'Cargando tus datos…'}}</p>
        <p v-else-if="work.notice" data-success tabindex="-1" role="status" class="notice">{{work.notice}}</p>
        <ProfileForm v-if="work.ready&&(work.onboarding||view==='perfil')" :key="work.profile?.state_version"
          :profile="work.profile" :email="owner.email" :disabled="locked" :problem="work.problem" @dirty="change()"
          @save="write({op:'profile',data:$event})"/>
        <template v-if="work.ready && d && work.profile">
          <ActivityOverview v-if="view==='inicio'||view==='historial'" :dashboard="d" :profile="work.profile"
            :history="view==='historial'" :records="view==='historial'?work.rows:undefined"
            :selected="selected" :disabled="locked" @select="selected=$event"
            @add="edit" @edit="edit($event.entry.activity_date,$event)" @correct="correct"
            @remove="write({op:'delete',target:locator($event)})">
            <SuggestionPanel v-if="!work.barrier&&!rollover" personal :dashboard="d" :today="d.reference_date"
              :insights="false" :disabled="locked" @answer="question=$event"/>
            <p v-else>Recomendación en pausa. Mantén las precauciones.</p>
            <template #filters>
              <form class="history-filter actions" @submit.prevent="list()">
                <label>Desde<input type="date" v-model="from" :disabled="locked"></label>
                <label>Hasta<input type="date" v-model="to" :disabled="locked"></label>
                <button class="btn" :disabled="locked">Aplicar fechas</button>
              </form>
            </template>
            <template #pagination>
              <p role="status" data-count tabindex="-1" v-if="work.listed">
                {{work.rows.length?'Registros cargados · '+work.rows.length:'No hay registros en este intervalo.'}}
                {{work.cursor?'':work.rows.length?'Fin del historial.':''}}
              </p>
              <button v-if="work.cursor" class="btn" :disabled="locked" @click="list(true)">Cargar más</button>
            </template>
          </ActivityOverview>
          <ActivityForm v-if="editing&&(row||view==='registrar')" personal :day="d.reference_date"
            :today="d.reference_date" :date="date||d.reference_date" :row="row" :disabled="locked" :problem="work.problem"
            @dirty="change()" @cancel="cancel" @save="write(row?{op:'edit',target:locator(row),data:$event}:{op:'add',data:$event})"/>
          <template v-if="view==='insights'">
            <h1 tabindex="-1">Insights</h1>
            <p class="lead">Cómo influyen tus registros en la recomendación</p>
            <SuggestionPanel v-if="!work.barrier&&!rollover" personal :dashboard="d" :today="d.reference_date" insights :disabled="locked"/>
          </template>
          <button class="link report" :disabled="locked" @click="question='alarm'">Comunicar señal de alarma</button>
          <SafetyDialog v-if="question" :action="question" :dashboard="d" :warning="warning||(work.barrier||question==='alarm'?urgency:'')"
            @cancel="question=undefined" @submit="answer"/>
        </template>
        <footer class="rule actions">
          <a class="link" href="#/demo">Explorar demostración</a>
          <button class="link" @click="logout">Cerrar sesión</button>
        </footer>
      </template>
    </main>
  </div>
</template>
