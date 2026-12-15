<script setup lang="ts">
import SuggestionPanel from './views/SuggestionPanel.vue'
import SafetyDialog from './components/SafetyDialog.vue'
import DemoProfile from './views/DemoProfile.vue'
import { localToday } from './app/dates'
import ActivityForm from './views/ActivityForm.vue'
import { locator, type ActivityRecord, type Entry, type Operation, type CheckIn, type Question } from './api/types'
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import BrandLockup from './components/BrandLockup.vue'
import AppNavigation from './components/AppNavigation.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import ActivityOverview from './views/ActivityOverview.vue'
import RhythmStrip from './components/rhythm/RhythmStrip.vue'
import Welcome from './views/Welcome.vue'
import ScenarioSelector from './views/ScenarioSelector.vue'
import PersonalApp from './personal/PersonalApp.vue'
import { Sessions } from './auth/session'
import type { Services } from './auth/config'
import './styles/account.css'
import { useNavigation, isPrivate } from './app/navigation'
import { useDemoSession } from './demo/session'
import { demoDashboard, limitMessage } from './api/demo'
import type { DemoResult, Scenario } from './api/types'

const props=defineProps<{services?:Services;unavailable?:boolean}>()
const sessions=props.services&&new Sessions(props.services)
const personalNotice=ref('')
const hidden=ref(false)
const session=useDemoSession()
const {data,busy,problem,notice,resume,count,atLimit,barrier}=session
const dashboard=computed(()=>data.value?.dashboard)
const action=shallowRef<Question|'alarm'|'alarm_closure'>()
const alarm=computed(()=>dashboard.value?.alarm_state==='active')
const warning=computed(()=>alarm.value ? dashboard.value!.recommendation.precautions.map(p=>p.text).join(' ') : '')
const urgent='Si la señal es actual o grave, busca atención urgente.'
function answer(value:CheckIn){
  action.value=undefined
  write({op:'answer',answer:value})
}
function correct(row:ActivityRecord){
  action.value={kind:'discomfort',...locator(row),text:'¿Cómo están las molestias de este registro?',confirmation:row.confirmation}
}
const preview=shallowRef<DemoResult>()
const message=ref('')
const selected=ref('')
const initialDate=ref('')
const item=shallowRef<ActivityRecord>()
const returnTo=ref<'inicio'|'historial'>('inicio')
const saved=ref(false)
const confirmMode=ref<'reset'|'exit'>()
const zone=ref(Intl.DateTimeFormat().resolvedOptions().timeZone || '')
const {route,editing,dirty,unresolved,navigate}=useNavigation(target=>{
  if(isPrivate(target)){
    if(data.value)return 'inicio'
    if(!sessions||sessions.blocked)return ''
    if(resume.value||session.candidate.value||busy.value)session.exit()
    return target
  }
  if(!target || target==='demo'){
    if(data.value) return 'inicio'
    if(!target && session.candidate.value) session.exit()
    return target
  }
  if(!data.value) return 'demo'
  if((target==='registrar'||target==='editar') && (atLimit.value||barrier.value||busy.value)) return 'inicio'
  if(target==='editar' && !item.value) return 'historial'
  if(target==='registrar' && !initialDate.value) initialDate.value=data.value.dashboard.reference_date
  return target
})
const now=ref(new Date())
const civilDay=computed(()=>dashboard.value?localToday(dashboard.value.timezone,now.value):'')
const active=computed(()=>!!data.value && route.value!=='' && route.value!=='demo')

watch([route,zone,resume],([view,tz,restoring],_,cleanup)=>{
  preview.value=undefined
  if(isPrivate(location.hash.slice(2)) && sessions || view || !tz || restoring || data.value) return
  const ctrl=new AbortController()
  cleanup(()=>ctrl.abort())
  demoDashboard({scenario:'DEMO-01',version:1,timezone:tz,operations:[]},ctrl.signal)
    .then(r=>{if(!ctrl.signal.aborted) preview.value=r}).catch(()=>{})
},{immediate:true})
let timer:number
onUnmounted(()=>clearInterval(timer))
onMounted(()=>{
  timer=window.setInterval(()=>now.value=new Date(),30000)
  if(!isPrivate(route.value))session.init()
  window.addEventListener('pagehide',()=>{hidden.value=true;session.dispose()})
  window.addEventListener('pageshow',event=>{if(event.persisted){hidden.value=false;if(!isPrivate(route.value))leave()}})
})
watch(route,(dest,old)=>{
  if(isPrivate(old)&&!isPrivate(dest)){
    dirty.value=unresolved.value=false
    if(dest==='demo')session.init()
  }
  if(dest)personalNotice.value=''
  action.value=undefined
  confirmMode.value=undefined
  if(old==='registrar'||old==='editar'){
    session.discard()
    item.value=undefined
    initialDate.value=''
  }
  if(old==='inicio'||old==='historial') returnTo.value=old
  if(!editing.value && !saved.value) message.value=''
  if(old==='inicio' || old==='historial'){saved.value=false;message.value=''}
})
const error=ref<HTMLElement>()
watch(problem,p=>{
  if(p) nextTick(()=>{
    if(!document.querySelector('form [aria-invalid="true"]:enabled'))error.value?.focus()
  })
})
function openForm(date:string,row?:ActivityRecord){
  saved.value=false
  message.value=''
  item.value=row
  initialDate.value=date
  navigate(row?'editar':'registrar')
}
async function refresh(){
  if(await session.refresh()){
    if(barrier.value) message.value='El cambio sigue sin confirmar. Restablece la demostración o sal de ella.'
    else if(item.value){
      item.value=dashboard.value?.timeline.days.flatMap(day=>day.entries).find(row=>row.activity_id===item.value?.activity_id)
      if(!item.value) cancel()
    }
  }
}
function cancel(){
  dirty.value=false
  const locatorId=item.value?.activity_id
  navigate(returnTo.value,true)
  nextTick(()=>{
    const target=locatorId?document.querySelector<HTMLElement>('[data-record="'+locatorId+'"] button'):
      document.querySelector<HTMLElement>('nav a[href="#/registrar"]')
    target?.focus()
  })
}
async function write(op:Operation){
  const current=dashboard.value?.timeline.days.flatMap(day=>day.entries)
  if('activity_id' in op && !current?.some(row=>row.activity_id===op.activity_id &&
    row.revision===op.revision && row.entry.activity_date===op.original_date)){
    await session.refresh()
    message.value='El registro cambió. Revisa los datos.'
    return
  }
  message.value=''
  if(await session.submit(op)) committed(op)
}
function changed(){
  dirty.value=true
  if(problem.value && problem.value.code!=='conflict') session.discard()
}
function save(entry:Entry){
  write(item.value?{op:'edit',...locator(item.value),entry}:{op:'add',entry})
}
function committed(op:Operation){
  if(op.op==='answer'){
    saved.value=false
    message.value=op.answer.kind==='alarm_closure'?'Cierre registrado.':op.answer.kind==='alarm'?'Señal comunicada.':'Respuesta guardada.'
    nextTick(()=>document.querySelector<HTMLElement>('[data-alarm], [data-message]')?.focus())
    return
  }
  dirty.value=false
  saved.value=true
  selected.value=op.op==='delete'?op.original_date:op.entry.activity_date
  message.value=op.op==='delete'?'Registro eliminado':op.op==='edit'?'Cambios guardados':'Actividad guardada'
  if(editing.value) navigate(returnTo.value,true)
  nextTick(()=>document.querySelector<HTMLElement>('[data-detail] h3')?.focus())
}
function skip(){document.getElementById('contenido')?.focus()}
async function start(id:Scenario){
  if(await session.select(id,zone.value)) navigate('inicio')
}
function leave(){
  dirty.value=false
  session.exit()
  saved.value=false
  selected.value=''
  message.value=''
  navigate('',true)
}
async function act(){
  const mode=confirmMode.value
  confirmMode.value=undefined
  if(mode==='exit') leave()
  else if(await session.reset()){
    dirty.value=false
    saved.value=false
    selected.value=''
    message.value='Demostración restablecida.'
    navigate('inicio',true)
  }
}
async function retry(){
  const intent=session.candidate.value
  if(await session.retry()){
    message.value='Cambio confirmado.'
    if(intent?.kind==='submit') committed(intent.request.operations.at(-1)!)
    else if(intent?.kind==='reset'){
      dirty.value=false
      selected.value=''
      saved.value=false
      message.value='Demostración restablecida.'
      navigate('inicio',true)
    }else if(intent?.kind==='start') navigate('inicio',true)
  }
}
</script>
<template>
  <PersonalApp v-if="sessions && isPrivate(route)" v-show="!hidden" :sessions="sessions" :route="route"
    :hidden="hidden" @go="navigate($event,true)" @dirty="dirty=$event" @unresolved="unresolved=$event"
    @notice="personalNotice=$event"/>
  <template v-else>
  <a class="skip" href="#contenido" @click.prevent="skip">Saltar al contenido</a>
  <header class="mast" :class="{active}">
    <div class="frame mast-in">
      <a :href="active?'#/inicio':'#/'" aria-label="Ritmo Vital"><BrandLockup/></a>
      <AppNavigation v-if="active && !editing" :route="route"/>
      <span v-if="!sessions||route" class="demo"><span><span class="wide">Modo </span>demostración</span></span>
    </div>
  </header>
  <main class="frame" id="contenido" tabindex="-1">
    <p v-if="personalNotice" class="notice" role="status">{{personalNotice}}</p>
    <div v-if="dashboard && (alarm || barrier || dashboard.alarm_state==='closed_today')" data-alarm tabindex="-1"
      :role="alarm || barrier?'alert':'status'" :class="alarm||barrier?'error':'notice'">
      <strong v-if="warning">{{warning}}</strong>
      <p v-if="barrier">{{busy?'Confirmación pendiente. Mantén las precauciones.':'No pudimos confirmar el cambio. Mantén las precauciones.'}} {{urgent}}</p>
      <p v-if="alarm||!barrier">{{dashboard.alarm_notice}}</p>
      <button v-if="alarm && !barrier" class="btn" :disabled="busy||atLimit||problem?.code==='conflict'" @click="action='alarm_closure'">Cerrar señal de alarma</button>
    </div>
    <div v-if="notice" role="status" class="notice">{{ notice }}</div>
    <div v-if="problem" class="error" role="alert" tabindex="-1" ref="error">
      {{ problem.message }}
      <button v-if="problem.code==='conflict' && data" class="link" @click="refresh">Actualizar registros</button>
      <button v-else-if="!atLimit && problem.code!=='conflict' && problem.code!=='config' && session.candidate.value" class="link" :disabled="busy" @click="retry">Reintentar</button>
    </div>
    <p v-if="busy" role="status">{{data?'Guardando cambios…':'Cargando demostración…'}}</p>
    <div v-else-if="message" data-message tabindex="-1" class="notice" role="status">{{ message }}
      <div v-if="saved" class="actions">
        <a href="#/historial" class="link" @click="saved=false">Ver historial</a>
        <a href="#/inicio" class="link" @click="saved=false">Volver al inicio</a>
        <button v-if="dashboard && !atLimit" class="link" @click="openForm(dashboard.reference_date)">Registrar otra</button>
      </div>
    </div>
    <div v-if="resume" class="narrow">
      <h1 tabindex="-1">¿Quieres retomar esta demostración?</h1>
      <div class="actions rule">
        <button class="btn primary" :disabled="busy" @click="(async()=>{if(await session.recover()) navigate('inicio',true)})()">Retomar demostración</button>
        <button class="btn" @click="session.exit(); navigate('demo',true)">Iniciar una nueva</button>
      </div>
    </div>
    <Welcome v-else-if="!route" :enabled="!!sessions && !sessions.blocked" :unavailable="unavailable||sessions?.blocked">
      <h2>Mi ritmo de actividad</h2>
      <template v-if="preview">
        <p>Ejemplo con datos ficticios de {{ preview.profile.display_name }}</p>
        <RhythmStrip :days="preview.dashboard.timeline.days" compact-preview/>
      </template>
      <div v-else class="rule">Catorce días de actividad y descanso</div>
    </Welcome>
    <template v-else-if="route==='demo'">
      <button v-if="!zone" class="btn" @click="zone='America/Bogota'">Usar la hora de Bogotá</button>
      <ScenarioSelector :busy="busy || !zone" @select="start"/>
    </template>
    <template v-else-if="data && dashboard">
      <p v-if="atLimit" class="notice" role="status">{{ limitMessage }}</p>
      <DemoProfile v-if="route==='perfil'" :profile="data.profile"/>
      <template v-if="route==='insights'">
        <h1 tabindex="-1">Insights</h1>
        <p class="lead">Cómo influyen tus registros en la recomendación</p>
        <SuggestionPanel v-if="!barrier" :dashboard="dashboard" :today="civilDay" insights :disabled="busy||atLimit"/>
      </template>
      <ActivityOverview v-if="route==='inicio'||route==='historial'" :profile="data.profile" :dashboard="dashboard" :history="route==='historial'"
        :disabled="busy||atLimit||barrier||problem?.code==='conflict'" :selected="selected" @select="selected=$event"
        @add="openForm" @edit="openForm($event.entry.activity_date,$event)"
        @correct="correct" @remove="write({op:'delete',...locator($event)})">
        <SuggestionPanel v-if="!barrier" :dashboard="dashboard" :today="civilDay" :insights="false" :disabled="busy||atLimit||problem?.code==='conflict'" @answer="action=$event"/>
        <p v-else class="error">Recomendación en pausa. Mantén las precauciones. {{urgent}}</p>
      </ActivityOverview>
      <ActivityForm v-if="editing" :today="civilDay" :day="dashboard.reference_date" :date="initialDate"
        :row="item" :operation-index="count" :disabled="busy||atLimit||barrier||problem?.code==='conflict'" :problem="problem"
        @save="save" @dirty="changed" @cancel="cancel"/>
      <button class="link report" :disabled="busy||barrier||problem?.code==='conflict'" @click="action='alarm'">Comunicar señal de alarma</button>
      <SafetyDialog v-if="action" :action="action" :dashboard="dashboard" :warning="warning || (action==='alarm'?urgent:'')"
        @cancel="action=undefined" @submit="answer"/>
      <footer class="rule row">
        <span class="muted">{{ count }} de 32 cambios</span><strong v-if="count===31">Queda un cambio disponible.</strong>
        <div class="actions">
          <button class="link" @click="confirmMode='reset'">Restablecer demostración</button>
          <button class="link" @click="confirmMode='exit'">Salir de la demostración</button>
        </div>
      </footer>
    </template>
  </main>
  <ConfirmDialog v-if="confirmMode" :title="confirmMode==='reset'?'¿Restablecer la demostración?':'¿Salir de la demostración?'" @cancel="confirmMode=undefined">
    <p v-if="warning||barrier" class="error">{{warning}} {{barrier?urgent:''}}</p>
    <p>Se perderán los cambios de este ejemplo.</p>
    <div class="actions">
      <button class="btn" @click="confirmMode=undefined">Cancelar</button>
      <button class="btn primary" @click="act">{{confirmMode==='reset'?'Restablecer':'Salir'}}</button>
    </div>
  </ConfirmDialog>
  </template>
</template>
