# NzqL 記帳 - 自動化部署指南

這是一個具備 AI 功能的現代記帳 Web App。

## 🚀 如何實現自動部署 (Auto-deploy)

為了讓你不再需要手動修改和上傳，請按照以下步驟操作：

### 1. 建立 GitHub 儲存庫
將此專案的所有內容上傳到你的 GitHub 帳號。

### 2. 連結 Vercel (推薦)
1. 登入 [Vercel](https://vercel.com/)。
2. 點擊 **"Add New"** > **"Project"**。
3. 選擇你的 GitHub 儲存庫並點擊 **"Import"**。
4. 在 **Environment Variables** 設定中，新增 `API_KEY` (你的 Gemini API Key)。
5. 點擊 **"Deploy"**。
6. **完成！** 之後你只要在 GitHub 更改程式碼，Vercel 就會自動幫你更新網站。

## ⚠️ 常見錯誤預防 (為什麼我一直出錯？)
- **檔名大小寫**：Linux 系統 (Vercel) 非常嚴格。請確保 `import { HomeView } from './components/HomeView'` 中的大小寫與實際檔案完全一致。
- **重複的 Context**：專案內若存在多個 `FinanceProvider` 備份檔，請將其刪除，只保留一個正確版本，否則自動部署可能會引用到舊的程式碼。

## 🛠 自動化工具
- 本專案已配置 **GitHub Actions** (`.github/workflows/build.yml`)。
- 每當你 Push 程式碼，GitHub 會自動檢查 Build 是否成功。如果編譯失敗，你會收到通知，這能保證你的線上版本永遠是健康的。
