# 115 年結構工程技師考試練習

[考選部試題清冊](https://wwwq.moex.gov.tw/exam/wFrmExamQandASearch.aspx?e=115180&y=2026)的結構工程技師類科中，本次收錄學習工作室現有五科，未增設材料力學。每卷四題，每題 25 分。題卡內嵌原卷，可點圖放大及翻頁。以下「試做」使用沙盒，正式練習請由工作室「歷屆試題」進入。

| 平台科目 | 考選部 PDF | 試做 | 數值欄 | 題序與內容 |
|---|---|---|---:|---|
| 結構學 | [0310](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=115180&c=003&s=0310&q=1) | [試做](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=past115&release=0.50.0) | 26 | 彈簧聯梁、影響線、傾角變位法、三自由度勁度矩陣 |
| 鋼筋混凝土 | [0307](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=115180&c=003&s=0307&q=1) | [試做](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past115&release=0.50.0) | 16 | 中空梁、繫筋柱、梁柱接頭、預力梁 |
| 鋼結構 | [0309](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=115180&c=003&s=0309&q=1) | [試做](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&view=trends&set=past115&release=0.50.0) | 20 | 拉桿、兩軸柱挫屈、壓彎互制、挫屈束制斜撐 |
| 耐震設計及結構動力 | [0308](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=115180&c=003&s=0308&q=1) | [試做](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&view=trends&set=past115&release=0.50.0) | 5 | 地動傳遞率、雙質量振動、動力分析與設計譜、移動支承單擺 |
| 土壤力學及大地工程 | [0311](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=115180&c=003&s=0311&q=1) | [試做](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&view=trends&set=past115&release=0.50.0) | 14 | 飽和補水、壓密時間、有效應力、擋土牆抗滑 |

## 詳解的使用範圍

原卷由考選部公布。詳解、示意圖、口徑假設與核對數值均為本站編寫的非官方參考解。各題先自行列式，再展開詳解。數值符合只代表該欄通過比對，圖形、推導及申論依詳解自評。舊連結 `set=past` 保留 114 年整卷，115 年使用 `set=past115`。常考題型熱度統計的樣本仍為 105～114 年。

- 結構學第 1 題以向下撓度差計算彈簧壓縮量，原卷要求拉正壓負。第 3、4 題的轉角採順時針為正，與圖形求解器的轉角正向相反。
- 鋼筋混凝土第 1 題的拉控判定取最外層深度，取矩則用拉力合力位置。第 3 題依[混凝土結構設計規範第 18 章](https://www.nlma.gov.tw/filesys/file/EMMA/c1130219-1.pdf#page=288)分辨平行貫通梁的箍筋量減半、柱筋側向支撐與垂直於剪力方向的圍束條件。
- 鋼結構第 1、2 題按原圖尺寸忽略型鋼圓角。第 1 題採一般用途[載重組合](https://www.nlma.gov.tw/uploads/files/c75f99b48037077e10f4bac06e23c8e5.pdf#page=1)，按[有效淨面積](https://www.nlma.gov.tw/uploads/files/b351ab2a1d12a0d2d61a54488cada7f9.pdf#page=2)及[接合規定](https://www.nlma.gov.tw/uploads/files/6a36dd4ec3c2d38b8cfdddf5baee3d81.pdf#page=20)檢算。第 2、3 題參照[受壓章](https://www.nlma.gov.tw/uploads/files/331f2d66b85238f067b8d9aeab7cf5da.pdf#page=1)與[壓彎互制](https://www.nlma.gov.tw/uploads/files/97e49551d11ff5b79d9ce63441c645e3.pdf#page=1)。第 4 題採對稱樓梁與鉸接傳力，分開計算[人字撐頂點不平衡力](https://nvlpubs.nist.gov/nistpubs/gcr/2015/NIST.GCR.15-917-34.pdf#page=21)、各層柱力與含首層撐腳的基礎反力。
- 耐震設計及結構動力第 2 題依原圖取最右質量為第一自由度。第 3 題分別查[動力分析適用範圍](https://www.nlma.gov.tw/filesys/file/chinese/publication/law/law2/111061503.pdf#page=1)及[一般工址設計譜](https://www.nlma.gov.tw/uploads/files/26e22debb8e2339ac04e410f8fa49b44.pdf#page=7)。
- 土力第 3 題未指明原水位埋深，保留一般式，另以觀察點深度 2 m 示算。第 4 題分列基底完全採計黏著與忽略黏著的結果。

## 重現驗算

執行 `node --test tests/past-115.test.js tests/past-papers.test.js tests/exam-reader.test.js`。檢查年度、連結、題序、頁面雜湊、分數與 81 欄數值。數值測試以施力、材料、斷面與邊界條件重算，另以桿端內力、位移相容、整體平衡及振態正交交叉核對。推導或申論無唯一數值的題目由讀者自評。
