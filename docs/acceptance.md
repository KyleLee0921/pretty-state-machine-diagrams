# v0.3 acceptance / handoff

Original specification: `assignment.md` (unchanged). The user explicitly authorized implementation and requested the most complete feasible version. This is a candidate for group review, not a final submission. No assignment of team roles and no teacher approvals invented.

| Requirement | Evidence / current state |
|---|---|
| R01–R02 | Actual PA → AST → model → SVG for a selected subset with explicit provisional rules. Not full PA conformance; official contracts outstanding. |
| R03–R04, R10 | Hierarchical named and unnamed states, nested composites, parallel regions and label gaps. Named first-region separator is provisional O06. |
| R05 | All specified symbols rendered from explicit model; selected pseudostate PA mappings only, fork/join/entry/exit require explicit topology. Symbol inventory not a legal state machine. |
| R06–R07 | Explicit geometry supports straight, polyline, curve, self-loop, multiple and cross-boundary transitions; label formatting. Full endpoint/path collision checks not implemented. |
| R08 | Explicit display lines and internal transitions; preview entry/exit/do/defer/invariant binding; complex behavior semantics not confirmed. |
| R09 | Submachine reference notation supplied explicitly and flagged provisional. |
| R11–R12 | Static black/white SVG, no editor or simulation; geometry and long labels require adequate supplied space. |
| R13 | Optional external layout; simple preview only. No optimization. |
| R14–R17 | Errors, diagnostics, XML escaping, path syntax, browser input/output, regression tests, modular sources. Approximate text sizing and incomplete geometry/UML validity checks. |
| R18 | Examples, SVG/model export. |

## Test evidence

- Node v22.16.0: 34 tests passed, no failures (16 original plus 18 new). Tests include actual hierarchical PA, explicit profile required, sequence, guarded alt, behavior binding, submachine classification, nested layout, external layout round trip, malformed SVG path, security escaping and original regression tests.
- 審查追修（Node v26.13.1）：41/41 項測試通過，0 失敗。新增情境涵蓋 Unicode region 標籤寬度、空內部轉移、parallel 名稱與 attributes 衝突、opaque condition 引號與嵌套括號、不完整 layout 的 audit、marker ID 與小寫 SVG moveto。
- Chromium: DOM smoke tests for seven example/mode buttons, invalid mixed operators, SVG and Model JSON exports, no JS page errors. Browser loaded inline HTML/CSS and data-URL modules, equivalent to generated standalone bundle. Real HTTP navigation was blocked by environment policy, and Windows file opening was not tested. Validate local server and file opening on team computers.
- Browser screenshot manually inspected: first-region dashed line and state header separated, labels not crossed by separators in the hierarchical sample. No exhaustive visual regression or UML legal-graph certification.

## Outstanding blockers

O01–O18 remain open unless separately confirmed. Full `◉`, `©`, `raise`, `seq`, general reference and continuation semantics, complex pseudo connectivity, official interaction definitions / lexer grammar, upstream geometry contract, UML notation version (submachine, invariant and named pseudo), cross-group integration. O16: tool source v0.3.3 is available, but team-specific IDs, remote and approved process must be checked by team. No finalization without human review. Additional preview flags are proposals and should not be confused with teacher's approved syntax/semantics.

## 本機驗收增補

基準為 P02 C-P02-2c2551f25e 的 941a5fd，加上 t23-v031 的本機修正。43 項 Node、20 項 Chrome HTTP 全部通過。瀏覽器實測包括 PA、錯誤輸入、固定的外部 Layout、Model JSON 重新載入及 SVG 下載。綜合案例在 Chrome 檢查標籤範圍、箭頭 marker、跨界邊、分隔線與自我轉移。獨立符號區用來比較輪廓，未連線符號會正常產生拓樸提示。完整截圖、輸入、輸出與版本資訊見上層 DELIVERY.md 與 evidence 目錄。

Chrome 23 個案例可直接從 repo 以 `node tests/browser.mjs` 重跑。新增的案例確認斜向分隔線留白涵蓋瀏覽器量測的中英混排文字，另針對長轉移標籤檢查實際量測的超界診斷。組員可從 `.group/local/browser-evidence/browser-results.json` 查核逐案輸入與結果。

案例 22 使用 tests/branching-pseudostates.json 檢查 Choice 菱形、Junction 小實心圓、guard 與路徑端點。案例 23 將同一條邊的起點放入狀態框內、終點停在菱形外，確認頁面分別指出 source、target、轉移 ID 與節點 ID。
