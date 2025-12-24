# Supabase 集成说明

## 快速设置步骤

### 1. 获取 API Key

1. 登录 [Supabase Dashboard](https://app.supabase.com/)
2. 选择你的项目：`https://fzxxjtwjmleuecctiabv.supabase.co`
3. 进入 **Settings** → **API**
4. 复制 **anon/public** key

### 2. 配置环境变量

在项目根目录创建 `.env` 文件：

```env
VITE_SUPABASE_ANON_KEY=你的-anon-key-粘贴到这里
```

### 3. 创建数据库表

1. 在 Supabase Dashboard 中，点击左侧菜单的 **SQL Editor**
2. 点击 **New query**
3. 复制 `supabase-setup.sql` 文件中的所有 SQL 代码
4. 粘贴到 SQL Editor 中
5. 点击 **Run** 执行

这将创建 `books` 表并设置必要的权限。

### 4. 启动项目

```bash
npm run dev
```

现在数据会自动保存到 Supabase！

## 数据库表结构

表名：`books`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT | 主键，书籍唯一 ID |
| title | TEXT | 书名（必填） |
| author | TEXT | 作者（必填） |
| cover | TEXT | 封面 URL |
| status | TEXT | 状态：reading, finished, wishlist |
| progress | INTEGER | 阅读进度 0-100 |
| tags | JSONB | 标签数组 |
| notes | TEXT | 备注 |
| created_at | BIGINT | 创建时间戳 |
| finished_at | BIGINT | 完成时间戳 |

## 权限设置

当前配置为公开访问（任何人都可以读写），适合个人使用。

如果需要限制访问，可以修改 RLS 策略或添加用户认证。

## 故障排除

### 错误：Failed to load books from Supabase

- 检查 `.env` 文件是否存在且包含正确的 API key
- 确认数据库表已创建（在 Supabase Dashboard → Table Editor 中查看）
- 检查浏览器控制台的错误信息

### 错误：new row violates row-level security policy

- 确认已执行了 `supabase-setup.sql` 中的 RLS 策略
- 在 Supabase Dashboard → Authentication → Policies 中检查权限设置

### 数据没有保存

- 检查网络连接
- 查看浏览器控制台的错误信息
- 确认 API key 有效


