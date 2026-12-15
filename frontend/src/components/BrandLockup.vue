<template>
  <span class="brand">
    <svg width="38" height="30" viewBox="0 0 36 28" aria-hidden="true">
      <path d="M3 23 C9 23 10 7 18 7 S27 23 33 23" fill="none" stroke="var(--primary)" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="18" cy="7" r="3.4" fill="var(--secondary)"/>
    </svg>
    <span>Ritmo <span>Vital</span></span>
  </span>
</template>
<style scoped>
.brand{display:inline-flex;align-items:center;gap:10px;color:var(--primary);font:800 1.625rem/1 var(--heading);letter-spacing:-.025em;white-space:nowrap;min-height:48px}
.brand span span{font-weight:500;color:var(--action)}
@media(max-width:380px){.brand{font-size:1.25rem;gap:6px}.brand svg{width:28px}}
</style>
