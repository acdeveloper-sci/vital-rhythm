<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { Check, Minus, Plus } from 'lucide-vue-next'
import { discomforts, efforts, labels, type ActivityRecord, type Entry } from '../api/types'
import { formatDay, offset, validDate } from '../app/dates'
import ActivityMark from '../components/rhythm/ActivityMark.vue'
import type { Problem } from '../api/demo'

const props=defineProps<{day:string; today:string; date:string; row?:ActivityRecord; personal?:boolean; operationIndex?:number; disabled:boolean; problem?:Problem}>()
const emit=defineEmits<{save:[entry:Entry];cancel:[];dirty:[]}>()
const original=props.row?.entry
const physical=original?.activity_type==='rest'?undefined:original
const draft=reactive({
  date:original?.activity_date??props.date, type:original?.activity_type,
  minutes:physical?.duration_minutes.toString()??'', distance:physical && 'distance_km' in physical?physical.distance_km?.replace('.',',')??'':'',
  effort:physical?.effort, discomfort:physical?.discomfort
})
const start=computed(()=>props.personal?'0001-01-01':offset(props.day,-13))
const today=computed(()=>props.day===props.today)
const travel=computed(()=>draft.type==='walk'||draft.type==='light_jog')
const errors=ref<Record<string,string>>({})
const form=ref<HTMLFormElement>()
watch(draft,()=>{emit('dirty');errors.value={}})
watch(()=>draft.type,value=>{
  if(!travel.value) draft.distance=''
  if(value==='rest'){
    draft.minutes=''
    draft.effort=draft.discomfort=undefined
  }
})
function focusInvalid(){
  nextTick(()=>form.value?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
}
watch(()=>props.problem,p=>{
  for(const issue of p?.fields??[]){
    const parts=issue.path.split('/')
    if(parts.includes('operations') && parts[parts.indexOf('operations')+1]!==String(props.operationIndex)) continue
    const key=parts.at(-1)
    // Union validation also returns issues for alternative entry shapes.
    if(issue.code==='not_applicable' || (key==='activity_type' && draft.type && issue.code==='invalid')) continue
    if(key && ['activity_date','activity_type','duration_minutes','distance_km','effort','discomfort'].includes(key))
      errors.value[key]='Revisa este valor.'
  }
  if(p) focusInvalid()
})
function save(){
  const {date,type,minutes,effort,discomfort}=draft
  const distance=draft.distance.trim().replace(',','.')
  const e:Record<string,string>={}
  if(!validDate(date)||date<start.value||date>props.day) e.activity_date=props.personal?'Elige una fecha válida que no sea futura.':'Elige una fecha de estas dos semanas.'
  if(!type) e.activity_type='Elige una actividad o descanso.'
  if(type && type!=='rest'){
    if(!/^[1-9][0-9]{0,5}$/.test(minutes)) e.duration_minutes='Escribe entre 1 y 999999 minutos enteros.'
    if(travel.value && distance && (!/^(0|[1-9][0-9]{0,5})([.][0-9]{1,3})?$/.test(distance)||!/[1-9]/.test(distance)))
      e.distance_km='Escribe una distancia positiva con hasta tres decimales.'
    if(!effort) e.effort='Elige el esfuerzo percibido.'
    if(!discomfort) e.discomfort='Indica si hubo molestias.'
  }
  errors.value=e
  if(Object.keys(e).length){focusInvalid();return}
  if(type==='rest') emit('save',{activity_date:date,activity_type:type})
  else if(type && effort && discomfort) emit('save',{
    activity_date:date, activity_type:type,duration_minutes:Number(minutes),effort,discomfort,
    ...(travel.value&&distance?{distance_km:distance}:{})
  })
}
function step(n:number){
  const next=Number(draft.minutes)+n
  if(Number.isInteger(next)&&next>=1&&next<=999999) draft.minutes=String(next)
}
</script>
<template>
  <div class="grid registration">
    <aside>
      <h1 tabindex="-1">{{row?'Editar actividad':'Registrar actividad'}}</h1>
      <p><template v-if="!personal">Usa solo datos ficticios. </template>Puedes registrar varias actividades en un día.</p>
      <div v-if="draft.type" class="actions notice">
        <ActivityMark :type="draft.type"/>
        <strong>{{labels[draft.type]}} {{draft.minutes?draft.minutes+' min':''}}</strong>
      </div>
    </aside>
    <form ref="form" novalidate @submit.prevent="save">
      <fieldset :disabled="disabled">
        <label class="title" for="date">Fecha</label>
        <div class="actions">
          <input id="date" v-model="draft.date" type="date" :min="start" :max="day"
            :aria-invalid="!!errors.activity_date" aria-describedby="date-info" required>
          <button class="btn" type="button" @click="draft.date=day">{{today?'Hoy':'Fecha de la demostración'}}</button>
          <button class="btn" type="button" @click="draft.date=offset(day,-1)">{{today?'Ayer':'Día anterior'}}</button>
        </div>
        <p id="date-info" :class="errors.activity_date?'invalid':'muted'">{{errors.activity_date || (validDate(draft.date)?formatDay(draft.date):'Selecciona una fecha')}}</p>
        <fieldset>
          <legend>Tipo de actividad</legend>
          <div class="choices">
            <label v-for="(label,key) in labels" :key="key">
              <input v-model="draft.type" type="radio" name="tipo" :value="key" :aria-invalid="!!errors.activity_type" aria-describedby="types-error">
              <ActivityMark :type="key"/>{{label}}<Check v-if="key===draft.type" :size="16"/>
            </label>
          </div>
          <span id="types-error" class="invalid">{{errors.activity_type}}</span>
        </fieldset>
        <p v-if="draft.type==='rest'">El descanso registrado se distingue de un día sin información.</p>
        <template v-else-if="draft.type">
          <label class="title" for="minutes">Duración (minutos)</label>
          <div class="actions">
            <button type="button" class="btn" aria-label="Restar cinco minutos" @click="step(-5)"><Minus/></button>
            <input id="minutes" v-model="draft.minutes" inputmode="numeric" :aria-invalid="!!errors.duration_minutes" aria-describedby="minutes-error" required>
            <button type="button" class="btn" aria-label="Sumar cinco minutos" @click="step(5)"><Plus/></button>
          </div>
          <div class="actions">
            <button v-for="n in [10,20,30,45]" :key="n" class="link" type="button" @click="draft.minutes=String(n)">{{n}} min</button>
          </div>
          <span id="minutes-error" class="invalid">{{errors.duration_minutes}}</span>
          <template v-if="travel">
            <label class="title" for="distance">Distancia en kilómetros (opcional)</label>
            <input id="distance" v-model="draft.distance" inputmode="decimal" :aria-invalid="!!errors.distance_km" aria-describedby="km-error">
            <span id="km-error" class="invalid">{{errors.distance_km}}</span>
          </template>
          <fieldset v-for="key in (['effort','discomfort'] as const)" :key="key">
            <legend>{{key==='effort'?'Esfuerzo percibido':'Molestias percibidas'}}</legend>
            <div class="choices">
              <label v-for="(label,value) in (key==='effort'?efforts:discomforts)" :key="value">
                <input v-model="draft[key]" type="radio" :name="key" :value="value"
                  :aria-describedby="key+'-error'" :aria-invalid="!!errors[key]">
                {{label}}<Check v-if="draft[key]===value" :size="16"/>
              </label>
            </div>
            <span :id="key+'-error'" class="invalid">{{errors[key]}}</span>
          </fieldset>
          <p v-if="['moderate','severe'].includes(draft.discomfort||'')" class="notice">Consulta a un profesional de salud sobre las molestias.</p>
        </template>
      </fieldset>
      <div class="actions save">
        <button class="btn action" :disabled="disabled">{{row?'Guardar cambios':'Guardar registro'}}</button>
        <button class="link" type="button" @click="$emit('cancel')">Cancelar</button>
      </div>
    </form>
  </div>
</template>
<style scoped>
.registration{grid-template-columns:minmax(0,4fr) minmax(0,8fr)}
fieldset{margin:0;border:0;padding:0;min-width:0}
fieldset fieldset,.title:not(:first-child){margin-top:24px}
legend,.title{display:block;padding:0;font:800 1.25rem var(--heading);margin-bottom:12px}
input:not([type=radio]){display:block;width:100%;max-width:240px;border:2px solid var(--field);border-radius:6px;background:white;min-height:54px;padding:8px 12px}
#minutes{width:6em;text-align:center;font-size:1.25rem}
.choices{display:flex;flex-wrap:wrap;gap:8px}
.choices label{position:relative;display:flex;align-items:center;justify-content:center;gap:6px;flex:1 1 104px;padding:12px 6px;background:var(--surface);border:2px solid var(--field);border-radius:6px;cursor:pointer;min-height:52px;text-align:center;font-weight:500;font-size:1rem}
.choices label:has(.mark){flex-direction:column}
.choices label:has(:checked){border-color:var(--primary);background:var(--tint);box-shadow:inset 0 0 0 1px var(--primary)}
.choices label:focus-within{outline:3px solid var(--primary);outline-offset:2px}
input[type=radio]{position:absolute;inset:0;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}
.invalid{display:block;color:var(--err);font-weight:700}
.invalid:not(:empty)::before{content:'⚠ '}
.save{padding:16px 0;margin-top:20px;border-top:1px solid var(--line2)}
@media(max-width:860px){.registration{grid-template-columns:minmax(0,1fr)}.save{background:var(--bg);position:sticky;bottom:0;padding-bottom:calc(16px + env(safe-area-inset-bottom))}}
@media(max-height:500px){.save{position:static}}
@media(max-width:390px){.actions{gap:8px}.btn{padding:8px 12px}}
</style>
