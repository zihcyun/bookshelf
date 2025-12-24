# Bookshelf Web App

個人書架管理應用，記錄想讀、正在讀和已讀的書籍。

## 🚀 快速開始

### 安裝依賴

```bash
npm install
```

### 開發模式（預覽）

```bash
npm run dev
```

啟動後，在瀏覽器中打開終端顯示的本地地址（通常是 `http://localhost:5173`）

### 構建生產版本

```bash
npm run build
```

### 預覽生產版本

```bash
npm run preview
```

## ⚠️ 重要說明

**不要直接打開 `index.html` 文件！**

這個項目使用 React + Vite，需要通過開發服務器運行。直接在瀏覽器中打開 HTML 文件無法正常工作，因為：

- 瀏覽器無法直接處理 JSX 語法
- ES 模組需要通過服務器提供
- Vite 需要編譯和轉譯代碼

請使用 `npm run dev` 來啟動開發服務器進行預覽。

## 📁 項目結構

```
Bookapp/
├── src/
│   ├── App.jsx           # 主應用組件
│   ├── main.jsx          # React 入口
│   ├── index.css         # 樣式文件
│   ├── components/       # React 組件
│   └── lib/             # 工具函數和常量
├── index.html           # HTML 模板
├── package.json         # 項目配置
└── vite.config.js       # Vite 配置
```

## ✨ 功能特性

- 📚 書籍 CRUD（新增、編輯、刪除）
- 🏷️ 三種狀態管理（想讀、正在讀、已讀）
- 🔍 搜索功能（書名、作者）
- 🏷️ 標籤篩選
- 📊 多種排序方式
- 📱 響應式設計（網格/列表視圖）
- 💾 本地持久化（LocalStorage）

## 🛠️ 技術棧

- React 18
- Vite
- Tailwind CSS



