/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_APP_VERSION: string
  readonly VITE_APP_TARGET: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_AI_API_URL: string
  readonly VITE_AI_API_KEY: string
  readonly VITE_AI_MODEL: string
  readonly VITE_AI_SIZE: string
  readonly VITE_AI_RESOLUTION: string
  readonly VITE_ENABLE_MOCK: string
  readonly VITE_ENABLE_DEBUG: string
  readonly VITE_DEFAULT_GENERATION_COUNT: string
  readonly VITE_GENERATION_TIMEOUT: string
  readonly VITE_LOG_LEVEL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
