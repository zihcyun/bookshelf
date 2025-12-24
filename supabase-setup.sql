-- Supabase 数据库表结构
-- 在 Supabase Dashboard -> SQL Editor 中执行此脚本

-- 创建 books 表
CREATE TABLE IF NOT EXISTS books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  cover TEXT,
  status TEXT NOT NULL CHECK (status IN ('reading', 'finished', 'wishlist')),
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  tags JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  created_at BIGINT NOT NULL,
  finished_at BIGINT
);

-- 创建索引以提升查询性能
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_created_at ON books(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_books_tags ON books USING GIN(tags);

-- 启用 Row Level Security (RLS) - 允许所有操作（因为这是一个公开的应用）
ALTER TABLE books ENABLE ROW LEVEL SECURITY;

-- 创建策略：允许所有人读取
CREATE POLICY "Allow public read access" ON books
  FOR SELECT
  USING (true);

-- 创建策略：允许所有人插入
CREATE POLICY "Allow public insert access" ON books
  FOR INSERT
  WITH CHECK (true);

-- 创建策略：允许所有人更新
CREATE POLICY "Allow public update access" ON books
  FOR UPDATE
  USING (true);

-- 创建策略：允许所有人删除
CREATE POLICY "Allow public delete access" ON books
  FOR DELETE
  USING (true);

