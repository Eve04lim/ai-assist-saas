import os
from supabase import create_client, Client
import google.generativeai as genai

# Supabase (Service Role Key = RLSをバイパスしてサーバー側で操作)
supabase: Client = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_SERVICE_KEY"),
)

# Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
gemini = genai.GenerativeModel("gemini-2.0-flash")
