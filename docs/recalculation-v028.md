# v0.28.0 混凝土強度與五科逐欄驗算

[五科驗算明細（UTF-8 TSV）](./recalculation-v028.tsv)　[試做 D07 矩形梁](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&day=7&view=practice&release=0.28.0)

## 題設與查表

新出題直接採下列公稱強度。等值矩形壓力塊的應力為 0.85f′c，深度為 a＝β₁c。混凝土強度提高時，深度比 β₁ 會改變，應力係數仍為 0.85。兩者分別用於力平衡及應變相容。

| f′c（kgf/cm²） | β₁ | 0.85f′c（kgf/cm²） | D02 分級變式 | 30 天課程例題 |
|---:|---:|---:|---:|---|
| 210 | 0.85 | 178.5 | 12 | [D04 短柱](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&day=4&view=practice&release=0.28.0) |
| 280 | 0.85 | 238 | 12 | [D03 T 梁](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&day=3&view=practice&release=0.28.0) |
| 350 | 0.80 | 297.5 | 12 | [D17 短柱](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&day=17&view=practice&release=0.28.0) |
| 420 | 0.75 | 357 | 12 | [D07 矩形梁](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&day=7&view=practice&release=0.28.0) |

依內政部《建築物混凝土結構設計規範》[表 22.2.2.4.3](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=373)，在 kgf/cm² 欄，175 至 280 取 0.85。超過 280 時按 0.85−0.05(f′c−280)/70 遞減，最低為 0.65。表中短柱題按題給平均壓應力計算同心軸力，無須由 β₁ 反求中性軸。

### D07 課題完整練習

矩形梁受純彎。b＝320 mm、d＝500 mm、As＝2,100 mm²、fy＝5,600 kgf/cm²、Es＝2,040,000 kgf/cm²，混凝土極限壓應變取 0.003。先假設鋼筋降伏，隨後依平截面假設驗證。

1. 面積除以 100 換成 cm²，拉力 T＝(2,100/100)×5,600＝117,600 kgf。
2. 軸力平衡給出 C＝T。壓力 C＝357×320a/100，故 a＝102.9412 mm。
3. 由 f′c＝420 得 β₁＝0.85−0.05×(420−280)/70＝0.75，故 c＝a/β₁＝137.2549 mm。
4. 拉筋應變 εs＝0.003(500−c)/c＝0.007929，高於 fy/Es＝0.002745，降伏假設成立。
5. 壓力合力位於 a/2，故 Mn＝117,600×(500−a/2)/10⁶＝52.7471 tf·m。kgf 與 mm 各換算一次，題目求名義值，未乘 φ。中間計算保留原精度。

改條件題將有效寬度加倍。測試另核對 Mn 與 a 的兩個數值作答區間互不重疊。

## 其他複習題

- 早晨卡按[第 19 章](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=334)的常重混凝土條件，以 Ec＝12000√f′c、fr＝2√f′c 計算。預力梁開裂彎矩先計底緣預壓，再加破裂模數並乘底緣斷面模數。
- 非預力梁箍筋按[表 9.7.6.2.2](https://www.nlma.gov.tw/filesys/file/EMMA/c1130219-1.pdf#page=138)比較 Vs＝40 tf 與 1.06√420×30d/1000 tf。d＝48、56、64、72 cm 時，沿梁長最大間距依序為 12、14、32、36 cm，涵蓋分界兩側。
- D21、D27 預力題的 fallow 是指定容許壓應力，基準值 150 kgf/cm²，有效預力 100 tf。變更條件時再按題意調整。這兩題只檢查線彈性斷面的應力界限。
- D02 保留 v1 至 v3 原作答。v4 額外保存題設的 kgf/cm² 強度，用原單位查表，再以等值 SI 量核對斷面力學。不可將舊題的 28 MPa 直接當作 280 kgf/cm²。

## 驗算與重跑

五科合計 750 題課程、1,200 組變題、55 題趨勢特訓、早午晚複習、暖身與短題等，共核對 15,802 個欄位，另檢查 9,179 個數值算式與 670 組矩陣。欄位含同題不同步驟，詳見明細。相較前版，增加 24 組分級題及 2 個預力題可獨立作答的欄位。

D02 對每組參數以獨立對照表查 β₁，以 cm、kgf 計算受壓深度、應變與彎矩，並對照顯示精度、選項及評分。梁柱、T 梁、每日卡與矩陣沿用[前版驗算方法及限制](./recalculation-v027.md)。僅核對題設模型與可計算內容，實際工程仍須另核對適用規範與設計條件。

執行 `node scripts/recalculate.mjs output/recheck.tsv` 可重建明細，執行 `npm test` 可重跑測試。
