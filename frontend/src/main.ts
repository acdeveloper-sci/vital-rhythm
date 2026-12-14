import { createApp, h } from 'vue'

createApp({
  render: () => h('main', [
    h('h1', 'Ritmo Vital'),
    h('p', 'Entorno de desarrollo. Las funciones aún no están disponibles.'),
  ]),
}).mount('#app')
