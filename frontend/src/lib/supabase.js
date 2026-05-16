import { createClient } from '@supabase/supabase-js'
import axios from 'axios'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
})

api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

export const warmupBackend = () => {
  api.get('/warmup').catch(() => {})
}

api.interceptors.response.use(
  res => res,
  error => {
    const status = error.response?.status
    if (status === 500 || status === 503) {
      window.dispatchEvent(new CustomEvent('app-toast', {
        detail: 'サーバーエラーが発生しました。しばらくお待ちください。',
      }))
    }
    return Promise.reject(error)
  }
)