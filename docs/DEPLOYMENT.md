# 部署指南

## 🚀 部署到 Netlify (推薦)

### 透過 GitHub

1. Push 代碼到 GitHub
2. 登入 [Netlify](https://www.netlify.com/)
3. Add new site → Import an existing project → Deploy with GitHub
4. 選擇 `FC-Mobile-SquadLens` repository
5. 設定：Build command: `npm run build`，Publish directory: `dist`
6. Deploy site，取得網址：`https://your-site-name.netlify.app`

### 透過 CLI
```bash
npm install -g netlify-cli
netlify login
npm run build
netlify deploy --prod --dir=dist
```

---

## 🚀 部署到 Vercel

1. Push 到 GitHub，登入 [Vercel](https://vercel.com/)
2. Add New → Project → Import `FC-Mobile-SquadLens`
3. 框架自動偵測為 Vite，Deploy
4. 網址：`https://your-site-name.vercel.app`

### CLI
```bash
npm install -g vercel
vercel login
vercel --prod
```

---

## 🚀 部署到 GitHub Pages

1. 安裝：`npm install -D gh-pages`
2. `package.json` 加入：
   - `"homepage": "https://SCH066.github.io/FC-Mobile-SquadLens"`
   - scripts: `"predeploy": "npm run build"`, `"deploy": "gh-pages -d dist"`
3. `vite.config.ts` 設定 `base: '/FC-Mobile-SquadLens/'`
4. 執行 `npm run deploy`
5. GitHub → Settings → Pages → Source: Deploy from branch → gh-pages → / (root)
6. 網址：`https://SCH066.github.io/FC-Mobile-SquadLens`

---

## ⚙️ 環境需求

- Node.js 18+
- npm 9+
- 運行時：靜態網站即可，不需伺服器或資料庫

---

## 🔒 安全注意事項

- API Key 由使用者提供，僅存於瀏覽器 localStorage，不上傳伺服器
- 不要將 API Key commit 到 Git 或寫在程式碼中

---

## 📊 部署後檢查

- [ ] 網站可訪問
- [ ] Demo 模式正常
- [ ] 圖片上傳、API Key 設定、localStorage 正常
- [ ] 手機版顯示正常
