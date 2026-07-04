<template>
  <svg viewBox="0 0 160 140" class="illustration-svg">
    <defs>
      <linearGradient id="tr-g1" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFD166"/>
        <stop offset="100%" stop-color="#FF8FA3"/>
      </linearGradient>
    </defs>
    <g v-for="i in 11" :key="i">
      <line
        :x1="80 + Math.cos((i * 360) / 11 * Math.PI / 180) * 52"
        :y1="70 + Math.sin((i * 360) / 11 * Math.PI / 180) * 52"
        x2="80"
        y2="70"
        :stroke="i % 2 === 0 ? 'rgba(255,209,102,0.28)' : 'rgba(255,143,163,0.22)'"
        stroke-width="1.5"
        stroke-linecap="round"
      />
    </g>
    <circle cx="80" cy="70" r="42" fill="none" stroke="rgba(255,143,163,0.12)" stroke-width="2"/>
    <circle cx="80" cy="70" r="28" fill="none" stroke="rgba(255,209,102,0.14)" stroke-width="1.5"/>
    <polygon points="88,18 68,72 82,72 72,122 100,60 84,60" fill="url(#tr-g1)"/>
    <polygon points="118,38 108,62 116,62 108,84 128,56 118,56" fill="none" stroke="rgba(255,209,102,0.55)" stroke-width="2"/>
    <g transform="translate(26,26)">
      <line x1="0" y1="-8" x2="0" y2="8" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="-8" y1="0" x2="8" y2="0" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="-5" y1="-5" x2="5" y2="5" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="5" y1="-5" x2="-5" y2="5" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
    </g>
    <g transform="translate(30,108)">
      <line x1="0" y1="-6" x2="0" y2="6" stroke="#FFD166" stroke-width="2" stroke-linecap="round"/>
      <line x1="-6" y1="0" x2="6" y2="0" stroke="#FFD166" stroke-width="2" stroke-linecap="round"/>
      <line x1="-4" y1="-4" x2="4" y2="4" stroke="#FFD166" stroke-width="1.4" stroke-linecap="round"/>
      <line x1="4" y1="-4" x2="-4" y2="4" stroke="#FFD166" stroke-width="1.4" stroke-linecap="round"/>
    </g>
  </svg>
</template>

<script setup lang="ts">
</script>
