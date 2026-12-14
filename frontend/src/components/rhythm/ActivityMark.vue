<script setup lang="ts">
import type { Entry } from '../../api/types'
import ActivityGlyph from '../ActivityGlyph.vue'

defineProps<{ type: Entry['activity_type'] | 'unknown' }>()
</script>

<template>
  <span class="mark" :class="type" aria-hidden="true">
    <ActivityGlyph v-if="type !== 'unknown'" :type="type" />
  </span>
</template>

<style scoped>
.mark {
  width: var(--mark-size, 30px);
  aspect-ratio: 1;
  display: inline-grid;
  place-items: center;
  border-radius: 6px;
  color: var(--text);
  background: var(--surface);
}
.mark svg { width: 66%; height: 66% }
.walk { background: var(--act-walk); color: white }
.light_jog { background: var(--act-jog); color: white }
.calisthenics { background: var(--act-cal) }
.tai_chi { background: var(--act-tai) }
.calisthenics, .tai_chi { box-shadow: inset 0 0 0 1px var(--text2) }
.rest, .unknown { border: 2px solid var(--text2) }
.unknown { border-style: dashed }
</style>
