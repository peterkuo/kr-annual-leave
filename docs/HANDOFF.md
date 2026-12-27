# kr-annual-leave 接手紀錄

## 施工前查核與適用條件

- **查核日期**：2026-12-26（已讀取 `webApp/AGENTS.md`、`webapp-kit/AGENTS.md`、`webapp-kit/languages.md`、`webapp-kit/publishing.md`、`webapp-kit/docs/TASTE.md`）。
- **產品定位與地區分類**：**(A) 類硬法規／硬格式地區限定**，地區代碼 `KR`（`data-region="KR"`）。
- **介面語系**：Beta 期（`v001 · Beta`）依 `languages.md` (A) 類豁免與專案指示提供目標國母語 `ko` 與 `en`，其餘語系自動回退至 `en`；`tools/directory-names.json` 則維持全 18 語系簡短名稱並標示韓國適用。
- **適用裝置**：全裝置工具（行動優先單手直握計算＋桌面雙欄比較；無實體鍵盤依賴、無音效、無 Siri 捷徑）。
- **分享歸類（R053）**：屬帶參數試算工具，主頁結果卡提供「결과 요약 복사 / Copy Summary」按鈕（含 `navigator.share` 與剪貼簿降級，輸出可讀試算摘要而非裸網址）。
- **破壞性操作防誤觸（R099）**：`resetBtn`（초기화 / Reset）採中性外框樣式，點擊後於 Top Layer `#toast` (`popover="manual"`, R098) 提供 4 秒可點擊「되돌리기 / Undo」復原原輸入。

## 預覽編號

- 本輪版本：`v001`（頁首顯示低調純文字 `v001 · Beta by TaiOne`）。
- 預備指令：`node tools/prepare-preview.mjs`

## 歷史版本

- 首發 `v001`，`history/index.json` 為空陣列 `[]`。
- `tools/history.mjs` 支援將 `#feedback` 與 `#moreAppsLink` 視為唯一允許的離線外連目標，其餘任何外連、追蹤碼或未隔離 `localStorage` 皆禁止。

## 正式站瀏覽統計

- 使用 `taione` 的 GoatCounter，限定正式站 `/kr-annual-leave/` 與 `/kr-annual-leave/index.html`。
- 離線、本機預覽、iframe 與 `offline.html` 皆不計數。

## 共用測試清單與公開目錄

- `tools/directory-names.json` 已填妥全 18 語系顯示名稱。
- 公開清單透過 `publish-app.mjs kr-annual-leave --publish --queue` 投遞 `webApps` 佇列（並須標註 `data-region="KR"` 與 `Beta` 標籤）。

## 本機預覽、測試、建置及發布指令

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/smoke.mjs
node ../webapp-kit/tools/stability-lint.mjs kr-annual-leave
node ../webapp-kit/tools/stability-smoke.mjs kr-annual-leave
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址

- 儲存庫：`peterkuo/kr-annual-leave`（Public，待冷卻後建立）
- 分支與 Pages 來源：`main` 根目錄 `/`
- 正式網址：`https://peterkuo.github.io/kr-annual-leave/`
- **目前狀態（2026-12-26）**：
  - 本機 `main` 分支已完成乾淨提交（`v001 · Beta`）。
  - 執行 `gh repo create peterkuo/kr-annual-leave` 時觸發 GitHub `createRepository` 速率限制（`You have created too many repositories, too quickly`），已透過 `webapp-kit/tools/gh-throttle.mjs` 記錄 3600 秒冷卻至 `2026-12-26T08:42:47.589Z`（台灣時間 16:42:47）。
  - `catalog.mjs --add` 因 `@catalog` 鎖當時正被 `node 13448` 持有而逾時未寫入，待後續補登。

### 冷卻解除後一鍵補推與上架指令（PowerShell）

```powershell
Set-Location C:\projects\webApp\kr-annual-leave
node ..\webapp-kit\tools\gh-throttle.mjs status
node ..\webapp-kit\tools\gh-throttle.mjs acquire --wait 120 --owner kr-annual-leave-dev
gh repo create peterkuo/kr-annual-leave --public --description "Korea Annual Leave & Cash-Out Calc (KR Labor Standards Act Art. 60) - 100% offline" --homepage "https://peterkuo.github.io/kr-annual-leave/" --source=. --remote=origin --push
gh api repos/peterkuo/kr-annual-leave/pages -X POST -f "source[branch]=main" -f "source[path]=/"
node ..\webapp-kit\tools\publish-app.mjs kr-annual-leave --publish --queue
node ..\webapp-kit\tools\catalog.mjs --add kr-annual-leave "Korea Annual Leave Calc"
```

## 已測項目與結果、實機待測項目

- **自動化驗證（2026-12-26 終版實測全數 PASS）**：
  - `node tools/prepare-preview.mjs` → `Preview v001`（產生最新 `offline.html`）
  - `node --test tools/verify.mjs` → `18/18` PASS（涵蓋勤勞基準法第 60 條與會計年度比例計算、`ko`/`en` 語系與回退、`offline.html` 單檔、SW 快取、GoatCounter 隱私隔離、18 語系 `directory-names.json` 與控件接線）
  - `node ../webapp-kit/tools/stability-lint.mjs kr-annual-leave` → `0 error(s), 0 warn(s)` PASS
  - `node ../webapp-kit/tools/stability-smoke.mjs kr-annual-leave` → `5/5 gates` PASS（clean-load、corrupt-storage、3 viewports overflow、offline-mode、rapid-clicks）
  - Headless Edge CDP 互動測試（`1280×800`＋`390×844`）：零水平溢位、零遮擋控件、手機按鈕全數 ≥ `44×44px`、範例載入（`₩1,200,000`／`+7.5d` 差額）、Reset + Top Layer Undo 復原、`ko`/`en` 即時切換與 `file://offline.html` 離線互動皆 PASS。
- **實機待測項目**：iOS Safari 主畫面安裝／離線啟動、Android Chrome 安裝與直橫向鍵盤彈出體驗、Beta 轉正前 5 角色黑盒假人驗貨（Persona QA）與 18 語系評估。

## 已知限制與下一步

- Beta 期未實作 18 語系 UI（僅 `ko`＋`en`），且假設 5 人以上事業場與 80% 以上出勤率／1 年未滿全勤，未另做「출근율 80% 미만」或「연차 사용촉진제도」細項分支，已於結果區及「？」說明頁清楚揭露免責聲明。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T09:30:43.857Z
- **GitHub 儲存庫**：https://github.com/peterkuo/kr-annual-leave（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/kr-annual-leave/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs kr-annual-leave --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
