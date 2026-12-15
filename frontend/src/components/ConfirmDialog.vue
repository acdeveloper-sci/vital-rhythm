<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { X } from 'lucide-vue-next'
defineProps<{title:string}>()
defineEmits<{cancel:[]}>()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>
<template>
  <dialog ref="dialog" aria-labelledby="dialog-heading" @cancel.prevent="$emit('cancel')">
    <div class="row"><h2 id="dialog-heading">{{ title }}</h2>
      <button class="icon" aria-label="Cerrar ventana" @click="$emit('cancel')"><X/></button>
    </div>
    <slot/>
  </dialog>
</template>
