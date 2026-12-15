import { defineConfig } from '@playwright/test'
export default defineConfig({
  // Start the preview and local API separately as documented in the browser protocol.
  testDir: '.', workers: 2, timeout: 45000,
  use: { baseURL:'http://127.0.0.1:4173', locale:'es-CO', timezoneId:'America/Bogota',
         trace:'off', video:'off', actionTimeout:5000 },
})
