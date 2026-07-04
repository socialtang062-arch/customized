import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GenerationResult } from '@/services/types'

export interface DesignDraft {
  flow: string
  category: string
  theme: string
  styles: string[]         // 多选风格数组
  style: string            // 兼容单选场景
  customText?: string
  extraPrompt?: string
  uploadedImage?: string
  selectedElements?: string[]
  patternIndex?: number
  shirtColor?: string
  size?: string
  highResImageUrl?: string
  seriesPrompt?: string
  apiProvider?: 'seedream' | 'apimart'
}

export interface GenerationTask {
  id: string
  status: 'idle' | 'generating' | 'completed' | 'failed'
  results: Array<{
    url: string
    revisedPrompt?: string
  }>
  error?: string
  createdAt: Date
}

export interface HistoryImage {
  url: string
  selectedAt: Date
}

export const useDesignStore = defineStore('design', () => {
  const draft = ref<DesignDraft>({
    flow: '',
    category: '',
    theme: '',
    styles: [],
    style: '',
    customText: '',
    extraPrompt: '',
    uploadedImage: '',
    selectedElements: [],
    patternIndex: 0,
    shirtColor: 'white',
    size: '',
    seriesPrompt: '',
  })

  const currentTask = ref<GenerationTask>({
    id: '',
    status: 'idle',
    results: [],
    createdAt: new Date(),
  })

  const selectedResultIndex = ref<number>(0)

  // The actual pattern URL chosen by the user on the result page
  // (may be a generated image or any image from history).
  const selectedPatternUrl = ref<string>('')

  const currentStep = ref(0)

  const patternClicked = ref(false)

  const isGenerating = computed(() => currentTask.value.status === 'generating')

  const hasResults = computed(() => currentTask.value.results.length > 0)

  const selectedResult = computed(() =>
    currentTask.value.results[selectedResultIndex.value] || null
  )

  // History images management
  const historyImages = ref<HistoryImage[]>([])

  function setDraft(data: Partial<DesignDraft>) {
    draft.value = { ...draft.value, ...data }
  }

  function setFlow(flow: string) {
    draft.value.flow = flow
  }

  function setCategory(category: string) {
    draft.value.category = category
    draft.value.theme = ''
    draft.value.style = ''
    draft.value.styles = []
    draft.value.customText = ''
    draft.value.extraPrompt = ''
    currentTask.value = { id: '', status: 'idle', results: [], createdAt: new Date() }
    selectedResultIndex.value = 0
    selectedPatternUrl.value = ''
  }

  function setTheme(theme: string) {
    draft.value.theme = theme
  }

  function setStyle(style: string) {
    draft.value.style = style
  }

  function setStyles(styles: string[]) {
    draft.value.styles = styles
    // 兼容单选：保留第一个作为 style
    draft.value.style = styles[0] || ''
  }

  function toggleStyle(styleId: string) {
    const idx = draft.value.styles.indexOf(styleId)
    if (idx >= 0) {
      draft.value.styles.splice(idx, 1)
    } else {
      draft.value.styles.push(styleId)
    }
    draft.value.style = draft.value.styles[0] || ''
  }

  function setCustomText(text: string) {
    draft.value.customText = text
  }

  function setExtraPrompt(prompt: string) {
    draft.value.extraPrompt = prompt
  }

  function setSeriesPrompt(prompt: string) {
    draft.value.seriesPrompt = prompt
  }

  function setApiProvider(provider: 'seedream' | 'apimart') {
    draft.value.apiProvider = provider
  }

  function setUploadedImage(image: string) {
    draft.value.uploadedImage = image
  }

  function setSelectedElements(elements: string[]) {
    draft.value.selectedElements = elements
  }

  function setPatternIndex(index: number) {
    draft.value.patternIndex = index
  }

  function setShirtColor(color: string) {
    draft.value.shirtColor = color
  }

  function setSize(size: string) {
    draft.value.size = size
  }

  function setHighResImageUrl(url: string) {
    draft.value.highResImageUrl = url
  }

  function setCurrentStep(step: number) {
    currentStep.value = step
  }

  function startGeneration(taskId: string) {
    currentTask.value = {
      id: taskId,
      status: 'generating',
      results: [],
      createdAt: new Date(),
    }
  }

  function updateGenerationResult(result: GenerationResult) {
    if (result.images) {
      currentTask.value.status = 'completed'
      currentTask.value.results = result.images.map(img => ({
        url: img.url,
        revisedPrompt: img.revised_prompt,
      }))
    } else if (result.status === 'failed') {
      currentTask.value.status = 'failed'
      currentTask.value.error = result.error
    }
  }

  function selectResult(index: number) {
    if (index >= 0 && index < currentTask.value.results.length) {
      selectedResultIndex.value = index
    }
  }

  function setSelectedPatternUrl(url: string) {
    selectedPatternUrl.value = url
  }

  function resetGeneration() {
    currentTask.value = { id: '', status: 'idle', results: [], createdAt: new Date() }
    selectedResultIndex.value = 0
  }

  function resetDraft() {
    draft.value = {
      flow: '',
      category: '',
      theme: '',
      styles: [],
      style: '',
      customText: '',
      extraPrompt: '',
      uploadedImage: '',
      selectedElements: [],
      patternIndex: 0,
      shirtColor: 'white',
      size: '',
      highResImageUrl: '',
      seriesPrompt: '',
    }
    resetGeneration()
    currentStep.value = 0
  }

  /**
   * Generate prompt for portrait/pet patterns
   * Structure: 基础提示词 + 系列提示词 + 文字提示词 + 反向提示词
   */
  function generatePortraitPetPrompt(): string {
    const { flow, customText, extraPrompt, seriesPrompt } = draft.value

    const isPortrait = flow === 'portrait'

    // Part 1: 基础提示词
    const basePrompt = isPortrait
      ? `将上传照片中的人物制作成适合 T 恤或卫衣印花的原创插画图案。必须保留人物的核心识别特征：脸型、五官比例、发型、年龄感、表情气质和人物关系。让熟人能够认出原主体。`
      : `将上传照片中的宠物制作成适合 T 恤或卫衣印花的原创插画图案。必须保留宠物的核心识别特征：品种特征、毛色、眼睛、耳朵形状、脸型和表情。让主人能够认出原主体。`

    const stylePrompt = `整体风格为轻微夸张的潮流插画感，可爱、有趣、有设计感，但不要低幼卡通，不要土味搞怪，不要表情包风。主体可以适度强化表情、轮廓、姿态和服装细节，让画面更有记忆点，但不能改变身份识别度。

画面适合服装印花，主体轮廓清晰，构图干净，颜色协调，视觉中心明确，适合印在 T 恤或卫衣正面。整体要日常可穿，穿出门自然不尴尬。高清，商业插画质感，适合 DTG/DTF 印刷。`

    // Part 2: 系列提示词（用户自定义）
    let seriesPart = ''
    if (seriesPrompt) {
      seriesPart = `。元素图案要求：${seriesPrompt}`
    }

    // Part 3: 文字提示词
    let textPart = ''
    if (customText) {
      textPart = `画面中包含文字"${customText}"，文字必须清晰、拼写正确、可读性强。标题使用复古手写体、圆润字体或潮流海报字体，和整体风格统一。不要生成乱码，不要无意义文字，不要品牌 Logo。`
    }

    // Part 4: 额外要求
    let extraPart = ''
    if (extraPrompt) {
      extraPart = `。额外要求：${extraPrompt}`
    }

    // Part 5: 反向提示词
    const negativePrompt = `不要改变主体身份，不要换脸，不要变成陌生人，不要多出主体，不要少主体，不要遮挡脸部，不要五官严重变形，不要把${isPortrait ? '宝宝画成成人，不要把成年人画成儿童' : '宠物画成其他品种'}，不要低幼大头娃娃，不要土味搞怪，不要丑化主体，不要怪异表情，不要尴尬姿势，不要暴露服装，不要复杂脏乱背景，不要文字乱码，不要品牌 Logo，不要水印，不要模糊，不要低清晰度，不要模仿明星、动漫、影视、游戏或具体 IP 角色。`

    // Combine all parts
    let prompt = basePrompt + stylePrompt + seriesPart
    if (textPart) prompt += textPart
    if (extraPart) prompt += extraPart
    prompt += `。反向要求：${negativePrompt}`

    return prompt
  }

  function generatePrompt(): string {
    const { flow, theme, style, customText, extraPrompt, uploadedImage } = draft.value

    const styleDescriptions: Record<string, string> = {
      cute: '儿童油画棒手绘',
      retro: '水彩梦幻风格',
      graffiti: '写实摄影风',
      guochao: '国潮风',
      healing_flat: '治愈扁平插画',
      ugly_cute: '丑萌涂鸦风',
    }

    // For portrait and pet flows, use the new structured prompt
    if ((flow === 'portrait' || flow === 'pet') && uploadedImage) {
      return generatePortraitPetPrompt()
    }

    let prompt = ''

    // Add flow-specific context
    switch (flow) {
      case 'food':
        prompt = `美食图案设计，${theme || '美味佳肴'}`
        break
      case 'zodiac':
        prompt = `生肖图案设计，${theme || '中国十二生肖'}`
        break
      case 'pet':
        prompt = `宠物图案设计，宠物艺术插画风格`
        if (uploadedImage) {
          prompt = `基于宠物照片的卡通插画图案设计`
        }
        break
      case 'portrait':
        prompt = `人像艺术图案设计，插画风格`
        if (uploadedImage) {
          prompt = `基于人像照片的艺术插画图案设计`
        }
        break
      case 'hot':
        prompt = `热门流行图案设计，${theme || '潮流元素'}`
        break
      default:
        prompt = `${theme || '定制'}图案设计`
    }

    // Add style
    if (style && styleDescriptions[style]) {
      prompt += `，${styleDescriptions[style]}`
    }

    // Add custom text
    if (customText) {
      prompt += `，包含文字"${customText}"`
    }

    // Add extra prompt
    if (extraPrompt) {
      prompt += `，${extraPrompt}`
    }

    // Final instruction for clothing print
    prompt += '，适合印刷在服装上，白底干净的图案设计'

    return prompt
  }

  /**
   * Generate Seedream-specific prompt for food patterns
   * Structure: 基础提示词 + 风格提示词 + 额外要求（用户填写）
   * @param styleOverride - 可选，指定风格，不传则使用 draft.style
   */
  function generateSeedreamPrompt(styleOverride?: string): string {
    const { flow, theme, style, customText, extraPrompt } = draft.value
    const activeStyle = styleOverride || style

    const textText = customText || ''
    const extraText = extraPrompt || ''

    // Style mapping for Seedream - Food
    const foodStyleMap: Record<string, string> = {
      cute: `儿童油画棒手绘，${theme}卡通形象，有食物的细节，看着很好吃，粗轮廓线条，色彩鲜艳，纯色背景，蜡笔纹理，童趣可爱风格，蜡笔纹理质感，简单卡通插画`,
      retro: `水彩画美食，纯色背景，有食物的细节，看着很诱人，清新水彩手绘风格，细腻通透，美食插画，甜系风格，水彩质感`,
      graffiti: `美食，有食物的细节，看着很诱人，纯色背景，半写实梦幻甜品/美食编辑插画风，高清特写，质感逼真，光线柔和，美食摄影`,
      guochao: `国潮风美食，纯色背景，有食物的细节，国潮风配色，扁平插画风格，商业美食插画，干净纯色背景，矢量风格，适合 DTF 热转印工艺`,
      healing: `治愈系简笔画${theme}，有食物的细节，食物看着非常好吃，软萌简约线条手绘，颗粒质感肌理，复古童趣儿童插画风格，低饱和度柔和配色，柔和哑光质感，粗拙随性手绘线条，温柔治愈氛围，无复杂阴影，扁平简约画风，布料印花质感，柔和暖调光影`,
      minimal: `极简黑白单线手绘简笔画${theme}，粗拙随性轮廓线条，纯色干净背景，扁平 2D 卡通涂鸦，儿童绘本画风，无渐变无阴影，简约 T 恤印花图案，轻松治愈可爱氛围`,
      healing_flat: `马卡龙高饱和撞色平涂${theme}，复古儿童绘本风，粗黑轮廓无渐变，温暖治愈氛围，哑光纯色块，极简肌理，ins 装饰插画，${theme}看起来非常可爱诱人，有食物的细节，干净纯色背景，商业美食插画风格，适合 DTF 热转印工艺`,
      ugly_cute: `丑萌沙雕风涂鸦插画${theme}，使用平价蜡笔或者马克笔随手乱涂出来的潦草手绘，线条杂乱随性，比例和透视故意扭曲失衡，整体画面夸张滑稽，有食物的细节，纯色背景，丑萌可爱风格，简单卡通插画，适合 DTF 热转印工艺`,
    }

    // Style mapping for Seedream - Zodiac
    const zodiacStyleMap: Record<string, string> = {
      cute: `儿童油画棒手绘，${theme}卡通形象，有动物的细节，粗的轮廓线条，色彩鲜艳浓郁，纯色背景，童趣可爱风格，蜡笔纹理质感，简单卡通插画`,
      retro: `水彩画${theme}，纯色背景，有生肖动物的细节，清新水彩手绘风格，细腻通透，生肖插画，甜系风格，水彩质感`,
      graffiti: `${theme}，有生肖动物的细节，纯色背景，半写实梦幻生肖动物编辑插画风，高清特写，质感逼真，光线柔和，生肖摄影`,
      guochao: `国潮风${theme}，纯色背景，有生肖动物的细节，国潮风配色，扁平插画风格，商业生肖插画，干净纯色背景，矢量风格，适合 DTF 热转印工艺`,
      healing: `治愈系简笔画${theme}，有动物的细节，软萌简约线条手绘，颗粒质感肌理，复古童趣儿童插画风格，低饱和度柔和配色，柔和哑光质感，粗拙随性手绘线条，温柔治愈氛围，无复杂阴影，扁平简约画风，布料印花质感，柔和暖调光影`,
      minimal: `极简黑白单线手绘简笔画${theme}，粗拙随性轮廓线条，纯色干净背景，扁平 2D 卡通涂鸦，儿童绘本画风，无渐变无阴影，简约 T 恤印花图案，轻松治愈可爱氛围`,
      healing_flat: `马卡龙高饱和撞色平涂${theme}，复古儿童绘本风，粗黑轮廓无渐变，温暖市愈氛围，哑光纯色块，极简肌理，ins 装饰插画，有生肖动物的细节，纯色背景，商业生肖插画风格，适合 DTF 热转印工艺`,
      ugly_cute: `丑萌沙雕风涂鸦插画${theme}，使用平价蜡笔或者马克笔随手乱涂出来的潦草手绘，线条杂乱随性，比例和透视故意扭曲失衡，整体画面夸张滑稽，有生肖动物的细节，纯色背景，丑萌可爱风格，简单卡通插画，适合 DTF 热转印工艺`,
    }

    // Style mapping for Seedream - Hot Meme
    const hotStyleMap: Record<string, string> = {
      cute: `儿童油画棒手绘，${theme}可爱卡通风格，粗的轮廓线条，色彩鲜艳浓郁，纯色背景，童趣可爱风格，蜡笔纹理质感，简单卡通插画`,
      retro: `水彩${theme}，纯色背景，清新水彩手绘风格，细腻通透，插画风格，甜系风格，水彩质感`,
      graffiti: `${theme}，纯色背景，半写实梦幻编辑插画风，高清特写，质感逼真，光线柔和`,
      guochao: `国潮风${theme}，纯色背景，国潮风配色，扁平插画风格，商业插画，干净纯色背景，矢量风格，适合 DTF 热转印工艺`,
      healing: `治愈系简笔画，软萌简约线条手绘，颗粒质感肌理，复古童趣儿童插画风格，低饱和度柔和配色，柔和哑光质感，粗拙随性手绘线条，温柔治愈氛围，无复杂阴影，扁平简约画风，布料印花质感，柔和暖调光影`,
      minimal: `极简黑白单线手绘简笔画，粗拙随性轮廓线条，纯色干净背景，扁平 2D 卡通涂鸦，儿童绘本画风，无渐变无阴影，简约 T 恤印花图案，轻松治愈可爱氛围`,
      healing_flat: `马卡龙高饱和撞色平涂${theme}，复古儿童绘本风，粗黑轮廓无渐变，温暖治愈氛围，哑光纯色块，极简肌理，ins 装饰插画，纯色背景，商业插画风格，适合 DTF 热转印工艺`,
      ugly_cute: `丑萌沙雕风涂鸦插画${theme}，使用平价蜡笔或者马克笔随手乱涂出来的潦草手绘，线条杂乱随性，比例和透视故意扭曲失衡，整体画面夸张滑稽，纯色背景，丑萌可爱风格，简单卡通插画，适合 DTF 热转印工艺`,
    }

    // Part 1: 基础提示词
    let basePrompt = ''
    if (flow === 'zodiac') {
      basePrompt = `适合 DTF 热转印工艺的${theme}图案设计，纯色背景，无任何标注、铅笔线稿、手绘涂鸦，纯净主体，边缘清晰`
    } else if (flow === 'hot') {
      basePrompt = `适合 DTF 热转印工艺的${theme || '热门梗图'}图案设计，纯色背景，无任何标注、铅笔线稿、手绘涂鸦，纯净主体，边缘清晰`
    } else {
      basePrompt = `适合 DTF 热转印工艺的${theme || '美食'}图案设计，纯色背景，无任何标注、铅笔线稿、手绘涂鸦，纯净主体，边缘清晰`
    }

    // Part 2: 风格提示词
    let stylePrompt = ''
    let styleMap: Record<string, string>
    if (flow === 'zodiac') {
      styleMap = zodiacStyleMap
    } else if (flow === 'hot') {
      styleMap = hotStyleMap
    } else {
      styleMap = foodStyleMap
    }
    if (activeStyle && styleMap[activeStyle]) {
      stylePrompt = styleMap[activeStyle]
    } else {
      stylePrompt = '边缘清晰，轻微柔和阴影，外轮廓明确，高对比度'
    }

    // Part 3: 额外要求（用户填写）
    let extraRequirements = ''

    // 文字要求 - 食物
    if (textText && flow !== 'zodiac' && flow !== 'hot') {
      extraRequirements += `文字内容：${textText}，将文字和食物融合在一起，文字与食物自然融合，仿佛食物的一部分就是由文字组成或贴在食物周围不遮挡食物主体，文字清晰可读，可以拉伸延展的契合食物`
    }

    // 文字要求 - 生肖
    if (textText && flow === 'zodiac') {
      extraRequirements += `文字内容：${textText}，将文字和${theme}放在一起，不突兀，文字清晰可读，不要遮挡主体`
    }

    // 文字要求 - 热点梗图
    if (textText && flow === 'hot') {
      extraRequirements += `文字内容：${textText}，将文字和${theme}元素融合，文字清晰可读，文字可以作为图案的一部分或围绕主体排列，不要遮挡主要元素`
    }

    if (extraText) {
      if (extraRequirements) extraRequirements += '，'
      extraRequirements += extraText
    }

    // Combine all parts
    let prompt = basePrompt
    if (stylePrompt) {
      prompt += `。风格：${stylePrompt}`
    }
    if (extraRequirements) {
      prompt += `。额外要求：${extraRequirements}`
    }
    prompt += '。'

    return prompt
  }

  function setPatternClicked() {
    patternClicked.value = !patternClicked.value
  }

  function addToHistory(url: string) {
    // Check if already exists
    const exists = historyImages.value.some(img => img.url === url)
    if (!exists) {
      historyImages.value.unshift({ url, selectedAt: new Date() })
    }
  }

  function getHistoryUrls(): string[] {
    return historyImages.value.map(img => img.url)
  }

  function clearHistory() {
    historyImages.value = []
  }

  function deleteFromHistory(index: number) {
    if (index >= 0 && index < historyImages.value.length) {
      historyImages.value.splice(index, 1)
    }
  }

  return {
    draft,
    currentTask,
    selectedResultIndex,
    selectedPatternUrl,
    currentStep,
    patternClicked,
    isGenerating,
    hasResults,
    selectedResult,
    historyImages,
    setDraft,
    setFlow,
    setCategory,
    setTheme,
    setStyle,
    setStyles,
    toggleStyle,
    setCustomText,
    setExtraPrompt,
    setSeriesPrompt,
    setApiProvider,
    setUploadedImage,
    setPatternClicked,
    setSelectedElements,
    setPatternIndex,
    setShirtColor,
    setSize,
    setCurrentStep,
    setHighResImageUrl,
    startGeneration,
    updateGenerationResult,
    selectResult,
    setSelectedPatternUrl,
    resetGeneration,
    resetDraft,
    generatePrompt,
    generateSeedreamPrompt,
    generatePortraitPetPrompt,
    addToHistory,
    getHistoryUrls,
    clearHistory,
    deleteFromHistory,
  }
})
