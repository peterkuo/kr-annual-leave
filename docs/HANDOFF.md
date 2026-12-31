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

## v003 本機候選增量

phase6 wave5 KR-ANNUAL-LEAVE-P2-001 負假日留在欄位卻以零計算 local_candidate。Chrome 網頁、離線與邊界恢復證據見 _codex-review/lifecycle-20261229/phase6/wave5/T4/kr-annual-leave.json。保留既有工作，未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、10 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/kr-annual-leave.json。未提交、發布或獨立驗收。


## 本機封存相容補驗 v003（未提交、未發布）
只在檢查 v002 時辨認原目錄連結，封存內容保留舊標記。現版需唯一 moreApps。證據見工作區 _codex-review/lifecycle-20261229/phase9/cross-archive/kr-annual-leave/evidence.json。

## A 軌 `calculator-kit` 同位取代紀錄（v003，2027-01-01）

- **進版狀態**：保留既有未提交 v003 增量（`data-region="KR"`、`#moreApps`、`tools/history.mjs` v002 相容、`copyWithSelection`、`usedDays` 負數防護），完成 `calculator-kit` v1.1.0 同位取代（基準 `origin/main` `94c47bd` / `v002`，本機前驅 `70bcce4` / `v003` 候選）。
- **R0 雙核確認**：`node tools/check-law-spec.mjs kr-annual-leave --require-r0-verified` → PASS（`R0-VERIFIED`，2 官方來源、5 獨立手算、2 雙核紀錄）。
- **Parity Matrix（零功能閹割）**：
| ID | 既有功能／規格 | 狀態 | 驗證依據 |
| --- | --- | --- | --- |
| KR-01 | 勤勞基準法第 60 條法定年假（未滿 1 年每月 1 日上限 11 日、滿 1 年 15 日不扣抵、第 3 年起每 2 年 +1 日上限 25 日） | `preserved` | DAG 閉式 O(1) 整數運算＋10 組獨立 Oracle＋2,036 組對拍 |
| KR-02 | 純 UTC 年資計算與閏年 2/29 錨點 | `corrected` | 抓出並修正舊版 5 筆 2/29 雙重截齊少算 1 日 Bug（`tenure.days` 改單步錨點） |
| KR-03 | 會計年度基準比例（1/3/4 月起算）與退職差額提示 | `preserved` | `effectiveDenominator`（`daysInF0` 禁 0 補 1）＋366 天閏年全掃描 |
| KR-04 | 已使用天數 ±0.5 與嚴格 `0..365` / 1 位小數驗證 | `improved` | 修正 `KR-ANNUAL-LEAVE-P2-001` 負數歸零；取消隱藏整張 `.hero-card`，改為全欄位撤回 `—`、紅框提示、`#shareBtn` 禁用且零 CLS |
| KR-05 | KRW 未休津貼＋時薪／月薪(÷209)折算工具 | `preserved` | BigInt `HALF_UP` 零浮點漂移＋`<details id="wageHelper">` |
| KR-06 | 入職日 vs 會計年度年度明細表 | `preserved` | `<details id="schedulePanel">` 同步由新引擎供數 |
| KR-07 | 複製摘要（`navigator.share` + `copyWithSelection`）、載入範例、重置＋Top Layer 4 秒 Undo | `improved` | `#toastUndo` 熱區補齊 `44×44px`；韓文 Toast `word-break: keep-all` |
| KR-08 | `kr-annual-leave.state.v1` 無損續用與 `#fragment` 相容 | `preserved` | 前向相容預設值遷移＋回退演練 PASS＋同時相容舊 `#join=&ref=&basis=&fy=` 與新 `#v=1&joinDate=...` |
| KR-09 | `(A)` 類 `ko`/`en` 雙語、`#language` 與 `#moreApps` 置入「？」、SW 離線、`offline.html`、`history/` | `preserved` | `sw.js` 補收 `calc-kit.js`/`calc-descriptor.js`；`offline.html` 通過白名單與 `fixedHTML` |
| KR-10 | 標準 `LAW_META`、`reviewDue` 低調黃條與 `<80%` 出勤率分支（`LAW-SPEC.md` 3.3） | `improved` | 黃條不鎖試算（維持 `reviewDue: 2027-01-01` 不擅改）；低頻 `<80%` 參數收折於 `<details id="attendancePanel">`（R203） |
- **驗證結果（全綠）**：
  - 三方對拍（舊引擎 × `calculator-kit` × 獨立 Oracle，種子 `20270101`，含 2024 閏年 366 天全掃描＋1,650 隨機跨 0–45 年＋邊界＋歷史缺陷）：**2,036 組，0 退步、0 未決差異、0 不變量失敗，抓出 6 筆舊版缺陷修正**（1 筆負 `usedDays`＋5 筆 2/29 雙重截齊 `tenure.days`），不變量檢查 8,144 次。
  - 突變測試：`M01–M13` **13/13** 攔截（`M14` 僅檢查 `inverses` 探針，本案無反推需求；已投遞共通規範改善提案）。
  - 遷移與回退演練：升級→修改→回退→舊版新增→再升級 **PASS**，損毀 JSON 保留原檔（`invalid-v1-preserved`）。
  - `node --test tools/verify.mjs`：**19/19 PASS**
  - `node tools/verify-calc-app.mjs kr-annual-leave --require-law-spec --smoke`：**ok: true**（`oracleCount: 10`、`r230Checks: 7`、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）
  - 註：App 本身 `tools/smoke.mjs` 因本機未在專案內安裝 `playwright` 無法直跑，已改用共用庫 Chrome CDP 腳本（通過 `check-browser-policy.mjs`）實測雙端、`file://offline.html`、低出勤 `<80%`、負值撤回、Undo 與舊 `#fragment` 全過。
- **評審團 2.1 自評截圖驗收（桌機 `1280×800`＋手機 `390×844`）**：**93 / 100**（0 P0/P1；桌機 `hdrH=44`、`shRatio=1.15` 一屏含 Cash-Out Basis 與 Fiscal Start 無裁切；手機 `hdrH=50`、`shRatio=1.52`、三主鍵單排零溢位、全數按鈕 ≥44px；R203 最短路徑成立）。
- **發布紀錄**：待本輪 commit/push 與 `publish-app.mjs kr-annual-leave --sync --queue` 寫回後補齊。
