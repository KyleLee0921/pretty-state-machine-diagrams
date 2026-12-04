# Pretty State Machine Diagrams v0.3 — extended prototype

瀏覽器中的靜態 UML State Machine Diagram 產生器。保留教師需求原文 `assignment.md`；本版本受人類授權開發，但不是核定的完整 PA operational semantics，也不是已驗收的 FINAL。無 npm 套件、後端、資料庫或外部網路服務。

## 快速使用（Windows PowerShell）

1. 解壓縮 ZIP，進入包含 `index.html` 的資料夾。
2. 執行 `py -m http.server 8000 --bind 127.0.0.1`，開啟 http://127.0.0.1:8000/ 。Ctrl+C 停止。
3. 預設載入階層 PA 範例；選擇其他範例或更改 PA/metadata 後按 Generate diagram。
4. Export SVG 匯出向量圖；Export Model JSON 匯出 model/layout（可直接貼入 JSON 模式）。
5. `node --test tests/core.test.mjs` 執行全部測試（Node.js 22+；不用 npm install）。
6. 選配：`py tools/build_standalone.py standalone.html` 產生獨立 HTML，可嘗試雙擊瀏覽器開啟；若本機安全政策阻擋 data-URL modules，改用 HTTP Server。不要把生成的 standalone.html 當作主要原始碼。

## 四種輸入模式

| 模式 | 作用 |
|---|---|
| 階層 PA | PA → AST → hierarchical model → provisional layout → SVG，必須顯式提供 preview profile |
| 基本 PA | v0.1/0.2 相容模式：i-number prefix、alt、C 與外部 continuation |
| PA 語法 / AST | 語法結構檢查、原始字串及 span；不推導語意 |
| SMD Model + Layout JSON | 渲染已提供的明確模型與座標；上游資料接入點，也是特殊符號、跨階層、自迴圈等測試方式 |

六個圖形範例與一個 AST 範例。圖表本身白底黑線黑字。圖形審查提示只提醒基本連線與尺寸問題，不是形式驗證；符號 inventory 不是一個合法的完整狀態機。模型和座標必須適用，錯誤會顯示診斷，不會無聲地轉成流程圖。


## PA 預覽的暫定資料契約（O01–O15 未核定）

以下是 opt-in 測試規則，不是教授正式語意。未提供必要 profile 或 metadata 時拒絕推導。完整範例請見 `src/extended-example.mjs` 或介面中的階層 PA 範例。

| metadata.preview 欄位 | 可選值 / 預覽效果 |
|---|---|
| hierarchy | `composite`：具名 composite / par 包含 region |
| namedGroup | `entry-state`（明確名稱綁定入口）或 `composite`（具名組為複合狀態）；具名 par 外框仍為 composite |
| parallel | `orthogonal`：par branches 成為不同 region，不展開 ITG |
| parallelNames | `region`：具名直接 par branch 的名字屬於 region |
| rootContinuation | `{kind:"simple",name?:"..."}` 或明確 final/terminate；C 不會自動被解讀成 final |
| regionCompletion | `{kind:"final"}` 等明確 region 續接端；外框 completion 須指定 final |
| compositeCompletion | `unlabelled`：在上述明確 completion 約定下，以無 label transition 接外層 continuation |
| sequence | `continuation`：>> 串接 C 至下一個入口；不能完成的前段拒絕 |
| guardedAlt | `ordered-pair`：只支援二分支，按提供的兩個原始條件順序；若 interaction metadata 矛盾則拒絕 |
| behaviorBinding | `entry-state`：entry/exit/do 綁定入口；`behaviorText` 必須提供 action source 對應的顯示文字 |
| attributeBinding | `entry-state`：defer/invariant 以暫定的文字格式顯示，不執行 |
| zero | `dead-end`：0 是不續接的未命名 ordinary vertex；非 final |
| strict | `single-prefix`（可選）：明確選擇單一 interaction strict 的 prefix 預覽；seq 不推導 |

`interactions` 必須逐一提供 interaction 的顯示欄位（例如 `i1:{trigger:"start",guard:"ready",effect:"record()"}`）；空物件代表明確無 label。不得用 ID 代替名字或 guard。`references.A={kind:"submachine",submachine:"Controller",name?:"Use",completeToContinuation?:true}` 只有明確分類才繪成 submachine；無通用 ref resolution。`layout` 可選擇直接提供外部 geometry，否則使用暫定 deterministic preview，不是全域布局最佳化。首具名 region 用額外的虛線分隔 header，是 O06 暫定方案。

支援 prefix、限定 strict、alt、二分支 guarded alt、>>、具名 group、par、entry/exit/do、defer/invariant、明確分類的 ref、initial/choice/junction/history/terminate 與 0/C 的限定規則。不能由這些規則可靠推導的情況會報錯；例如 pseudo(fork/join/entryP/exitP) 的 PA ownership/connected topology、raise 的語意、seq、◉/©、複雜 branch 語意、完整條件詞法。這些可由上游已確認 Model + Layout 提供正確圖形，而非猜測。無 AD/SD 執行、編輯、拖曳、形式驗證或 ITG。

## Model + Layout JSON（v0.1/0.2 相容，尚待共同核定）

```
{model:{vertices:[{id,kind,name?,region?,behaviors?,internalTransitions?,submachine?,boundaryOwner?}],regions:[{id,parent?,name?}],transitions:[{id,source,target,label?}]},layout:{width,height,vertices:{[id]:{x,y,width,height,nameAnchor?}},regions:{[id]:{x,y,width,height,separator?}},transitions:{[id]:{path,labelX?,labelY?}}}}
```

- `kind`: simple/composite/submachine/final/initial/choice/junction/shallowH/deepH/fork/join/entryP/exitP/terminate. `name` 與內部 ID 分離，無 name 不顯示 ID；`behaviors` 是已明確提供的顯示文字；`internalTransitions` 是 label object array（不畫成外部 self loop）。
- `region` 指向 parent region；region 的 `parent` 指向 composite。boundaryOwner 是 entry/exit point 的 composite/submachine ID；全域 geometry 必須由上游正確提供。
- `separator`: x1,y1,x2,y2；具名時需要 gapStart/gapEnd（沿線距離）及 labelX/labelY。若無 separator 則具名 region 診斷。未命名只畫虛線。
- `label`: trigger/guard/effect 的原始文字，guard 不含外層方括號，effect 不含前置斜線。`path` 是明確供應的 SVG path（空格分開的 arc flags），包括曲線、自迴圈、跨界及多重轉移。Renderer 不重排 geometry。
- 渲染器也可以 `render(model, layout, {markerId})` 接受可選 markerId；自訂值須符合 XML ID 格式。未指定時每次渲染會產生唯一 ID；需要可重現的 SVG 時可提供固定 markerId。
- 輸入文字經 XML escape，不執行 PA action/guard。白色 SVG 背景，黑色符號、線、字，箭頭一致。內部 ID 可留於 SVG data attributes，但不是可見名稱。

## 檔案架構

- `index.html` / `styles.css` / `src/main.mjs`：UI、輸入、展示、診斷、匯出
- `src/pa.mjs`：原有基本 PA 模式；`src/syntax.mjs`：語法 AST（暫定詞法）
- `src/hierarchical.mjs`：opt-in AST-to-model adapter；`src/preview-layout.mjs`：暫定幾何
- `src/renderer.mjs`：SVG；`src/geometry.mjs`：尺寸與 ownership 診斷；`src/svg-path.mjs`：path 語法檢查；`src/audit.mjs`：額外連線及文字警告；`src/schema1-adapter.mjs`：外部 Schema 1.0 JSON 轉譯與相容適配；`src/groupf-adapter.mjs`：Group F `0.1.0-draft` SMD/Layout JSON 適配
- `src/examples.mjs` / `src/extended-example.mjs`：人工 fixtures 與真實 PA 預覽
- `tests/core.test.mjs`：51 Node tests；`checks.json`：groupctl v0.3.3 checks-file，執行同一套測試
- `tools/build_standalone.py`：獨立展示頁生成器
- `docs/acceptance.md`：需求對應、測試證據、剩餘限制及交接

## groupctl 發布（已有正式 repo 的組員）

保留原 repo、`.git/`、`.group/`、個人分支及 Agent Skills。不要把這個 ZIP 的內容直接覆蓋有組員修改的資料夾。先在乾淨個人工作分支執行 `groupctl sync`、`groupctl status --format text`。使用另外提供的 v0.2→v0.3 patch，先 `git apply --check <patch>`，成功才 `git apply <patch>`。若尚在 v0.1，先套用 v0.1→v0.2 更新，或由 AI 依實際差異審查合併，不能強制覆蓋。若其他組員尚未 join，應邀請同一個 GitHub repo，非各自建立 repo。測試及審查 diff 後執行：

```powershell
node --test tests/core.test.mjs
groupctl pub --dry-run
groupctl pub --summary "Extend hierarchical PA preview and UML rendering v0.3" --draft --interface-change "Opt-in PA preview profile; existing model/layout preserved" --known-issue "Formal PA semantics and upstream layout contract remain open"
groupctl status --format text
```

發布不是整合或 FINAL；保留 change ID 供組員 Review / Integration。不要用本版假裝已達全部 MUST。正式語意、正式 geometry 介面、UML conformance 與跨組整合仍須確認。

## 本機交付增補

Python 3 可用來啟動靜態 HTTP Server，Node.js 22+ 用於測試，Chrome 用於驗收。無須安裝 npm 套件。
執行 `py -m http.server 8000 --bind 127.0.0.1` 後，用瀏覽器開啟 http://127.0.0.1:8000/。

- [外部 Model + Layout 介面與範例](docs/layout-interface.md)
- [待核定的 PA 語意與 UML 表示](docs/open-semantics.md)
- [驗收範圍與報告](docs/acceptance.md)

## Chrome 回歸驗收

安裝 Chrome 及 Node.js 22 以上後，在專案根目錄執行 `node tests/browser.mjs`。如果 Chrome 路徑與預設值不同，可在執行前設定環境變數 `T23_CHROME` 為 Chrome 執行檔的完整路徑。腳本使用獨立設定檔並自行啟停本機 HTTP Server，會在 `.group/local/browser-evidence/` 留下瀏覽器版本、逐案輸入與結果、截圖及匯出檔。任一案例失敗時，腳本會以非零狀態離開。這套驗收可獨立執行，groupctl 的預設驗證仍為 Node 單元測試。
