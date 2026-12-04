# 待確認的 PA 與交付規格

依 assignment.md 的 O01–O15。正式規則核定前，buildPreviewModel 只使用使用者明確指定的 preview profile。上游已提供有明確 ownership 和座標的模型可直接渲染。

| 需確認 | 具體輸入 | 候選圖形及差異 |
|---|---|---|
| O01、O09 終止與續接 | (i1 . C) >> (i2 . C)，以及 i1 . ©、i1 . ◉ | C 預覽連到下一個子表示式入口。需要核定根層、區域層正常完成時指向外層續接點、一般狀態或 Final 的條件，以及 ©／◉ 的各自映射。 |
| O02 ref 和 Submachine | ref A | 如果 A 是子機器參照，圖中需子機器符號及名稱。若是內嵌程序，圖中應保留內嵌的狀態與邊。需要定義分類、解析和循環規則。 |
| O05、O06、O09 命名及並行 | (["A"]: i1 . C) par (["B"]: i2 . C) | A、B 可能是 region name 或區域中的 state name，會改變文字錨點。需要核定第一區虛線及並行完成後的外層轉移。 |
| O10 拓樸型偽狀態 | pseudo(fork: i1 . C, i2 . C)，pseudo(join)，pseudo(entryP)，pseudo(exitP) | 需指定 fork/join 的所有入出邊及 ownership。Entry/Exit 的圓可以定位在 composite/submachine 邊上，但 PA 文本如何指定對應外框與連線仍未明。 |
| O03、O04、O07、O08、O11、O12 行為與詞法 | entry(i1: i2 . C)，([defer[timeout], invariant[x>0]]: i2 . C)，(i1 . C) alt [x>0, x<=0] (i2 . C) | 需要核定行為綁定狀態、invariant 顯示、條件與分支對應、interaction／event／condition 詞法，以及 seq／loop 的 SMD 範圍。 |
| O13–O15 跨組和正式 UML 記法 | 綜合外部 JSON 的 submachine、invariant、有名稱的偽狀態 | 請上游確認 ID、ownership、座標、文字量測、留白責任和目標 UML/SysML 版本。現有子機器與 invariant 表示仍屬暫定。 |
