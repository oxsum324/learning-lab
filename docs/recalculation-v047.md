# v0.47.0　結構工程技師歷屆試題與考試詳解

[114 年五科演練](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past&release=0.47.0)　[108 年三跨梁](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=settlement&release=0.47.0)　[逐欄驗算表](recalculation-v047.tsv)

## 怎麼練

1. 從「歷屆試題與詳解」選科，按題號開考選部原卷。先核對圖、符號、規範及配分。114 年各科均為 120 分鐘、四大題、100 分。題卡建議時間按配分換算。
2. 先在紙上完成自由體圖、符號約定與推導。輸入關鍵值核對，保留未捨入中間值，最後填至少四位有效數字。相對容差 1%。申論題直接寫下答案。
3. 展開詳解再評分。核對前提、式子來源、矩陣各列、單位、極限狀態與結論。數值相符不表示完整得分。可用原題分值整數自評，修改作答會清掉該題分數。切換練習類型保留試算，換科或重新整理後清除，未寫入正式學習紀錄。
4. 需要更多題量再選自編模擬或工程選修。連續梁配筋、裁切、成本比較保留原入口，未新增多梁採購題。

## 原卷與詳解範圍

題卡以自己的文字整理原卷條件，另附重繪示意與自行推導的參考解。原題、圖面及作答限制請以考選部 PDF 為準。原卷配分沿用至大題或有明示的小題，解法、自評及補充假設均非官方評分標準。

| 考選部原卷 | 題序與核對重點 |
| --- | --- |
| [114 結構學](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=114180&c=003&s=0310&q=1) | 剛架側移、五條影響線、變剛度梁、空間折梁。影響線的支承力矩與內力矩須分清。 |
| [114 鋼筋混凝土設計與預力混凝土設計](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=114180&c=003&s=0307&q=1) | 基腳、耐震梁剪力筋、標稱扭矩、預力偏心。依原卷 25、30、25、20 分。 |
| [114 鋼結構設計](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=114180&c=003&s=0309&q=1) | 銲接梁、容許拉力、軋製梁、塑性機構。分開容許、標稱及設計強度。 |
| [114 結構動力分析與耐震設計](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=114180&c=003&s=0308&q=1) | 地震力、振態、比例阻尼與韌性。第一層分量正規化為 1，屋頂欄計總水平力。 |
| [114 土壤力學與基礎設計](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=114180&c=003&s=0311&q=1) | 壓密、CU 轉 CD、擋土牆抗滑、Newmark 影響圖。圖解值保留估讀性，數值欄以獨立積分值比對。 |
| [108 結構學第三題](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=108180&c=003&s=0316&q=1#page=2) | 依指定傾角變位法，分別處理沉陷增量與原載重。驗算用的梁元素法無法取代試卷指定解法。 |

105～114 年各科共 50 份原卷連結，逐科逐年比對清冊。其餘年度僅提供原卷。本站不代管原卷或第三方解答。

## 解法邊界

- RC 以原題指定土木 401-112 及題給鋼筋資料為準。另參照國土管理署公開規範的[基礎](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=180)、[耐震梁](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=279)、[剪力與扭力](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=390)及[預力使用性](https://www.nlma.gov.tw/uploads/files/011d9249cac7d6c5547786aa348e352a.pdf#page=440)核對方法。未將兩出版品視為逐條相同。
- 基腳全寬強度按均布覆土與自重相消的淨反力。耐震梁按兩側筋心對稱、雙筋應變相容。原卷未標總厚及梁總深，與[其他參考解法](https://news.get.com.tw/File/News/77326.pdf)採用的補充尺寸或單筋簡算法可能有差異。預力梁另列 U 類與鋼腱向下的假設。
- 鋼梁參照[鋼構造受彎構材條文](https://www.nlma.gov.tw/uploads/files/a82acdd7ebb8a190d073398d15468bc2.pdf#page=1)，銲接板參照[容許應力設計接合條文](https://www.nlma.gov.tw/filesys/file/chinese/publication/law/law/803495-10.pdf#page=24)及[第二題解題對照](https://www.jumpvault.tw/%E7%B5%90%E6%A7%8B%E5%B7%A5%E7%A8%8B%E6%8A%80%E5%B8%AB/114180_0309/q2/)。第二題求全斷面容許拉力可發揮的寬度上限。無限增加板寬，承載力函數本身沒有有限極大值。
- 地震力先用原題總橫力式，再按[耐震設計規範豎向分配](https://www.nlma.gov.tw/uploads/files/47db603350c4f3482283a8fe3747effb.pdf#page=2)單獨處理頂層集中力。抗滑題採全底黏著，未指定界面折減時另給參數式。這些假設只供試題演算。

## 重現與限制

- 執行 `node scripts/recalculate.mjs docs/recalculation-v047.tsv`。全站共 80,309 列，篩選「歷屆試題」可得本版 79 列。新增 19 道含數值題、2 道申論題。
- `scripts/audit-past.mjs` 獨立組裝梁元素矩陣、檢查平衡殘差、以二分法求中性軸及特徵根、以實際平面積分驗算應力增量。原有 767 組矩陣及 110,053 處算術檢查為原檢核器統計，未將本次手寫推導文字另計入該數。獨立驗算可核對題設條件下的數值，不能驗證官方採分或授予論述分數。
- `npm test`、`npm run build`、`npm run build:backend` 通過。Chromium 以 375 及 1280 px 測試五科閉卷畫面、正誤回饋、詳解、選題、自評、切換保留與既有模擬題。屬瀏覽器測試，未用實機。
