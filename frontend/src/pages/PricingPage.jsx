const PLANS = [
  {
    id: 'free',
    name: '無料',
    price: 0,
    limit: 30,
    features: ['月30回まで', '全4機能が使える', 'メール・議事録・FAQ・SNS'],
  },
  {
    id: 'standard',
    name: 'スタンダード',
    price: 1980,
    limit: 200,
    features: ['月200回まで', '全4機能が使える', '優先サポート'],
    recommended: true,
  },
  {
    id: 'pro',
    name: 'プロ',
    price: 4980,
    limit: 1000,
    features: ['月1,000回まで', '全4機能が使える', '優先サポート', 'チーム利用'],
  },
]

export default function PricingPage({ currentPlan, isMobile }) {
  return (
    <div style={{ maxWidth: 800 }}>
      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>
        <i className="ti ti-star" style={{ marginRight: 8 }} />料金プラン
      </h2>
      <p style={{ fontSize: 13, color: '#888', marginBottom: 28 }}>
        現在のプラン：<strong>{PLANS.find(p => p.id === currentPlan)?.name || '無料'}</strong>
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
        gap: 16,
      }}>
        {PLANS.map(plan => {
          const isCurrent = plan.id === currentPlan
          return (
            <div key={plan.id} style={{
              background: '#fff',
              border: isCurrent ? '2px solid #185fa5' : '0.5px solid #e0ddd5',
              borderRadius: 12,
              padding: '20px 20px 24px',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
            }}>
              {/* バッジ */}
              {isCurrent && (
                <span style={{
                  position: 'absolute', top: 12, right: 12,
                  background: '#185fa5', color: '#fff',
                  fontSize: 10, fontWeight: 500, padding: '2px 8px', borderRadius: 20,
                }}>現在のプラン</span>
              )}
              {plan.recommended && !isCurrent && (
                <span style={{
                  position: 'absolute', top: 12, right: 12,
                  background: '#e8f4fd', color: '#185fa5',
                  fontSize: 10, fontWeight: 500, padding: '2px 8px', borderRadius: 20,
                }}>おすすめ</span>
              )}

              <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 8 }}>{plan.name}</div>
              <div style={{ marginBottom: 16 }}>
                <span style={{ fontSize: 26, fontWeight: 600, color: '#185fa5' }}>
                  {plan.price === 0 ? '¥0' : `¥${plan.price.toLocaleString()}`}
                </span>
                <span style={{ fontSize: 12, color: '#888', marginLeft: 4 }}>/月</span>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px', flex: 1 }}>
                {plan.features.map(f => (
                  <li key={f} style={{ fontSize: 13, color: '#555', padding: '4px 0', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <i className="ti ti-check" style={{ color: '#185fa5', fontSize: 14 }} />
                    {f}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <button disabled style={{
                  width: '100%', padding: '9px 0', fontSize: 13, fontWeight: 500,
                  background: '#f0ede6', color: '#999', border: 'none', borderRadius: 8, cursor: 'default',
                }}>
                  ご利用中
                </button>
              ) : plan.price === 0 ? null : (
                <button onClick={() => alert('準備中です')} style={{
                  width: '100%', padding: '9px 0', fontSize: 13, fontWeight: 500,
                  background: '#185fa5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer',
                }}>
                  アップグレード
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
