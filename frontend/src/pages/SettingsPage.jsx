import { useState, useEffect } from 'react'
import { api } from '../lib/supabase'

const INDUSTRIES = [
  { value: 'general',    label: '中小企業・一般ビジネス' },
  { value: 'restaurant', label: '飲食業（レストラン・カフェ等）' },
  { value: 'retail',     label: '小売業（店舗・EC・卸売等）' },
  { value: 'legal',      label: '士業（税理士・行政書士・弁護士等）' },
  { value: 'beauty',     label: '美容・サロン（美容室・エステ等）' },
]

export default function SettingsPage({ profile, onSaved }) {
  const [companyName, setCompanyName] = useState('')
  const [industry, setIndustry] = useState('general')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (profile && !initialized) {
      setCompanyName(profile.company_name || '')
      setIndustry(profile.industry || 'general')
      setInitialized(true)
    }
  }, [profile])

  const save = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      await api.patch('/api/auth/profile', { company_name: companyName || null, industry })
      setMessage('保存しました')
      onSaved?.()
    } catch {
      setMessage('保存に失敗しました')
    }
    setLoading(false)
  }

  const fieldStyle = { width: '100%', boxSizing: 'border-box', fontSize: 14, padding: '8px 10px' }
  const labelStyle = { fontSize: 12, color: '#666', display: 'block', marginBottom: 6 }

  return (
    <div style={{ maxWidth: 480 }}>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>
        <i className="ti ti-settings" style={{ marginRight: 8 }} />業種・会社設定
      </h2>
      <p style={{ fontSize: 13, color: '#888', marginBottom: 24 }}>
        設定した業種はAIの文章生成に反映されます
      </p>

      <form onSubmit={save}>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>会社名・屋号</label>
          <input value={companyName} onChange={e => setCompanyName(e.target.value)}
            placeholder="例：株式会社〇〇 / △△商店"
            style={fieldStyle} />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>業種</label>
          <select value={industry} onChange={e => setIndustry(e.target.value)} style={fieldStyle}>
            {INDUSTRIES.map(i => (
              <option key={i.value} value={i.value}>{i.label}</option>
            ))}
          </select>
        </div>

        <button type="submit" disabled={loading}
          style={{ padding: '10px 28px', fontWeight: 500, fontSize: 14,
            background: loading ? '#ccc' : '#185fa5', color: '#fff',
            border: 'none', borderRadius: 8, cursor: loading ? 'not-allowed' : 'pointer' }}>
          {loading ? '保存中...' : '保存する'}
        </button>

        {message && (
          <span style={{ marginLeft: 12, fontSize: 13,
            color: message === '保存しました' ? '#2d7a4f' : '#a32d2d' }}>
            {message}
          </span>
        )}
      </form>
    </div>
  )
}
