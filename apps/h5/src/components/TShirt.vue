<template>
  <div
    ref="tshirtWrapperRef"
    class="tshirt-wrapper"
    :style="wrapperStyle"
    :class="{ clickable: showBorder && !isExporting }"
    @click="handleClick"
  >
    <img
      :src="shirtImage"
      class="tshirt-image"
      alt="T-shirt"
    />

    <!-- Pattern display -->
    <div
      class="pattern-area"
      :class="{ 'has-border': showBorder && !isExporting }"
      :style="patternAreaStyle"
    >
      <img v-if="imageUrl" ref="patternImgRef" :src="imageUrl" class="pattern-img" />
      <span v-else-if="emoji" class="pattern-emoji">{{ emoji }}</span>
      <span v-else class="pattern-placeholder">点击调整</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDesignStore } from '@/stores/design'

// Import tshirt images
import whiteShirt from '@/assets/tshirt/white.png'
import blackShirt from '@/assets/tshirt/black.png'
import skyblueShirt from '@/assets/tshirt/skyblue.png'
import pinkShirt from '@/assets/tshirt/pink.png'

const SHIRT_IMAGES: Record<string, string> = {
  white: whiteShirt,
  black: pinkShirt,
  skyblue: skyblueShirt,
  pink: blackShirt,
}

const props = withDefaults(defineProps<{
  colorId: string
  emoji?: string
  imageUrl?: string
  scale?: number
  eSize?: number
  eX?: number
  eY?: number
  eRot?: number
  showBorder?: boolean
  isExporting?: boolean
}>(), {
  scale: 1,
  eSize: 60,
  eX: 0,
  eY: 0,
  eRot: 0,
  showBorder: true,
  isExporting: false,
})

const emit = defineEmits<{
  (e: 'pattern-click'): void
}>()

const designStore = useDesignStore()

const shirtImage = computed(() => SHIRT_IMAGES[props.colorId] || whiteShirt)

// Refs for capturing rendered pattern
const tshirtWrapperRef = ref<HTMLElement | null>(null)
const patternImgRef = ref<HTMLImageElement | null>(null)

function handleClick() {
  console.log('TShirt handleClick')
  emit('pattern-click')

  // Use setTimeout to ensure event is dispatched in next tick
  setTimeout(() => {
    window.dispatchEvent(new CustomEvent('openAdjustModal'))
  }, 50)
}

const SHIRT_COLORS = [
  { id: 'white', name: '白色', hex: '#F9F9F9', border: '#DCDCDC' },
  { id: 'black', name: '黑色', hex: '#202020', border: '#202020' },
  { id: 'skyblue', name: '天空蓝', hex: '#7EC8E8', border: '#5AAFD4' },
  { id: 'pink', name: '嫩粉色', hex: '#FFB0C4', border: '#F090B2' },
]

// Base dimensions of the tshirt image
const BASE_W = 210
const BASE_H = 238

const w = computed(() => Math.round(BASE_W * props.scale))
const h = computed(() => Math.round(BASE_H * props.scale))

const hasPattern = computed(() => props.emoji || props.imageUrl)

// Pattern center position (relative to image dimensions)
const chestY = computed(() => Math.round(90 * props.scale))

// Wrapper style for responsive sizing
const wrapperStyle = computed(() => ({
  width: `${w.value}px`,
  height: `${h.value}px`,
  position: 'relative' as const,
  flexShrink: 0,
}))

const patternAreaStyle = computed(() => ({
  position: 'absolute' as const,
  top: `${chestY.value + props.eY}px`,
  left: `calc(50% + ${props.eX}px)`,
  width: `${props.eSize}px`,
  height: `${props.eSize}px`,
  transform: 'translate(-50%, -50%)' + (props.eRot ? ` rotate(${props.eRot}deg)` : ''),
  zIndex: 10,
}))

// Expose refs for parent component capture
defineExpose({
  tshirtWrapperRef,
  patternImgRef,
  wrapperStyle,
  patternAreaStyle,
  shirtImage,
})
</script>

<style scoped>
.tshirt-wrapper {
  user-select: none;
  -webkit-user-select: none;
}

.tshirt-wrapper.clickable {
  cursor: pointer;
}

.tshirt-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.pattern-area {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  transition: border-color 0.2s;
  pointer-events: auto;
  overflow: hidden;
}

.pattern-area.has-border {
  border: 2px dashed var(--d-pink-60);
  cursor: pointer;
  background: var(--d-pink-05);
  font-size: 11px;
  color: var(--d-red);
  font-weight: 700;
}

.pattern-placeholder {
  text-align: center;
  user-select: none;
  pointer-events: none;
}

.pattern-area.has-border:active {
  border-color: var(--d-red);
  background: var(--d-pink-05);
}

.pattern-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 8px;
  display: block;
  user-select: none;
  pointer-events: none;
}

.pattern-emoji {
  font-size: 65%;
  line-height: 1;
  display: block;
  user-select: none;
  pointer-events: none;
}
</style>
