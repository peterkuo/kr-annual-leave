# kr-annual-leave 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes kr-annual-leave`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。
- App 交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`、`node tools/smoke.mjs` 及共用庫 `stability-lint.mjs kr-annual-leave` / `stability-smoke.mjs kr-annual-leave`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有需求與地區限定分類

- **地區代碼（ISO 3166-1 alpha-2）**：`KR`
- **地區色彩分類**：**(A) 類硬法規／硬格式地區限定**（`data-region="KR"`）
  - 分類依據：綁定大韓民國《勤勞基準法》第 60 條（근로기준법 제60조）年次有給休假發生規則（未滿 1 年每月全勤 1 日、上限 11 日；滿 1 年 15 日；滿 3 年起每 2 年加 1 日、上限 25 日）與僱傭勞動部會計年度基準比例年假行政解釋，以及 KRW 未休年假津貼（1 日通常賃金 × 未休日數）試算。
- **介面語系豁免（Beta 期）**：依 `webapp-kit/languages.md`「(A) 類硬地區限定 App 介面語系原則」，Beta 期（`v001 · Beta`）產品內文 UI **僅提供目標國母語（`ko`）＋英文（`en`）**，其餘語系安全回退至 `en`（`ko*` 對應 `ko`，其餘回退 `en`）。正式轉正前再依需要補齊 18 語系或確認例外。公開清單用 `tools/directory-names.json` 仍維持完整 18 語系簡短名稱並標明韓國適用。
- **法規免責與隱私底線**：結果區與「？」說明頁須明確標示「僅供本機試算參考，非正式法律／勞務／稅務意見」及所依據法規（근로기준법 제60조 / 고용노동부 행정해석），且 100% 瀏覽器本地運算、零上傳。
