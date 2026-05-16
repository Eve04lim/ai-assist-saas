import { useState, useEffect } from 'react'
import { api } from '../lib/supabase'

const TONES = [
  { value: 'polite', label: '丁寧（ビジネス標準）' },
  { value: 'casual', label: 'カジュアル' },
  { value: 'formal', label: 'フォーマル（役員向け）' },
]

function HistorySection({ history }) {
  if (!history.length) return null
  return (
    <div style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: 14, fontWeight: 500, color: '#555', marginBottom: 12 }}>
        <i className="ti ti-clock" style={{ marginRight: 6 }} />直近の生成履歴
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {history.map(h => (
          <HistoryItem key={h.id} item={h} />
        ))}
      </div>
    </div>
  )
}

function HistoryItem({ item }) {
  const [expanded, setExpanded] = useState(false)
  const date = new Date(item.created_at).toLocaleString('ja-JP', {
    month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })
  return (
    <div style={{ background: '#fff', border: '0.5px solid #e0ddd5', borderRadius: 8, padding: '10px 12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: '#aaa' }}>{date}</span>
        <button onClick={() => setExpanded(v => !v)}
          style={{ fontSize: 11, padding: '2px 8px', border: '0.5px solid #e0ddd5',
            borderRadius: 4, background: 'none', cursor: 'pointer', color: '#555' }}>
          {expanded ? '閉じる' : '展開'}
        </button>
      </div>
      <div style={{ fontSize: 12, color: '#666', overflow: 'hidden',
        textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {item.input_text}
      </div>
      {expanded && (
        <pre style={{ fontSize: 12, lineHeight: 1.7, whiteSpace: 'pre-wrap',
          margin: '8px 0 0', fontFamily: 'inherit', color: '#444' }}>
          {item.output_text}
        </pre>
      )}
    </div>
  )
}

export default function EmailPage({ industry, onUsed }) {
  const [situation, setSituation] = useState('')
  const [tone, setTone] = useState('polite')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [history, setHistory] = useState([])

  const fetchHistory = async () => {
    try {
      const { data } = await api.get('/api/history/', { params: { tool_type: 'email', limit: 5 } })
      setHistory(data.history || [])
    } catch {}
  }

  useEffect(() => { fetchHistory() }, [])

  const generate = async () => {
    if (!situation.trim()) return
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/api/generate/email', { situation, tone, industry })
      setResult(data.result)
      onUsed?.()
      fetchHistory()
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

  const copy = () => {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>
        <i className="ti ti-mail" style={{ marginRight: 8 }} />メール文案生成
      </h2>
      <p style={{ fontSize: 13, color: '#888', marginBottom: 20 }}>
        状況を入力するだけで、丁寧なビジネスメールを自動生成します
      </p>

      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 6 }}>
          メールの状況・目的
        </label>
        <textarea value={situation} onChange={e => setSituation(e.target.value)}
          placeholder="例：先週の打ち合わせのお礼と、次回の日程調整をしたい。相手は初対面の取引先担当者。"
          style={{ width: '100%', boxSizing: 'border-box', height: 100, resize: 'vertical', fontSize: 14 }} />
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'flex-end' }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 6 }}>
            文体・トーン
          </label>
          <select value={tone} onChange={e => setTone(e.target.value)} style={{ width: '100%' }}>
            {TONES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <button onClick={generate} disabled={loading || !situation.trim()}
          style={{ padding: '9px 24px', fontWeight: 500, fontSize: 14,
            background: loading ? '#ccc' : '#185fa5', color: '#fff',
            border: 'none', borderRadius: 8, cursor: loading ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}>
          {loading ? '生成中...' : '生成する'}
        </button>
      </div>

      {error && (
        <div style={{ background: '#fcebeb', color: '#a32d2d', fontSize: 13, padding: '10px 14px',
          borderRadius: 8, marginBottom: 12 }}>{error}</div>
      )}

      {result && (
        <div style={{ background: '#fff', border: '0.5px solid #e0ddd5', borderRadius: 12, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>生成結果</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={copy} style={{ fontSize: 12, padding: '4px 10px' }}>
                <i className={`ti ${copied ? 'ti-check' : 'ti-copy'}`} style={{ marginRight: 3 }} />
                {copied ? 'コピー済み' : 'コピー'}
              </button>
              <button onClick={generate} style={{ fontSize: 12, padding: '4px 10px' }}>
                <i className="ti ti-refresh" style={{ marginRight: 3 }} />再生成
              </button>
            </div>
          </div>
          <pre style={{ fontSize: 13, lineHeight: 1.8, whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit', color: '#333' }}>
            {result}
          </pre>
        </div>
      )}

      <HistorySection history={history} />
    </div>
  )
}
