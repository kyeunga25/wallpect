<div align="center">

# Wallpect

**以私隱為先的 Apple 裝置桌布預覽與適配工具。**

[立即使用](https://wallpect.k-y.cc) · [English](README.md) · [技術文件](#技術文件)

[![CI](https://github.com/kyeunga25/wallpect/actions/workflows/ci.yml/badge.svg)](https://github.com/kyeunga25/wallpect/actions/workflows/ci.yml)
[![最新版本](https://img.shields.io/github/v/release/kyeunga25/wallpect?display_name=tag&sort=semver)](https://github.com/kyeunga25/wallpect/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-2563eb.svg)](LICENSE)
[![正式網站](https://img.shields.io/badge/正式網站-wallpect.k--y.cc-16a34a.svg)](https://wallpect.k-y.cc)

</div>

![Wallpect 桌面工作區，顯示 iPhone 桌布預覽及匯出控制](docs/screenshots/wallpect-desktop.png)

Wallpect 讓你按所選 Apple 裝置調整圖片構圖、檢查可能遮擋內容的系統介面，並以設定檔的精確像素尺寸匯出桌布。正式版本以純 Static Assets 模式部署在 Cloudflare Workers。圖片解碼、編輯、預覽及匯出全部在瀏覽器內完成；沒有圖片上傳端點、帳戶系統、資料庫或第三方圖片分析。

在「關於」查看正在使用的版本。[v0.5.0 更新記錄](CHANGELOG.md#050---2026-12-23)包含構圖助手、裝置清單與匯出格式的變更。

## 可以做甚麼

| 檢查                                                         | 構圖                                               | 匯出                                         |
| ------------------------------------------------------------ | -------------------------------------------------- | -------------------------------------------- |
| 檢查長寬比、開孔、安全區域、鎖定畫面、選單列及 Dock 輔助線。 | 拖曳、縮放、平移、旋轉、填滿、完整顯示或延伸圖片。 | 按所選設定檔的實體像素尺寸下載 PNG 或 JPEG。 |

## 立即試用

1. **選圖。** 使用內建示範圖、選擇檔案或拖放圖片。換圖成功後會重設所有構圖及復原記錄。解碼失敗時仍可編輯原圖。
2. **選裝置。** 按「更換」或手機的「裝置」，輸入型號、年份、吋數或解析度。選好螢幕和方向後，手機會回到「調整」。
3. **試構圖。** 開啟「構圖助手」，比較下方三種效果。也可以輸入「避開時鐘」再按「建議構圖」。按「套用」才會改動構圖。直接按「填滿」或「完整顯示」也會重設位置、縮放和旋轉，可一次復原。
4. **檢查遮擋。** 拖動圖片或用滾輪、雙指縮放，切換鎖定畫面及安全區域。留意預估裁切、背景比例及放大倍率。需要精確位置時，展開「精確微調」。
5. **下載。** 核對輸出尺寸，按「下載桌布」。手機先按「下載」開啟匯出面板。PNG 可保留透明度，JPEG 會把透明部分填白。匯出預設不含輔助線。

| 想達到的效果               | 選擇     | 留意事項                                 |
| -------------------------- | -------- | ---------------------------------------- |
| 圖片鋪滿整個螢幕           | 填滿     | 邊緣可能被裁切，可拖動調整               |
| 保留整張圖片               | 完整顯示 | 可用純色、透明或模糊延伸填補空位         |
| 為時鐘、選單列或 Dock 留位 | 預留空間 | 按估算範圍縮小並移動圖片，請在實機上確認 |

### 裝置與功能

- 52 個畫布配置，涵蓋 23 個 iPhone、12 個 iPad、17 個 Mac／Apple 顯示器配置。共 199 個型號及螢幕項目，iPhone Duo 的內外螢幕可分開選取。
- 可匯入 PNG、JPEG 或 WebP。上限為 30 MB、最長邊 12,000 px 及 7,200 萬像素。
- 每個裝置及方向各有獨立的復原與重做記錄。支援快速定位、內容對齊、1 px 微調、原始構圖比較和專注預覽。預覽及匯出共用同一套渲染計算。
- 預設繁體中文，亦可選簡體中文或英文。正式建置完成首次載入和離線快取後，可離線重新開啟編輯器。

### 本機處理與私隱

構圖助手在瀏覽器內配對中英文關鍵字。按「建議構圖」或 Enter 後會顯示建議。無法配對時可直接點選三種構圖中的任何一種。關閉助手即清除指令，過程不會分析圖片。

圖片及其縮圖只會保存在瀏覽器記憶體，當圖片被取代、移除、頁面重新整理或關閉時便會釋放。放大倍率只由圖片尺寸、所選畫布及共用渲染幾何計算，不會分析或傳送圖片像素。只有介面語言（`wallpect:locale:v1`）及最多四個最近使用的裝置識別碼（`wallpect:recent-devices:v1`）會儲存在版本化 `localStorage`；公開網站檔案的正常請求仍會經過 Cloudflare，但不包含你選擇的圖片 bytes。

網站內可直接查閱繁中／英文的私隱、使用條款、免責及資料來源說明。維護與新增第三方來源／API 的規則記錄於 [條款、私隱與資料政策](docs/LEGAL_PRIVACY_AND_DATA_POLICY.md)。

<p align="center">
  <img src="docs/screenshots/wallpect-mobile.png" width="320" alt="Wallpect 流動版工作區，顯示桌布預覽及調整工具">
</p>

## 準確度原則

Wallpect 將公開的顯示資料與需要量度或推算的幾何資料分開處理：

- 所選設定檔決定匯出像素尺寸及長寬比。
- 裝置外框及系統覆疊只是構圖輔助線，並非 Apple 官方渲染畫面。
- 請查看「裝置資訊」的準確度。即使硬件解析度有公開規格，安全區域及開孔仍可能屬推算或估算。
- iOS、iPadOS 及 macOS 仍可能套用系統層級的縮放、延伸、景深或填滿行為。

完整定義及資料問題回報要求請參閱[準確度政策](docs/ACCURACY_POLICY.md)。

## 技術棧

| 層面           | 技術                                                  | 用途                                      |
| -------------- | ----------------------------------------------------- | ----------------------------------------- |
| 介面與應用程式 | React 19、strict TypeScript 5、Vite 8                 | 編譯成靜態資源、具型別檢查的單頁應用程式  |
| 瀏覽器圖片處理 | Canvas 2D、File／Blob API、Object URL                 | 在本機解碼、構圖、預覽及匯出              |
| 介面圖示       | Lucide React                                          | 開源介面圖示                              |
| 託管           | Cloudflare Workers Static Assets、Wrangler 4          | 純靜態邊緣傳送、SPA fallback、預覽及部署  |
| 離線 app shell | Service Worker、Cache Storage                         | 首次連線載入後提供同源 app shell fallback |
| 品質檢查       | ESLint、Prettier、Vitest、Testing Library、Playwright | 靜態、單元、整合及瀏覽器測試              |
| 自動化         | GitHub Actions、Cloudflare Workers Builds             | 唯讀 CI 檢查、分支預覽及正式 build        |

目前部署不包含 SSR、Worker request handler、runtime API、身份驗證、分析服務、資料庫、物件儲存 binding 或隨附的 AI 模型。精確依賴版本鎖定在 [`package-lock.json`](package-lock.json)，而 [`package.json`](package.json) 是 scripts 及直接依賴的可讀來源。

## 本機開發

需求：Node.js 22 或更新版本，以及 npm。

```bash
git clone https://github.com/kyeunga25/wallpect.git
cd wallpect
npm ci
npm run dev
```

執行主要品質檢查；`npm run check` 包括 lint、單元／整合測試、strict production build 及 raw build size budget：

```bash
npm run check
npm run format:check
npm run worker:check
```

Playwright 會先建置，再於本機連接埠 `4174` 啟動預覽。Firefox、Chromium、WebKit 和已安裝的 Edge 執行相同桌面測試。另有 Firefox 窄視窗、Chromium 手機及 WebKit 手機模擬測試。

```bash
npm run test:e2e
npm run test:e2e -- --project=firefox --project=firefox-compact
```

設定 `PLAYWRIGHT_BASE_URL` 後，可對已部署的 Workers 預覽版本或正式網站執行相同的瀏覽器矩陣。

## 部署、自行託管與版本發布

Wallpect 以不含 Worker script 的 Cloudflare Workers Static Assets 模式部署，並由 Worker 以 Custom Domain 直接管理 `wallpect.k-y.cc`。推送至 `main` 會觸發正式 Workers Build；其他分支只會建立預覽版本，不會改變正式流量。正式回退使用 Workers 版本記錄，不再需要 Cloudflare Pages 專案。

你可以把 fork 自行部署到自己的 Cloudflare 帳戶；目前不需要資料庫、儲存 binding、AI key 或執行時 secret：

1. Fork 或 clone repository，並安裝 Node.js 22 或更新版本。
2. 首次部署前修改 `wrangler.toml`：在自己的帳戶選用 Worker `name`；如只使用 `workers.dev`，移除 repository 內原有的 `[[routes]]`，否則把它改成自己控制的 Custom Domain。
3. 安裝並驗證鎖定版本：

   ```bash
   npm ci
   npm run check
   npm run format:check
   npm run worker:check
   ```

4. 在本機登入並部署靜態 build：

   ```bash
   npx wrangler login
   npm run worker:deploy
   ```

5. 對 Wrangler 回傳的 URL 執行瀏覽器測試：

   ```bash
   PLAYWRIGHT_BASE_URL=https://<your-worker-url> npm run test:e2e
   ```

Wrangler 憑證應保留在 repository 之外。不要把 API token、帳戶／zone 識別碼、deployment ID、私人網域、正式數據、本機路徑、log，或含私人內容的截圖加入版本控制。已提交的設定會明確關閉 Wrangler usage metrics、deployment dependency metadata instrumentation 及 Worker observability。[部署與自行託管指南](docs/DEPLOYMENT.md)提供安全設定範本、Workers Builds、Custom Domain、部署驗證及回退步驟；[發布指南](docs/RELEASING.md)則說明版本化發布流程。

## 架構

| 路徑               | 職責                                        |
| ------------------ | ------------------------------------------- |
| `src/components`   | 編輯器面板、控制項及裝置預覽介面            |
| `src/state`        | 編輯器狀態、各裝置的構圖變換及偏好          |
| `src/core`         | 適配、變換、驗證、Canvas 渲染及匯出         |
| `src/data/devices` | 放在 UI 以外、以資料驅動的 Apple 裝置設定檔 |
| `src/i18n`         | 語言選擇、偏好保存及翻譯                    |
| `tests`            | 單元、整合及端對端測試                      |

預覽與匯出均會呼叫 `renderWallpaper`。平移值使用目標 Canvas 的標準化座標，因此縮小預覽與完整解析度匯出可保持相同構圖；「構圖概況」只從同一組圖片尺寸、畫布及變換即時計算可見範圍，不會建立另一份渲染狀態。

完整 runtime 邊界、本機資料生命週期、偏好遷移、離線行為及驗證不變條件見[架構文件](docs/ARCHITECTURE.md)。

## 技術文件

- [準確度政策](docs/ACCURACY_POLICY.md)
- [架構文件](docs/ARCHITECTURE.md)
- [裝置設定檔指南](docs/DEVICE_PROFILE_GUIDE.md)
- [部署與自行託管指南](docs/DEPLOYMENT.md)
- [發布指南](docs/RELEASING.md)
- [條款、私隱與資料政策](docs/LEGAL_PRIVACY_AND_DATA_POLICY.md)
- [安全政策](SECURITY.md)
- [Production 第三方授權通知](public/THIRD_PARTY_NOTICES.txt)
- [版本記錄](CHANGELOG.md)

## 參與貢獻

歡迎提交 issue 及範圍清晰的 pull request。修改裝置資料、渲染行為或涉及私隱的程式碼前，請先閱讀 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 授權及聲明

Wallpect 採用 [MIT License](LICENSE)。Production browser bundle 內的第三方程式碼及適用授權文字見[第三方授權通知](public/THIRD_PARTY_NOTICES.txt)。

Wallpect 是獨立工具，與 Apple Inc. 無關，亦未獲其背書。Apple 產品名稱只用於識別相容的裝置設定檔。

裝置規格由連結的公開製造商支援頁面人工整理；Wallpect 不會在執行時使用 Apple 或第三方裝置資料 API，也不會自動擷取或鏡像 Apple 網站內容。詳細限制及資料治理方法見 [條款、私隱與資料政策](docs/LEGAL_PRIVACY_AND_DATA_POLICY.md)。

## 技術與資料來源參考

- **Web 與平台技術：** [React](https://react.dev/)、[TypeScript](https://www.typescriptlang.org/docs/)、[Vite](https://vite.dev/)、瀏覽器 [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) 與 [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)，以及 [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) 和 [Wrangler](https://developers.cloudflare.com/workers/wrangler/)。
- **裝置資料參考：** 每個設定檔均記錄不含憑證、可公開存取的 Apple Support 來源連結；證據等級、審閱規則及更正流程見[準確度政策](docs/ACCURACY_POLICY.md)及[裝置設定檔指南](docs/DEVICE_PROFILE_GUIDE.md)。
- **私隱與法律參考：** 公開指引包括 [Cloudflare Privacy Policy](https://www.cloudflare.com/policies/privacy/)、[Apple 網站使用條款](https://www.apple.com/legal/internet-services/terms/site.html)及 [Apple 商標與著作權指引](https://www.apple.com/legal/intellectual-property/guidelinesfor3rdparties.html)；Wallpect 的適用摘要見[條款、私隱與資料政策](docs/LEGAL_PRIVACY_AND_DATA_POLICY.md)。
- **授權：** Wallpect 原始碼採用 [MIT License](LICENSE)；第三方套件及引用內容仍受各自授權與條款約束。來源連結只作引用，不代表背書或權利轉讓。
