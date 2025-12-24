# PRD｜Bookshelf Web App（网页书架）

> **版本**：v1.0  
> **更新日期**：2024  
> **目标**：提供一个高保真 Web 端书架应用，用户可添加喜爱的书目，并按「在读 / 已读 / 想读（Wish list）」管理；支持搜索、筛选、排序；支持网格/列表视图；支持详情编辑与本地持久化。

---

## 1. 背景与问题

很多用户会收藏想读的书、记录阅读进度与读后笔记，但常见的问题是：

* 书单分散（备忘录/截图/电商收藏）
* 进度与状态不统一（想读/在读/已读来回切）
* 想要轻量、无需登录即可使用

本产品以「无需账号、打开即用」为前提，优先实现个人书架的基础体验。

---

## 2. 目标与非目标

### 2.1 产品目标（MVP）

* 用户可以添加书籍（手动输入书名/作者）
* 书籍具备状态：在读 / 已读 / 想读
* 书架页展示封面（占位）、书名、作者、状态（在读显示进度）
* 支持：搜索（书名/作者）、标签筛选、排序、网格/列表切换
* 支持：详情抽屉编辑（状态、进度、标签、备注）
* 本地持久化（LocalStorage）

### 2.2 非目标（本期不做）

* 不做账号系统、云同步、多端同步
* 不接第三方图书 API（ISBN 拉取真实封面/信息）
* 不做社交/分享/书评社区
* 不做复杂统计（阅读时长、年度回顾）

---

## 3. 用户画像与核心场景

### 3.1 用户画像

* **轻量阅读者**：希望整理书单、标注状态
* **目标导向读者**：希望记录在读进度、快速找到下一本
* **笔记型读者**：希望记录摘录/行动点

### 3.2 核心场景（User Stories）

1. 作为用户，我想把"想读"的书先收藏起来，避免忘记。
2. 作为用户，我想把正在读的书标记为「在读」并记录进度。
3. 作为用户，我想在阅读完成后把书标记为「已读」，并自动记录完成日期。
4. 作为用户，我想通过搜索/标签快速定位某本书。
5. 作为用户，我想在网格/列表视图之间切换以适应不同浏览习惯。

---

## 4. 信息架构与页面

### 4.1 页面清单

* **书架主页**（/）：
  * 顶部栏：标题、搜索框、视图切换、排序、添加书籍按钮
  * 标签筛选区：标签按钮组
  * 主内容区：
    * 网格视图：卡片展示
    * 列表视图：列表展示
    * 空状态：引导添加书籍

* **添加书籍 Modal**（覆盖层）
* **详情 Drawer**（右侧抽屉）

### 4.2 状态（Status）

* `reading`（在读）
* `finished`（已读）
* `wishlist`（想读）

---

## 5. 核心功能需求（Functional Requirements）

### FR-01 书籍数据模型

每本书包含：

* `id`: string（唯一）
* `title`: string（必填）
* `author`: string（必填）
* `cover`: string（可选，封面图片 URL）
* `status`: `'reading' | 'finished' | 'wishlist'`
* `progress`: number（0-100；在读 0-99；已读固定 100；想读固定 0）
* `notes`: string（可选，备注）
* `tags`: string[]（可选，标签数组）
* `createdAt`: number（timestamp，创建时间）
* `finishedAt`: number | null（已读记录完成时间；其它为 null）

**状态规则**：

* `status=finished` => `progress=100` 且 `finishedAt` 设为当前时间（若为空）
* `status=wishlist` => `progress=0` 且 `finishedAt=null`
* `status=reading` => `progress` clamp 0-99 且 `finishedAt=null`

### FR-02 本地持久化

* 使用 LocalStorage key：`bookshelf_web_v1`
* 首次加载：若 LocalStorage 存在合法数组则使用；否则为空数组
* 任意 books 变化即写入 LocalStorage

### FR-03 搜索

* 顶部搜索框
* 支持按 `title` 或 `author` 进行包含匹配（case-insensitive）
* 快捷键：按 `/` 聚焦搜索框（输入框非组合键时）

### FR-04 标签筛选

* 从现有 books 中聚合 tags（Set）
* 点击某标签：
  * 若当前未选 => 设置 `tagFilter`
  * 若已选同一标签 => 取消 `tagFilter`
* "全部"按钮清空 `tagFilter`

### FR-05 排序

排序选项：

* `recent`：按 `createdAt` desc
* `title`：按 `title` localeCompare asc
* `author`：按 `author` localeCompare asc
* `progress`：按 `progress` desc

### FR-06 视图切换（Grid/List）

* 桌面端：顶部提供 grid / list toggle
* 移动端：提供单按钮在 grid/list 之间切换
* 响应式布局自动适配

### FR-07 书籍展示

#### 网格卡片

* 展示：封面占位、书名、作者、状态 pill
* 在读：显示进度百分比 + 进度条
* Hover（桌面）：显示编辑快捷按钮

#### 列表视图

* 行包含：封面、书名/作者、状态、进度、操作按钮

### FR-08 添加书籍（Modal）

* 入口：顶部"添加书籍"按钮 / 空状态 CTA
* 表单字段：
  * 书名（必填）
  * 作者（必填）
  * 封面图片 URL（可选）
  * 状态（默认 wishlist）
  * 在读进度（仅 status=reading 可编辑，0-99）
  * 标签（逗号分隔 => 数组）
  * 备注（可选，textarea）
* 保存成功：
  * 新书插入列表头部
  * 自动打开详情 Drawer（选中新书）

### FR-09 详情 Drawer（编辑）

* 点击卡片/列表行进入 Drawer
* Drawer 内容：
  * 头部信息：封面、书名、作者、状态、完成日期（finished 状态显示）
  * 状态选择：下拉切换 status（触发状态规则）
  * 在读进度（仅 reading 状态）：
    * Range slider（0-99）
    * -5%/+5% 快捷按钮
    * "标记已读"按钮（一键设置为 finished）
  * 标签：输入框（逗号分隔），显示标签 pills
  * 备注：textarea
* Drawer footer：
  * "保存变更"按钮
  * "改状态"按钮（循环 reading -> finished -> wishlist -> reading）
  * "删除"按钮（二次确认，删除后关闭 Drawer）

### FR-10 删除书籍

* 任意删除操作需 confirm
* 删除后：
  * 从 books 中移除
  * 若当前 Drawer 打开且删除该书 => 关闭 Drawer

---

## 6. 交互与视觉规范（High-fidelity UI Spec）

### 6.1 视觉风格

* 基调：极简、偏现代（zinc 灰阶）
* 强对比主按钮（zinc-900）
* 状态色：
  * 在读：蓝（`blue-500`）
  * 已读：绿（`green-500`）
  * 想读：琥珀（`amber-500`）

### 6.2 组件规范（关键）

* **Button**：primary/ghost 变体
* **Pill**：状态与筛选提示
* **Modal**：居中、遮罩、Esc 关闭、点击遮罩关闭
* **Drawer**：右侧抽屉、遮罩、Esc 关闭、点击遮罩关闭
* **Cover**：封面占位图（3:4），支持背景图片或渐变占位

---

## 7. 边界条件与错误处理

* LocalStorage JSON 解析失败：回退空数组
* books 数据不是数组：回退空数组
* 新增书籍：title/author 为空 => 显示错误提示，禁用保存
* progress：所有写入都要 clamp（0-99 或 0-100 根据状态）
* status 切换后自动修正 progress/finishedAt

---

## 8. 成功指标（MVP）

* 用户可在 30 秒内完成：添加一本书 + 设置为在读 + 修改进度
* 刷新页面后数据不丢失（LocalStorage）
* 搜索、状态切换、标签筛选可在 1 秒内完成反馈（前端即时过滤）

---

## 9. 技术实现

### 9.1 技术栈

* React（函数组件 + hooks）
* Vite
* Tailwind CSS
* LocalStorage 持久化

### 9.2 目录结构

```
src/
├── App.jsx              # 主页面：列表/网格、搜索、排序、状态
├── main.jsx             # React 入口
├── index.css            # Tailwind base
├── components/
│   ├── Modal.jsx        # 模态框组件
│   ├── Drawer.jsx       # 侧边抽屉组件
│   ├── Button.jsx       # 按钮组件
│   ├── Pill.jsx         # 标签/徽章组件
│   ├── Cover.jsx        # 书籍封面组件
│   ├── ProgressBar.jsx  # 进度条组件
│   ├── Icon.jsx         # 图标组件
│   ├── AddBookModal.jsx # 新增书籍模态框
│   └── BookDetail.jsx   # 书籍详情/编辑抽屉
└── lib/
    ├── storage.js       # LocalStorage 操作（load/save）
    ├── utils.js         # 工具函数（uid/clamp）
    └── constants.js     # 常量（STATUS/labels/badges）
```

### 9.3 状态管理

* 仅用 React useState/useMemo/useEffect
* 不引入 Redux/Zustand（MVP 不需要）

---

## 10. 验收标准（Acceptance Criteria）

### AC-01 添加

* GIVEN 我在任何状态页
* WHEN 点击"添加书籍"并填入书名与作者
* THEN 新书出现在对应状态列表顶部，并自动打开详情 Drawer

### AC-02 状态规则

* WHEN 我在详情中把状态改为"已读"
* THEN 进度应为 100%，且显示完成日期，finishedAt 被设置
* WHEN 我把状态改为"想读"
* THEN 进度应为 0%，且不显示进度条，finishedAt 为 null
* WHEN 我把状态改为"在读"
* THEN 进度应在 0-99 且可调，finishedAt 为 null

### AC-03 搜索

* WHEN 我在搜索框输入关键字
* THEN 仅显示 title/author 命中的书（忽略大小写）

### AC-04 标签筛选

* WHEN 我点击某个标签
* THEN 列表仅显示包含该标签的书，再次点击可取消

### AC-05 视图切换

* WHEN 我切换为列表视图
* THEN 同一筛选结果以列表呈现（移动端和桌面端适配）

### AC-06 持久化

* WHEN 我新增/编辑/删除一本书后刷新页面
* THEN 数据应保持一致

### AC-07 进度控件

* WHEN 我在"在读"状态的书籍详情中
* THEN 我可以使用 slider、-5/+5 按钮调整进度，或点击"标记已读"一键完成

---

## 11. 后续扩展（Backlog）

* ISBN 自动检索书名/作者/封面
* 真实封面上传/拖拽
* 多标签筛选（AND/OR）
* 批量操作（批量改状态/删除）
* 导入导出（JSON/CSV）
* 阅读统计（年度阅读、标签分布）
* 搜索支持 ISBN

---

## 12. 附录

### 12.1 常量定义

* 状态常量：`STATUS.READING` / `STATUS.FINISHED` / `STATUS.WISHLIST`
* LocalStorage：`STORAGE_KEY = 'bookshelf_web_v1'`
* 搜索快捷键：`/` 聚焦（window keydown）
* 排序选项：`SORT_OPTIONS.RECENT` / `TITLE` / `AUTHOR` / `PROGRESS`

### 12.2 数据示例

```javascript
{
  id: "abc123",
  title: "小王子",
  author: "安托万·德·圣-埃克苏佩里",
  cover: "https://example.com/cover.jpg",
  status: "reading",
  progress: 45,
  tags: ["小说", "童话"],
  notes: "很有趣的故事",
  createdAt: 1704067200000,
  finishedAt: null
}
```

---

**文档结束**



