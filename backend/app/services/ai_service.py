from app import gemini

INDUSTRY_CONTEXT = {
    "restaurant": "飲食業（レストラン・カフェ・居酒屋等）",
    "retail":     "小売業（店舗・EC・卸売等）",
    "legal":      "士業（税理士・行政書士・弁護士等）",
    "beauty":     "美容・サロン（美容室・エステ・ネイル等）",
    "general":    "中小企業・一般ビジネス",
}

TONE_LABELS = {
    "polite":  "丁寧なビジネス標準",
    "casual":  "カジュアル・フレンドリー",
    "formal":  "フォーマル（役員・重要取引先向け）",
}

async def generate_email(situation: str, tone: str, industry: str) -> str:
    industry_label = INDUSTRY_CONTEXT.get(industry, INDUSTRY_CONTEXT["general"])
    tone_label = TONE_LABELS.get(tone, TONE_LABELS["polite"])
    prompt = f"""あなたは{industry_label}で働くビジネスパーソンのアシスタントです。
以下の状況に基づいて、{tone_label}のビジネスメールを作成してください。

【状況】
{situation}

【要件】
- 件名と本文を含める
- 日本語のビジネスメールの慣習に従う
- 自然で読みやすい文体にする
- 余計な説明や前置きは不要、メール本文のみ出力する"""
    response = gemini.generate_content(prompt)
    return response.text

async def generate_minutes(text: str, industry: str) -> str:
    industry_label = INDUSTRY_CONTEXT.get(industry, INDUSTRY_CONTEXT["general"])
    prompt = f"""あなたは{industry_label}の優秀な秘書です。
以下の会議の内容（音声文字起こしまたはメモ）を、見やすい議事録にまとめてください。

【会議の内容】
{text}

【出力フォーマット】
## 議事録
**日時：** （記載があれば記入）
**参加者：** （記載があれば記入）

### 議題・討議内容
（箇条書きで簡潔に）

### 決定事項
（箇条書きで）

### アクションアイテム
| 担当 | タスク | 期限 |
|------|--------|------|
（記載があれば記入）

### 次回予定
（記載があれば記入）"""
    response = gemini.generate_content(prompt)
    return response.text

async def generate_faq(service_description: str, industry: str) -> str:
    industry_label = INDUSTRY_CONTEXT.get(industry, INDUSTRY_CONTEXT["general"])
    prompt = f"""あなたは{industry_label}のマーケティング担当者です。
以下のサービス・商品説明を読んで、お客様からよくある質問とその回答を10個作成してください。

【サービス・商品説明】
{service_description}

【出力フォーマット】
Q1. （質問）
A1. （回答）

Q2. （質問）
A2. （回答）

（以下同様に10個）

実際のお客様が疑問に思いそうなことを具体的に書いてください。"""
    response = gemini.generate_content(prompt)
    return response.text

async def generate_sns(content: str, platforms: list[str], industry: str) -> dict:
    industry_label = INDUSTRY_CONTEXT.get(industry, INDUSTRY_CONTEXT["general"])
    results = {}
    platform_specs = {
        "twitter": ("X（旧Twitter）", "140文字以内、ハッシュタグ2〜3個"),
        "instagram": ("Instagram", "絵文字を適度に使用、ハッシュタグ5〜10個、改行を活用"),
        "line": ("LINE公式アカウント", "親しみやすい口調、短めで読みやすく"),
    }
    for platform in platforms:
        if platform not in platform_specs:
            continue
        name, spec = platform_specs[platform]
        prompt = f"""あなたは{industry_label}のSNS担当者です。
以下の内容を{name}の投稿文に変換してください。

【投稿したい内容】
{content}

【{name}の要件】
{spec}

投稿文のみ出力してください（説明不要）。"""
        response = gemini.generate_content(prompt)
        results[platform] = response.text
    return results
