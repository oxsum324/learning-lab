# v0.32.0　從梁斷面與箍筋配置驗算單向剪力

[試做 D06](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&day=6&view=practice&release=0.32.0)　[試做 D18](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&day=18&view=practice&release=0.32.0)　[試做 D22](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&day=22&view=practice&release=0.32.0)　[逐欄驗算明細](./recalculation-v032.tsv)

## 怎麼練

- D06 先完成「課題完整練習」，再選「改條件」。箍筋間距加倍後，檢查 Vc 的選式能否沿用。D18 練習分開比較強度與間距。D22 用四肢箍筋，先辨認每組的有效肢數。
- 原版 D06 與工作室三課的梁題分欄核對 Av、Vc、Vs、φVn。工作室另有剪力餘裕與臨界截面載重換算。反算改由指定餘裕推回 Vu，保留全部配筋資料。試算第一步可用 cm²，正式欄位 Av 用 mm²，力用 tf。
- 午間比較變更前後的設計強度，晚間重算 φVn。晨間兩種卡片分別練習尺寸效應與沿梁長間距。公式可自行展開。舊稿沿用原題目與評分。

## 一般梁的選式與單位

採 112 年版《建築物混凝土結構設計規範》重力制。限常重非預力矩形梁，無軸力、扭力或耐震例外，假設垂直箍筋已錨定。以下長度均用 cm，應力用 kgf/cm²。代入面積由 mm² 除以 100，力由 kgf 除以 1000 得 tf。

1. 由受壓緣量至受拉主筋形心得 d。單排梁底受拉時，d＝h−淨保護層−箍筋直徑−主筋半徑。箍筋直徑只扣受拉側一次。依[標稱尺度表](https://www.hccc.gov.tw/Utility/DisplayFile?id=15445#page=15)查得每肢面積 Ab，每組 Av＝有效肢數×Ab。
2. 依[表 9.6.3.4](https://www.nlma.gov.tw/uploads/files/34f8103d5ef2b7f82dde347c52758207.pdf#page=129)核算 Av,min＝max(0.2√f′c, 3.5) bw s/fyt。是否須設最小剪力筋另按[第 9.6.3.1 節與例外](https://www.nlma.gov.tw/uploads/files/34f8103d5ef2b7f82dde347c52758207.pdf#page=128)判斷。
3. [表 22.5.5.1](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=378)允許達最小量時選 (a) 或 (b)。本題統一採 (a)，Vc＝0.53√f′c bw d。低於最小量須採 (c)，先求 ρw＝As/(bw d)、λs＝min(1,√[2/(1＋0.04d)])，再求 Vc＝2.12λs ρw^(1/3)√f′c bw d，並核對[混凝土剪力上限](https://www.nlma.gov.tw/uploads/files/34f8103d5ef2b7f82dde347c52758207.pdf#page=379)。
4. [式 22.5.8.5.3](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=384)以斜裂縫水平投影 d 估算等效組數 d/s，故 Vs＝Av fyt d/s。一般剪力按[表 21.2.1](https://www.nlma.gov.tw/uploads/files/34f8103d5ef2b7f82dde347c52758207.pdf#page=365)取 φ，合計後折減一次。φVn＝0.75(Vc＋Vs)。
5. [第 22.5.1 節](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=375)另限斷面需求。依[表 9.7.6.2.2](https://www.nlma.gov.tw/uploads/files/34f8103d5ef2b7f82dde347c52758207.pdf#page=138)，本題以實配 Vs 與 1.06√f′c bw d 比較，超過時沿長間距不得大於 min(d/4,30 cm)，否則不得大於 min(d/2,60 cm)。強度試算不代表沿寬配置、錨定或完整構件設計均合格。

## 自行作答後核對

| 案例 | Av（mm²） | Vc（tf） | Vs（tf） | φVn（tf） | 判斷 |
| --- | ---: | ---: | ---: | ---: | --- |
| 原版 D06 | 142.66 | 13.24356 | 19.88332 | 24.84516 | 需求 22 tf，與舊題指定混凝土貢獻的條件不同 |
| 工作室 D06 原況 | 142.66 | 18.54316 | 12.98925 | 23.64930 | s＝15 cm，已達最小量 |
| 工作室 D06 改條件 | 142.66 | 13.92977 | 6.49463 | 15.31830 | s＝30 cm，Av,min≈1.53704 cm²，須改用 (c)。強度與間距均不符 |
| 工作室 D18 原況 | 253.40 | 16.59403 | 37.93094 | 40.89373 | 強度大於需求 29 tf，但 s＝15 cm 大於 d/4＝13.365 cm |
| 工作室 D22 原況 | 285.32 | 20.39789 | 39.13059 | 44.64637 | 四肢 D10，Av 已含四肢 |

## 端區與驗算範圍

兩題耐震梁由載重、地震剪力與軸壓自行判斷 [§18.3.5.2](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=280) 的兩個條件，並分開檢核 [§21.2.4](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=370)。這兩案 Vc 均依端區條件判為零，此步於詳解核對，Av、Vs 與 φVn 各有數值欄。暖身第 2 題由實配強度反求載重，模擬第 3 題由原配間距 85 mm 試算後重選間距。

`tests/rc-shear.test.js` 直接讀取題面，另以 mm 制重算 15 組工作室與 24 組變題的四項數值，檢查最小量分界及可否照抄。五科整批包含 750 題、1,200 組變題、55 組特訓。明細共 16,580 筆答案及中間值，另驗 11,219 個數值算式及 670 組矩陣。數量含同題不同步驟，僅驗算題設模型。

執行 `node scripts/recalculate.mjs output/recheck.tsv` 可重建明細，`npm test` 可重跑完整測試。
