export interface GenerationParams {
  prompt: string
  model?: string
  n?: number
  size?: string
  resolution?: string
  imageUrl?: string  // 上传的图片 URL 或 base64
}

export interface GenerationResult {
  id: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  images?: Array<{
    url: string
    revised_prompt?: string
  }>
  error?: string
}

export interface GenerateRequest {
  category: string
  theme: string
  style: string
  customText?: string
  extraPrompt?: string
  count?: number
}
