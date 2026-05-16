# デプロイ手順

git init → GitHub push → Render（バックエンド）→ Vercel（フロントエンド）の順で行います。

---

## 前提条件

以下のアカウントを事前に作成してください（すべて無料プランで運用可能）。

- [GitHub](https://github.com)
- [Supabase](https://supabase.com)
- [Google AI Studio](https://aistudio.google.com)（Gemini APIキー取得）
- [Render](https://render.com)（バックエンドホスティング）
- [Vercel](https://vercel.com)（フロントエンドホスティング）
- [Stripe](https://stripe.com)（決済、後から設定可）

---

## ステップ 1：Supabase のセットアップ

1. Supabase でプロジェクトを新規作成する
2. SQL Editor を開き `backend/supabase_schema.sql` の内容を貼り付けて実行する
3. **Settings > API** から以下を取得してメモする：

   | 変数名 | 取得場所 |
   |--------|---------|
   | `SUPABASE_URL` | Project URL |
   | `SUPABASE_SERVICE_KEY` | `service_role` キー（シークレット） |
   | `VITE_SUPABASE_URL` | Project URL（フロントエンド用、同じ値） |
   | `VITE_SUPABASE_ANON_KEY` | `anon public` キー |

---

## ステップ 2：Gemini API キーの取得

1. [Google AI Studio](https://aistudio.google.com) にアクセス
2. 「Get API key」→「Create API key」をクリック
3. 取得したキーを `GEMINI_API_KEY` としてメモする

---

## ステップ 3：GitHub にプッシュ

```bash
# プロジェクトルート（ai_service/）で実行
cd /path/to/ai_service

git init
git add .
git commit -m "initial commit"

# GitHub で新しいリポジトリを作成し、以下のURLに差し替える
git remote add origin https://github.com/あなたのユーザー名/リポジトリ名.git
git branch -M main
git push -u origin main
```

> ⚠️ `.env` ファイルは `.gitignore` で除外済みです。絶対に push しないでください。

---

## ステップ 4：Render でバックエンドをデプロイ

1. [Render](https://render.com) にログインし「New +」→「Web Service」を選択
2. GitHub リポジトリを接続する
3. 以下の設定を入力する：

   | 項目 | 値 |
   |------|----|
   | Name | `ai-assist-api`（任意） |
   | Region | Singapore（日本に近い） |
   | Branch | `main` |
   | Root Directory | `backend` |
   | Build Command | `pip install -r requirements.txt` |
   | Start Command | `uvicorn main:app --host 0.0.0.0 --port $PORT` |

4. 「Advanced」を開き、以下の環境変数を追加する：

   | キー | 値 |
   |------|----|
   | `SUPABASE_URL` | ステップ1で取得した値 |
   | `SUPABASE_SERVICE_KEY` | ステップ1で取得した値 |
   | `GEMINI_API_KEY` | ステップ2で取得した値 |
   | `STRIPE_SECRET_KEY` | `sk_test_dummy`（Stripe設定後に更新） |
   | `STRIPE_WEBHOOK_SECRET` | `whsec_dummy`（Stripe設定後に更新） |
   | `FRONTEND_URL` | 後でVercel URLに更新（今は空欄でOK） |

5. 「Create Web Service」をクリックしてデプロイ開始
6. デプロイ完了後に表示される URL（例：`https://ai-assist-api.onrender.com`）をメモする

---

## ステップ 5：Vercel でフロントエンドをデプロイ

1. [Vercel](https://vercel.com) にログインし「Add New Project」をクリック
2. GitHub リポジトリをインポートする
3. 以下の設定を行う：

   | 項目 | 値 |
   |------|----|
   | Root Directory | `frontend` |
   | Framework Preset | Vite |
   | Build Command | `npm run build`（自動検出される） |
   | Output Directory | `dist`（自動検出される） |

4. 「Environment Variables」に以下を追加する：

   | キー | 値 |
   |------|----|
   | `VITE_SUPABASE_URL` | ステップ1で取得した値 |
   | `VITE_SUPABASE_ANON_KEY` | ステップ1で取得した値 |
   | `VITE_API_URL` | ステップ4でメモしたRenderのURL |

5. 「Deploy」をクリック
6. デプロイ完了後に表示される URL（例：`https://ai-assist.vercel.app`）をメモする

---

## ステップ 6：バックエンドの FRONTEND_URL を更新

1. Render ダッシュボード →「Environment」タブを開く
2. `FRONTEND_URL` にVercelのURL（例：`https://ai-assist.vercel.app`）を設定する
3. 「Save Changes」→ 自動再デプロイが走る

---

## ステップ 7：Supabase の認証設定

1. Supabase ダッシュボード →「Authentication」→「URL Configuration」を開く
2. 「Site URL」にVercelのURLを設定する（例：`https://ai-assist.vercel.app`）
3. 「Redirect URLs」に `https://ai-assist.vercel.app/**` を追加する

---

## ステップ 8：Stripe のセットアップ（後からでも可）

1. [Stripe](https://stripe.com) ダッシュボードで2つの商品・価格を作成する：
   - スタンダード: ¥1,980/月（繰り返し請求）
   - プロ: ¥4,980/月（繰り返し請求）

2. 作成された価格IDを `backend/app/routers/stripe_webhook.py` の `PRICE_TO_PLAN` に設定する：
   ```python
   PRICE_TO_PLAN = {
       "price_xxxxxxxxxxxxxxxx": "standard",  # 実際の価格IDに変更
       "price_yyyyyyyyyyyyyyyy": "pro",
   }
   ```

3. Stripe ダッシュボード →「Developers」→「Webhooks」→「Add endpoint」：
   - URL: `https://ai-assist-api.onrender.com/api/stripe/webhook`
   - イベント: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`

4. Webhook の署名シークレット（`whsec_...`）を取得し、Render の環境変数を更新する：
   - `STRIPE_SECRET_KEY`: Stripeの本番/テスト用シークレットキー
   - `STRIPE_WEBHOOK_SECRET`: Webhookの署名シークレット

---

## ステップ 9：動作確認

```
# バックエンドのヘルスチェック
curl https://ai-assist-api.onrender.com/

# 期待するレスポンス
{"status":"ok","service":"AI業務アシスタント"}
```

ブラウザで Vercel の URL を開き、以下を確認する：

- [ ] ログイン・新規登録ができる
- [ ] ダッシュボードが表示される
- [ ] メール文案が生成される
- [ ] 議事録・FAQ・SNS 投稿が生成される

---

## トラブルシューティング

| 症状 | 確認箇所 |
|------|---------|
| APIに繋がらない | RenderのURLが正しいか / `VITE_API_URL` が設定されているか |
| ログインできない | SupabaseのSite URLが正しいか / Redirect URLsが設定されているか |
| 生成が失敗する | `GEMINI_API_KEY` が正しく設定されているか（Renderの環境変数） |
| Renderがスリープして遅い | 無料プランは15分無操作でスリープする。フロントエンドの `warmupBackend()` が対策済み |

---

## ディレクトリ構成（参考）

```
ai_service/          ← GitHubリポジトリのルート
├── backend/         ← Renderがデプロイするディレクトリ
│   ├── main.py
│   ├── requirements.txt
│   ├── render.yaml
│   └── app/
└── frontend/        ← Vercelがデプロイするディレクトリ
    ├── src/
    ├── vercel.json
    └── package.json
```
