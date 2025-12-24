# Supabase 设置指南

## 1. 获取 API Key

1. 登录 [Supabase Dashboard](https://app.supabase.com/)
2. 选择你的项目
3. 进入 **Settings** → **API**
4. 复制 **anon/public** key

## 2. 配置环境变量

1. 在项目根目录创建 `.env` 文件
2. 添加以下内容：

```
VITE_SUPABASE_ANON_KEY=你的-anon-key
```

⚠️ **重要**：`.env` 文件已被添加到 `.gitignore`，不会被提交到版本控制。

## 3. 创建数据库表

1. 在 Supabase Dashboard 中，进入 **SQL Editor**
2. 执行 `supabase-setup.sql` 文件中的 SQL 脚本
3. 这将创建 `books` 表并设置必要的索引和权限

## 4. 验证设置

启动开发服务器后，检查浏览器控制台是否有错误。如果一切正常，数据将自动保存到 Supabase。

## 表结构

`books` 表包含以下字段：
- `id` (TEXT, PRIMARY KEY) - 书籍唯一 ID
- `title` (TEXT, NOT NULL) - 书名
- `author` (TEXT, NOT NULL) - 作者
- `cover` (TEXT) - 封面 URL
- `status` (TEXT) - 状态：reading, finished, wishlist
- `progress` (INTEGER) - 阅读进度 0-100
- `tags` (JSONB) - 标签数组
- `notes` (TEXT) - 备注
- `created_at` (BIGINT) - 创建时间戳
- `finished_at` (BIGINT) - 完成时间戳

## 权限设置

当前设置为公开访问（所有人都可以读写），适合个人使用。如果需要添加用户认证，可以后续修改 RLS 策略。


