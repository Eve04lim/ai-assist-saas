const NAV_ITEMS = [
  { id: 'dashboard', label: 'ダッシュボード', icon: 'ti-home' },
  { id: 'email',     label: 'メール文案',     icon: 'ti-mail' },
  { id: 'minutes',   label: '議事録要約',     icon: 'ti-notes' },
  { id: 'faq',       label: 'FAQ生成',        icon: 'ti-help-circle' },
  { id: 'sns',       label: 'SNS投稿',        icon: 'ti-pencil' },
  { id: 'history',   label: '履歴',           icon: 'ti-clock' },
  { id: 'settings',  label: '業種設定',       icon: 'ti-settings' },
]

const PLAN_LABELS = { free: '無料プラン', standard: 'スタンダード', pro: 'プロ' }

export default function Sidebar({ current, onNav, profile, remaining, limit, onSignOut, isMobile, isOpen, onClose }) {
  const nav = (id) => { onNav(id); if (isMobile) onClose?.() }

  return (
    <aside style={{
      width: 200, minWidth: 200,
      background: '#fff', borderRight: '0.5px solid #e0ddd5',
      display: 'flex', flexDirection: 'column', height: '100vh',
      // モバイル: fixed overlay、デスクトップ: 通常フロー
      ...(isMobile ? {
        position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100,
        transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.25s ease',
        boxShadow: isOpen ? '4px 0 16px rgba(0,0,0,0.12)' : 'none',
      } : {}),
    }}>
      <div style={{ padding: '14px 16px 12px', borderBottom: '0.5px solid #e0ddd5',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 500 }}>
            <i className="ti ti-robot" style={{ marginRight: 6 }} />AI業務アシスト
          </div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 2,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 140 }}>
            {profile?.company_name || '会社名未設定'}
          </div>
        </div>
        {isMobile && (
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 18, color: '#888', padding: 0, lineHeight: 1 }}>
            <i className="ti ti-x" />
          </button>
        )}
      </div>

      <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
        {NAV_ITEMS.map(item => (
          <button key={item.id} onClick={() => nav(item.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, width: '100%',
              padding: '8px 16px', fontSize: 13, border: 'none', cursor: 'pointer',
              background: current === item.id ? '#e6f1fb' : 'transparent',
              color: current === item.id ? '#0c447c' : '#555',
              fontWeight: current === item.id ? 500 : 400,
            }}>
            <i className={`ti ${item.icon}`} style={{ fontSize: 16 }} />
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: '12px 16px', borderTop: '0.5px solid #e0ddd5' }}>
        <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>
          {PLAN_LABELS[profile?.plan || 'free']}
        </div>
        <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>
          残り <strong>{remaining}</strong> / {limit} 回
        </div>
        <div style={{ height: 4, background: '#f0ede6', borderRadius: 2, marginBottom: 10 }}>
          <div style={{ height: '100%', borderRadius: 2, background: '#185fa5',
            width: `${Math.round((1 - remaining / limit) * 100)}%` }} />
        </div>
        <button onClick={() => nav('pricing')}
          style={{ fontSize: 12, color: '#185fa5', background: 'none', border: 'none',
            cursor: 'pointer', padding: '0 0 8px', display: 'flex', alignItems: 'center', gap: 4 }}>
          <i className="ti ti-star" />プランを見る
        </button>
        <button onClick={onSignOut}
          style={{ fontSize: 12, color: '#888', background: 'none', border: 'none',
            cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
          <i className="ti ti-logout" />ログアウト
        </button>
      </div>
    </aside>
  )
}
