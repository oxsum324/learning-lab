# v0.48.0　105～113 年結構工程技師逐題詳解

[進入 113 年鋼筋混凝土](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past113&release=0.48.0)　[逐欄驗算表](recalculation-v048.tsv)　[114 年整卷說明](recalculation-v047.md)

## 作答順序

從「歷屆試題與詳解」切換科目與年度。先開原卷看圖表、指定方法、配分與規範版本，再寫受力圖及推導。題卡重述條件，原卷有附圖或資料表的題目需搭配 PDF 閱讀。作答約定中的模型、補充量及正負號只供本解使用。

先填關鍵值，再展開非官方參考解。在矩陣題中可依序對照自由度、係數來源、邊界條件及回代。14 組聯立方程另附逐列消去過程。圖讀、材料假設或採用的軸向限制不同時，請以列式和推論自評。每題配分遵照大題，建議作答分鐘按分數乘 1.2。最後以整數給分，修改答案會撤銷該題分數。切換年度會保留本頁輸入，重新整理或換科即清除。

| 科目 | 試卷 | 題數 | 有數值欄 | 純書面自評 | 核對欄 | 詳解段落 |
|---|---:|---:|---:|---:|---:|---:|
| 結構學 | 9 | 36 | 34 | 2 | 132 | 112 |
| 鋼筋混凝土設計與預力混凝土設計 | 9 | 36 | 35 | 1 | 132 | 125 |
| 鋼結構設計 | 9 | 37 | 24 | 13 | 91 | 121 |
| 結構動力分析與耐震設計 | 9 | 37 | 31 | 6 | 117 | 116 |
| 土壤力學與基礎設計 | 9 | 36 | 30 | 6 | 133 | 116 |
| 合計 | 45 | 182 | 154 | 28 | 605 | 590 |

## 可追溯的驗算

- [驗算程式](../scripts/audit-archive.mjs)依科目、年度、題號排列，採原卷條件與題卡所列假設。以平衡、相容、剛度組裝、數值積分、求根、正規化及單位換算核對數字。查表限制值按表核對。108 年結構學第 3 題沿用[既有驗算](../scripts/audit-past.mjs)，只計一次。
- 執行 `node scripts/recalculate.mjs docs/recalculation-v048.tsv` 可重建全站 80,910 欄。篩選類型「歷屆試題」共 680 欄，扣除 114 年的 75 欄即本次九年範圍。數值驗算採未捨入量，程式以約百萬分之一相對誤差檢查新欄。練習輸入則允許 1% 誤差，零值容差為 10⁻⁸。自評不納入數值通過率。
- [試卷測試](../tests/archive.test.js)核對題序、起始頁、配分、來源、資料完整性及增廣矩陣回代殘差。另以算式檢查程式核對本文可直接解析的 317 個算術等式。符號推導、圖形、規範適用性與申論依題逐項說明，程式未自動判定這些內容的正確性。
- 以 110 年動力第 2 題為例，正文用半正弦受載與卸載兩段解析解，核對程式用脈衝積分並搜尋峰值。第 4 題的 39.36 mm 另採理想彈塑性模型，時間步長由 0.0005 s 減半，峰值由 39.36093 變為 39.36164 mm。題目未提供完整歷時及降伏後本構，該值只作條件算例。

## 比對原卷時應先辨明的條件

- 105 年鋼構第 3 題的殘餘應力圖按面積計算有不平衡，非彈性段另示自平衡假設。第 5 題的產品限制請對照[中鋼產品資料](https://www.csc.com.tw/csc/pd/doc/spec_2025.pdf)及適用厚度。
- 105 年動力第 3 題三對振態正交條件互斥。兩式求 α、β 後，第三式殘量為 2750 kg。參見[當年民間解題資料](https://news.get.com.tw/File/News/32627.pdf#page=6)。108 年動力第 1 題球質量文圖不同，兩解並列，欄位按圖。
- 106 年 RC 第 2 題的 D19 與題列單支面積不同，分列兩種支數。第 4 題損失概估交叉參考[當年考試參考解末頁](https://news.get.com.tw/File/News/38734.pdf#page=8)與[預力混凝土設計表 8.2](https://walex.io/files/pdf/u/1567/8.%E7%AC%AC%E5%85%AB%E7%AB%A0%20%E9%A0%90%E5%8A%9B%E6%B7%B7%E5%87%9D%E5%9C%9F%E8%A8%AD%E8%A8%88.pdf#page=19)。總損失隨施拉與鋼材條件改變，後拉摩擦另計。
- 107 年結構學第 3 題先算雙索試解，再剔除受壓索重算。109 年結構學第 1 題及 112 年第 3 題保留支承反力的代數符號，並指出單向接觸時的差別。
- 110 年鋼構第 3 題依卷首要求檢核公式，在側扭分界以連續性驗證修正。111 年土力第 4 題依淨土壓差式採被動係數 Kp。不同出題年的條文不混用。
- 耐震條件可對讀[解題資料中的耐震梁細節](https://news1.get.com.tw/Html/News/65844.pdf#page=5)、[隔震系統](https://www.nlma.gov.tw/uploads/files/a6dca7d73b02bfbf1a4bdc876ff6eb6d.pdf#page=5)、[被動消能系統](https://www.nlma.gov.tw/filesys/file/EMMA/c1130301-7.pdf#page=1)與[靜力分析](https://www.nlma.gov.tw/filesys/file/EMMA/c1130301-2.pdf#page=15)。地工條件另可查[深基礎](https://www.lawcompass.tw/codes/foundation-1120620/ch05.html)及[開挖工程](https://www.lawcompass.tw/codes/foundation-1120620/ch08.html)。補充資料供檢查假設，以考年指定版本為作答依據。

## 逐卷索引

年度連到考選部原卷，題名後括號標示核對欄數。「自評」代表以申論、符號推導或圖形對照。所有題目都應核對完整作答過程。

### 結構學

| 考選部 | 演練 | 題號、考點與核對欄 |
|---|---|---|
| [105](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=105170&c=003&s=0318&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=past105&release=0.48.0) | 1．三鉸點傳力與側移剛架彎矩圖（4）　2．剛架滾支承反力影響線（4）　3．已知端矩反推節點位移（2）　4．彈簧連梁與超靜定桁架的零桿（2） |
| [106](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=106180&c=003&s=0318&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=past106&release=0.48.0) | 1．等截面三角桁架內力與頂點側移（6）　2．內鉸兩端固定梁的最小功法（3）　3．雙鉸腳側移剛架的傾角變位法（6）　4．三種剪力牆平面配置的傳力（自評） |
| [107](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=107180&c=003&s=0316&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=past107&release=0.48.0) | 1．構架與剪力牆的高度互制（自評）　2．折線剛架直接勁度法（3）　3．只受拉纜索的最小功法（4）　4．對稱斜撐橋跨的位移影響線（3） |
| [108](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=108180&c=003&s=0316&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=past108&release=0.48.0) | 1．張桿降伏與壓桿喪失承載力（3）　2．范倫迪爾桁架中點反曲近似（5）　3．三跨連續梁的等量支承沉陷（4）　4．半剛接頭與鉸端的勁度組裝（4） |
| [109](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=109180&c=003&s=0320&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=past109&release=0.48.0) | 1．固定端與側向滾支的折梁（3）　2．上下橫梁受對稱載重（4）　3．含內鉸與變剛度梁的反力影響線（3）　4．剛架與剪力牆並聯（7） |
| [110](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=110180&c=003&s=0310&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=past110&release=0.48.0) | 1．內鉸梁與豎向彈簧（5）　2．四支承剛架側移（4）　3．兩端鉸支桁架的力影響線（3）　4．剛性樓板偏心扭轉分配（8） |
| [111](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=111180&c=003&s=0310&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=past111&release=0.48.0) | 1．從彎矩圖反推彈簧座沉陷（3）　2．上下鉸支的階梯剛架（3）　3．多支承桁架的五條影響線（4）　4．柱跨越兩層的剛梁構架（6） |
| [112](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=112190&c=003&s=0310&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=past112&release=0.48.0) | 1．沉陷與水平力抵消伸臂端位移（2）　2．交叉斜桿桁架的多餘力（2）　3．逆向載重下的梁柱端矩與支承反力（10）　4．偏心斜撐短連梁的變形放大（3） |
| [113](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=113190&c=003&s=0310&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-analysis&view=trends&set=past113&release=0.48.0) | 1．由雙向位移極值反求最小勁度（2）　2．桁架製造誤差與溫差反算（2）　3．由柱梁彎矩比判定跨度（1）　4．彈塑性門架逐段側推（4） |

### 鋼筋混凝土設計與預力混凝土設計

| 考選部 | 演練 | 題號、考點與核對欄 |
|---|---|---|
| [105](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=105170&c=003&s=0313&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past105&release=0.48.0) | 1．雙端固定梁上下通長筋（5）　2．梁端塑鉸區箍筋（5）　3．無側移雙曲率柱放大（3）　4．施預力時彈性縮短（4） |
| [106](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=106180&c=003&s=0313&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past106&release=0.48.0) | 1．擴柱分層應變相容（6）　2．擴柱新舊界面剪力（2）　3．方基腳彎剪與沖切（7）　4．先拉、後拉與時間損失（自評） |
| [107](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=107180&c=003&s=0313&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past107&release=0.48.0) | 1．四肢箍剪扭分配（3）　2．角柱接頭剪力（3）　3．深 T 梁負矩裂縫（3）　4．有握裹預力梁裂矩與極限（3） |
| [108](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=108180&c=003&s=0313&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past108&release=0.48.0) | 1．過渡區單筋梁反設計（4）　2．指定設計軸力反求柱矩（2）　3．橫膈版雙向抗剪加筋（4）　4．雙端施拉與先後彈縮（4） |
| [109](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=109180&c=003&s=0317&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past109&release=0.48.0) | 1．T 梁壓力塊跨出翼板（2）　2．倒 T 梁支承面剪力（3）　3．無梁版內柱沖切補強（4）　4．兩跨同位鋼腱與初期應力（5） |
| [110](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=110180&c=003&s=0307&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past110&release=0.48.0) | 1．跨中 T 梁與端剪（4）　2．已知中性軸反求柱偏心（3）　3．四樁承台最大偏心（3）　4．預鑄梁與場鑄版分階段應力（3） |
| [111](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=111180&c=003&s=0307&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past111&release=0.48.0) | 1．高強度雙層筋雙筋梁（4）　2．材料組合與整數支數（5）　3．PCI 梁腹剪與垂直地震（3）　4．柱塑鉸曲率與位移韌性（5） |
| [112](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=112190&c=003&s=0307&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past112&release=0.48.0) | 1．單筋梁曲率延展比（3）　2．雙排拉筋 T 梁壓筋應力（3）　3．懸臂偏心載重免計扭力（4）　4．無握裹單向版極限矩（3） |
| [113](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=113190&c=003&s=0307&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=reinforced-concrete&view=trends&set=past113&release=0.48.0) | 1．T 梁不同強度鋼筋上限（4）　2．懸臂梁壓筋貢獻與均載（7）　3．柱最外排筋應變為零（2）　4．固定滾支梁壓力線與同位鋼腱（4） |

### 鋼結構設計

| 考選部 | 演練 | 題號、考點與核對欄 |
|---|---|---|
| [105](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=105170&c=003&s=0314&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&view=trends&set=past105&release=0.48.0) | 1．ASD 受壓板件寬厚比（自評）　2．填角銲回銲（自評）　3．殘餘應力與強軸柱曲線（2）　4．側向扭轉挫屈（自評）　5．SN 鋼降伏比與缺口韌性（2） |
| [106](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=106180&c=003&s=0314&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&view=trends&set=past106&release=0.48.0) | 1．跨海橋全斷面銲接選材（自評）　2．摩阻型高強度螺栓（自評）　3．ASD 柱容許應力反查（3）　4．偏心托架三邊銲群（2） |
| [107](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=107180&c=003&s=0314&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&view=trends&set=past107&release=0.48.0) | 1．細縫鋼板與降伏比（2）　2．雙向有效長度箱柱（5）　3．梁柱翼腹板銲道 ASD（3）　4．鋼構塗裝排除部位（自評） |
| [108](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=108180&c=003&s=0314&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&view=trends&set=past108&release=0.48.0) | 1．鋼構防蝕工法（自評）　2．完全合成梁正彎矩（2）　3．偏心柱分段軸彎互制（5）　4．蓋板梁斷續雙面銲（4） |
| [109](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=109180&c=003&s=0318&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&view=trends&set=past109&release=0.48.0) | 1．補強與削弱式梁柱接頭（自評）　2．非對稱梁塑性機構（5）　3．雙軸梁柱反求弱向工作矩（6）　4．四鈑續接腹板螺栓與厚度（3） |
| [110](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=110180&c=003&s=0308&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&view=trends&set=past110&release=0.48.0) | 1．填角銲缺陷辨識（自評）　2．疊接板塊狀剪力路徑（2）　3．耐震梁斷面選擇及塑性容量（7）　4．摩阻型螺栓與銲接共載（自評） |
| [111](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=111180&c=003&s=0308&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&view=trends&set=past111&release=0.48.0) | 1．箱柱雙向彎剪壓（4）　2．銷接拉板可用強度（4）　3．韌性抗彎架重要銲接（自評）　4．強柱弱梁失效機率（2） |
| [112](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=112190&c=003&s=0309&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&view=trends&set=past112&release=0.48.0) | 1．可側移構架有效長度圖（5）　2．柱曲線彈塑分界（4）　3．非對稱 I 梁首降伏及全塑性（5）　4．銲接接合的破壞形式（自評） |
| [113](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=113190&c=003&s=0309&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=steel-structures&view=trends&set=past113&release=0.48.0) | 1．分段殘餘應力柱曲線（4）　2．十字板開槽圓管拉桿（4）　3．外伸梁強弱軸彎曲（6）　4．箱柱梁接頭銲接風險（自評） |

### 結構動力分析與耐震設計

| 考選部 | 演練 | 題號、考點與核對欄 |
|---|---|---|
| [105](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=105170&c=003&s=0315&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&view=trends&set=past105&release=0.48.0) | 1．兩層剪力屋架的三角脈衝（3）　2．兩支均質剛梁以彈簧耦合（2）　3．由振態正交反推樓層質量（2）　4．三層屋架的反應譜與 SRSS（9）　5．摩擦單擺的回復勁度（自評） |
| [106](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=106180&c=003&s=0315&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&view=trends&set=past106&release=0.48.0) | 1．自由振動三週後的振幅（1）　2．含無質量轉角的門架運動方程（3）　3．局部剛牆形成的短柱分剪（4）　4．橋柱的假設振態與共振（2） |
| [107](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=107180&c=003&s=0315&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&view=trends&set=past107&release=0.48.0) | 1．斜置黏性阻尼器與譜位移（3）　2．Newmark 三軸譜與橋梁設計譜（2）　3．軟層與質量不規則的動力分析（自評）　4．由目標位移與加速度反設摩擦單擺（5） |
| [108](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=108180&c=003&s=0315&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&view=trends&set=past108&release=0.48.0) | 1．均質剛梁與懸掛球的雙重質量條件（3）　2．兩層剪力屋架的初位移反應（4）　3．等位移法則反求降伏剪力（4）　4．校舍短柱的破壞與改善（自評） |
| [109](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=109180&c=003&s=0319&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&view=trends&set=past109&release=0.48.0) | 1．動力放大與被動傳導比（2）　2．三振態質量門檻與屋頂反應（3）　3．五層結構的 SRSS 與 CQC（4）　4．三個地震水準與控制橫力（自評） |
| [110](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=110180&c=003&s=0309&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&view=trends&set=past110&release=0.48.0) | 1．雙彈簧台車受支承位移（2）　2．由穩態量測反算阻尼及半正弦脈衝（4）　3．拉住一樓再放開的頂層剪力（3）　4．週期不確定時的共振位移與韌性（3） |
| [111](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=111180&c=003&s=0309&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&view=trends&set=past111&release=0.48.0) | 1．L 形剛架靜態凝縮與強迫振動（6）　2．耐震梁的寬度、搭接與圍束（自評）　3．動力分析適用條件與屋頂位移（3）　4．三層建築側推的五種分配（3） |
| [112](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=112190&c=003&s=0308&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&view=trends&set=past112&release=0.48.0) | 1．簡支梁的連續系統模態解（2）　2．兩層剪力屋的模態質量與 Rayleigh 阻尼（9）　3．隔震設計與迴圈等效性質（2）　4．三類滯迴消能器的十二組阻尼（12） |
| [113](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=113190&c=003&s=0308&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=structural-dynamics&view=trends&set=past113&release=0.48.0) | 1．三層剪力屋的兩種振態正規化（6）　2．吊橋橋面波動與斷面風洞方程（3）　3．三水準地震力公式中的折減（自評）　4．橋規 Rayleigh 週期與簡支梁精確週期（3） |

### 土壤力學與基礎設計

| 考選部 | 演練 | 題號、考點與核對欄 |
|---|---|---|
| [105](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=105170&c=003&s=0317&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&view=trends&set=past105&release=0.48.0) | 1．再壓密、沉陷與分層孔壓（6）　2．挖方、夯實方與加水量（5）　3．加勁土牆外部穩定（6）　4．斜背牆庫侖與地震土壓（8） |
| [106](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=106180&c=003&s=0317&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&view=trends&set=past106&release=0.48.0) | 1．夯實規格選擇表（自評）　2．CBR 反取施工密度（3）　3．砂地平板試驗雙控制（4）　4．基坑管湧、上舉與隆起（4） |
| [107](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=107180&c=003&s=0317&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&view=trends&set=past107&release=0.48.0) | 1．從實測壓密反推四年沉陷（5）　2．正常壓密 CU 三軸試驗（5）　3．截水牆流網與壩底揚壓（6）　4．斜坡填土懸臂牆（5） |
| [108](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=108180&c=003&s=0317&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&view=trends&set=past108&release=0.48.0) | 1．土壤指標、破壞與樁群（自評）　2．預壓工期與雙面排水（4）　3．相對密度與相對夯實度（3）　4．有張力裂縫的庫侖土楔（自評） |
| [109](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=109180&c=003&s=0321&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&view=trends&set=past109&release=0.48.0) | 1．毛細帶三條應力線（6）　2．懸臂板樁土壓力矩與砂湧（5）　3．相對密度與飽和度複核（2）　4．飽和黏土上條形淺基礎（3） |
| [110](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=110180&c=003&s=0311&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&view=trends&set=past110&release=0.48.0) | 1．湧泉水頭與上向滲流（4）　2．雙排水分月沉陷與目標工期（6）　3．砂黏互層預鑄樁承壓與抗拔（5）　4．普通切片法含水位（3） |
| [111](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=111180&c=003&s=0311&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&view=trends&set=past111&release=0.48.0) | 1．夯實曲線與能量（6）　2．加勁土牆內部穩定（自評）　3．三層串聯水頭（3）　4．板樁貫入四次方程（6） |
| [112](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=112190&c=003&s=0311&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&view=trends&set=past112&release=0.48.0) | 1．稠度、粒徑、密實與壓縮（自評）　2．雨前雨後平面滑動（3）　3．打入預鑄樁與臨界深度（2）　4．極軟黏土深開挖災變研判（自評） |
| [113](https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=113190&c=003&s=0311&q=1) | [整卷](https://oxsum324.github.io/learning-lab/studio/?sandbox=1&topic=soil-foundations&view=trends&set=past113&release=0.48.0) | 1．排水三軸與摩爾圓切點（4）　2．無限砂坡浸水與自由水面坡降（2）　3．降水與跨越預壓密（5）　4．黏土與飽和砂設計樁長（4） |
