# v0.33.0　矩形梁扭力與五科練習驗算

[第 8 天抗扭設計](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&day=8&view=practice&release=0.33.0)　[第 26 天控制鋼筋判定](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&day=26&view=practice&release=0.33.0)　[五科驗算明細](recalculation-v033.tsv)

## 練習方式

先畫出梁外框、箍筋中心線與六支縱筋，再填 At、Aoh、Ao、ph、Tn、φTn。題目另外提供抗扭縱筋配置，讓兩個可能控制強度的機制都能獨立計算。做完再展開「複習相關公式」和詳解，對照哪一步改變了控制機制。

- 第 8、26 天各五題及八組變題，另有原版 D14-A、四張晨間卡、午間條件比較、晚間試算。反算題指定扭矩餘裕求 Tu。延伸題另給力臂，以同一設計強度反推偏心設計力。
- 原版 D14-B 穿孔剪力延用原欄位。v7 舊稿按原題四欄評分，v8 新題共八欄。已保存的工作室作答保留題目及答案快照。
- 這些是自編練習。限常重、實心、無軸力的非預力矩形梁，平衡扭力、無耐震例外。忽略彎角圓弧。僅評估題設抗扭強度及橫向筋沿梁長間距，未完成剪扭交互、最小配筋、錨定與其他構造檢核。計算值不可直接用作現場承載力。

## D08 完整練習驗算

梁 340 × 600 mm，四面保護層 40 mm 量至箍筋外緣。封閉 D10 間距 150 mm，專供抗扭的縱筋為 6-D16，四角及兩長邊中點各一支。f′c＝280 kgf/cm²，縱橫筋降伏強度均為 4200 kgf/cm²，Tu＝2.7 tf·m。計算過程保留原精度。

1. 用外輪廓判斷能否忽略扭力。依 112 年版《建築物混凝土結構設計規範》[表 22.7.4.1(a)](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=397)與[表 21.2.1](https://www.nlma.gov.tw/filesys/file/EMMA/a1120815.pdf#page=365)，Acp＝2040 cm²、pcp＝188 cm。φTth＝0.75×0.265×√280×2040²/188/10⁵＝0.73619 tf·m，小於需求。這個門檻不加進 Tn。
2. 由[竹節鋼筋標稱尺寸表](https://www.hccc.gov.tw/Utility/DisplayFile?id=15445#page=15)查 D10 直徑 9.53 mm。每一壁的剪流由單肢承擔，At＝0.7133 cm²。有效抗扭縱筋 Al＝6×1.986＝11.916 cm²。
3. 單側至箍筋中心線為 40＋9.53/2＝44.765 mm。兩側都扣，得 bo＝25.047 cm、ho＝51.047 cm。Aoh＝1278.574209 cm²，ph＝152.188 cm。依[第 22.7.6.1.1 節](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=400)，Ao＝0.85Aoh＝1086.788078 cm²。周長仍沿箍筋中心線計。
4. 封閉剪流對梁軸的合扭矩 T＝2Ao q。依[第 22.7.6.1 節](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=399)及[第 22.7.6.1.2 節](https://www.nlma.gov.tw/filesys/file/EMMA/a1120815.pdf#page=401)，兩式採同一 θ＝45°。以 cm、kgf 計，1 tf·m＝10⁵ kgf·cm。
   - 橫筋按間距提供拉力。Tn,t＝2Ao At fyt cotθ/s，代入 s＝15 cm 得 4.341153 tf·m。
   - 縱筋拉力沿周界分攤。Tn,l＝2Ao Al fy tanθ/ph，代入 ph＝152.188 cm 得 7.147830 tf·m。
   - 同一剪流須同時滿足兩式。橫筋先達上限，Tn＝4.341153 tf·m。φTn＝3.255865 tf·m，餘裕為正 0.555865 tf·m。
5. 依[第 9.7.6.3.3 節](https://www.nlma.gov.tw/filesys/file/EMMA/a1120815.pdf#page=138)，間距上限為 min(ph/8, 30 cm)＝19.0235 cm。原配置 15 cm 未超過此上限，判錯題的 21 cm 則超限。

### 保護層和箍筋間距各會改變什麼

| 題組 | 變動 | 橫筋式 tf·m | 縱筋式 tf·m | 控制 | φTn tf·m |
|---|---|---:|---:|---|---:|
| D08 原況 | 保護層 40 mm | 4.34115 | 7.14783 | 橫筋 | 3.25586 |
| D08 改條件 | 保護層 60 mm | 3.36203 | 6.18603 | 橫筋 | 2.52152 |
| D26 原況 | 封閉 D13 間距 120 mm | 10.61595 | 7.44533 | 縱筋 | 5.58400 |
| D26 參數變化 | 封閉 D13 間距 180 mm | 7.07730 | 7.44533 | 橫筋 | 5.30797 |

D08 保護層增加後，外輪廓不變，剪流面積與縱筋式分母均縮小，原需求 2.7 tf·m 轉為超過設計強度。D26 縱筋控制時，繼續縮小間距無法再提高 Tn。比較強度時兩案可直接對照，判斷餘裕時須另用各題的 Tu。

## 另外四科

| 課次 | 題設 | 新增計分步驟 | 後續驗算 |
|---|---|---|---|
| [結構學](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&day=9&view=practice&release=0.33.0) D09、11、13、14、28 | 矩形梁寬、直立梁深、E | I＝bh³/12，EI 由 N·mm² 除以 10⁹ 換成 kN·m² | 跨中撓度、平行梁共同變形或開裂折減 |
| [鋼結構](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&day=15&view=practice&release=0.33.0) D15、16 | 栓徑與題定可用剪應力 | 剪面通過光桿，直徑換 cm，單剪面 Rn＝Fv πd²/4 | 單雙剪與承壓上限分開比較 |
| [結構動力](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&day=1&view=practice&release=0.33.0) D01、02 | 樓層重量、重力加速度 | m＝W/g，得 kN·s²/m | 附加質量對圓頻率、週期與阻尼的影響 |
| [土壤與基礎](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&day=3&view=practice&release=0.33.0) D03、07 | 均勻填土厚度與單位重 | q＝γ填 H，得 kPa | 水位在原地面，填築超額孔壓消散後比較降壓前後有效應力 |

## 重算與範圍

以 `node scripts/recalculate.mjs docs/recalculation-v033.tsv` 重建明細。五科 17,024 筆評分或詳解數值，另查 12,381 個可解析算式與 670 項矩陣檢查。筆數包含同題的多個量、計算步驟及變題。

`tests/rc-torsion.test.js` 從題幹重新擷取尺寸、材料與配筋，另以 mm、kgf 驗算 26 組抗扭練習，檢查單肢誤算、面積混淆與漏乘折減係數能否被辨識。其他四科同樣從題幹重建 55 組主題及 88 組變題的新增欄位。自動驗算只涵蓋明示模型、數值及可解析算式，圖解與手寫推導仍需自行檢核。
