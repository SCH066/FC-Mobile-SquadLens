# GitHub 發佈與 Clone 指南

**本專案目標 Repo**: https://github.com/SCH066/FC-Mobile-SquadLens.git

---

## 方式 1: 發佈專案到 GitHub（Push）

### 步驟 1: 在 GitHub 建立新 Repository（若尚未建立）

1. 登入 GitHub（https://github.com）
2. 點擊右上角 `+` → `New repository`
3. 填寫：
   - **Repository name**: `fc-mobile-war-room`（或你喜歡的名稱）
   - **Description**: `FC Mobile 戰情室 - Sprint 1 MVP`
   - **Visibility**: Public 或 Private（依需求）
   - **不要勾選** "Initialize this repository with a README"（因為本地已有檔案）
4. 點擊 `Create repository`

### 步驟 2: 在本地初始化 Git 並 Push

在 Terminal 執行以下指令（**請把 `YOUR_USERNAME` 和 `YOUR_REPO_NAME` 換成你的 GitHub 帳號和 repo 名稱**）：

```bash
# 進入專案目錄
cd "/path/to/FC-Mobile-SquadLens"

# 初始化 git repo
git init

# 加入所有檔案
git add .

# 建立第一次 commit
git commit -m "Initial commit: Sprint 1 MVP"

# 連接到 GitHub（本專案使用 FC-Mobile-SquadLens）
git remote add origin https://github.com/SCH066/FC-Mobile-SquadLens.git

# Push 到 GitHub
git branch -M main
git push -u origin main
```

### 步驟 3: 驗證

到 GitHub 網頁確認檔案都已上傳成功。

---

## 未來修改時需要 Clone 嗎？

**不需要。** 你現在這個資料夾就是「本機的 repo」：

- **平常修改**：直接在本機改 → `git add .` → `git commit -m "說明"` → `git push` 即可。
- **需要 Clone 的情況**：換一台電腦、或要在別的路徑再開一份專案時，才需要 `git clone`。

---

## 方式 2: 從 GitHub Clone 專案下來（換電腦或新副本時）

### 步驟 1: 取得 Repository URL

在 GitHub 專案頁面，點擊綠色的 `Code` 按鈕，複製 HTTPS URL（例如：`https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git`）

### 步驟 2: Clone 到本地

在 Terminal 執行：

```bash
# Clone 專案（請替換成你的 repo URL）
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# 進入專案目錄
cd YOUR_REPO_NAME

# 如果使用 Vite 版本，安裝依賴
npm install

# 啟動開發伺服器（可選）
npm run dev
```

**範例**：
```bash
git clone https://github.com/SCH066/FC-Mobile-SquadLens.git
cd fc-mobile-war-room
npm install
npm run dev
```

---

## 常見問題

### Q1: 如果 GitHub 要求認證怎麼辦？

如果 GitHub 要求輸入帳號密碼：
- **不建議**：直接輸入密碼（GitHub 已不支援密碼認證）
- **建議**：使用 **Personal Access Token (PAT)** 或 **SSH Key**

#### 方法 A: 使用 Personal Access Token

1. 到 GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. 點擊 `Generate new token (classic)`
3. 勾選 `repo` 權限
4. 複製產生的 token
5. Push 時，當系統要求密碼時，**貼上 token 而不是密碼**

#### 方法 B: 使用 SSH Key（推薦長期使用）

1. 檢查是否已有 SSH key：
   ```bash
   ls -al ~/.ssh
   ```

2. 如果沒有，產生新的 SSH key：
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   ```

3. 複製 public key：
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```

4. 到 GitHub → Settings → SSH and GPG keys → New SSH key
5. 貼上 public key
6. 使用 SSH URL 而不是 HTTPS：
   ```bash
   git remote set-url origin git@github.com:YOUR_USERNAME/YOUR_REPO_NAME.git
   ```

### Q2: 之後如何更新 GitHub 上的專案？

當你修改了本地檔案後：

```bash
# 查看變更
git status

# 加入變更的檔案
git add .

# Commit（請寫清楚這次改什麼）
git commit -m "描述你的變更"

# Push 到 GitHub
git push
```

### Q3: 如何從 GitHub 更新本地專案？

如果 GitHub 上的專案有更新（例如你在另一台電腦 push 了變更）：

```bash
# 拉取最新變更
git pull
```

### Q4: 如果 push 時出現 "remote: Repository not found"？

- 檢查 repo URL 是否正確
- 確認你有該 repo 的寫入權限
- 確認已正確設定 remote：
  ```bash
  git remote -v
  ```

### Q5: 如果 push 時出現 "Updates were rejected"？

這通常表示 GitHub 上的專案有本地沒有的變更。解決方法：

```bash
# 先拉取遠端變更
git pull origin main --rebase

# 再 push
git push
```

---

## 快速指令參考

### 發佈到 GitHub（第一次）
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

### 更新 GitHub（之後）
```bash
git add .
git commit -m "描述變更"
git push
```

### Clone 專案
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
npm install
```

---

**提示**：如果遇到任何問題，把錯誤訊息貼給我，我可以幫你診斷！
