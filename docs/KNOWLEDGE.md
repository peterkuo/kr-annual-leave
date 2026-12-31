# kr-annual-leave 專案知識庫

## 🎯 願景、憲法與真人原話（神聖不可動）

- **產品定位**：大韓民國（`KR`）專屬純靜態離線工具「연차 일수·미사용 수당 계산기（Korea Annual Leave & Cash-Out Calc）」，屬於 **(A) 類硬法規／硬格式地區限定**（`data-region="KR"`）。
- **核心價值**：讓在韓工作者與 HR 100% 本機零上傳試算《勤勞基準法》第 60 條法定年假（未滿 1 年每月 1 日上限 11 日、滿 1 年 15 日、第 3 年起每 2 年 +1 日上限 25 日），同時並排對比「入職日基準（입사일 기준）」與「會計年度基準（회계연도 기준）」，算出退職時差額與 KRW 未休津貼。
- **語系政策**：依 `webapp-kit/languages.md` (A) 類豁免與 Beta 規格，產品 UI 只做目標國母語 `ko`＋`en`（其餘語系回退 `en`）；`tools/directory-names.json` 維持全 18 語系公開名稱。
- **品味與免責底線**：遵守 `TASTE.md` 無印良品式極簡實體工具美學、等寬數字防抖動、零廉價 emoji；結果區與「？」明確標註法規依據與「僅供本機試算參考，非正式法律／稅務意見」。

## 💡 給人看的技術真相與決策依據

- **為什麼「入職日 vs 會計年度」會出現差額？**：韓國公司常以每年 1 月 1 日統一起算年假，中途中入職者在首個會計年度只能按在職天數比例取得 `15 × (재직일수 / 연간일수)`（另加未滿 1 年剩餘月차）。但依韓國大法院與僱傭勞動部原則，會計年度基準不得劣於法定入職日基準；因此離職結算時若「入職日累計 > 會計年度累計」，公司必須補發或折算差額。
- **2018 年修法後未滿 1 年 11 日不扣抵**：計算累計年假時，未滿 1 年取得的最多 11 日月假不會從滿 1 年時的 15 日中扣除（前 2 年合計最多 26 日）。
- **純 UTC 整數日期運算**：所有日期加減與天數比例皆以 `Date.UTC` 與單步 `addMonthsClampedDate`（從原始 `joinDate` 直接加總月數再截齊，例如 `2024-02-29` + 34m → `2026-12-29`）運算，避免跨時區或舊版兩段截齊（先加年截為 28 號再加月少算 1 日）誤差。
- **同位取代架構**：核心計算已全數遷移至 `calculator-kit` v1.1.0（`calc-kit.js`＋`calc-descriptor.js`＋`tools/calculator-kit/descriptor.json`＋`tools/oracles/index.json`）；`calc.js` 保留純 UTC 會計年度日曆邊界與明細表組裝，所有數值判定、`LAW_META`、`reviewDue` 與錯誤撤回皆以引擎為單一真相來源。
- **為何保留 `reviewDue: 2027-01-01` 不順延**：換代不得自動順延法規覆核期限；跨日後 `#lawReviewBanner` 僅顯示低調黃條提醒至 `law.go.kr` 確認最新條文，不鎖死試算。

## ⭐ 核心決策與踩坑解法

- **離線單檔外連白名單（`history.mjs` + `verify.mjs`）**：R042 要求「？」底部保留 `https://peterkuo.github.io/webApps/` 連結，與原本 `history.mjs` 只放行 `#feedback` 的檢查互斥；本專案在 `tools/history.mjs` 與 `tools/verify.mjs` 將 `#moreAppsLink`（精確網址 `https://peterkuo.github.io/webApps/`）同步納入離線白名單。
- **R100 語系選單收進「？」後的煙霧測試適配**：`#language` 收進「？」`<dialog>` 內以保護 `390×844` 首屏與頂列空間；`tools/smoke.mjs` 在測試 `ko`/`en` 切換前先點擊 `#help` 開啟對話框。

## 📥 近期收件區

- `2027-01-01`：完成 `v003` A 軌 `calculator-kit` 同位取代（R0 雙核過關、2,036 組三方對拍 0 退步／修正 6 筆舊版缺陷、19/19 verify、10 Oracle、7 R230 探針、`stability-lint --strict` 0/0、`stability-smoke` 8/8、雙端截圖自評 93/100）。
- `2026-12-26`：完成 `v001 · Beta` MVP 建置與驗收規劃。
