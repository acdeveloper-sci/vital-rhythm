<script setup lang="ts">
import { computed } from 'vue'
import { labels, type Dashboard, type Question } from '../api/types'
import { formatDay } from '../app/dates'
import ActivityMark from '../components/rhythm/ActivityMark.vue'

const props=defineProps<{personal?:boolean; dashboard:Dashboard; today:string; insights:boolean; disabled:boolean}>()
defineEmits<{answer:[question:Question]}>()
const idea=computed(()=>props.dashboard.recommendation)
const focus={gentle:'Suave',habitual:'Habitual',recovery:'Recuperación',variety:'Variedad'}
const restrictions={
  alarm:'Señal de alarma', discomfort_hold:'Molestias registradas', conflict:'Respuestas por revisar',
  mild_check:'Molestias por confirmar', insufficient_history:'Faltan registros para orientar la actividad',
  gap:'Periodo sin información', return:'Regreso tras una pausa',missing_logs:'Registros incompletos',
  rest:'Descanso',recent_intense:'Esfuerzo intenso reciente',resolved_today:'Molestias resueltas en esta fecha',
  post_closure_today:'Cierre en esta fecha'
}
function context(q:Question){
  if(q.kind==='gap') return ''
  const entries=props.dashboard.timeline.days.find(d=>d.date===q.original_date)?.entries??[]
  const i=entries.findIndex(r=>r.activity_id===q.activity_id)
  if(i<0)return formatDay(q.original_date)+' · Registro anterior'
  const entry=entries[i].entry
  return formatDay(q.original_date,'short')+' · '+labels[entry.activity_type]+' · Registro '+(i+1)
}
</script>
<template>
  <div :class="insights?'facts':'idea'" data-decision>
    <div>
      <h2>{{ idea.kind==='activity'?'Una idea para mañana':'Para mañana' }}</h2>
      <div>{{ formatDay(idea.target_date) }}</div>
      <div v-if="dashboard.reference_date!==today">Ejemplo con fecha fija · {{ formatDay(dashboard.reference_date) }}</div>
    </div>
    <div>
      <h3 class="actions">
        <ActivityMark v-if="idea.kind!=='caution'" :type="idea.kind==='activity'?idea.activity:'rest'"/>
        {{ idea.kind==='activity'?labels[idea.activity]:idea.kind==='rest'?'Descanso':'Antes de continuar' }}
      </h3>
      <strong v-if="idea.kind!=='caution'">Enfoque · {{focus[idea.focus]}}</strong>
      <p>{{idea.explanation}}</p>
      <template v-if="idea.kind==='activity' && idea.minutes!==undefined && idea.historical_minutes!==undefined && !idea.restrictions.length">
        <strong v-if="!idea.explanation.includes('Referencia histórica')">Referencia histórica · {{idea.minutes}} min</strong>
        <div>Es una idea, no una indicación.</div>
      </template>
      <p v-for="r in idea.restrictions" :key="r">{{restrictions[r]}}</p>
      <strong v-for="p in idea.precautions" :key="p.code" class="precaution">{{p.text}}</strong>
      <template v-for="(q,i) in idea.questions" :key="i">
        <p>{{context(q)}}<br v-if="context(q)">{{q.text}}</p>
        <button v-if="!insights" class="btn" :disabled="disabled" @click="$emit('answer',q)">Responder</button>
      </template>
      <a v-if="insights && idea.questions.length" class="link" :href="personal?'#/personal/inicio':'#/inicio'">Responder en Inicio</a>
      <a v-if="idea.questions.some(q=>q.kind==='gap')" class="link" :href="personal?'#/personal/registrar':'#/registrar'">Completar registros</a>
    </div>
    <div v-if="insights">
      <h2>En estas dos semanas</h2>
      <div>Sesiones · {{idea.factors.sessions}}<br>Días activos · {{idea.factors.active_days}}<br>
        Sesiones intensas recientes · {{idea.factors.recent_intense}}
        <div v-if="idea.factors.days_since_activity!==undefined">Días desde la última actividad registrada · {{idea.factors.days_since_activity}}</div>
      </div>
    </div>
    <div v-else class="row support">
      <span>Según tus registros</span><a class="link" :href="personal?'#/personal/insights':'#/insights'">Ver Insights</a>
    </div>
  </div>
</template>
<style scoped>
.idea{background:var(--primary);color:white;border-radius:6px;padding:clamp(20px,3.8vw,40px);display:grid;gap:20px}
.idea .link{color:white}
.idea .btn{background:var(--surface);margin-inline-end:12px}
.idea .btn:disabled{background:var(--tint);color:var(--text2)}
.idea :focus-visible{outline-color:white}
.idea h2{margin-bottom:6px;font-size:1.25rem}
.idea h3{font-size:clamp(1.625rem,3vw,2.375rem);margin-bottom:12px}
.idea :deep(.mark){outline:2px solid white}
.support{border-top:1px solid #ffffff80;padding-top:12px}
.precaution{display:block;margin-block:12px}
.facts>div:nth-child(2){display:block}
@media(min-width:861px){
  .facts>div:first-child{float:left;width:30%;display:block}
  .facts>div:nth-child(2){padding-left:34%}
  .facts>div:last-child{clear:both}
}
</style>
