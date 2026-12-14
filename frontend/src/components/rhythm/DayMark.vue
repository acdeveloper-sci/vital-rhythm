<script setup lang="ts">
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'
import { labels, type Day } from '../../api/types'
import { formatDay } from '../../app/dates'
import ActivityMark from './ActivityMark.vue'

const props = defineProps<{ day: Day, selected: boolean, preview: boolean }>()
const emit = defineEmits<{ selectDay: [date: string] }>()

// A crowded mixed day must retain both symbols, even if the rest is last.
const visible = computed(() => {
  const { entries, sessions, rests } = props.day
  if (entries.length <= 3) return entries
  if (sessions && rests) {
    const first = entries[0].entry.activity_type
    const other = entries.find(({ entry }) =>
      (entry.activity_type === 'rest') !== (first === 'rest'))
    if (other) return [entries[0], other]
  }
  return entries.slice(0, 2)
})
const minutes = computed(() => visible.value.flatMap(({ entry }) =>
  entry.activity_type === 'rest' ? [] : [entry.duration_minutes]))
const hiddenCount = computed(() => props.day.entries.length - visible.value.length)
const name = computed(() => {
  const { date, state, entries, sessions } = props.day
  const summary = state === 'active'
    ? `Día activo, ${sessions} ${sessions === 1 ? 'sesión' : 'sesiones'}`
    : state === 'rest' ? '' : 'Sin información'
  const records = entries.map(({ entry }) => entry.activity_type === 'rest'
    ? 'Descanso registrado'
    : `${labels[entry.activity_type]}, ${entry.duration_minutes} ${entry.duration_minutes === 1 ? 'minuto' : 'minutos'}`)
  return [formatDay(date), summary, ...records].filter(Boolean).join('. ')
})
</script>

<template>
  <component
    :is="preview ? 'div' : 'button'"
    class="day"
    :aria-label="name"
    v-bind="preview ? { role: 'img' } : { type: 'button', 'aria-pressed': selected, 'data-date': day.date }"
    v-on="preview ? {} : { click: () => emit('selectDay', day.date) }"
  >
    <span class="weekday">{{ formatDay(day.date, 'weekday') }}</span>
    <span class="number">{{ Number(day.date.slice(-2)) }}</span>
    <span class="stage" :class="{ multiple: visible.length > 1, dotted: day.state === 'unknown' }">
      <ActivityMark v-if="day.state === 'unknown'" type="unknown" />
      <ActivityMark v-for="row in visible" :key="row.activity_id" :type="row.entry.activity_type" />
      <span v-if="hiddenCount" class="more">+{{ hiddenCount }}</span>
    </span>
    <span class="values" :class="{ stacked: minutes.length > 2 || minutes.some(n => n >= 100) }">
      <span v-if="!minutes.length" class="dash">—</span>
      <template v-for="(value, index) in minutes" :key="index">
        <span v-if="index" class="separator"> · </span>
        <span :class="{ long: value >= 10000 }">{{ value }}</span>
      </template>
      <span v-if="minutes.some(n => n >= 10000)" class="expand">Ver</span>
    </span>
    <Check v-if="selected && !preview" class="selected" :size="18" :stroke-width="3" aria-hidden="true" />
  </component>
</template>

<style scoped>
.day {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-block: 10px 24px;
  position: relative;
  text-align: center;
  border-radius: 6px;
  font: 800 1rem/1.25 var(--heading);
  font-variant-numeric: tabular-nums;
}
button:hover { background: var(--surface); color: var(--primary-d) }
button[aria-pressed=true], button:active {
  background: var(--tint);
  box-shadow: inset 0 0 0 2px var(--primary);
  color: var(--primary-d);
}
button:focus-visible { z-index: 1 }
div.day { padding-block: 4px 12px }
div.day .stage { height: 76px; --mark-size: 40px }
div.day .multiple { --mark-size: 28px }
.selected { position: absolute; bottom: 4px; color: var(--primary) }
.weekday { color: var(--text2); font-size: .8125rem; text-transform: uppercase; letter-spacing: .04em }
.number { font-size: 1.25rem; margin-top: 2px }
.stage {
  --mark-size: 46px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  position: relative;
  isolation: isolate;
  height: 108px;
  width: 100%;
}
.stage::before {
  content: '';
  position: absolute;
  inset-inline: 0;
  border-top: 2px solid var(--line2);
  z-index: -1;
}
.dotted::before { border-top: 2px dotted var(--text2) }
.multiple { --mark-size: 30px }
.more {
  background: var(--primary-d);
  color: white;
  padding: 2px 5px;
  font-size: .875rem;
  border-radius: 4px;
}
.values { display: flex; justify-content: center; gap: .18em }
.stacked { flex-direction: column }
.stacked .separator, .expand { display: none }
.long { font-size: .875rem }
.dash { color: var(--text2) }
@container week (width < 420px) {
  .stage { --mark-size: 40px }
  .stage.dotted { --mark-size: 32px }
  .multiple { --mark-size: 28px }
  .values:has(.separator), .stacked { font-size: .8125rem }
  .values:has(.expand) > :not(.expand) { display: none }
  .expand { display: inline; color: var(--primary); text-decoration: underline }
  button:focus-visible { outline-offset: 0 }
}
</style>
