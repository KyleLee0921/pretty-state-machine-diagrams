# Model + Layout 交換介面

適用本機版本。JSON 範例見 [comprehensive-layout.json](comprehensive-layout.json)，可直接貼入 UI 的 SMD Model + Layout JSON 模式。Renderer 入口為 `render(model, layout, options?)`，回傳 `{svg, diagnostics}`。座標以 SVG user units 表示，所有圖層共用原點 (0,0)，x 向右、y 向下。資料中不使用父節點相對座標。

| 路徑 | 欄位、責任 |
|---|---|
| model.vertices[] | id、kind、可選 name、region、behaviors、internalTransitions、submachine、boundaryOwner。無 name 時留白。behaviors 是上游排好的顯示文字，internalTransitions 是 label 陣列。 |
| model.regions[] | id、parent（Composite ID）、可選 name。頂層節點可沒有 region。Orthogonal Composite 使用兩個以上 Region。 |
| model.transitions[] | id、source、target、可選 label。trigger、guard、effect 是原始顯示文字，guard 不加括號，effect 不加斜線。 |
| layout.width、layout.height | 正數。應包含筆畫、箭頭、所有標籤與預留 margin；可見範圍是 SVG viewBox。 |
| layout.vertices[id] | x、y、width、height。Composite 以此表示外框。Entry／Exit 符號中心應落在 boundaryOwner 外框上。命名的特殊符號可另給 nameAnchor 的 x、y。 |
| layout.regions[id] | x、y、width、height。區域內的普通與複合狀態框應落在區域內。以實際座標配置 header、行為區、padding 與區域間距。 |
| layout.regions[id].separator | x1、y1、x2、y2。具名區域加 gapStart、gapEnd（從第一端點沿線量起的距離）與 labelX、labelY。可選 labelBounds（全域 x、y、width、height）與非負 labelPadding（預設 6）。瀏覽器字型已知時，上游可提供量測的文字邊界。renderer 擴大斷線區，保留原座標和標籤錨點。 |
| layout.transitions[id] | path 為 SVG path data。可見標籤需 labelX、labelY。上游負責讓起終點貼合形狀邊界、保持箭頭切線正確、配置迴圈及避讓文字。 |
| options.markerId | 可選。多張圖嵌在同一頁時，可提供每張圖獨有的 marker ID。 |

頂點、區域、邊的 ID 必須全域唯一。Renderer 不改寫輸入 JSON。沒有外部座標時，階層 PA 的 compilePA 才使用 previewLayout；有外部座標時，將 layout 放入階層 PA metadata，或直接提交 Model + Layout JSON。上游可用正式模型輸出取代 buildPreviewModel，再沿用 renderer。文字未提供量測邊界時以字元寬度估算，各平台字型需個別驗證。首區分隔方式與部分 UML 表示仍待核定。

Chrome 畫面會在外部未提供 labelBounds 時量測 SVG 標籤，將量測值用於分隔線留白。Model JSON 仍保存輸入的 Layout，SVG 匯出使用與當前畫面相同的留白。純 Node renderer 仍可使用既有估算。瀏覽器也會對實際文字超出 viewBox 的轉移標籤顯示診斷。

瀏覽器會使用 SVG 路徑的實際起終點檢查狀態外框，容許 2 個 SVG 單位的誤差。支援圓角矩形、圓形、Choice 菱形及 Fork／Join 長條。Terminate 的 X 使用開放線段，先保留由上游提供接點。診斷會指出轉移 ID、端點方向與節點 ID。路徑與 Model JSON 保留原值。
