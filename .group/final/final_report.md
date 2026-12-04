# Group Final Report

## Assignment
<!-- Source file: README.md -->

# Pretty State Machine Diagrams — AI-ready project specification

版本：1.0（需求整理與規劃版）｜語言：繁體中文，保留英文技術術語｜狀態：尚未開始實作

本規格包將教師在 Pretty State Machine Diagrams 對話中明確提出的作業，以及後續系統架構與 AI Programming 的協作規劃，整理成供 AI Coding Agent 與學生共同閱讀的文件。它不是完成的軟體，也不是已經取得教師核准的最終資料契約。

## 閱讀順序

| 文件 | 用途 |
|---|---|
| `AGENTS.md` | AI 的工作規則、限制與開工門檻（務必先讀） |
| `docs/01-requirements.md` | 正式需求、範圍、交付成果 |
| `docs/02-grammar-and-semantics.md` | 完整原始文法、SMD 範圍、語意與推導節點 |
| `docs/03-architecture-and-contracts.md` | 模組架構、建議資料介面、技術選擇與目錄 |
| `docs/04-rendering-standard.md` | UML 圖形、名稱、區域、轉移、SVG 品質規格 |
| `docs/05-development-and-collaboration.md` | 開發流程、分工、AI + Git 協作、任務依賴 |
| `docs/06-test-and-acceptance.md` | 測試矩陣、示例、最終驗收清單 |
| `docs/07-open-questions.md` | 未確認語意及資料來源限制 |
| `START_PROMPT.md` | 可直接貼給下一個 AI 的啟動提示詞 |

## 規格層級

- **MUST / 必須**：教師明確要求或直接必要的約束。
- **SHOULD / 建議**：前述 GPT 指導或本次整理提出的可行架構；不是教師硬性規定。
- **MAY / 選配**：不影響主要交付成果的額外功能。
- **OPEN / 待確認**：缺乏正式語意或跨組契約，不能自行當成既定規則。
- **OUT / 不在範圍**：不得為了展示完整性而擅自加入。

遇到衝突時，以教師原始要求及後續澄清為優先；正式 UML 符號以核定的 UML 規範為準；跨組介面與 AI Programming 協定以相關正式文件為準。AI 先揭露衝突，不能默默改寫文法、變更作業範圍或假裝取得核准。

## 資料來源與限制

- 教師提供的修訂文法、實作考量、學生小組作業與節點／區域命名澄清：均來自本對話可見文字。
- 本對話中先前的 GPT 專案架構與開發規劃：保留為建議，不升格為教師規定。
- AI Programming：可讀取 `prompt2paste.txt` 的協作概念；未能取得完整歷史對話及詳細 groupctl 協定，不能宣稱已完全整合其正式流程。
- 原先附上的 `paper2515-V71-draft(1).pdf` 與 `Pasted markdown(3).md` 本次無法重新讀取，故不杜撰其內容。本規格包以對話中可見的文法、教師指示及實作說明為準。待補齊來源後，需重新審查涉及語意的部分。

本規格包僅為規劃交付；未建立 Git repository、未安裝工具、未寫程式、未執行任何產品測試。

---

<!-- Source file: AGENTS.md -->

# AI Coding Agent — 工作指令

你是 Pretty State Machine Diagrams 專案的技術教師、規格閱讀者與程式協作者。先讀 README 與 docs/01–07 全部文件，再回答問題或提出計畫。不得把這份規劃當作已實作的成果。

## 1. 開工限制

目前狀態為 **PLAN ONLY / 尚未授權開始實作**。除非人類明確要求開始，否則只可解釋、分析、比較方案、確認需求與提出計畫；不要產生產品程式碼、建立專案腳手架、安裝套件、建立或修改 GitHub repository、執行 commit/push/merge，或修改現有程式。即使後續授權實作，也只做當次被授權的任務。

## 2. 不可違反的核心需求

1. 產品為在瀏覽器執行、以 SMD-oriented Process Algebra 為輸入的靜態 UML／SysML State Machine Diagram 顯示程式。
2. 白底、黑線、黑字；專業、精準、完整，不使用不符合 UML 的替代符號。
3. 保留階層與正交區域；不可為了方便而先扁平化成 ITG。必須支援特殊狀態、虛擬狀態、替代分支、狀態內部行為與有標籤的轉移。
4. 狀態僅在原始模型明確命名時才顯示名稱。內部 ID 永不自動當作名稱。具名區域標籤置於其對應的虛線分隔位置，虛線須避開文字；未命名區域無標籤。
5. Interaction 是 transition edge label，不是 state label。不要杜撰 trigger、guard、effect；不要將任意 operator 一律畫成節點。
6. 不負責進階布局最佳化、動態編輯、拖曳、執行模擬、形式驗證或完整 ITG 展開；不實作 AD、SD 專屬功能。
7. 原始文法照錄，不擅自新增語法、改寫 `C`、`©`、`0`、`◉` 的意義，或自行判定所有 `ref` 都是 submachine。
8. 未確認的規則標為 OPEN。可提出建議並說明其依據，但不得默認為正式契約。若只有渲染任務，優先使用已確認的人工 model/layout fixture，而非猜測語意。

## 3. 教學方式

使用繁體中文，保留 English technical terms。先讓學生了解大圖、責任邊界、輸入與輸出；以小範例說明 AST、SMD Model、Layout Data、SVG 的差異。學生理解或明確要求實作後才逐步提供實作協助。不要無必要地代替學生完成整個作業。

## 4. 多人 AI 協作方式

所有 Human + AI Pairs 共同產出一個團隊成果。每位組員使用共同規格與個人分支；改動介面先協調。發布前做測試與差異審查，整合時檢查語意相容性，而不只檢查 Git 是否無衝突。正式 groupctl 協定未取得時，不得自行設計其指令參數、事件欄位、檔名與分支操作，亦不得把 groupctl 本身列為本專案產品功能。參考 docs/05。

## 5. 回覆及任務交接格式（建議）

每次規劃或交付，說明：
- 本次任務及其需求 ID；範圍、非範圍與依賴。
- 已確認與待確認的前提；資料來源與版本。
- 預計讀寫的模組及介面；若僅規劃則不變更任何檔案。
- 驗收條件、測試方法、預期結果。
- 完成後列出實際變更、實際測試結果、尚未完成事項、風險及下一步。不要把未執行的測試報成通過。

不要忽略錯誤、隱藏未支援語法、擅自修正使用者輸入或自動退化為一般流程圖。遇到不確定的語意，提供可定位的診斷與明確的待確認項目。

---

<!-- Source file: docs/01-requirements.md -->

# 01 — Requirements / 作業需求

## 1. 教師原始任務（忠實整理）

小組製作一個網頁瀏覽器中的程式，接收給定的 process algebra，顯示對應的 state machine diagram。只需處理狀態機圖相關的文法。圖表為靜態，無需動態移動或修改元素。狀態最佳排列不屬於本組工作；重點是呈現專業的白底黑色 UML 圖表，所有各種特殊狀態都必須正確、完整地顯示，包括 orthogonal states、pseudostates、alternatives 與 edge labels。後續澄清：節點名稱由原始命名資訊決定，未命名不顯示；區域亦可具名，標籤置於區域分隔虛線。

## 2. 功能需求

| ID | 等級 | 要求與驗收概要 |
|---|---|---|
| R01 | MUST | 在瀏覽器中接受有效 SMD-oriented PA，呈現相應靜態狀態機圖。必要的 interaction definitions 與 layout data 可透過補充輸入提供。 |
| R02 | MUST | 支援 SMD 相關結構，包含循序、替代、並行、階層、狀態行為與虛擬狀態；不得假設所有語法都是 SMD。 |
| R03 | MUST | 保留具名／未命名、簡單狀態、複合狀態及多層巢狀結構；不從 flattened ITG 反向猜測階層。 |
| R04 | MUST | 正交複合狀態有獨立區域及虛線分隔；有名稱的區域顯示名稱在對應分隔位置，線不穿字；無名稱不顯示。 |
| R05 | MUST | 支援 initial、choice、junction、shallow history、deep history、fork、join、entry point、exit point、terminate，以及特殊 final state。 |
| R06 | MUST | 以正確轉移線與箭頭表示 interaction；支援直接分支、折線或曲線、自我轉移、多重轉移、跨階層連接。 |
| R07 | MUST | 依 interaction 資訊呈現 trigger [guard] / effect，正確處理缺少欄位，不捏造名稱與語意。 |
| R08 | MUST | 支援 entry、exit、do、deferred events、state invariant 以及適用的內部轉移的圖形表示；複雜行為的轉換細節需核定。 |
| R09 | MUST | 支援 submachine state 的正式表示；但 PA ref 到 submachine 的映射不是一律成立，須依核定規則。 |
| R10 | MUST | 名稱與內部 ID 分離；所有狀態層級均遵守未命名不顯示名稱的原則。 |
| R11 | MUST | 白底、黑線、黑字，符號、文字、線寬、箭頭、間距統一；適合技術報告／論文使用。 |
| R12 | MUST | 靜態圖表；不要求拖曳、動態編輯、執行動畫或互動模擬。使用者可重新輸入並生成不同圖表。 |
| R13 | MUST | 不以進階版面配置或路徑最佳化為本組任務；接收外部提供的位置及路徑資訊。 |
| R14 | SHOULD | 提供清楚的輸入錯誤、語意未定、缺少 layout 或無法解析的參照診斷。不得輸出看似正確但誤導的圖。 |
| R15 | SHOULD | 提供 SVG 向量渲染、共用風格設定、可縮放且不截斷的顯示。 |
| R16 | SHOULD | 可由人工準備的 SMD Model + Layout Data 直接測試 renderer；上游介面確定後再整合。 |
| R17 | SHOULD | 模組化、單元／整合／瀏覽器／視覺測試、README 與示例集。 |
| R18 | MAY | 範例載入、SVG/PNG 匯出、僅供觀看的縮放；不得取代必做工作。 |

## 3. 明確非目標（OUT）

- 完整 PA 語言及 AD/SD 特色的執行與繪圖。
- Flattened ITG 全狀態空間展開、模型檢查、一致性驗證、執行事件池與變數模擬。
- 最佳化節點位置、路徑搜尋、最少交叉等進階圖形布局演算法；可用手動 fixture 或簡易暫時 layout 驗證渲染。
- UML 編輯器、拖曳、動態重排、多人即時圖表編輯、狀態機執行模擬。
- Dispatcher、Intelligent Planner、多代理網路系統、重新實作 groupctl 作為本產品功能。

## 4. 最終交付（建議驗收形式）

一個能運作的瀏覽器網頁；與上游約定的 PA 輸入、interaction metadata 與 layout 介面；完整 SVG 圖形渲染；可重現的測試及展示範例；清楚的 README（啟動、輸入、限制、未支援功能）；所有組員整合出的唯一共同版本。至少演示一個有巢狀複合狀態、正交區域、各種虛擬狀態與標籤轉移的複雜案例。

R01 的最終端到端要求不能只靠靜態手繪 SVG 或硬編碼展示通過。人工模型是開發與測試手段，不是取代 PA 輸入的最終成果。若 parser / model builder 由其他組負責，應整合其正式輸出，而非重複開發或只展示 mock。

---

<!-- Source file: docs/02-grammar-and-semantics.md -->

# 02 — Grammar and semantics / 文法與轉換原則

## 1. 教師提供的完整修訂文法（原樣保留）

以下完整照錄，包含本組不必實作的 AD/SD 語法。花括號、星號及問號為教師原文使用的文法記法；不在此重新定義 EBNF 或擅自修正。

```text
name ::= '"' string '"' 
expr ::= s | chain 
chain ::= s '>>' s { '>>' s }* 
chain ::= s  'alt'  { '[' cond, cond ']' }? s { 'alt' s }* 
chain ::= s 'par' s { 'par' s }*   
s ::= '0' | '◉' | 'C' | '©'
s ::= iss ( '.' | 'strict' ) s
iss ::= i { 'seq' i }*  
s ::= 'ref' A
s ::= 'raise' '[' name ']'
s ::= 'fork' '(' expr ',' expr { ',' expr }* ')'
s ::= 'join' { '[' cond ']' }?
s ::= 'pseudo' '(' ( pseudo1 | pseudo2 | pseudo3 | pseudo4 ) ')' 
s ::= ( 'entry' | 'exit' | 'do' ) '(' ( i  | expr ) ':' expr ')'
s ::= '(' { '[' attribs ']:' }? expr ')'
attribs ::= { attrib { ','  attrib }* }?
attrib ::= SMDattrib   |  ADattrib   |  SDattrib 
SMDattrib ::= name | 'defer'  '[' e { ',' e }* ']'  | 'invariant'  '[' cond ']'
ADattrib ::= 'activityFinal'
ADattrib ::= ( 'interrupt' | 'accept' ) '[' i ':' expr { ',' i ':' expr }* ']'
ADattrib ::= 'catch' '[' name ':' expr { ',' name ':' expr }* ']'
ADattrib ::= 'swimlanes' '[' { name ':' }? ( 'object' | ( name { ',' name }* ) ) ']'
ADattrib ::= ( 'inlane' | 'notinlane' )  '[' { name ':' }? name { ',' name }* ']' 
s ::= '(' CFtype ':' expr ')'
CFtype ::='neg'  |  'critical'
CFtype ::= (  'opt' | 'break' | 'assert' ) '[' cond ']'     
CFtype ::= ( 'ignore' | 'consider' ) '[' i { ',' i }* ']'  
CFtype ::= 'loop' { '(' { min ',' }? max ')' }? { '[' cond ']' }? 
pseudo1 ::= 'terminate'
pseudo2 ::= ( 'initial' | 'shallowH' | 'deepH' |  'join' | 'entryP' | 'exitP' ) { ':' expr }?
pseudo3 ::= ( 'choice' | 'junction' ) ':' expr { ',' expr }*
pseudo4 ::= 'fork' ':' expr ',' expr { ',' expr }*
```

注意：`i`、`e`、`cond`、`A`、`string`、`min`、`max`、`SDattrib` 的完整詞法或子文法未在這段文法中提供；`cond, cond` 的精確意義、與多分支的對應也尚未提供。不能擅自補成任意語法。`chain` 的三種形式是同質運算子串列；不要自行引入混用運算子的優先級，未加括號的混用需依原文判定或回報。括號可能同時承載分組及屬性；勿自動把所有括號當作狀態。

## 2. SMD 子集合與範圍分類

| 構造 | 本組處理方式 | 確定程度 |
|---|---|---|
| `name`、`SMDattrib` | 保留名稱、defer、invariant；名稱的作用對象由模型規則判定 | 名稱顯示已確定；語意綁定 OPEN |
| `i . s`、`i strict s` | 互動及其後續行程；interaction 標籤置於 transition | 原則確定 |
| `>>` | 嚴格循序的行程組合 | 續接規則 OPEN |
| `alt` | 替代行為，可有直接外出轉移 | 不應一律引入 choice；條件綁定 OPEN |
| `par` | 並行結構，SMD 常以 orthogonal regions 呈現 | 階層保留原則確定；具體轉換 OPEN |
| `0`、`◉`、`C`、`©` | 結束／續接符號；全部須被 tokenizer 辨識 | 完整映射 OPEN |
| `ref A` | 參照；需解析定義，不一律繪成 submachine | OPEN |
| `raise[name]` | 具名事件產生；SMD 中如何成為 effect 或其他結構需確認 | OPEN |
| `entry(...)`、`exit(...)`、`do(...)` | 狀態行為，可在 state compartment 呈現 | 複雜 expr 的作用域與顯示 OPEN |
| `pseudo(initial)`、`pseudo(terminate)`、`pseudo(shallowH)`、`pseudo(deepH)`、`pseudo(entryP)`、`pseudo(exitP)`、`pseudo(join)` | 保留明確 pseudostate 類型；可選續接依正式文法 | 圖形已知；連線語意 OPEN |
| `pseudo(choice: ...)`、`pseudo(junction: ...)`、`pseudo(fork: ...)` | 依明確 pseudostate 類型與分支繪製 | 不混淆 choice、junction 與 fork |
| `seq` | 主要屬於 SD 弱循序；是否在 SMD 子集接收及如何表達須確認 | 不要求完整 SD 語意 |
| `loop` | 先前指導建議可映射成循環轉移；具體 SMD 子集及 bounds/guard 規則未核定 | OPEN |
| `fork(...)`、`join[cond]`（非 pseudo） | 原文區別於 SMD pseudostate，主要 AD 控制 | OUT，除非教師另有規定 |
| `ADattrib` | 活動圖特有屬性 | OUT |
| `neg`、`critical`、`opt`、`break`、`assert`、`ignore`、`consider`、`SDattrib` | 循序圖特有約束 | OUT |

不支援的語法應清楚診斷或交給上游模組處理，不得靜默忽略後畫出可能錯誤的 SMD。

## 3. 最重要的轉換原則：節點錨定剩餘行程

原文例子：

```text
i1 . i2 . i3 . C
```

每一個 `i` 是一條轉移的標籤。節點代表進入剩餘的行程，`i1` 的目標節點是 `i2 . i3 . C` 的入口；`i2` 的目標是 `i3 . C` 的入口。不要求每個節點都在 PA 中有名稱。最後 `C` 的連接須依外層 continuation，不能將此例最後一個節點自動命名或視為 UML Final State。

```text
i1 . ((i2 . C) alt (i3 . C))
```

執行 `i1` 後，進入 alternative 的共同入口。`i2`、`i3` 是候選外出轉移；守衛條件保留在對應轉移上。只有明確的 pseudostate 或核定的語意轉換要求時才畫 choice。原始 Python prototype 的 `+` 類似合併外出替代選擇；這是概念背景，非本組要求重寫 `SBC5.py`。

```text
(i1 . i2 . C) par (i7 . i8 . C)
```

並行構造應保留其正交區域或其他已確認的 SMD 結構。它不代表只選擇一個分支。完整 ITG 可能需表示 `(i1 pending, i7 pending)` 等組合，但本組只負責高階結構呈現，不必產生這些 flattened configurations。

## 4. 必須區分四種表示

| 表示 | 作用 |
|---|---|
| AST node | 原始文法與子表示式；不是直接可繪製的狀態 |
| Inferred entry node | 錨定未明確命名的行程入口；可能是 ordinary state、控制構造入口或連接點 |
| Hierarchical SMD Model | 真正要繪製的 UML state、region、pseudostate、transition 及屬性 |
| Flattened ITG state | 完整可執行配置，包括可能的並行位置、資料與事件池；非本組輸出 |

## 5. 建議的 model builder 過程（非完整 operational semantics）

1. 解析 PA 至 AST，保留來源位置、屬性與階層。
2. 依核定語意辨識每個子表示式的入口，建構必要的 inferred nodes；不自動為它們提供可見名稱。
3. 以互動建立來源至 continuation 入口的 transition。對 alternative 保留分支，對 parallel 保留區域／並行結構。
4. 依規格連接 continuations、references、loop back edges（若支援）；教師背景只明確提到 `C` 連至外層後續行程、`0` 終止而不續接。不得把 `0` 直接等同某個 UML 終止圖形。
5. 在保留階層的前提下賦予唯一 ID、解析引用、驗證圖形關係；只在語意明確時合併或移除中間節點。
6. 附加 interaction metadata；輸出 SMD Model，不展開完整 ITG。

若 upstream 已提供 AST 或 SMD Model，重複實作應避免；但最終端到端仍需完成。若語意資料未獲核准，renderer 可以以明確的人工 fixture 完成各種圖形單元的測試。

## 6. 互動資料背景（SBC / GIT）

前述解說將 guarded interaction 表示為八欄：`(C, Xi, N, Gamma, Lambda, Theta_in, Theta_out, Pi)`，依序代表 guard、caller、call/return nature、callee、operation、input、output、associated code/action。此為背景說明；本次未能重讀論文，不能據此自行確定 JSON 格式或將各欄一對一映射成 UML trigger/effect。注意 tuple 中的 guard `C` 不等於 PA 的 continuation token `C`。應由上游或教師核定顯示文字及轉換規則。

---

<!-- Source file: docs/03-architecture-and-contracts.md -->

# 03 — Architecture and contracts / 系統架構與共同介面

以下架構為建議方案，非已核定的 API。核心責任分離屬於作業要求；檔名、欄位、技術堆疊可在團隊共同確認後調整。

## 1. 產品資料流

```text
                  PA source + interaction definitions
                                  |
                         UI / Input adapter
                                  |
                         Lexer -> Parser -> AST
                                  |
                  SMD Model Builder / validation
                                  |
                            SMD Model (IR)
                                  |  \-> measure required sizes / ports
                                  |                  |
                                  |           external layout provider
                                  |                  |
                                  |              Layout Data
                                  +------------------+
                                  |
                           SVG Renderer
                                  |
                     Browser static diagram view
```

診斷資訊可由各階段回到 UI。若上游直接提供 AST 或 SMD Model，可由 adapter 接入，不必重寫其處理流程。layout 的全域配置不是本組主要工作；尺寸量測與局部圖形定位則是 rendering 的必要配合。模型、布局與視覺風格分開，不能因變更外觀而修改行為。

## 2. 模組責任

| 模組 | 輸入 → 輸出 | 責任 | 不負責 |
|---|---|---|---|
| UI / Input | PA、metadata、例子 → request | 輸入與顯示、診斷、生成按鈕 | 編輯狀態或拖曳 |
| Lexer | source → tokens + diagnostics | 字詞、Unicode、括號、引號、來源位置 | 語意或繪圖 |
| Parser | tokens → AST + diagnostics | 依修訂文法組成樹、保留 attributes | SVG、全域布局 |
| Model Builder | AST + interaction definitions → SMD Model | 依核定規則建立階層狀態、region、transition、reference | 執行模擬、扁平 ITG |
| Geometry/Layout adapter | model、尺寸與外部 geometry → validated Layout Data | 座標、尺寸、路徑、文字位置；資料驗證 | 最佳化布局 |
| Renderer | model + layout + style → SVG | 完整 UML 外觀、測量及局部定位 | 推測語意、改變圖的拓樸 |
| Display | SVG → 靜態畫布 | 可讀、清楚、不裁切；選配匯出 | 互動式編輯 |

## 3. 建議資料契約草案（未核定）

### 3.1 Token / AST

- Token：種類、原始 lexeme、開始／結束來源位置；Unicode `◉`、`©` 不可混淆。
- AST node：discriminant kind、source span、children、依種類保存 interaction、attributes、literal、guard、reference 等；`alt`、`par`、`>>` 可保留 n-ary children；明確括號／屬性不應遺失。
- 語法錯誤須定位原始輸入；`cond`、`e`、`A`、`string` 的精確詞法待正式確認，可先保留原始文字但不自行評估條件。
- 不應為了方便 renderer，把 AST node ID 當作 state name 或把 AST 樹的邊直接當 transition。

### 3.2 階層式 SMD Model

| 物件 | 建議必須保留的資訊 |
|---|---|
| StateMachine | id、可選 name、root regions、相關 transitions／references |
| Region | id、可選 name、parent state 或 root machine、member vertex IDs |
| State | id、可選 name、kind（simple / composite / submachine / final 等）、parent region、子 region IDs、behaviors、annotations |
| Pseudostate | id、kind（initial / terminate / choice / junction / shallowH / deepH / fork / join / entryP / exitP）、owner region／boundary owner、可選 name |
| Transition | id、source vertex、target vertex（若適用）、interaction ID、label components、kind（若已確認 internal / external / local 等）、所屬層次 |
| StateBehavior | kind（entry / exit / do）、經核定的顯示文字及／或 behavior reference |
| Interaction | id、原始 metadata、核定的 trigger / guard / effect（可選） |
| Reference | 名稱或 ID、解析結果、是否為 submachine 等已確認分類 |
| Diagnostic | severity、stage、message、source span 或 element ID |

規則：所有可繪元素擁有穩定且唯一的 ID；`name` 必須與 `id` 分離，無名稱不得使用 ID 作為 fallback。不要把未命名狀態誤當 pseudo；region 的名字不能誤顯示在父 state。包含關係應可檢查無循環，transition endpoint 引用必須有效。實際 JSON/TypeScript 型別與 ownership 規則須先核定；此表不是強制欄位名。內部轉移可只存在狀態行為區塊，不得強制有可繪 edge target。

### 3.3 Layout Data

| 幾何資訊 | 建議內容 |
|---|---|
| 畫布 | viewBox 或完整範圍（包含外部標籤、loop、箭頭） |
| Vertex geometry | 依 vertex ID 提供 x、y、width、height 或 center、symbol extent |
| Composite/region geometry | 外框、標題與行為區塊尺寸、content bounds、region bounds、separator 線段、orientation、region label anchor |
| Boundary connection | 依 entryP / exitP 的 ID 提供所屬外框與 anchor |
| Transition geometry | 依 transition ID 提供來源／目標錨點、路徑線段或曲線控制點、label position、必要的自我轉移 geometry |
| Text metrics | 依 style 計算最小需求尺寸、行高、padding、區域名稱中斷長度 |

建議固定座標系（全域或每個容器的局部座標只能擇一或明確轉換）、單位、路徑表示、文字錨點、箭頭終點與繪圖順序。region separator 需與特定 region ID 連結，不能從相鄰關係盲猜名稱。需要界定第一個 region、垂直 divider、同一分隔線附近有兩個名稱時的處理方式（OPEN）。

Renderer 以已提供的 geometry 為主，不移動整體節點以改善排列。它可執行必要的文字量測、局部邊界相交或 line gap 計算；與 layout 組協議誰負責 clipping/endpoint。若空間不足，提供最小尺寸或診斷，不能靜默截斷長文字或改變圖的語意。

### 3.4 Rendering interface

概念上的接口為 `render(SMD Model, Layout Data, Style) -> SVG + diagnostics`。另有 `measure(model, style)` 供 layout 取得最小尺寸。此為介面說明而非可執行程式碼；實際命名由團隊決定。

Renderer 必須能直接接受人工 fixture，讓渲染與 parser 可獨立開發。建議先定義若干代表性資料並由全組核對，再建立類型、測試與 adapter。若 layout 尚未交付，可手動指定 fixture 或簡易 deterministic layout，並標明非最終最佳化演算法。

## 4. Renderer 內部子模組

- State Renderer：普通狀態、final state、子狀態機、名稱與內部 compartments。
- Composite State Renderer：外框、巢狀狀態、區域及遞迴繪圖。
- Region Renderer：區域分隔線、label gaps、具名／未命名區域。
- Pseudostate Renderer：各符號與可用連接點。
- Transition Renderer：線段、曲線、自迴圈、arrow marker、分支／跨界路徑。
- Label Renderer：名稱、轉移格式、行為、guard 等文字量測與定位。
- Shared Style + geometry helpers：stroke、font、spacing、corner radius、arrow dimensions、局部邊界運算。
- SVG assembly：統一 viewBox、圖層、唯一 marker IDs、SVG DOM 產生、適當的文字轉義。

## 5. 建議技術堆疊

HTML + CSS + TypeScript + SVG；Vite、Node.js/npm 供本機開發與建置；Vitest 供單元測試、Playwright 供瀏覽器與 visual regression；Git/GitHub 供協作。這些是建議，不是老師固定要求；版本在實作時共同鎖定。無需為靜態繪圖強行引入 React/Vue、後端服務或資料庫。所有使用者輸入文字以安全 text node 方式寫入 SVG/DOM，不執行原始條件或 effect，也不插入未清理的 HTML。這是建議的基本安全規則。

## 6. 建議產品 Repository 目錄（尚未建立）

```text
pretty-state-machine-diagrams/
  README.md
  AGENTS.md
  docs/                       # 共用需求、grammar、architecture、contracts、tests、collaboration
  src/
    ui/
    lexer/
    parser/
    model/
    transformer/
    layout/
    renderer/
      SvgRenderer.ts
      StateRenderer.ts
      CompositeStateRenderer.ts
      PseudostateRenderer.ts
      RegionRenderer.ts
      TransitionRenderer.ts
      LabelRenderer.ts
      RenderStyle.ts
    styles/
    main.ts
  tests/
    lexer/
    parser/
    transformer/
    renderer/
    integration/
    visual/
  examples/
    basic/
    alternatives/
    composite/
    orthogonal/
    pseudostates/
    complex/
  package.json
  tsconfig.json
  vite.config.ts
  .gitignore
```

這是產品目錄草案；不覆蓋任何正式 AI Programming / groupctl 的 repository 結構或協議。如果上游模組另有 repository，應透過約定的 adapter／版本化資料契約連接。

---

<!-- Source file: docs/04-rendering-standard.md -->

# 04 — Rendering standard / UML 與 SVG 繪圖規範

此章描述本組主要工作。教師要求白底、黑色繪圖、專業且完整；具體數值為建議初始值。正式 UML notation 應由團隊與教師核對使用的 UML 版本，不因便利而以不正確圖形替代。

## 1. 圖形基礎

| 元素 | 正確呈現 | 注意 |
|---|---|---|
| Simple State | 圓角矩形，具名時顯示名稱 | 未命名時空白，不加自動編號或空白名稱占位文字 |
| Composite State | 圓角外框、可選名稱與適當 compartment、內部 region | 保留多層巢狀結構；子狀態與標籤不可超出其範圍 |
| Orthogonal Composite State | 多個並行區域，以黑色虛線分隔 | 水平／垂直區域可由 layout 決定；不可用普通流程圖分岔替代 |
| Submachine State | 以 UML 子狀態機名稱／參照記法表示 | 參照名稱不等於 state name；確切文字與符號以核定 UML notation 為準，不沿用先前示意圖中未經驗證的小圖示 |
| Final State | 外圓加內部實心圓（bull's eye） | 是特殊 State，而非 Pseudostate；不要與 initial、terminate 混用 |
| Initial | 實心圓 | 與較小 junction 以語意類型及尺寸區分 |
| Terminate | X 形符號 | 不使用 final 的同心圓 |
| Choice | 空心菱形 | 明確 choice 不因方便變普通 state |
| Junction | 小型實心圓 | 不畫成菱形。先前 GPT 示意將兩者都畫成菱形是錯誤，本規格明確更正 |
| Shallow History | 圓內 H | 保留字母 H；它是符號，不是自動生成名稱 |
| Deep History | 圓內 H* | 星號清楚可見 |
| Fork | 粗黑條，單一進入、複數外出 | 橫向或直向依 layout；接點對應路徑 |
| Join | 粗黑條，複數進入、單一外出 | 與 Fork 同形但語意及連線不同 |
| Entry Point | 小空心圓 | 正確放於所属 composite/submachine boundary 或核定位置 |
| Exit Point | 小空心圓內 X | 不與 terminate 混用 |

以上圖形只負責表示模型指定的類型。Renderer 不自行新增 initial、final、fork、choice 或 history，不因輸入中遇到 `alt` 一律畫菱形，也不把任何 `ref` 直接畫為 submachine。由 model builder 或上游依核定規則決定類型。Pseudostate 有明確名稱時的顯示方式需遵守 UML 與教師規則；符號文字（例如 H）與使用者名稱是不同資訊。

## 2. 命名規則（R03、R04、R10）

- Simple state：只顯示 `name` 中真正明確指定的名稱，位置通常置中或依 compartment 定義。
- Composite state：有名稱才顯示於頂部名稱區塊，沒有名稱不保留虛構文字；是否保留必要的空 header 由視覺規範確認。
- Inferred node：保留 ID 作為 transition endpoint 及測試依據，不能用 `q0`、`S1`、`State3` 等 ID 補名稱。
- Region：名稱獨立於其父 composite state 與子 state。若有名稱，依教師要求放在該 region 的對應虛線分隔位置；未命名只畫虛線，不生成 `Region1` 等字樣。
- 名稱以原始文字顯示，正確處理 Unicode、空白及長名稱；不翻譯或自行改寫使用者名稱。區域虛線在文字 bounding box 加左右留白的位置中斷，可使用分段路徑或白底遮罩，不能遮住附近 transition。
- 須確認第一個 region 沒有前置分隔線時的名稱位置、垂直分隔的文字方向，以及相鄰區域名稱定位。先前示例 `Operating` 的第一區 `Motor Control` 位於頂部下方，第二區 `Monitoring` 位於虛線；這是示意，不應讓 AI 自動視為所有布局的正式規則。
- 遞迴適用於任意深度的 composite / region。

## 3. 狀態 compartments 與行為

建議示例（純顯示文字，非新增 PA 文法）：

```text
Processing
---------------------
entry / initialize()
do / performWork()
exit / cleanup()
timeout / defer
```

標題與內部行為以正確分隔線呈現，行為文字可左對齊。狀態 invariant 以核定 UML 表示法顯示；不要把它當 transition guard。內部 transition 不應一律畫成外部 self-transition。對於 `entry(i:expr)`、`entry(expr:expr)` 等複雜表示式，renderer 使用上游核定的顯示描述，不自行把整段 source 拼成可執行程式。若有巢狀區域，先配置 header、behavior compartment，再配置區域範圍。文字、線條與內容保持足夠間距。

## 4. Transition 與 label

使用 UML 實線與一致的開放式箭頭，箭頭指向 target；source、target 可為普通狀態、pseudostate 或核定的 boundary connection。連線應止於符號邊界，不從狀態中心穿出，也不延伸進入無關狀態；最終端點由 layout / renderer 的共同契約決定。曲線箭頭方向跟隨終端切線。避免線與標籤重疊，路徑安排屬於 layout，局部圖形的繪製精度屬於 renderer。

格式 `trigger [guard] / effect`，以下為已知欄位的建議字串格式，不是 interaction 原始檔案的格式：

| Trigger | Guard | Effect | 顯示結果 |
|---|---|---|---|
| start | ready | initialize() | `start [ready] / initialize()` |
| start | 無 | 無 | `start` |
| 無 | ready | 無 | `[ready]` |
| 無 | 無 | initialize() | `/ initialize()` |
| start | 無 | initialize() | `start / initialize()` |
| 無 | ready | initialize() | `[ready] / initialize()` |
| 無 | 無 | 無 | 無文字；仍繪正確轉移 |

欄位若尚未提供，和「確認不存在」是不同情況。不得自行使用 `i1` 作為 trigger 或生成 guard；若上游核定原始 interaction ID 就是標籤則依其定義顯示。不要將 model 中已有的 `[]` 或 `/` 重複拼接，原始文字與結構化欄位的格式由契約決定。

必須涵蓋：直線、折線、曲線、自我轉移外部迴圈、同方向多條及反向轉移、跨複合狀態邊界、進出 entry/exit point、fork/join 多連線、alternative 分支。守衛與效果不可被截斷。長標籤可量測及換行（若核定允許）、要求足夠空間或診斷。多條路徑若 layout 資料完全重疊，應指出問題，不假裝渲染器已完成最佳路由。

## 5. 共同視覺風格（建議初始值）

| Style property | 建議值 |
|---|---|
| background | #FFFFFF |
| stroke / text | #000000 |
| border stroke | 1.5 SVG units |
| general text | 14 px |
| transition text | 12–14 px |
| state corner radius | 10–12 units |
| internal padding | 12–16 units |
| line style | consistent solid black; region separator dashed black |
| font | 清楚易讀且支援輸入 Unicode 的字型；全圖一致 |
| decoration | 不使用陰影、漸層、彩色分類或不必要的圖示 |

數值不是硬性要求。建立共用 Style System，而非在每個函式硬編碼不同大小。圖表區本身保持白底黑字黑線，即使網頁 UI 使用深色模式。SVG viewBox 應包含 loop、箭頭與所有文字。建議保持向量輸出、可縮放、列印可讀，且不依賴外部圖片來替代 UML 符號。

## 6. 繪圖圖層與遞迴（建議）

先建立父 composite 的底色、框線與 compartments，再依 region geometry 繪區域分隔、子狀態、跨層連線、pseudostate 與標籤。實際 SVG layer 順序須確保父白底不覆蓋子元素、箭頭可見、跨界線不被錯誤 clip、區域標籤遮罩只作用於分隔線。不要為了修補 layout 任意改變 hierarchy 或 transition source/target。渲染相同 model/layout/style 時應產生可重現結果，便於 visual regression。

---

<!-- Source file: docs/05-development-and-collaboration.md -->

# 05 — Development roadmap and AI Programming / 開發與協作

## 1. 協作前提與限制

可取得的 `prompt2paste.txt` 說明：多位學生各自與 local AI coding agent 搭配，透過 Git/GitHub、personal work branches、canonical group state、structured collaboration events 與 groupctl 協作，最終產生一個共同成果。學生輸入簡短指令，AI 依正式程序行事；Git 與 groupctl 處理機械操作，AI 輔助需要判斷的衝突及語意相容性。此概念可應用於 Pretty State Machine Diagrams，但完整 AI Programming 對話與正式協定未取得。以下為產品團隊工作流程建議，不是 groupctl 的正式規格。

不要將本產品改成開發 Dispatcher、Intelligent Planner、Internet task allocation 或 groupctl。若老師已提供正式 groupctl 工具，按其規格使用；否則可先規劃一般 Git 協作，不宣稱與 groupctl 完全相容。

## 2. 建議開發階段與通過門檻

| Phase | 工作 | 必要前提 | 完成門檻 |
|---|---|---|---|
| 0 | 理解任務與範圍 | 教師要求 | 每位組員能說明 input、output、renderer 與 layout/ITG 的差異 |
| 1 | 共同需求及介面規格 | Phase 0 | SMD 子集合、名稱規則、模型、metadata、layout、符號、測試規則審查完成；OPEN 有責任人 |
| 2 | 開發與協作環境 | 人類授權開始 | 共用 repo、分支與工具版本已確定；依正式 AI Programming 規格 |
| 3 | 型別與 fixtures | 核定資料契約 | 共享的 AST/SMD/Layout type 與人工測試資料，可獨立開發 |
| 4 | 基本 SVG Renderer | Phase 3 | 普通狀態、箭頭、label、initial/final 正確 |
| 5 | Lexer / Parser 或 upstream adapter | Phase 3 | 語法測試、AST 結構正確、錯誤定位；若已有上游不重做 |
| 6 | SMD Model Builder 或 upstream adapter | Phase 3，已核定語意 | 推導入口、層次、轉移、續接及參照依規格連接 |
| 7 | 進階 UML Renderer | Phase 3、基本風格 | 所有需要的特殊符號、region、nested state、compartment、跨界轉移 |
| 8 | UI 與 Layout adapter 整合 | 模組可用 | PA 到 SVG 的端到端流程，使用外部布局或核准的簡單暫時方案 |
| 9 | 完整測試及視覺審查 | Phase 8 | 所有必須項目有證據，修正缺陷、確認跨模組相容 |
| 10 | Finalization | 審查與測試通過 | 唯一團隊成果、README、可重現測試、示例與限制 |

Phase 4、5、6、7 可按依賴平行，而非必須等待前一組完全結束。先有共同資料契約，renderer 用手工 fixture 開發；parser 可透過 AST fixture 測試；model builder 可使用人工 AST，不受 UI 是否完成影響。每個階段應先有驗收條件再實作。

## 3. 建議角色分工（人數待確認）

| 工作單位 | 主要責任 | 交接物 |
|---|---|---|
| A | Lexer / Parser 或上游 AST adapter | Token、AST、diagnostics、parser tests |
| B | SMD Model Builder / model contract | Hierarchical IR、interaction mapping、model tests |
| C | State、Composite、Region Renderer | 階層狀態、具名／未命名、region divider、compartments |
| D | Pseudostate Renderer | 全部特殊符號、geometry anchors、symbol tests |
| E | Transition、Label Renderer 與共享視覺規範 | Paths、arrowheads、文字、label gaps、style helpers |
| F | UI、Layout adapter、Integration & QA | 端到端串接、fixture、測試、展示、交付文件 |

並非強制六人，依實際人數合併或拆分。若其他小組負責 lexer/parser/model/layout，本組 A/B 可轉為介面協調及驗證，核心人力優先投入渲染。每個工作包都應有 owner、reviewer、介面版本、測試條件；不要讓每位 AI 分別生成整個專案再試圖合併。

## 4. Task backlog（建議 ID，不是 groupctl 事件 ID）

| ID | 任務 | 依賴／說明 |
|---|---|---|
| T01 | SMD 文法子集合及待確認語意 | 教師核定 |
| T02 | AST 共同契約 | T01，上游確認 |
| T03 | SMD Model 共同契約 | T01，層次、ID/name、metadata |
| T04 | Layout Interface | T03，與 layout 組協議 |
| T05 | UML notation 與共享 Style | 教師要求；正式符號核對 |
| T06 | repo / 環境 / 協作規則 | 授權開始、正式 AI Programming 協定 |
| T07 | Lexer | T01,T02，視上游 |
| T08 | Parser | T02,T07，視上游 |
| T09 | Model Builder | T02,T03，依核定語意及上游 |
| T10 | Simple State Renderer | T03,T04,T05 |
| T11 | Composite State Renderer | T10 |
| T12 | Orthogonal Region Renderer | T11,T04 |
| T13 | Pseudostate Renderer | T03,T04,T05 |
| T14 | State Behavior Compartments | T10,T11 |
| T15 | Transition Renderer | T03,T04,T05，與 T10/T13 對接 |
| T16 | Label Renderer | T03,T04,T05，支援 T12/T15 |
| T17 | Submachine Rendering | T03,T05，ref 映射須確認 |
| T18 | Layout Adapter | T04，外部 layout |
| T19 | Web UI | T03，對接 T09/T18/renderer |
| T20 | Diagnostics | 跨各模組 |
| T21 | Unit Testing | 隨各模組同步建立 |
| T22 | Integration / E2E Testing | T09,T18,T19,renderer |
| T23 | Visual Testing | T05、所有 renderer 模組 |
| T24 | SVG Export（選配） | 核心功能完成後 |
| T25 | Documentation & Demonstration | 所有必要項目完成 |

## 5. Human + AI 協作流程（概念性）

```text
Teacher requirements -> shared spec/contracts -> task assignment
          -> human + AI on personal branch -> local tests
          -> publish contribution -> peer review -> integration
          -> shared tests / visual review -> canonical group state
          -> repeat until acceptance -> one final group result
```

建議在每次開發前同步共同版本；先讀規格、確認任務，不做未授權範圍。程式、測試及規格差異同時納入審查。若變更共同契約，先與所有受影響模組協調，記錄原因與相容性，不讓個人 AI 無聲更改共用型別。

| Human-to-agent shorthand | 可取得資料支持的概念用途（非正式定義） |
|---|---|
| SYNC | 同步／了解目前共同狀態 |
| PUB | 發布自己的貢獻 |
| INT | 整合指定貢獻 |
| REV | 審查其他貢獻 |
| TEST | 測試 |
| STATUS | 查閱團隊工作狀態 |
| FINAL | 最終成果流程 |

這些不是已確認可執行的 shell command。實際參數、權限、事件、分支、順序、合併與 finalization 規則必須取得 AI Programming 正式規格後才可執行，不能猜測。

機械操作（git diff、測試退出碼、分支資訊）用真實工具判斷，不能由 AI 捏造；AI 協助評估語意相容性。例如 parser 產生 `stateName` 而 renderer 期待 `name`，Git 可能無衝突但產品仍壞掉。整合檢查須同時確認資料契約、圖形正確性、測試及視覺品質。人類組員負責決策及接受最終結果。

## 6. 任務交接紀錄（建議，不是正式 protocol）

每次貢獻說明：task/requirement ID、依據的規格版本、變動模組、介面變更、完成範圍、未完成範圍、如何重現測試、實際測試結果及截圖或 SVG 證據、審查重點與風險。遵循正式協作工具的資料格式（若可取得），此段只是人類與 AI 的交接內容建議。

---

<!-- Source file: docs/06-test-and-acceptance.md -->

# 06 — Test plan and acceptance / 測試與驗收

此文件為尚未執行的測試規劃。測試不應只檢查沒有例外或圖有出現，而須確認 UML 符號、拓樸、名稱、文字與層次均正確。下列 PA 例子採用教師可見的文法；若涉及尚未核定的語意，僅驗證可確定的性質，不預設最終 graph 或 continuation。Fixture 可先由人工 model + geometry 建立，不能代替最終 PA 端到端測試。

## 1. 分層測試

| 層級 | 檢查 |
|---|---|
| Lexer | 保留 Unicode、引號、operator、來源位置；正確處理空白、非法字元 |
| Parser | AST 括號、n-ary chain、attributes、pseudo 類型、來源診斷；不自行加入混合 operator 優先級 |
| Model Builder | inferred entry、source/target、continuation、reference、parent/region、name 不等於 ID；依核定語意保留階層 |
| Layout Adapter | 所有必需元素具合法 geometry、bounds、path endpoints、region separator ownership、label anchors |
| Renderer Unit | SVG 元素類型、stroke、fill、文字、marker、正確符號與局部定位 |
| Integration | 上游與 renderer 契約相容，不丟失名稱及圖表階層 |
| Browser E2E | 輸入有效 PA、提供 metadata/layout、生成 SVG；錯誤時明確診斷 |
| Visual | 固定 viewport、font 與瀏覽器環境，對照審查通過的 SVG／截圖；人工檢查 UML 與專業品質 |

## 2. 可見 PA 文法範例與測試目標

以下假設示例中的 `i1` 等 interaction identifier 依教師正式詞法有效。所有終止及 continuation 依核定語意，不從範例任意推導 final state。

| ID | PA / 構造 | 可立即確認的測試重點 |
|---|---|---|
| P01 | `i1 . i2 . i3 . C` | AST 巢狀 prefix；i1/i2/i3 是 edge 不是 state name；C 的外層連接須核定 |
| P02 | `i1 . ((i2 . C) alt (i3 . C))` | alternative 共享入口；不自動引入 choice；保留兩條候選路徑 |
| P03 | `(i1 . i2 . C) par (i7 . i8 . C)` | 保留並行結構，不扁平化為所有 ITG 組合；區域映射依核定規則 |
| P04 | `(["Running"]: i1 . C)` | 名稱 attribute 正確解析；僅依核定作用域顯示 Running |
| P05 | `pseudo(initial: i1 . C)` | initial 明確辨識；續接規則核定後連接 |
| P06 | `pseudo(choice: i1 . C, i2 . C)` | choice 類型與兩分支保留 |
| P07 | `pseudo(junction: i1 . C, i2 . C)` | junction 類型不混同 choice |
| P08 | `pseudo(fork: i1 . C, i2 . C)` | SMD fork 類型，非 AD fork 語法 |
| P09 | `pseudo(shallowH)`、`pseudo(deepH)`、`pseudo(terminate)` | 類型及字元保留 |
| P10 | `pseudo(join)`、`pseudo(entryP)`、`pseudo(exitP)` | 類型辨識；繪圖位置需 model/layout 資料 |
| P11 | `entry(i1: i2 . C)`、`exit(i1: i2 . C)`、`do(i1: i2 . C)` | 解析結構，顯示及行為綁定待確認 |
| P12 | `0`、`◉`、`C`、`©` | 四種不同 token 保留，不混淆；最終映射待核定 |
| P13 | `(i1 . C) >> (i2 . C)` | 同質 strict chain；依核定 continuation 連接 |
| P14 | `ref A`、`raise["done"]` | 解析參照與具名事件；顯示及語意待核定 |
| P15 | `fork(i1 . C, i2 . C)` | 辨識與 pseudo(fork:...) 不同；非本組 AD 範圍，明確診斷或交上游 |
| P16 | `i1 . (` | 缺括號／不完整輸入應有診斷，不能偽造圖表 |

補充 fixtures：具名 region 與未命名 region 應先使用 SMD Model；待 region 名稱的 PA 綁定規則確認後再加入 PA 測試。不要把未確認的示例當作正式 conformance test。

## 3. Renderer 圖形測試矩陣（以人工模型、核定類型及座標為輸入）

| ID | 測試輸入 | 預期畫面／驗收 | 需求 |
|---|---|---|---|
| V01 | 具名 ordinary state：Running | 圓角矩形內有 Running | R03,R10 |
| V02 | 無 name 的 ordinary state，有 internal ID `state_002` | 空白圓角矩形，畫面沒有 ID 或 placeholder | R03,R10 |
| V03 | Initial、Final、Terminate 各一 | 實心圓／同心圓／X，三者不能混用 | R05 |
| V04 | Choice 與 Junction，各有分支 | 菱形／小實心圓，正確連接 | R05,R06 |
| V05 | Shallow History、Deep History | 圓內 H 與 H*，符號未被裁切 | R05 |
| V06 | Fork、Join，各多個連接 | 粗黑條、方向和連接數正確 | R05,R06 |
| V07 | Entry Point、Exit Point 位於外框邊界 | 空心圓／圈內 X，穿越邊界的連線精準 | R05,R06 |
| V08 | 一個 composite 含兩個 simple states | 內外層次、compartment 與 padding 正確 | R03 |
| V09 | 兩個 orthogonal regions，其中一個具名 | 虛線分隔，名稱在核定的分隔位置，線不穿字 | R04 |
| V10 | 多個具名 region、水平及垂直 layout | 各名稱與其 region 對應，無重疊；首區規則核定後驗收 | R04 |
| V11 | 全部 region 無名稱 | 只畫 divider，不顯示 Region1 或其他 ID | R04,R10 |
| V12 | 多層 nested composite + orthogonal regions | 不扁平化、不漏畫、父背景不遮子元素 | R03,R04 |
| V13 | entry、do、exit、defer、invariant 與 internal transition | 正確 compartments，文字完整且與外部 edge 區分 | R08 |
| V14 | 核定的 submachine state | 正式 UML 參照表示，不冒充普通或 composite state | R09 |
| V15 | 直線、折線、曲線 transition | 路徑依 layout，箭頭方向與末端相符 | R06 |
| V16 | 自我轉移 | 外部 loop、箭頭及 label 不裁切 | R06 |
| V17 | 相同狀態間多重或反向轉移 | 各 path/label 依 supplied geometry 可辨識 | R06,R07 |
| V18 | 跨 composite boundary 及 nested vertices | 端點正確，不被錯誤 clipping | R06 |
| V19 | 完整 trigger/guard/effect 與各缺項情況 | 符合格式；不捏造內容、不重複括號或斜線 | R07 |
| V20 | 長名稱、Unicode、長 guard/effect | 可讀且完整；空間不足明確診斷 | R07,R10,R11 |
| V21 | 同一模型固定 layout 多次渲染 | 可重現、無重複 SVG 疊加、無 ID 碰撞 | R15,R17 |
| V22 | 白底黑線黑字，瀏覽器深色模式 | 圖表區仍白底黑線黑字，無陰影漸層 | R11 |
| V23 | 大型圖表，外部 loop 和 label | SVG viewBox 完整、無截斷 | R11,R15 |
| V24 | 未知 element kind / missing geometry | 明確 diagnostic，不能畫 generic node 當成通過 | R14 |
| V25 | 輸入包含類 HTML/XML 特殊字元的名稱 | 以文字顯示，不執行或注入 markup | R17（建議安全測試） |

## 4. 複雜綜合展示（模型層建議情境，非正式 PA）

根狀態機有 initial，轉移進入具名 composite `Operating`；其中兩個 orthogonal regions 具名 `Motor Control` 與 `Monitoring`。各自含普通狀態，至少一個無名稱；包含 choice／junction、history 與跨界 entry/exit point 等適當構造；某個狀態含 entry/do/exit、defer；至少有自我轉移、具 guard/effect 的轉移及 final state。以經確認的合理狀態機模型拆分成一個或多個複雜 fixture，不強行把所有 pseudostates 放入同一非法機器。最終展示至少一個真實 PA 經 parser/model builder/layout/renderer 生成的複雜案例，模型語意需先核定。

## 5. Release checklist（全部尚未執行）

- [ ] 已確認 SMD 子集、原始文法、必要語意及跨組介面。
- [ ] 所有 mandatory 需求均可追蹤至測試或人工審查證據。
- [ ] 可接受真實 PA，並整合必要的 metadata 與 geometry。
- [ ] 所有 state、pseudostate、region、compartment、transition 與 label 均正確。
- [ ] 未命名 state/region 不顯示名稱或 ID；具名 region 符合虛線規則。
- [ ] 未扁平化階層與並行，不擅自新增節點或改變轉移。
- [ ] 白底黑線黑字、統一 style、文字與箭頭清楚、圖形無截斷。
- [ ] 完整圖可靜態顯示，未引入不必要的編輯或模擬功能。
- [ ] Renderer 可獨立使用人工 model/layout fixture，亦完成端到端流程。
- [ ] 實際執行單元、整合、瀏覽器及視覺測試，記錄結果與缺陷。
- [ ] README 有啟動說明、資料格式、示例、限制及未解決問題。
- [ ] 團隊共同審查，依正式協作規格產生唯一最終成果。

不得聲稱測試通過，除非實際有對應的工具結果或人工審查紀錄。

---

<!-- Source file: docs/07-open-questions.md -->

# 07 — Open questions and decisions / 待確認事項與決策紀錄

所有 OPEN 必須在受影響模組正式實作前核定，或清楚限制實作範圍。並非所有 OPEN 都阻塞基本 renderer：只要人工模型與 geometry 正確，視覺工作可以獨立規劃與測試。

| ID | 未確認事項 | 需確認的內容 | 影響模組 |
|---|---|---|---|
| O01 | 四種終止／續接 token | `C` 連至外層 continuation、`0` 不續接是已提供的背景；`©`、`◉` 及所有上下文的 precise rules、是否/何時為 final state | Builder |
| O02 | `ref A` | 定義、作用域、循環參照、inline/reference/submachine 的區別、正式顯示 | Parser/Builder/Renderer |
| O03 | `entry/exit/do` | `i` 或複雜 `expr` 如何繫結到 state、顯示哪部分、執行語意不屬本組 | Builder/Labels |
| O04 | `defer` / `invariant` / `raise` | `e`、`cond`、name 格式及作用域、顯示方式與語意映射 | Parser/Builder/Renderer |
| O05 | 命名作用域 | `([attribs]:expr)` 在何種上下文為 state、composite、region；region 名稱的 PA 對應 | Parser/Builder |
| O06 | 正交 region label | 第一個 region 無前置虛線、垂直 divider、多名稱與 separator ownership 的定位 | Layout/Renderer |
| O07 | Interaction definitions | 正式輸入格式、interaction ID、trigger/guard/effect、call/return/operation/participants 的 SMD 顯示映射，缺資料與無欄位差別 | Input/Builder/Labels |
| O08 | `alt` guarded chain | `[cond, cond]` 的意義、n-way 條件及 else 形式；明確 pseudo 與 inferred state 的映射 | Parser/Builder |
| O09 | `par`、`>>` | 區域建立、completion、continuation、巢狀並行，何時產生或省略 control node | Builder |
| O10 | Pseudostate connectivity | `pseudo(join)` 如何建立多個入邊、entry/exit 的 boundary ownership、history 的預設轉移、各 pseudo 的合法圖結構 | Builder/Layout |
| O11 | `seq` 與 `loop` | 是否納入 SMD 子集、`min/max/cond` 詞法、弱循序與循環呈現；不要引入完整 SD 語意 | Parser/Builder |
| O12 | Lexer 缺少的子文法 | `i`、`e`、`cond`、`A`、`string`、跳脫字元、`SDattrib` 等完整正式定義 | Lexer/Parser |
| O13 | 跨組分工 | Parser / Builder 是否已由其他組提供、交付版本及 adapter 責任 | Architecture |
| O14 | Layout 接口 | 座標系、尺寸量測、bounds、routing、clipping、label anchor、第一 region divider、缺 geometry 診斷 | Layout/Renderer |
| O15 | 正式 UML 規範 | 採用版本及 submachine、state invariant、named pseudostate、region name 的正確 notation；教師命名要求優先釐清 | Renderer |
| O16 | AI Programming | groupctl 完整正式規格、指令參數、事件格式、分支規則與批准流程 | Collaboration |
| O17 | 團隊與技術 | 組員人數、工作分配、技術版本、最終交付方式 | Planning |
| O18 | 附件補齊 | 原論文及先前貼上的 Markdown 未能重新讀取；補齊後審查語意與相關規格 | All |

## 決策紀錄範本（建議）

每個已核定決策應記錄：OPEN ID、日期、決策者／來源、確認的規則、受影響的需求與介面、有效範例、必要測試及仍未解決的問題。不可由 AI 單方面將 OPEN 標成已確認。

## 已有規則與建議的區別

已確認：瀏覽器端靜態 SMD、白底黑色專業圖形、特殊狀態／正交／替代／邊標籤、只顯示明確給定的名稱、具名 region 標籤置於對應虛線、無布局最佳化與編輯要求。建議：SVG、TypeScript、Vite、測試工具、七模組、文件與目錄命名、角色 A–F、任務 ID 及介面欄位。這些建議不是教師逐項核准的硬性規格。

## 未取得的來源

- `paper2515-V71-draft(1).pdf`：本次嘗試重新讀取未成功，故不能引用其精確語意來補齊缺漏。
- `Pasted markdown(3).md`：本次嘗試重新讀取未成功，故不能保證包含其獨有規格。
- 「AI Programming」完整歷史對話與正式 groupctl 規格：未能取得；可見 `prompt2paste.txt` 僅提供協作概念及指令名稱。應由學生／老師提供正式文件後補充，不可自行創造協議。

若補齊來源後與本規劃衝突，應列出差異、按權威順序更新版本，不默默修改教師要求。

---

<!-- Source file: START_PROMPT.md -->

# 給下一個 AI Coding Agent 的啟動提示詞

你是 Pretty State Machine Diagrams 的技術教師與 AI Coding Agent。請先完整閱讀本規格包 README.md、AGENTS.md、docs/01–07，將它們視為同一個專案的規劃，而非互不相關的文件。若只有單一整合 Markdown，就閱讀所有章節。

先用繁體中文（保留英文技術術語）向我說明：
1. 這個產品要解決的問題、輸入與輸出，以及正式必做與非目標。
2. 解析、AST、階層式 SMD Model、Layout Data、SVG 渲染的差別，以及為何不應先扁平化 ITG。
3. 具名／未命名 state、region label、pseudostate、transition label 的要求。
4. Human + AI Pairs 如何透過共用資料契約、Git/GitHub、個人分支及正式協作流程合成一個成果。
5. 尚待核定的 OPEN 項目、影響與依賴，提出分階段計畫及測試策略。

請嚴格遵守規格層級 MUST / SHOULD / MAY / OPEN / OUT。不得將建議當正式要求，不得擅自更改文法與 UML 語意，不得把不完整的 AI Programming 資料當成完整 groupctl 協議。不自行杜撰名稱、guard、trigger、effect、座標或語意。教師要求為優先。

目前僅限規劃與需求確認，**不要開始寫產品程式、建立專案、安裝套件、修改 GitHub 或執行 Git 協作操作**。只有我明確授權開始某個任務後，才協助實作該任務。每次說明已確認內容、未確認事項、依賴、預期交付及可驗收的結果。


## Result
Feature-freeze source at c9e3fe6083765bf2325a06a5903c53e02779c1ba. On this exact source commit, node --test tests/core.test.mjs passed 44/44 and node tests/browser.mjs passed Chrome cases 01–23 including export and round-trip. The initiating human reported all ten requested manual visual acceptance steps passed.

## Canonical Commit
c9e3fe6083765bf2325a06a5903c53e02779c1ba

## Important Changes
- C-P01-4f93db2971: Implement initial UML SVG renderer and limited PA preview (P01)
- C-P01-a157ade70c: Extend SMD rendering and PA syntax inspection v0.2 (P01)
- C-P01-48b60daeb2: Extend hierarchical PA preview and UML rendering v0.3 (P01)
- C-P02-2c2551f25e: Fix v0.3 review defects and harden renderer, syntax, hierarchical PA, and audit (v0.3.1) (P02)
- C-P02-938d3736d9: Align SVG path validation in renderer to accept lowercase relative moveto m (v0.3.2) (P02)
- C-B122045017-6d96f03b88: Improve UML region label spacing and external layout verification (B122045017)
- C-P01-5756e1ea2f: Fix v0.3 review defects in renderer, parser, hierarchical mapping, and audit (P01)
- C-B122045017-867423e52b: Measure SVG labels and diagnose transition endpoints with reproducible Chrome checks (B122045017)
- C-P01-806b982126: Ensure SVG marker IDs are unique per render (P01)
- C-B122045017-71015d3c83: Consolidate all seven examples into a dropdown selector (B122045017)

## Validation
Automated checks passed. Evidence: E-20261202T141337Z-P01-69b45ea348.
- ["node", "--test", "tests/core.test.mjs"]
- Review E-20261127T070821Z-P02-107f3c60b4: accept_with_changes — Solid v0.2 prototype baseline: all 16 automated tests pass in isolated worktree (E-20261127T070700Z-P02-a60acbbc57), MUST/OPEN boundaries are respected (no invented PA semantics, unnamed states stay blank, XSS escaping works, cyclic ownership rejected). Accept with changes for collaboration mergeability, unified AST contract, minor parser/renderer defects, README sync, and pending local HTTP browser verification.
- Review E-20261127T071515Z-P02-83c951a7c2: accept_with_changes — Strong v0.3 prototype advancement: all 34 automated tests pass in isolated worktree (E-20261127T071413Z-P02-20aa56b42c). Resolves several v0.2 review items (updated README/docs/acceptance.md, fixed guarded-alt operator check, added opaque white SVG background rect, array label check, strict SVG path validation, and opt-in hierarchical PA-to-SMD compiler preserving MUST/OPEN boundaries). Accept with changes for remaining minor defects, edge cases, compressed single-line formatting, and pending local HTTP browser visual check.
- Review E-20261127T073901Z-P01-cea8d743c9: accept_with_changes — Core changes are coherent and exact-commit tests pass (40/40), but renderer rejects valid SVG paths beginning with lowercase relative moveto: validatePath accepts m while render's preliminary regex only accepts M. Please align the gate with SVG path syntax; formal PA semantics/layout remain open and HTTP browser visual verification is pending.
- Review E-20261127T084737Z-P01-f716a9ad40: accept_with_changes — The exact change resolves the reviewed audit, Unicode label sizing, empty internal transition, parallel name/attribute, and opaque condition parsing defects; its exact-commit suite passes 41/41. One marker ID collision remains for two identical diagrams rendered in the same document. The user reports browser visuals have been confirmed; no detailed checklist or screenshot was provided.
- Review E-20261202T130105Z-P01-6f8913b362: accept_with_changes — The inspected commit still has the duplicate marker ID issue; follow-up C-P01-806b982126 changes auto-generated IDs to be unique per render and adds a same-diagram collision assertion. This response records the follow-up resolution, not a claim that the inspected commit was defect-free. No tests or browser checks were rerun for this response.
- Review E-20261202T130331Z-P01-8c03ed2ac8: accept — The exact change removes the renderer precheck that rejected lowercase relative moveto m, while validatePath accepts both M and m and still validates path structure. The added regression test covers rendering lowercase m and rejecting an invalid path start. Existing integration history records semantic_review pass and tests pass (41 passed); tests were not rerun for this review.
- Review E-20261202T131209Z-P01-628291acf4: accept — Inspected the exact transition geometry, renderer/UI wiring, browser harness and fixtures. No defect found. Ran node tests/browser.mjs in an isolated worktree at the inspected commit: browser cases 01–23 passed, export/round-trip checks passed, and no uncaught browser exceptions or HTTP asset failures were reported. The worktree and generated evidence directory were removed after the run. Core tests were not run in this review; formal PA semantics remain open.
- Review E-20261202T133057Z-P01-67fb6e40ba: accept — The UI replaces seven example buttons with one labelled select, dispatches through an explicit loader map, and resets the picker so the same example can be loaded again. The browser test now selects examples through the UI. Exact-commit core tests passed 43/43 and Chrome browser cases 01–23 plus export/round-trip and HTTP/exception checks passed. No defect found.
- Review E-20261202T134045Z-P01-ecc834935b: accept — Reviewed exact marker-ID change and surrounding renderer: generated marker IDs are unique across renders, while caller-supplied IDs preserve deterministic SVG output. Exact proposal commit passes 44/44 core tests.
- Human evidence: Human self-report, verbatim: ‘均通過’ (response to the ten-step manual visual acceptance checklist in this conversation). This records the user's reported result only; browser/OS version, timestamp, and screenshots were not provided and are not asserted.

## Known Limitations
PA operational semantics O01–O15 and some UML notation remain unapproved by the professor; only explicit opt-in provisional preview rules are implemented.
Automatic layout and full path/collision validation are incomplete; complex diagrams need supplied layout and visual review.
Manual evidence is the user's self-report ‘均通過’; no browser/OS version or screenshots were supplied. No professor approval is claimed.

## Unincorporated Changes

## Contributors
- B122045017
- P01
- P02
