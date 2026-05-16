import { useState, useEffect } from 'react'
import { useAuth } from './hooks/useAuth'
import { useIsMobile } from './hooks/useIsMobile'
import { api, warmupBackend } from './lib/supabase'
import LoginPage from './pages/LoginPage'
import Sidebar from './components/Sidebar'
import EmailPage from './pages/EmailPage'
import SettingsPage from './pages/SettingsPage'
import PricingPage from './pages/PricingPage'
import OnboardingPage from './pages/OnboardingPage'

// ---- トースト通知 ----
function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [message, onClose])

  if (!message) return null
  return (
    <div style={{
      position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
      background: '#2d2d2d', color: '#fff', padding: '11px 18px',
      borderRadius: 8, fontSize: 13, zIndex: 9999,
      boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
      display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap',
    }}>
      <i className="ti ti-alert-circle" style={{ color: '#f5a623' }} />
      {message}
      <button onClick={onClose} style={{
        background: 'none', border: 'none', color: '#bbb',
        cursor: 'pointer', fontSize: 16, lineHeight: 1, padding: 0,
      }}>×</button>
    </div>
  )
}

// ---- CSSバーグラフ ----
function BarChart({ items }) {
  const max = Math.max(...items.map(i => i.value), 1)
  return (
    <div>
      {items.map(item => (
        <div key={item.label} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between',
            fontSize: 12, color: '#555', marginBottom: 3 }}>
            <span>
              <i className={`ti ${item.icon}`} style={{ marginRight: 5, color: '#185fa5' }} />
              {item.label}
            </span>
            <span style={{ fontWeight: 500 }}>{item.value}回</span>
          </div>
          <div style={{ height: 6, background: '#f0ede6', borderRadius: 3 }}>
            <div style={{
              height: '100%', borderRadius: 3, background: '#185fa5',
              width: `${Math.round((item.value / max) * 100)}%`,
              transition: 'width 0.4s ease',
            }} />
          </div>
        </div>
      ))}
    </div>
  )
}

// ---- 汎用生成ページ（議事録・FAQ・SNS） ----
function SimplePage({ title, icon, description, endpoint, inputLabel, inputPlaceholder, industry, onUsed }) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const generate = async () => {
    if (!input.trim()) return
    setLoading(true)
    setError('')
    try {
      const body = endpoint === '/api/generate/minutes'
        ? { text: input, industry }
        : endpoint === '/api/generate/faq'
          ? { service_description: input, industry }
          : { content: input, platforms: ['twitter', 'instagram', 'line'], industry }
      const { data } = await api.post(endpoint, body)
      const out = typeof data.result === 'string' ? data.result : JSON.stringify(data.result, null, 2)
      setResult(out)
      onUsed?.()
    } catch (e) {
      const status = e.response?.status
      const detail = e.response?.data?.detail
      if (status === 429) {
        setError(detail || 'しばらく待ってから再試行してください。')
      } else {
        setError(detail || '生成に失敗しました。')
      }
    }
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>
        <i className={`ti ${icon}`} style={{ marginRight: 8 }} />{title}
      </h2>
      <p style={{ fontSize: 13, color: '#888', marginBottom: 20 }}>{description}</p>
      <label style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 6 }}>{inputLabel}</label>
      <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={inputPlaceholder}
        style={{ width: '100%', boxSizing: 'border-box', height: 120, resize: 'vertical', fontSize: 14, marginBottom: 12 }} />
      <button onClick={generate} disabled={loading || !input.trim()}
        style={{ padding: '9px 24px', fontWeight: 500, fontSize: 14,
          background: loading ? '#ccc' : '#185fa5', color: '#fff',
          border: 'none', borderRadius: 8, cursor: 'pointer' }}>
        {loading ? '生成中...' : '生成する'}
      </button>
      {error && (
        <div style={{ marginTop: 12, background: '#fcebeb', color: '#a32d2d',
          fontSize: 13, padding: '10px 14px', borderRadius: 8 }}>
          {error}
        </div>
      )}
      {result && (
        <pre style={{ marginTop: 16, background: '#f8f7f4', borderRadius: 8, padding: 16,
          fontSize: 13, lineHeight: 1.8, whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
          {result}
        </pre>
      )}
    </div>
  )
}

// ---- ダッシュボード ----
function Dashboard({ usage, limit, remaining, isMobile }) {
  const tools = [
    { label: 'メール文案', value: usage?.email_count   || 0, icon: 'ti-mail' },
    { label: '議事録要約', value: usage?.minutes_count || 0, icon: 'ti-notes' },
    { label: 'FAQ生成',   value: usage?.faq_count     || 0, icon: 'ti-help-circle' },
    { label: 'SNS投稿',  value: usage?.sns_count      || 0, icon: 'ti-pencil' },
  ]
  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 20 }}>ダッシュボード</h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)',
        gap: 10, marginBottom: 20,
      }}>
        {[
          { label: '今月の生成数', value: usage?.total_count || 0 },
          { label: '残り回数',     value: remaining },
          { label: '月の上限',     value: limit },
          { label: '使用機能',     value: `${tools.filter(t => t.value > 0).length}/4` },
        ].map(s => (
          <div key={s.label} style={{ background: '#f8f7f4', borderRadius: 8, padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 500 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ background: '#fff', border: '0.5px solid #e0ddd5', borderRadius: 10, padding: '16px 18px' }}>
        <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 14, color: '#333' }}>
          今月のツール使用状況
        </h3>
        <BarChart items={tools} />
      </div>
    </div>
  )
}

// ---- アプリルート ----
export default function App() {
  const { user, loading, signOut } = useAuth()
  const isMobile = useIsMobile()
  const [page, setPage] = useState('dashboard')
  const [profileData, setProfileData] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => { warmupBackend() }, [])

  useEffect(() => { if (user) fetchProfile() }, [user])

  // グローバルトースト受信
  useEffect(() => {
    const handler = (e) => setToast(e.detail)
    window.addEventListener('app-toast', handler)
    return () => window.removeEventListener('app-toast', handler)
  }, [])

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/api/auth/me')
      setProfileData(data)
    } catch {}
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', color: '#888' }}>
      読み込み中...
    </div>
  )

  if (!user) return <LoginPage />

  const profile   = profileData?.user
  const usage     = profileData?.usage
  const limit     = profileData?.limit || 30
  const remaining = profileData?.remaining ?? limit
  const industry  = profile?.industry || 'general'

  // 初回ログイン判定：プロフィール取得済み＆会社名未設定＆onboarding未完了
  const needsOnboarding = !!(
    profileData && !profile?.company_name && !localStorage.getItem('onboarded')
  )

  if (needsOnboarding) {
    return <OnboardingPage onComplete={async () => { await fetchProfile() }} />
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard usage={usage} limit={limit} remaining={remaining} isMobile={isMobile} />
      case 'email':
        return <EmailPage industry={industry} onUsed={fetchProfile} />
      case 'minutes':
        return <SimplePage title="議事録要約" icon="ti-notes"
          description="会議の内容を貼り付けるだけで、要点とアクションアイテムを抽出します"
          endpoint="/api/generate/minutes" inputLabel="会議の内容（音声文字起こし・メモ）"
          inputPlaceholder="会議の内容をここに貼り付けてください..."
          industry={industry} onUsed={fetchProfile} />
      case 'faq':
        return <SimplePage title="FAQ自動生成" icon="ti-help-circle"
          description="サービスの説明を入力すると、よくある質問と回答を10個生成します"
          endpoint="/api/generate/faq" inputLabel="サービス・商品説明"
          inputPlaceholder="例：当店は地元の食材を使った定食屋です。ランチは700円〜..."
          industry={industry} onUsed={fetchProfile} />
      case 'sns':
        return <SimplePage title="SNS投稿生成" icon="ti-pencil"
          description="投稿したい内容を入力すると、X・Instagram・LINE用の文章を一括生成します"
          endpoint="/api/generate/sns" inputLabel="投稿したい内容"
          inputPlaceholder="例：今週末のランチに新メニュー「季節の天丼」が登場します。"
          industry={industry} onUsed={fetchProfile} />
      case 'history':
        return (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 500 }}>履歴</h2>
            <p style={{ color: '#888' }}>（履歴一覧は次フェーズで実装）</p>
          </div>
        )
      case 'settings':
        return <SettingsPage profile={profile} onSaved={fetchProfile} />
      case 'pricing':
        return <PricingPage currentPlan={profile?.plan || 'free'} isMobile={isMobile} />
      default:
        return null
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'system-ui, sans-serif' }}>
      {/* モバイル: サイドバー背後のオーバーレイ */}
      {isMobile && sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 99,
        }} />
      )}

      <Sidebar
        current={page}
        onNav={setPage}
        profile={profile}
        remaining={remaining}
        limit={limit}
        onSignOut={signOut}
        isMobile={isMobile}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main style={{
        flex: 1, overflow: 'auto', background: '#f8f7f4',
        padding: isMobile ? '16px' : 28,
      }}>
        {/* モバイル: ハンバーガーヘッダー */}
        {isMobile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <button onClick={() => setSidebarOpen(true)} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 22, color: '#555', padding: 0, lineHeight: 1,
            }}>
              <i className="ti ti-menu-2" />
            </button>
            <span style={{ fontSize: 15, fontWeight: 500 }}>AI業務アシスト</span>
          </div>
        )}

        {renderPage()}
      </main>

      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  )
}
