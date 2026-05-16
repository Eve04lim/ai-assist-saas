import { useState } from 'react'
import { api } from '../lib/supabase'

const INDUSTRIES = [
  { value: 'general',    label: '中小企業・一般ビジネス' },
  { value: 'restaurant', label: '飲食業（レストラン・カフェ等）' },
  { value: 'retail',     label: '小売業（店舗・EC・卸売等）' },
  { value: 'legal',      label: '士業（税理士・行政書士・弁護士等）' },
  { value: 'beauty',     label: '美容・サロン（美容室・エステ等）' },
]

function StepDots({ current, total }) {
  return (
    <div style={{ display: 'flex', gap: 6, marginBottom: 28 }}>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: '50%',
          background: i < current ? '#185fa5' : '#e0ddd5',
          transition: 'background 0.2s',
        }} />
      ))}
    </div>
  )
}

export default function OnboardingPage({ onComplete }) {
  const [step, setStep] = useState(1)
  const [companyName, setCompanyName] = useState('')
  const [industry, setIndustry] = useState('general')
  const [loading, setLoading] = useState(false)

  const handleComplete = async () => {
    setLoading(true)
    try {
      await api.patch('/api/auth/profile', {
        company_name: companyName.trim() || null,
        industry,
      })
    } catch {}
    localStorage.setItem('onboarded', '1')
    onComplete?.()
    setLoading(false)
  }

  const inputStyle = {
    width: '100%', boxSizing: 'border-box', fontSize: 14,
    padding: '10px 12px', border: '1px solid #d0cdc6', borderRadius: 8,
  }
  const btnPrimary = {
    width: '100%', padding: '11px 0', fontWeight: 500, fontSize: 14,
    background: '#185fa5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer',
    marginTop: 8,
  }
  const btnSecondary = {
    width: '100%', padding: '11px 0', fontWeight: 400, fontSize: 14,
    background: 'none', color: '#888', border: 'none', cursor: 'pointer', marginTop: 6,
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#f8f7f4',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{
        background: '#fff', border: '0.5px solid #e0ddd5', borderRadius: 16,
        padding: '2.5rem', width: '100%', maxWidth: 420,
      }}>
        <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>
          <i className="ti ti-robot" style={{ marginRight: 6, color: '#185fa5' }} />AI業務アシスト
        </div>
        <p style={{ fontSize: 13, color: '#888', marginBottom: 24 }}>
          はじめて利用する方へ、いくつか設定します
        </p>

        <StepDots current={step} total={3} />

        {step === 1 && (
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 500, marginBottom: 6 }}>会社名・屋号を教えてください</h2>
            <p style={{ fontSize: 13, color: '#888', marginBottom: 20 }}>
              AIが生成する文章に活用します（後で変更可能）
            </p>
            <input
              value={companyName}
              onChange={e => setCompanyName(e.target.value)}
              placeholder="例：株式会社〇〇 / △△商店"
              style={inputStyle}
            />
            <button onClick={() => setStep(2)} style={btnPrimary}>次へ</button>
            <button onClick={() => setStep(2)} style={btnSecondary}>スキップ</button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 500, marginBottom: 6 }}>業種を選んでください</h2>
            <p style={{ fontSize: 13, color: '#888', marginBottom: 20 }}>
              業種に合わせたAI文章を生成します
            </p>
            <select value={industry} onChange={e => setIndustry(e.target.value)}
              style={{ ...inputStyle, appearance: 'auto' }}>
              {INDUSTRIES.map(i => (
                <option key={i.value} value={i.value}>{i.label}</option>
              ))}
            </select>
            <button onClick={() => setStep(3)} style={btnPrimary}>次へ</button>
            <button onClick={() => setStep(1)} style={btnSecondary}>戻る</button>
          </div>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
            <h2 style={{ fontSize: 17, fontWeight: 500, marginBottom: 8 }}>準備完了！</h2>
            <p style={{ fontSize: 13, color: '#888', marginBottom: 24 }}>
              {companyName && <><strong>{companyName}</strong> の<br /></>}
              業種「{INDUSTRIES.find(i => i.value === industry)?.label}」で設定しました。<br />
              いつでも設定から変更できます。
            </p>
            <button onClick={handleComplete} disabled={loading} style={btnPrimary}>
              {loading ? '設定中...' : 'さっそく使ってみる'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
