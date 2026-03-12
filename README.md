# 今天吃什麼 🍜

> 私密邀請制群組，共同管理餐廳清單，隨機抽選或投票決定今天吃什麼。

## 功能特色

- 🔐 **私密邀請制群組** — 透過邀請碼加入，保護群組資料
- 🍽️ **餐廳 CRUD** — 新增、編輯、刪除餐廳，支援料理類型、價位、標籤
- 🔍 **條件篩選** — 按料理類型、價位、標籤、關鍵字篩選
- 🎲 **隨機抽一家** — 選擇困難症救星
- 🗳️ **公開投票** — 建立投票連結分享給任何人，不需帳號即可投票
- ⏰ **投票截止與結果** — 自動顯示結果頁，找出獲勝餐廳
- 📱 **行動裝置優先** — 完全響應式設計

## 技術棧

| 技術 | 用途 |
|------|------|
| Next.js 14 App Router | 前端框架 |
| TypeScript | 型別安全 |
| Tailwind CSS + shadcn/ui | UI 元件 |
| Supabase Auth | 使用者認證 |
| Supabase Postgres + RLS | 資料庫與安全政策 |
| Zod | 表單驗證 |
| Vercel | 部署 |

## 專案結構

```
src/
├── app/
│   ├── auth/
│   │   ├── login/page.tsx       # 登入頁
│   │   └── register/page.tsx    # 註冊頁
│   ├── groups/
│   │   ├── layout.tsx           # 需要登入的 layout
│   │   ├── page.tsx             # 群組列表
│   │   └── [groupId]/
│   │       └── page.tsx         # 群組詳細頁
│   ├── vote/
│   │   └── [token]/page.tsx     # 公開投票頁（無需登入）
│   └── layout.tsx               # Root layout
├── components/
│   ├── ui/                      # shadcn/ui 元件
│   ├── layout/
│   │   └── navbar.tsx
│   ├── groups/
│   │   ├── create-group-dialog.tsx
│   │   ├── join-group-dialog.tsx
│   │   └── invite-code-card.tsx
│   ├── restaurants/
│   │   ├── restaurant-list.tsx
│   │   ├── restaurant-card.tsx
│   │   ├── restaurant-filters.tsx
│   │   ├── create-restaurant-dialog.tsx
│   │   └── random-pick-button.tsx
│   └── votes/
│       ├── create-vote-dialog.tsx
│       ├── votes-list.tsx
│       ├── vote-form.tsx
│       └── vote-results.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts            # 瀏覽器端 client
│   │   └── server.ts            # Server component client
│   ├── utils.ts
│   └── validations.ts           # Zod schemas
├── hooks/
│   └── use-toast.ts
├── types/
│   └── database.ts              # 資料庫型別定義
└── middleware.ts                 # Auth 路由保護
supabase/
└── migrations/
    └── 001_initial_schema.sql   # 完整 schema + RLS
```

## 本地啟動

### 1. 先決條件

- Node.js 18+
- 一個 [Supabase](https://supabase.com) 專案（免費方案即可）

### 2. Clone & 安裝

```bash
git clone <repo-url>
cd whats-for-lunch
npm install
```

### 3. 設定環境變數

```bash
cp .env.example .env.local
```

編輯 `.env.local`，填入你的 Supabase 憑證：

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> 在 Supabase Dashboard → Settings → API 可以找到這些值

### 4. 建立資料庫 Schema

到 Supabase Dashboard → SQL Editor，執行 `supabase/migrations/001_initial_schema.sql` 的全部內容。

或使用 Supabase CLI：

```bash
npx supabase login
npx supabase link --project-ref your-project-ref
npx supabase db push
```

### 5. 設定 Supabase Auth

在 Supabase Dashboard → Authentication → URL Configuration：

- **Site URL**: `http://localhost:3000`
- **Redirect URLs**: `http://localhost:3000/**`

### 6. 啟動開發伺服器

```bash
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000) 🎉

## 部署到 Vercel

1. Push 到 GitHub
2. 在 [Vercel](https://vercel.com) 建立新專案，連結 GitHub repo
3. 設定 Environment Variables（同 .env.local 的值，但 `NEXT_PUBLIC_APP_URL` 改為你的 Vercel 網址）
4. Deploy！

記得回到 Supabase Dashboard 的 Auth → URL Configuration，新增 Vercel 網域到 Redirect URLs。

## 使用說明

1. **建立帳號** → 註冊後自動登入
2. **建立群組** → 取得邀請碼，分享給朋友
3. **加入群組** → 輸入邀請碼
4. **新增餐廳** → 填寫餐廳資訊、標籤
5. **隨機抽選** → 一鍵決定今天吃什麼
6. **建立投票** → 選擇餐廳選項、設定截止時間，複製連結分享
7. **公開投票** → 任何人都可以用連結投票，不需要帳號

## 資料安全

所有資料表都啟用 Row Level Security (RLS)：

- 群組資料：只有成員可以看
- 餐廳資料：只有群組成員可以 CRUD
- 投票：成員建立，任何人都可以透過公開連結投票

## 開發注意事項

- 使用 `createClient()` (瀏覽器) vs `createClient()` from server (Server Component) — 注意 import 路徑不同
- 投票 token 使用 localStorage 做 anonymous tracking，防止重複投票
- 隨機抽選在客戶端完成，不需要 API call
