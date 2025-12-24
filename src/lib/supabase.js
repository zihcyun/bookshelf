import { createClient } from '@supabase/supabase-js'

// Supabase 配置
const supabaseUrl = 'https://fzxxjtwjmleuecctiabv.supabase.co'
// API Key（从 .env 读取）
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// 创建 Supabase 客户端
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 表名
export const TABLE_NAME = 'books'
