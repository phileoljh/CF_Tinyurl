# 🚀 Cloudflare 極簡短網址產生器 (URL Shortener)

基於 Cloudflare Workers 與 KV (Key-Value) 儲存打造的高效能、無伺服器 (Serverless) 短網址服務。

## ✨ 核心特色
- **無伺服器架構**: 零維護成本，透過 Cloudflare 全球邊緣節點 (Edge Network) 執行。
- **極速回應**: 採用 KV 儲存，提供低延遲的重導向體驗。
- **現代化 UI**: 內建高質感 Glassmorphism (毛玻璃) 介面設計、深色模式與流暢動畫。
- **一鍵操作**: 貼上網址自動生成、內建一鍵複製功能與完整的防呆機制。

## 🏗 架構與技術棧
- **運算層**: Cloudflare Workers
- **儲存層**: Cloudflare KV (`TINY_URL_KV`)
- **前端介面**: Vanilla JS + HTML/CSS (內嵌於 JS 中)
- **網域綁定**: `tinyurl.hihimonitor.win`

## 📂 專案結構
```text
/
├── src/
│   ├── index.js          # Worker 核心邏輯 (處理路由、KV 存取與 API)
│   └── template_html.js  # 前端介面與樣式 (匯出字串供 Worker 回傳)
├── wrangler.toml         # Wrangler 配置檔 (記錄專案配置與 KV 綁定參考)
└── README.md             # 專案說明文件
```

## 🚀 佈署指南 (網頁版無地端配置)
本專案的設計可讓您直接在 Cloudflare 網頁端介面完成佈署，無需在本機安裝 Node.js 或操作 Wrangler CLI：

1. **建立 Worker**:
   進入 Cloudflare Dashboard > `Workers & Pages` > `Create application` > `Create Worker`，將其命名為 `cf-tinyurl` 並點擊部署。
2. **綁定 KV Namespace**:
   在該 Worker 的設定頁面 > `Settings` > `Variables` > `KV Namespace Bindings`。
   新增綁定，**變數名稱 (Variable name) 務必輸入 `TINY_URL_KV`**，並選擇您的 KV 資料庫。
3. **設定自訂網域**:
   在 Worker 的 `Triggers` 分頁，點擊 `Add Custom Domain` 並輸入 `tinyurl.hihimonitor.win` (需確保 DNS 託管於 Cloudflare)。
4. **貼上程式碼**:
   點擊右上角的 `Edit code` 進入線上編輯器：
   - 新增一個檔案命名為 `template_html.js`，貼上本專案 `src/template_html.js` 的完整內容。
   - 開啟預設的 `worker.js` (或 `index.js`)，清空內容並貼上本專案 `src/index.js` 的完整內容。
5. **發布**:
   點擊右上角的 `Save and deploy`，短網址服務即可正式上線運作！
