<script setup lang="ts">
import { Footprints, Moon } from 'lucide-vue-next'
defineProps<{
  type: 'walk' | 'light_jog' | 'calisthenics' | 'tai_chi' | 'rest'
  size?: number
}>()
</script>
<template>
  <Footprints v-if="type==='walk'" :size="size || 24" aria-hidden="true"/>
  <Moon v-else-if="type==='rest'" :size="size || 24" aria-hidden="true"/>
  <svg v-else :width="size || 24" :height="size || 24" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle :cx="type==='light_jog'?15:12" cy="4" r="1.7"/>
    <path v-if="type==='light_jog'" d="M5 13l4-4 5-1 4 3 3-1 M14 8l-4 6-4 3H2 M10 14l5 3 1 5"/>
    <path v-else-if="type==='calisthenics'" d="M4 6l8 4 8-4 M12 10v5m-5 6 5-6 5 6"/>
    <path v-else d="M12 8v6m0-4q-6 0-7 6m7-6q5-2 8 2 M7 21v-4l5-3 6 3 2 4"/>
  </svg>
</template>
