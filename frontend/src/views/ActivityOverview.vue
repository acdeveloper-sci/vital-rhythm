<script setup lang="ts">
import { computed, ref } from 'vue'
import { Pencil, Trash2, Plus } from 'lucide-vue-next'
import { labels, efforts, discomforts, type ActivityRecord, type Dashboard } from '../api/types'
import { formatDay } from '../app/dates'
import RhythmStrip from '../components/rhythm/RhythmStrip.vue'
import ActivityMark from '../components/rhythm/ActivityMark.vue'

const props=defineProps<{profile:{display_name:string}; dashboard:Dashboard; records?:ActivityRecord[]; history:boolean; disabled:boolean; selected:string}>()
defineEmits<{
  select:[date:string]; add:[date:string]; edit:[item:ActivityRecord]; remove:[item:ActivityRecord]
  correct:[item:ActivityRecord]
}>()
const t=computed(()=>props.dashboard.timeline)
const ordered=computed(()=>[...t.value.days].reverse())
const groups=computed(()=>{
  if(!props.records)return ordered.value
  const days=new Map<string,ActivityRecord[]>()
  for(const row of props.records){
    const date=row.entry.activity_date
    if(!days.has(date))days.set(date,[])
    days.get(date)!.push(row)
  }
  return Array.from(days,([date,entries])=>({date,entries}))
})
const recent=computed(()=>ordered.value.find(d=>d.entries.length))
const day=computed(()=>t.value.days.find(d=>d.date===props.selected))
const deleting=ref('')
const stats=computed(()=>{
  const v=t.value
  return [
    [v.total.minutes,'minutos de actividad'],[v.total.sessions,'sesiones'],[v.active_days,'días activos'],
    ...(props.history ? [[v.rest_days,'días de descanso'],[v.unknown_days,'días sin información']]
       : [[v.types.length,'tipos de actividad']])
  ]
})
function km(n:string){ return n.replace('.',',')+' km' }
function describe(row:ActivityRecord) {
  const e=row.entry
  if(e.activity_type==='rest') return 'Descanso registrado'
  return labels[e.activity_type]+' · '+e.duration_minutes+' min'+
    ('distance_km' in e && e.distance_km?' · '+km(e.distance_km):'')
}
</script>
<template>
  <div :class="{grid:!history,overview:true}">
    <section>
      <div class="eyebrow">{{formatDay(dashboard.reference_date)}}</div>
      <h1 tabindex="-1">{{history?'Historial':'Hola, '+profile.display_name}}</h1>
      <p v-if="!recent" class="lead">No hay registros en estas dos semanas.</p>
      <div v-else-if="!history" class="recent">
        <h3>Tu último registro</h3>
        <span class="muted">{{formatDay(recent.date)}}</span>
        <div v-for="row in recent.entries" :key="row.activity_id" class="actions">
          <ActivityMark :type="row.entry.activity_type"/>{{describe(row)}}
        </div>
      </div>
      <dl class="stats" :class="{five:history}">
        <div v-for="[value,name] in stats" :key="name"><dt>{{name}}</dt><dd>{{value}}</dd></div>
      </dl>
      <a v-if="!history" class="link compact" href="#idea" @click.prevent="($refs.idea as HTMLElement).focus()">Ver recomendación</a>
    </section>
    <section v-if="!history" ref="idea" id="idea" tabindex="-1"><slot/></section>
    <section class="staff-block">
      <div class="row">
        <h2>Mi ritmo de actividad</h2>
        <span class="muted">{{formatDay(t.days[0].date,'short')}} – {{formatDay(t.days[13].date,'short')}}</span>
      </div>
      <p>Selecciona un día para ver los detalles.</p>
      <RhythmStrip :days="t.days" :selected-date="selected" @select-day="deleting=''; $emit('select',$event)"/>
      <p class="sr" role="status">{{ day ? formatDay(day.date)+'. '+day.sessions+' sesiones y '+day.rests+' descansos.' : '' }}</p>
    </section>
  </div>
  <div :class="{grid:history,history}">
    <section v-if="history" class="rule">
      <h2>Distribución de actividades</h2>
      <p>{{t.types.length}} de 4 tipos realizados</p>
      <div v-for="(totals,type) in t.by_type" :key="type" class="distribution">
        <ActivityMark :type="type"/>
        <div><strong>{{labels[type]}}</strong> · {{totals.minutes}} min
          <div class="muted">{{totals.sessions}} sesiones</div>
          <div v-if="totals.applicable">{{totals.km ? km(totals.km)+' en '+totals.measured+' de '+totals.applicable+' sesiones':'Sin distancia registrada'}}</div>
        </div>
      </div>
      <p v-if="t.total.applicable">{{ t.total.km ? 'Distancia registrada en '+t.total.measured+' de '+t.total.applicable+' sesiones · '+km(t.total.km) : 'Sin distancia registrada' }}</p>
      <p>Descansos registrados · {{t.rest_entries}}<br>Días activos consecutivos al cierre · {{t.trailing_run}}<br>Mayor serie de días activos · {{t.longest_run}}</p>
    </section>
    <section v-if="day || history" class="rule" aria-label="Detalle de registros">
      <div class="row"><h2>{{day?'Detalle del día':records?'Todos los registros':'Registros'}}</h2>
        <button v-if="day && history" class="link" @click="$emit('select','')">Ver todos los días</button>
      </div>
      <slot v-if="!day" name="filters"/>
      <article v-for="group in (day?[day]:groups)" :key="group.date" :data-detail="group.date">
        <h3 tabindex="-1">{{formatDay(group.date)}}</h3>
        <span v-if="!group.entries.length" class="muted">Sin información</span>
        <div v-for="row in group.entries" :key="row.activity_id" class="record" :data-record="row.activity_id">
          <div class="distribution">
            <ActivityMark :type="row.entry.activity_type"/>
            <div><strong>{{describe(row)}}</strong>
              <div v-if="row.entry.activity_type!=='rest'" class="muted">
                Esfuerzo · {{efforts[row.entry.effort]}} · Molestias · {{discomforts[row.entry.discomfort]}}
              </div>
            </div>
          </div>
          <div v-if="deleting===row.activity_id" class="notice" @keydown.esc="deleting=''">
            <strong>¿Eliminar este registro?</strong> {{describe(row)}} · {{formatDay(group.date,'short')}}
            <div class="actions">
              <button ref="abortDelete" class="link" @click="deleting=''">Cancelar</button>
              <button class="btn danger" :disabled="disabled" @click="deleting='';$emit('remove',row)">Eliminar</button>
            </div>
          </div>
          <div v-else class="actions">
            <button class="link" :disabled="disabled" @click="$emit('edit',row)"><Pencil :size="18"/> Editar</button>
            <button class="link" :disabled="disabled" @click="deleting=row.activity_id; $nextTick(()=>($refs.abortDelete as HTMLButtonElement[])?.[0]?.focus())"><Trash2 :size="18"/> Eliminar</button>
            <button v-if="row.confirmation && row.entry.activity_type!=='rest' && row.entry.discomfort==='mild'" class="link"
              :disabled="disabled" @click="$emit('correct',row)">Revisar respuesta</button>
          </div>
        </div>
        <button v-if="day || !group.entries.length" class="link" :disabled="disabled" @click="$emit('add',group.date)"><Plus :size="18"/> Añadir un registro</button>
      </article>
      <slot v-if="!day" name="pagination"/>
    </section>
  </div>
</template>
<style scoped>
.overview.grid{grid-template-columns:minmax(0,7fr) minmax(0,5fr);align-items:start}
.eyebrow{margin-bottom:16px}
.recent{margin-top:32px}
.recent .actions{margin-top:12px;font-size:1.125rem;font-weight:500}
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:2px solid var(--text);margin:32px 0 0}
.stats.five{grid-template-columns:repeat(5,minmax(0,1fr));margin-bottom:48px}
.stats div{display:flex;flex-direction:column-reverse;padding:16px 8px 0 0;justify-content:flex-end}
dt{color:var(--text2);font-size:1rem}
dd{margin:0;font:800 clamp(2rem,3.5vw,3.25rem)/1.3 var(--heading);letter-spacing:-.04em;color:var(--primary)}
.staff-block{grid-column:1/-1}
.history{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}
article{margin-block:24px;border-top:1px solid var(--line2);padding-top:16px}
.distribution{display:flex;align-items:center;gap:16px;padding:16px 0}
.distribution+.distribution,.record+.record{border-top:1px solid var(--line)}
.distribution :deep(.mark){flex:none;--mark-size:44px}
.compact{display:none}
@media(max-width:860px){
  .overview.grid,.history{grid-template-columns:minmax(0,1fr)}
  .stats,.stats.five{grid-template-columns:repeat(2,minmax(0,1fr))}
  .compact{display:inline-flex}
  #idea{grid-row:3}
}
</style>
