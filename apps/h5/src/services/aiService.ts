import axios from 'axios'
import type { GenerationParams, GenerationResult } from './types'

// OpenAI compatible API
const AI_API_URL = import.meta.env.VITE_AI_API_URL || 'https://api.apimart.ai/v1'
const AI_API_KEY = import.meta.env.VITE_AI_API_KEY || ''

// Seedream API (火山引擎)
const SEEDREAM_API_URL = import.meta.env.VITE_SEEDREAM_API_URL || 'https://ark.cn-beijing.volces.com/api/v3'
const SEEDREAM_API_KEY = import.meta.env.VITE_SEEDREAM_API_KEY || ''

// Detect if using proxy (dev mode uses Vite proxy)
// Bypass proxy for better reliability
const API_BASE_URL = AI_API_URL
const SEEDREAM_API_BASE_URL = SEEDREAM_API_URL

// Background removal API (ByteDance VolcEngine)
const BACKGROUND_REMOVAL_URL = 'https://mediakit.cn-beijing.volces.com/api/v1/tools-sync/remove-image-background'
// ⚠️ 安全：不要在此文件中硬编码任何密钥。仅依赖 import.meta.env 读取。
//        本地调试可在 .env.local 中覆盖；Netlify 部署请在 Dashboard 配置环境变量。
const BACKGROUND_REMOVAL_API_KEY = import.meta.env.VITE_BACKGROUND_REMOVAL_API_KEY

export { AI_API_KEY, SEEDREAM_API_KEY, BACKGROUND_REMOVAL_API_KEY }

interface AIModelsResponse {
  object: string
  data: Array<{
    id: string
    object: string
    created: number
    owned_by: string
  }>
}

// apimart 响应格式
interface ApimartImageResponse {
  code: number
  data: Array<{
    status: string
    task_id: string
  }>
}

// apimart 任务查询响应格式
interface ApimartTaskResponse {
  code: number
  data: {
    id: string
    status: string
    result?: {
      images: Array<{
        url: string[]
      }>
    }
    error?: {
      message: string
    }
  }
}

interface AIImageResponse {
  id: string
  status: string
  model: string
  images?: Array<{
    url: string
    revised_prompt?: string
  }>
  error?: {
    code: string
    message: string
  }
}

interface SeedreamResponse {
  id: string
  model: string
  created: number
  output?: {
    task_status: string
    images?: Array<{
      url: string
    }>
  }
  error?: {
    code: string
    message: string
  }
}

class AIService {
  private client: ReturnType<typeof axios.create>
  private seedreamClient: ReturnType<typeof axios.create>

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 120000,
      headers: {
        'Authorization': `Bearer ${AI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      validateStatus: () => true // 接受所有状态码，手动处理
    })

    this.seedreamClient = axios.create({
      baseURL: SEEDREAM_API_BASE_URL,
      timeout: 120000,
      headers: {
        'Authorization': `Bearer ${SEEDREAM_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })
  }

  async getModels(): Promise<string[]> {
    try {
      const response = await this.client.get<AIModelsResponse>('/models')
      return response.data.data.map(model => model.id)
    } catch (error) {
      console.error('Failed to fetch AI models:', error)
      return []
    }
  }

  /**
   * Generate image using standard OpenAI-compatible API
   * For pet/portrait flow, supports image-to-image generation
   */
  async generateImage(params: GenerationParams): Promise<GenerationResult> {
    const {
      prompt,
      model = import.meta.env.VITE_AI_MODEL || 'gpt-image-2',
      n = 1,
      size = import.meta.env.VITE_AI_SIZE || '1:1',
      resolution = import.meta.env.VITE_AI_RESOLUTION || '1k',
      imageUrl
    } = params

    // Mock 模式：直接返回假数据，不调用 apimart
    if (import.meta.env.VITE_ENABLE_MOCK === 'true') {
      console.log('[MOCK] apimart 请求体:', JSON.stringify({ model, prompt, n, size, resolution, imageUrl }, null, 2))
      await new Promise(resolve => setTimeout(resolve, 1500))
      const mockResult: GenerationResult = {
        status: 'completed',
        images: [
          {
            url: 'https://picsum.photos/seed/' + Date.now() + '/1024/1024',
            revised_prompt: prompt
          }
        ]
      }
      console.log('[MOCK] apimart 响应:', JSON.stringify(mockResult, null, 2))
      return mockResult
    }

    try {
      const requestBody: Record<string, unknown> = {
        model,
        prompt,
        n,
        size,
        resolution
      }

      // 如果有图片URL，添加到请求中（image-to-image 模式）
      if (imageUrl) {
        requestBody.image_urls = [imageUrl]
      }

      console.log('apimart 请求体:', JSON.stringify(requestBody, null, 2))

      // const response = await this.client.post<AIImageResponse>('/images/generations', requestBody)
      const response = await this.client.post<ApimartImageResponse | AIImageResponse>('/images/generations', requestBody)

      console.log('apimart 响应状态:', response.status)
      console.log('apimart 响应数据:', JSON.stringify(response.data, null, 2))

      const responseData = response.data as ApimartImageResponse | AIImageResponse

      console.log('responseData 类型:', typeof responseData)
      console.log('responseData 是否有 code:', 'code' in responseData)
      console.log('responseData 是否有 data:', 'data' in responseData)

      // 处理 apimart 返回的格式: { code: 200, data: [{ status: "submitted", task_id: "..." }] }
      let taskId: string = ''
      let taskStatus: string = ''

      // 检查是否是 apimart 格式
      if ('code' in responseData && 'data' in responseData && Array.isArray(responseData.data)) {
        // apimart 返回数组格式
        const task = responseData.data[0] as { status: string; task_id: string }
        taskId = task.task_id
        taskStatus = task.status
        console.log('使用 apimart 格式解析')
      } else if ('task_id' in responseData) {
        // 直接返回数组格式
        taskId = (responseData as { task_id: string }).task_id
        taskStatus = (responseData as { status: string }).status
        console.log('使用 task_id 格式解析')
      } else {
        // 标准 OpenAI 格式
        taskId = (responseData as AIImageResponse).id
        taskStatus = (responseData as AIImageResponse).status
        console.log('使用 OpenAI 格式解析')
      }

      console.log('任务 ID:', taskId, '状态:', taskStatus)

      // 如果是异步任务（processing/pending/submitted），开始轮询
      if (taskStatus === 'processing' || taskStatus === 'pending' || taskStatus === 'submitted') {
        console.log('apimart 开始轮询...')
        return await this.pollStatus(taskId, 3000, 60)
      }

      // 直接返回结果
      return {
        id: taskId,
        status: this.mapStatus(taskStatus),
        images: responseData.images?.map((img: { url: string; revised_prompt?: string }) => ({
          url: img.url,
          revised_prompt: img.revised_prompt
        })),
        error: responseData.error?.message
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('apimart 错误响应:', error.response?.data)
        console.error('apimart 错误响应字符串:', String(error.response?.data))
        console.error('apimart 错误状态:', error.response?.status)
        console.error('apimart 错误 headers:', JSON.stringify(error.response?.headers, null, 2))
        console.error('apimart 请求配置:', JSON.stringify(error.config, null, 2))
        const message = error.response?.data?.error?.message || error.response?.data?.message || error.message
        return {
          id: '',
          status: 'failed',
          error: message
        }
      }
      return {
        id: '',
        status: 'failed',
        error: 'Unknown error occurred'
      }
    }
  }

  /**
   * Generate image using Seedream API (for food patterns)
   * Seedream is optimized for text rendering and DTF printing
   */
  async generateImageWithSeedream(prompt: string, n = 1): Promise<GenerationResult> {
    return this.generateImageWithSeedreamImageToImage(prompt, n)
  }

  /**
   * Generate image using Seedream API with image-to-image support
   * @param prompt - Text prompt describing the desired output
   * @param n - Number of images to generate (default 1)
   * @param inputImageUrl - Optional reference image URL for image-to-image generation
   */
  async generateImageWithSeedreamImageToImage(
    prompt: string,
    n = 1,
    inputImageUrl?: string
  ): Promise<GenerationResult> {
    const model = 'doubao-seedream-5-0-260128'

    try {
      const requestBody: Record<string, unknown> = {
        model,
        prompt,
        n: 1,
        sequential_image_generation: 'disabled',
        output_format: 'png',
        size: '2K',
        stream: false,
        watermark: false
      }

      // Add image_url for image-to-image generation
      if (inputImageUrl) {
        requestBody.image_url = inputImageUrl
      }

      console.log('Seedream 请求体:', JSON.stringify(requestBody, null, 2))

      const response = await this.seedreamClient.post<SeedreamResponse>('/images/generations', requestBody)

      console.log('Seedream 响应状态:', response.status)
      console.log('Seedream 响应数据:', JSON.stringify(response.data, null, 2))

      const data = response.data

      // Handle successful response - data array with url or b64_json
      if (data.data && Array.isArray(data.data) && data.data.length > 0) {
        const firstItem = data.data[0]
        if (firstItem.url) {
          return {
            id: String(data.created || ''),
            status: 'completed',
            images: data.data.map((img: any, index: number) => ({
              url: img.url,
              revised_prompt: `Generated image ${index + 1}`
            }))
          }
        }
        if (firstItem.b64_json) {
          return {
            id: String(data.created || ''),
            status: 'completed',
            images: data.data.map((img: any, index: number) => ({
              url: `data:image/png;base64,${img.b64_json}`,
              revised_prompt: `Generated image ${index + 1}`
            }))
          }
        }
      }

      // Handle error response
      if (data.error) {
        return {
          id: String(data.created || ''),
          status: 'failed',
          error: data.error.message || data.error.code
        }
      }

      // Default fallback
      console.error('Seedream unknown response format:', JSON.stringify(data, null, 2))
      return {
        id: String(data.created || ''),
        status: 'failed',
        error: 'Unknown response format'
      }
    } catch (error) {
      console.error('Seedream API error:', error)
      if (axios.isAxiosError(error)) {
        console.error('Seedream 错误响应:', error.response?.data)
        console.error('Seedream 错误状态:', error.response?.status)
        const message = error.response?.data?.error?.message || 
                       error.response?.data?.error?.code || 
                       error.response?.data?.message ||
                       error.message
        return {
          id: '',
          status: 'failed',
          error: message
        }
      }
      return {
        id: '',
        status: 'failed',
        error: 'Seedream API error occurred'
      }
    }
  }

  /**
   * Generate high-resolution image (20x larger) for printing
   */
  async generateHighResImage(prompt: string): Promise<GenerationResult> {
    const model = 'doubao-seedream-5-0-260128'

    try {
      const requestBody = {
        model,
        prompt,
        n: 1,
        sequential_image_generation: 'disabled',
        output_format: 'png',
        size: '2K',
        stream: false,
        watermark: false
      }

      console.log('High-res 生成请求:', JSON.stringify(requestBody, null, 2))

      const response = await this.seedreamClient.post<SeedreamResponse>('/images/generations', requestBody)

      console.log('High-res 响应状态:', response.status)

      const data = response.data
      
      // Handle successful response - data array with url
      if (data.data && Array.isArray(data.data) && data.data.length > 0) {
        const firstItem = data.data[0]
        if (firstItem.url) {
          return {
            id: String(data.created || ''),
            status: 'completed',
            images: data.data.map((img: any, index: number) => ({
              url: img.url,
              revised_prompt: `High resolution image ${index + 1}`
            }))
          }
        }
        if (firstItem.b64_json) {
          return {
            id: String(data.created || ''),
            status: 'completed',
            images: data.data.map((img: any, index: number) => ({
              url: `data:image/png;base64,${img.b64_json}`,
              revised_prompt: `High resolution image ${index + 1}`
            }))
          }
        }
      }

      // Handle error response
      if (data.error) {
        return {
          id: String(data.created || ''),
          status: 'failed',
          error: data.error.message || data.error.code
        }
      }

      // Default fallback
      console.error('High-res unknown response format:', JSON.stringify(data, null, 2))
      return {
        id: String(data.created || ''),
        status: 'failed',
        error: 'Unknown response format'
      }
    } catch (error) {
      console.error('High-res generation error:', error)
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error?.message || 
                       error.response?.data?.error?.code || 
                       error.response?.data?.message ||
                       error.message
        return {
          id: '',
          status: 'failed',
          error: message
        }
      }
      return {
        id: '',
        status: 'failed',
        error: 'High-res generation error'
      }
    }
  }

  async pollStatus(taskId: string, interval = 3000, maxAttempts = 400): Promise<GenerationResult> {
    let attempts = 0
    
    while (attempts < maxAttempts) {
      try {
        // apimart 使用 /v1/tasks/{task_id} 查询任务状态
        console.log(`[轮询 ${attempts + 1}] 请求任务状态: ${this.client.defaults.baseURL}/tasks/${taskId}`)
        const response = await this.client.get(`/tasks/${taskId}`)
        console.log(`[轮询 ${attempts + 1}] 响应状态:`, response.status)
        console.log(`[轮询 ${attempts + 1}] 响应数据:`, JSON.stringify(response.data, null, 2))
        
        const responseData = response.data as { code?: number; data?: any }
        
        // 处理响应格式: { code: 200, data: [{ status, task_id, result: {...} }] }
        if (responseData.code !== 200) {
          console.log(`[轮询 ${attempts + 1}] API 返回错误码: ${responseData.code}`)
          return {
            id: taskId,
            status: 'failed',
            error: `API error: ${responseData.code}`
          }
        }

        // apimart 轮询可能返回数组格式
        let taskStatus: string | undefined
        let taskResult: any = undefined
        let taskError: string | undefined

        if (Array.isArray(responseData.data) && responseData.data.length > 0) {
          // 数组格式: [{ status, task_id, result?, error? }]
          const task = responseData.data[0] as { status: string; result?: { images?: Array<{ url?: string[] }> }; error?: { message?: string } }
          taskStatus = task.status
          taskResult = task.result
          taskError = task.error?.message
        } else if (responseData.data && typeof responseData.data === 'object') {
          // 对象格式: { id, status, result?, error? }
          const data = responseData.data as { status?: string; result?: { images?: Array<{ url?: string[] }> }; error?: { message?: string } }
          taskStatus = data.status
          taskResult = data.result
          taskError = data.error?.message
        }

        console.log(`[轮询 ${attempts + 1}] 任务状态: ${taskStatus}`)
        
        if (taskStatus === 'completed' && taskResult?.images) {
          // 解析图片 URL: result.images[0].url[0]
          const images = taskResult.images.map((img: { url?: string[] }) => ({
            url: img.url?.[0] || '',
            revised_prompt: ''
          }))
          console.log(`[轮询 ${attempts + 1}] 任务完成，返回图片:`, images)
          return {
            id: taskId,
            status: 'completed',
            images
          }
        } else if (taskStatus === 'failed') {
          console.log(`[轮询 ${attempts + 1}] 任务失败:`, taskError)
          return {
            id: taskId,
            status: 'failed',
            error: taskError || 'Generation failed'
          }
        } else {
          console.log(`[轮询 ${attempts + 1}] 任务仍在处理中 (${taskStatus})，继续等待...`)
        }
      } catch (error) {
        console.error(`[轮询 ${attempts + 1}] 请求错误:`, error)
      }

      await new Promise(resolve => setTimeout(resolve, interval))
      attempts++
    }

    console.log('轮询超时')
    return {
      id: taskId,
      status: 'failed',
      error: 'Generation timeout'
    }
  }

  private mapStatus(status: string): GenerationResult['status'] {
    switch (status) {
      case 'pending':
      case 'processing':
        return 'processing'
      case 'completed':
        return 'completed'
      case 'failed':
        return 'failed'
      default:
        return 'processing'
    }
  }

  /**
   * Remove background from image using ByteDance VolcEngine API
   * Returns base64 encoded PNG with transparent background
   */
  async removeBackground(imageUrl: string): Promise<{ success: boolean; data?: string; error?: string }> {
    if (!BACKGROUND_REMOVAL_API_KEY) {
      return { success: false, error: 'Background removal API key not configured' }
    }

    try {
      const response = await axios.post(
        BACKGROUND_REMOVAL_URL,
        {
          image_url: imageUrl,
          scene: 'general',
          alpha_matting: true,
          alpha_matting_foreground_size: 240,
          alpha_matting_background_size: 240
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${BACKGROUND_REMOVAL_API_KEY}`
          },
          timeout: 60000
        }
      )

      const result = response.data
      
      if (result.success || result.code === 0) {
        const imageUrl = result.result?.image_url || result.data?.image_url
        
        if (imageUrl) {
          return { success: true, data: imageUrl }
        } else {
          return { success: false, error: 'No image data in response' }
        }
      } else {
        return { success: false, error: result.message || result.error || 'Background removal failed' }
      }
    } catch (error) {
      console.error('Background removal error:', error)
      if (axios.isAxiosError(error)) {
        return { 
          success: false, 
          error: error.response?.data?.message || error.message 
        }
      }
      return { success: false, error: 'Failed to remove background' }
    }
  }
}

export const aiService = new AIService()
export default aiService
