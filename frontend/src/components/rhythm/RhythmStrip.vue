<script setup lang="ts">
import { computed } from 'vue'
import { labels, type Day } from '../../api/types'
import ActivityMark from './ActivityMark.vue'
import DayMark from './DayMark.vue'

const props = defineProps<{ days: readonly Day[], selectedDate?: string, compactPreview?: boolean }>()
const emit = defineEmits<{ selectDay: [date: string] }>()
const weeks = computed(() => [props.days.slice(0, 7), props.days.slice(7)])
</script>

<template>
  <div class="rhythm" :class="{ preview: compactPreview }">
    <div class="weeks">
      <div v-for="(week, index) in weeks" :key="index" class="week">
        <div class="caption">
          <h3>Semana {{ index + 1 }}</h3>
          <span>Minutos por sesión</span>
        </div>
        <div class="staff">
          <template v-for="(day, position) in week" :key="day.date">
            <span v-if="position" class="continuation" :class="'before-' + position">
              Semana {{ index + 1 }} (continuación)
            </span>
            <DayMark
              :day="day"
              :selected="day.date === selectedDate"
              :preview="!!compactPreview"
              @select-day="emit('selectDay', $event)"
            />
          </template>
        </div>
      </div>
    </div>
    <ul class="legend" aria-label="Leyenda de actividades">
      <li v-for="(label, type) in labels" :key="type"><ActivityMark :type="type" />{{ label }}</li>
      <li><ActivityMark type="unknown" />Sin información</li>
    </ul>
    <p>Un día sin información no es un día de descanso.</p>
  </div>
</template>

<style scoped>
.rhythm { container-type: inline-size }
.weeks {
  display: grid;
  gap: 24px 48px;
  grid-template-columns: minmax(0, 1fr);
}
.week { container: week / inline-size }
.preview .weeks { row-gap: 12px }
.preview .legend { padding-top: 12px; row-gap: 8px }
.preview p { margin-top: 12px }
.caption {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 4px 12px;
  color: var(--text2);
  font-size: .875rem;
  border-bottom: 1px solid var(--line);
  padding-bottom: 8px;
  margin-bottom: 8px;
}
h3, .continuation {
  font: 800 .8125rem var(--heading);
  text-transform: uppercase;
  letter-spacing: .08em;
  color: var(--primary);
}
.staff { display: grid; grid-template-columns: repeat(7, minmax(44px, 1fr)) }
.continuation { display: none; grid-column: 1 / -1; margin-block: 8px }
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  margin: 0;
  padding: 20px 0 0;
  border-top: 1px solid var(--line);
  font-size: 1rem;
  font-weight: 500;
}
li { display: flex; align-items: center; gap: 8px }
.legend :deep(.mark) { flex-shrink: 0 }
p { margin: 16px 0 0; color: var(--text2); font-size: 1rem }
@container (width >= 832px) {
  .rhythm:not(.preview) .weeks { grid-template-columns: repeat(2, minmax(0, 1fr)) }
}
@container (width < 560px) {
  .legend { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 12px }
}
@media (320px <= width < 332px) {
  .rhythm { margin-inline: -6px }
  .caption, .legend, p { margin-inline: 6px }
}
@container week (width < 308px) {
  .staff { grid-template-columns: repeat(4, minmax(44px, 1fr)) }
  .before-4 { display: block }
}
@container week (width < 176px) {
  .staff { grid-template-columns: repeat(2, minmax(44px, 1fr)) }
  .before-2, .before-6 { display: block }
}
@container week (width < 88px) {
  .staff { grid-template-columns: 1fr }
  .continuation { display: block }
}
@container (width < 260px) {
  .legend { grid-template-columns: minmax(0, 1fr) }
}
</style>
