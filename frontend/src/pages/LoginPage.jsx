import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage(error.message)
      else setMessage('確認メールを送信しました。メールをご確認ください。')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage('メールアドレスまたはパスワードが正しくありません')
    }
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f7f4' }}>
      <div style={{ background: '#fff', border: '0.5px solid #e0ddd5', borderRadius: 12, padding: '2rem', width: 360 }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: 20, fontWeight: 500, margin: '0 0 4px' }}>AI業務アシスト</h1>
          <p style={{ fontSize: 13, color: '#888', margin: 0 }}>
            {isSignUp ? 'アカウントを作成' : 'ログイン'}
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 4 }}>メールアドレス</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              required style={{ width: '100%', boxSizing: 'border-box' }}
              placeholder="example@company.com" />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 4 }}>パスワード</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              required style={{ width: '100%', boxSizing: 'border-box' }}
              placeholder="8文字以上" minLength={8} />
          </div>
          {message && (
            <p style={{ fontSize: 12, color: message.includes('送信') ? '#2d7a4f' : '#c0392b', marginBottom: 12 }}>
              {message}
            </p>
          )}
          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '10px', fontWeight: 500, fontSize: 14,
              background: '#185fa5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
            {loading ? '処理中...' : isSignUp ? 'アカウント作成' : 'ログイン'}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: 13, marginTop: 16, color: '#666' }}>
          {isSignUp ? 'すでにアカウントをお持ちの方は' : 'アカウントをお持ちでない方は'}
          <button onClick={() => setIsSignUp(!isSignUp)}
            style={{ background: 'none', border: 'none', color: '#185fa5', cursor: 'pointer', fontSize: 13 }}>
            {isSignUp ? 'ログイン' : '新規登録'}
          </button>
        </p>
      </div>
    </div>
  )
}
