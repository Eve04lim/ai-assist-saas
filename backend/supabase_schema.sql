-- ============================================
-- AI業務アシスタントSaaS - Supabase スキーマ
-- Supabase SQL Editorにそのまま貼り付けて実行
-- ============================================

-- 1. ユーザープロフィール (Supabase Authと連携)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  company_name TEXT,
  industry TEXT DEFAULT 'general', -- 'restaurant','retail','legal','beauty','general'
  plan TEXT DEFAULT 'free',        -- 'free','standard','pro'
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 月次使用量管理
CREATE TABLE usage (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  year_month TEXT NOT NULL,        -- 例: '2026-05'
  email_count INT DEFAULT 0,
  minutes_count INT DEFAULT 0,
  faq_count INT DEFAULT 0,
  sns_count INT DEFAULT 0,
  total_count INT DEFAULT 0,
  UNIQUE(user_id, year_month)
);

-- 3. 生成履歴
CREATE TABLE generations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  tool_type TEXT NOT NULL,         -- 'email','minutes','faq','sns'
  input_text TEXT NOT NULL,
  output_text TEXT NOT NULL,
  tone TEXT,                       -- メール用: 'polite','casual','formal'
  industry TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- プラン別の月次上限
-- ============================================
CREATE TABLE plan_limits (
  plan TEXT PRIMARY KEY,
  monthly_limit INT NOT NULL,
  price_jpy INT NOT NULL
);

INSERT INTO plan_limits VALUES
  ('free',     30,   0),
  ('standard', 200,  1980),
  ('pro',      1000, 4980);

-- ============================================
-- Row Level Security (RLS) - 他ユーザーのデータを見せない
-- ============================================
ALTER TABLE profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage       ENABLE ROW LEVEL SECURITY;
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "自分のプロフィールのみ" ON profiles
  FOR ALL USING (auth.uid() = id);

CREATE POLICY "自分の使用量のみ" ON usage
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "自分の履歴のみ" ON generations
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- 新規ユーザー登録時にprofileを自動作成するトリガー
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- updated_atを自動更新するトリガー
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
