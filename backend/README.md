# AI業務アシスタントSaaS

日本の中小企業向けAI業務支援ツール。メール文案・議事録要約・FAQ生成・SNS投稿をAIで自動化。

## 技術スタック

| レイヤー | 技術 | コスト |
|----------|------|--------|
| フロントエンド | React + Vite + TailwindCSS | 無料（Vercel） |
| バックエンド | Python FastAPI | 無料（Render） |
| DB・認証 | Supabase (PostgreSQL) | 無料（500MB） |
| AI | Gemini 2.0 Flash | 無料（1500req/日） |
| 決済 | Stripe | 売上の3.6%のみ |

---

## セットアップ手順

### 1. Supabase のセットアップ

1. https://supabase.com でプロジェクト作成
2. SQL Editor を開き `supabase_schema.sql` の内容を貼り付けて実行
3. Settings > API から以下を取得：
   - `Project URL` → `SUPABASE_URL`
   - `anon public` キー → `VITE_SUPABASE_ANON_KEY`（フロントエンド用）
   - `service_role` キー → `SUPABASE_SERVICE_KEY`（バックエンド用）
4. Settings > API > JWT Settings から `JWT Secret` を取得 → `SUPABASE_JWT_SECRET`

### 2. Gemini API キーの取得（無料）

1. https://aistudio.google.com にアクセス
2. 「Get API key」→「Create API key」
3. 取得したキーを `GEMINI_API_KEY` に設定

### 3. バックエンドのローカル起動

```bash
cd backend
cp .env.example .env
# .env を編集して各キーを設定

pip install -r requirements.txt
uvicorn main:app --reload
# → http://localhost:8000
```

### 4. フロントエンドのローカル起動

```bash
cd frontend
cp .env.example .env
# .env を編集

npm install
npm run dev
# → http://localhost:5173
```

### 5. Render へのバックエンドデプロイ

1. https://render.com でサインアップ
2. 「New Web Service」→ GitHubリポジトリの `backend/` を選択
3. 環境変数を設定（.env.example 参照）
4. デプロイ完了後、URLをフロントエンドの `VITE_API_URL` に設定

### 6. Vercel へのフロントエンドデプロイ

1. https://vercel.com でサインアップ
2. GitHubリポジトリの `frontend/` をインポート
3. 環境変数を設定（.env.example 参照）
4. デプロイ完了

### 7. Stripe のセットアップ（決済）

1. https://stripe.com でアカウント作成
2. ダッシュボードで2つの商品・価格を作成：
   - スタンダード: ¥1,980/月
   - プロ: ¥4,980/月
3. 価格IDを `backend/app/routers/stripe_webhook.py` の `PRICE_TO_PLAN` に設定
4. Webhook エンドポイントを `https://your-render-url/api/stripe/webhook` に設定

---

## 料金プラン

| プラン | 月額 | 月次上限 |
|--------|------|----------|
| 無料 | ¥0 | 30回 |
| スタンダード | ¥1,980 | 200回 |
| プロ | ¥4,980 | 1,000回 |

---

## ディレクトリ構成

```
backend/
├── main.py                    # FastAPI エントリーポイント
├── requirements.txt
├── render.yaml                # Render デプロイ設定
└── app/
    ├── __init__.py            # Supabase・Gemini クライアント
    ├── dependencies.py        # JWT認証・使用量チェック
    ├── routers/
    │   ├── generate.py        # AI生成 API（全4機能）
    │   ├── auth.py            # 認証・プロフィール
    │   ├── history.py         # 履歴
    │   └── stripe_webhook.py  # Stripe Webhook
    └── services/
        ├── ai_service.py      # Gemini APIプロンプト管理
        └── usage_service.py   # 使用量カウント

frontend/
└── src/
    ├── App.jsx                # メインコンポーネント（ルーティング）
    ├── lib/supabase.js        # Supabase・axios初期化
    ├── hooks/useAuth.js       # 認証カスタムフック
    ├── components/Sidebar.jsx
    └── pages/
        ├── LoginPage.jsx
        └── EmailPage.jsx      # メール文案生成（コア機能）

supabase_schema.sql            # DB初期化SQL
```
