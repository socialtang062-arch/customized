export type Flow = 'food' | 'zodiac' | 'pet' | 'portrait' | 'hot' | 'image'

export interface LevelConfig {
  id: Flow
  name: string
  emoji: string
  tag: string
  tagLine: string
  color: string
  num: string
  desc: string
  illustration: 'food' | 'zodiac' | 'pet' | 'portrait' | 'hot' | 'image'
}

export const LEVEL_CONFIG: LevelConfig[] = [
  {
    id: 'food',
    name: '食物图案',
    emoji: '🍩',
    tag: '新手推荐',
    tagLine: '最简单，最好玩',
    color: '#F97316',
    num: '01',
    desc: '把美食变成穿身上的专属图案',
    illustration: 'food',
  },
  {
    id: 'zodiac',
    name: '动物定制',
    emoji: '🐲',
    tag: '亲子礼物',
    tagLine: '可爱动物自由选',
    color: '#EF4444',
    num: '02',
    desc: '选你喜欢的动物，生成专属图案',
    illustration: 'zodiac',
  },
  {
    id: 'pet',
    name: '宠物头像',
    emoji: '🐱',
    tag: '热门玩法',
    tagLine: '上传照片即可',
    color: '#10B981',
    num: '03',
    desc: '上传宠物照，AI 生成专属插画',
    illustration: 'pet',
  },
  {
    id: 'portrait',
    name: '人像定制',
    emoji: '🧑‍🎨',
    tag: '高级模式',
    tagLine: '创意无限',
    color: '#8B5CF6',
    num: '04',
    desc: '上传人像，生成专属艺术图案',
    illustration: 'portrait',
  },
  {
    id: 'hot',
    name: '热点梗图',
    emoji: '⚡',
    tag: '限时玩法',
    tagLine: '蹭热点神器',
    color: '#0EA5E9',
    num: '05',
    desc: '蹭热点，生成当下最流行图案',
    illustration: 'hot',
  },
  {
    id: 'image',
    name: '已有图案',
    emoji: '🖼️',
    tag: '自定义',
    tagLine: '上传已有图案',
    color: '#EC4899',
    num: '06',
    desc: '上传你自己的图案，直接调整到服装上',
    illustration: 'image',
  },
]

export const FOODS = ['米饭', '火锅', '甜甜圈', '冰淇淋', '奶茶', '汉堡', '披萨', '蛋糕']

export const ZODIACS = [
  { id: 'rat', name: '鼠', emoji: '🐭' },
  { id: 'ox', name: '牛', emoji: '🐂' },
  { id: 'tiger', name: '虎', emoji: '🐯' },
  { id: 'rabbit', name: '兔', emoji: '🐰' },
  { id: 'dragon', name: '龙', emoji: '🐲' },
  { id: 'snake', name: '蛇', emoji: '🐍' },
  { id: 'horse', name: '马', emoji: '🐴' },
  { id: 'goat', name: '羊', emoji: '🐑' },
  { id: 'monkey', name: '猴', emoji: '🐵' },
  { id: 'rooster', name: '鸡', emoji: '🐓' },
  { id: 'dog', name: '狗', emoji: '🐕' },
  { id: 'pig', name: '猪', emoji: '🐷' },
]

export const ELEMENTS = [
  { id: 'transport', name: '交通工具', emoji: '🚗', desc: '融入载具元素' },
  { id: 'holiday', name: '节日氛围', emoji: '🎉', desc: '加入节日感' },
  { id: 'dreamy', name: '梦幻特效', emoji: '✨', desc: '星星与光晕' },
  { id: 'food', name: '食物元素', emoji: '🍕', desc: '加入美食道具' },
]

export const STYLES = [
  { id: 'cute', name: '儿童油画棒手绘', emoji: '🎨', accent: '#F472B6', desc: '童趣可爱，蜡笔质感' },
  { id: 'retro', name: '水彩梦幻风格', emoji: '💧', accent: '#D97706', desc: '清新通透，水彩手绘' },
  { id: 'graffiti', name: '写实摄影风', emoji: '📷', accent: '#7C3AED', desc: '质感逼真，高清特写' },
  { id: 'guochao', name: '国潮风', emoji: '🏮', accent: '#EF4444', desc: '国潮配色，传统元素' },
  { id: 'healing', name: '治愈系简笔画', emoji: '🌸', accent: '#FB923C', desc: '温柔治愈，颗粒质感' },
  { id: 'minimal', name: '极简黑白风', emoji: '⚫', accent: '#18181B', desc: '简笔画风，扁平涂鸦' },
  { id: 'healing_flat', name: '治愈扁平插画', emoji: '🧁', accent: '#F9A8D4', desc: '马卡龙撞色，温暖市井治愈氛围' },
  { id: 'ugly_cute', name: '丑萌涂鸦风', emoji: '😵', accent: '#84CC16', desc: '丑萌沙雕，潦草手绘夸张滑稽' },
]

export const SHIRT_COLORS = [
  { id: 'white', name: '白色', hex: '#F9F9F9', border: '#DCDCDC' },
  { id: 'black', name: '黑色', hex: '#202020', border: '#202020' },
  { id: 'skyblue', name: '天空蓝', hex: '#7EC8E8', border: '#5AAFD4' },
  { id: 'pink', name: '粉色', hex: '#FFB0C4', border: '#F090B2' },
]

export const CHILD_SIZES = ['110', '120', '130', '140', '150', '160', '170']
export const ADULT_SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL']

export const FLOW_LABELS: Record<Flow, string[]> = {
  food: ['道具', '技能', '召唤', '选卡', '装备', '调整', '完成'],
  zodiac: ['动物', '技能', '召唤', '选卡', '装备', '调整', '完成'],
  pet: ['上传', '元素', '召唤', '选卡', '装备', '调整', '完成'],
  portrait: ['上传', '元素', '召唤', '选卡', '装备', '调整', '完成'],
  hot: ['技能', '召唤', '选卡', '装备', '调整', '完成'],
  image: ['上传', '选卡', '装备', '调整', '完成'],
}

export const GEN_STEPS = ['解析你的灵感道具', '设计专属图案构图', '适配服装印花规格']

export const CATEGORIES = [
  {
    id: 'food',
    name: '美食',
    icon: '🍔',
    description: '各类美食图案',
    themes: [
      { id: 'donut', name: '甜甜圈', icon: '🍩' },
      { id: 'burger', name: '汉堡', icon: '🍔' },
      { id: 'pizza', name: '披萨', icon: '🍕' },
      { id: 'ice_cream', name: '冰淇淋', icon: '🍦' },
      { id: 'cake', name: '蛋糕', icon: '🎂' },
      { id: 'sushi', name: '寿司', icon: '🍣' },
      { id: 'ramen', name: '拉面', icon: '🍜' },
      { id: 'dumpling', name: '饺子', icon: '🥟' },
    ],
  },
  {
    id: 'zodiac',
    name: '星座',
    icon: '♈',
    description: '十二星座图案',
    themes: [
      { id: 'aries', name: '白羊座', icon: '♈' },
      { id: 'taurus', name: '金牛座', icon: '♉' },
      { id: 'gemini', name: '双子座', icon: '♊' },
      { id: 'cancer', name: '巨蟹座', icon: '♋' },
      { id: 'leo', name: '狮子座', icon: '♌' },
      { id: 'virgo', name: '处女座', icon: '♍' },
      { id: 'libra', name: '天秤座', icon: '♎' },
      { id: 'scorpio', name: '天蝎座', icon: '♏' },
      { id: 'sagittarius', name: '射手座', icon: '♐' },
      { id: 'capricorn', name: '摩羯座', icon: '♑' },
      { id: 'aquarius', name: '水瓶座', icon: '♒' },
      { id: 'pisces', name: '双鱼座', icon: '♓' },
    ],
  },
  {
    id: 'pet',
    name: '萌宠',
    icon: '🐱',
    description: '可爱宠物图案',
    themes: [
      { id: 'cat', name: '猫咪', icon: '🐱' },
      { id: 'dog', name: '狗狗', icon: '🐶' },
      { id: 'rabbit', name: '兔子', icon: '🐰' },
      { id: 'panda', name: '熊猫', icon: '🐼' },
      { id: 'bear', name: '小熊', icon: '🐻' },
      { id: 'koala', name: '考拉', icon: '🐨' },
      { id: 'fox', name: '狐狸', icon: '🦊' },
      { id: 'unicorn', name: '独角兽', icon: '🦄' },
    ],
  },
  {
    id: 'portrait',
    name: '头像',
    icon: '👤',
    description: '人物头像图案',
    themes: [
      { id: 'girl', name: '女孩', icon: '👧' },
      { id: 'boy', name: '男孩', icon: '👦' },
      { id: 'woman', name: '女士', icon: '👩' },
      { id: 'man', name: '男士', icon: '👨' },
      { id: 'elderly', name: '老人', icon: '👴' },
      { id: 'child', name: '儿童', icon: '👶' },
    ],
  },
  {
    id: 'hot',
    name: '热门',
    icon: '🔥',
    description: '热门流行图案',
    themes: [
      { id: 'cyberpunk', name: '赛博朋克', icon: '🤖' },
      { id: 'vintage', name: '复古潮流', icon: '📼' },
      { id: 'minimalist', name: '极简艺术', icon: '⬜' },
      { id: 'botanical', name: '植物花卉', icon: '🌸' },
      { id: 'geometric', name: '几何图形', icon: '🔷' },
      { id: 'abstract', name: '抽象艺术', icon: '🎨' },
    ],
  },
]

export const STYLE_OPTIONS = [
  {
    id: 'cute_sticker',
    name: '可爱贴纸风',
    description: '卡通图案，明亮色彩',
    icon: '🌈',
  },
  {
    id: 'retro_american',
    name: '复古美式风',
    description: '怀旧配色，经典图案',
    icon: '🎸',
  },
  {
    id: 'graffiti',
    name: '潮流涂鸦风',
    description: '鲜艳色彩，街头艺术',
    icon: '💥',
  },
  {
    id: 'dreamy_dessert',
    name: '梦幻甜品风',
    description: '柔和色调，浪漫氛围',
    icon: '🧁',
  },
  {
    id: 'minimalist',
    name: '极简高级风',
    description: '简约设计，高级质感',
    icon: '✨',
  },
]

export const GARMENT_TYPES = [
  { id: 'tshirt', name: 'T恤', icon: '👕' },
  { id: 'hoodie', name: '卫衣', icon: '🧥' },
]

export const GARMENT_COLORS = [
  { id: 'white', name: '白色', color: '#FFFFFF', border: '#E5E5E5' },
  { id: 'black', name: '黑色', color: '#1A1A1A', border: '#333333' },
  { id: 'gray', name: '灰色', color: '#6B7280', border: '#9CA3AF' },
  { id: 'beige', name: '米色', color: '#D4C4B0', border: '#C4B5A0' },
  { id: 'pink', name: '粉色', color: '#F9A8D4', border: '#F472B6' },
  { id: 'blue', name: '蓝色', color: '#93C5FD', border: '#60A5FA' },
]

export const GARMENT_SIZES = ['110', '120', '130', 'S', 'M', 'L', 'XL', '2XL']

export const STEPS = [
  { id: 0, name: '首页', path: '/' },
  { id: 1, name: '选择类别', path: '/category' },
  { id: 2, name: '选择主题', path: '/category' },
  { id: 3, name: '选择风格', path: '/style' },
  { id: 4, name: '生成图案', path: '/generating' },
  { id: 5, name: '选择结果', path: '/result' },
]
