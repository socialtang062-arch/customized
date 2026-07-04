<template>
  <svg viewBox="0 0 160 140" class="illustration-svg">
    <defs>
      <linearGradient id="img-g1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FF8FA3"/>
        <stop offset="100%" stop-color="#C9B6F0"/>
      </linearGradient>
    </defs>
    <!-- Frame -->
    <rect x="20" y="25" width="120" height="90" rx="8" fill="none" stroke="rgba(74,58,53,0.18)" stroke-width="2"/>
    <!-- Inner pattern -->
    <rect x="28" y="33" width="104" height="74" rx="4" fill="rgba(255,143,163,0.12)"/>
    <!-- Mountain -->
    <polygon points="28,107 55,65 82,107" fill="rgba(255,143,163,0.45)"/>
    <polygon points="55,65 82,107 108,107" fill="rgba(141,217,192,0.65)"/>
    <!-- Sun -->
    <circle cx="105" cy="50" r="12" fill="rgba(255,216,168,0.85)"/>
    <circle cx="105" cy="50" r="7" fill="rgba(255,229,160,0.95)"/>
    <!-- Stars -->
    <circle cx="45" cy="45" r="2" fill="rgba(255,143,163,0.7)"/>
    <circle cx="65" cy="38" r="1.5" fill="rgba(141,217,192,0.7)"/>
    <circle cx="38" cy="58" r="1.5" fill="rgba(255,216,168,0.7)"/>
    <!-- Upload arrow -->
    <circle cx="80" cy="70" r="22" fill="url(#img-g1)" opacity="0.9"/>
    <g transform="translate(80,70)">
      <line x1="0" y1="6" x2="0" y2="-6" stroke="white" stroke-width="3" stroke-linecap="round"/>
      <polygon points="-6,-4 0,-10 6,-4" fill="white"/>
      <line x1="-6" y1="0" x2="6" y2="0" stroke="white" stroke-width="3" stroke-linecap="round"/>
    </g>
  </svg>
</template>

<script setup lang="ts">
</script>
