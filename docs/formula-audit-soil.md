# 土壤力學與大地工程公式卡逐張複核

順序依 0.17.14 卡片。基礎與擋土的法規條件採 112 年發布、113 年施行的條文。土壤物理量採 SI，單位重 kN/m³、應力 kPa。

- **基礎規範** [內政部 112 年《建築物基礎構造設計規範》全文](https://www.nlma.gov.tw/uploads/files/53651dae74223e6599e20838bb8c4f2a.pdf)
- **FHWA 土壤** [Soils and Foundations, Vol. I](https://www.fhwa.dot.gov/engineering/geotech/pubs/nhi06088.pdf)
- **FHWA 調查** [Geotechnical Site Characterization](https://www.fhwa.dot.gov/engineering/geotech/pubs/nhi16072.pdf)
- **FHWA 淺基礎** [Geotechnical Engineering Circular 6](https://www.fhwa.dot.gov/engineering/geotech/pubs/010943.pdf)
- **FHWA 基樁** [Driven Pile Foundations](https://www.fhwa.dot.gov/engineering/geotech/pubs/gec12/nhi16009_v1.pdf)
- **USCS** [USDA National Engineering Handbook，631.0304 與圖 3-17](https://directives.nrcs.usda.gov/sites/default/files2/1720462073/Chapter%203%20-%20Engineering%20Classification%20of%20Earth%20Materials.pdf)
- **USACE 土壤與基礎** [EM 1110-1-1905](https://publibrary.sec.usace.army.mil/api/download?filename=EM+1110-1-1905_Geotechincal+Design+of+Shallow+Foundations+on+Soils_2025+07+22+-+Final.pdf&id=54658636-77d2-48df-f26b-5295a01899a7&preview=true)

| 卡序 | 卡名簡稱 | 核對結果與依據 |
| --- | --- | --- |
| 1 | 三相圖 | 以 V_s=1、V_w=Se、W_s=G_sγ_w 直接代定義，補無因次代入方式及單位重。 |
| 2 | 相對密度 | 由 γ_d=G_sγ_w/(1+e) 代入 D_r 化簡核對，極鬆極密依 USACE 分類表。 |
| 3 | 阿太堡與 USCS | USDA 圖 3-17，細土在通過率達 50% 即納入，補 CL-ML、LL=50 與有機土。 |
| 4 | 零空氣孔隙 | γ_d=γ/(1+w)，S=1 時 e=wG_s，核對理論上限及可等號。 |
| 5 | 達西 | 達西定律 Q=kAi 與連續方程 Q=v_s·nA。修正口訣 k·i，補有效孔隙率及 m³/s。 |
| 6 | 有效應力與毛細 | 靜水平衡 du/dh=−γ_w，飽和有效應力 σ′=σ−u。毛細高度屬經驗估算，C 的量綱為長度平方。 |
| 7 | 流網與砂湧 | 曲線方格每流道 kΔH/N_d，得每單位寬 m²/s。臨界 i_c 由滲流力 iγ_w=γ′ 求得，與基礎規範 §8.8.3 解說一致。 |
| 8 | 點力與 2:1 | FHWA 淺基礎應力分布。核對 3/(2π) 與 −5/2，補線彈性半空間與矩形平均壓力的各自條件。 |
| 9 | 正常壓密 | 以 ΔH/H=Δe/(1+e₀)、e–log₁₀σ′ 的斜率導出，補應力增量取值及單位。 |
| 10 | 超壓密 | 壓密曲線在 σ′_c 分段，以 C_s、C_c 各乘該段壓力比的對數。補未跨越的分支。 |
| 11 | 時間因數 | Terzaghi 一維解 T_v=C_vt/H_dr²；均勻初孔壓下 U=0.5 與 0.9 對應 0.197、0.848，短時間近似補約等號。 |
| 12 | 次壓密 | 依主壓密終了厚度 H_p 與孔隙比 e_p 換算 Δe，補對數底與起始時點一致。 |
| 13 | 莫耳–庫倫 | 莫耳圓切於斜率 tanφ′ 的破壞線，驗主應力比、截距與角度。補破壞面之參考面。 |
| 14 | 三軸試驗 | FHWA 土壤剪力強度與試驗。UU 的 φ_u=0 加飽和條件，CU 量孔壓，CD 超額孔壓約零。 |
| 15 | 朗金土壓 | 以主應力關係反解 σ′_h,a，令其為零得裂縫深度。補無超載、光滑直立牆與水壓分開。 |
| 16 | M–O | 基礎規範 §7.3，分開靜力、動增量及總推力；作用點依假設與方法，移除固定 0.6H 記法。 |
| 17 | 擋土牆穩定 | 基礎規範 §§7.4.1–7.4.5。依條文補長期／地震與最高水位安全係數，B/6 是滿接觸計算條件。 |
| 18 | 淺基礎與偏心 | FHWA 淺基礎第 5 章及基礎規範第 4 章。偏心取絕對值，水下第三項取 γ_sat−γ_w，刪固定折半。 |
| 19 | 群樁及負摩擦 | 基礎規範 §§5.3.1、5.3.4 與 FHWA 基樁。區分地盤整塊破壞、群樁效率和樁身拖曳荷重。 |
| 20 | 上舉與無限坡 | 基礎規範式 (8.8-5) 採覆土各層總重除底面水壓。飽和無凝聚無限坡平行滲流由浮土有效應力除飽和土下滑分力導出。 |
| 21 | e 與 n | 以 V=V_s+V_v 化簡，補零孔隙時相等。 |
| 22 | 三種單位重 | 將 S=0、1 代入三相式，γ′=γ_sat−γ_w，補 SI 單位。 |
| 23 | 級配 | USDA 圖 3-17，查 D 比值及 GW、SW 界線，補細料 <5% 的單符號適用條件。 |
| 24 | 定水頭與變水頭 | 達西 Q=kAi·t，變水頭 −a dh/dt=kAh/L，積分得 ln(h₁/h₂)，以 ln10≈2.303 換底。 |
| 25 | 層狀滲透 | 以平行同梯度、垂直流量連續推得加權算術和調和平均，補適用假設。 |
| 26 | C_c 與 LL | FHWA 調查與 USACE。0.009(LL−10) 限低至中敏感正常壓密黏土初估，重塑式因來源有 −7／−10 版本，移除單一值。 |
| 27 | C_v 時間法 | FHWA [GEC 5 §5.4.2.6](https://highways.fhwa.dot.gov/sites/fhwa.dot.gov/files/FHWA-IF-02-034.pdf#page=158)，驗 Casagrande 的 T₅₀、Taylor 的 T₉₀ 及 1.15 橫距。修正卡名。 |
| 28 | PVD | [FHWA Ground Modification Methods，第 2 章](https://www.fhwa.dot.gov/engineering/geotech/pubs/nhi16027.pdf)，Carrillo 的未壓密率乘積，說明獨立解及同一時點條件。 |
| 29 | Skempton A、B | [Skempton (1954)](https://trid.trb.org/View/123790)，核對應力增量式及飽和近似，移除 A 的通用固定範圍。 |
| 30 | 靜止土壓 | 基礎規範 §7.3 與 Jaky、Mayne–Kulhawy 近似，去掉超壓密時固定係數大小順序。 |
| 31 | Terzaghi 形狀 | USACE 淺基礎 Terzaghi 形狀係數。對 γBN_γ 的係數已含 1/2，條形 0.5、方形 0.4、圓形 0.3。 |
| 32 | 不排水承載 | 水平條形 Prandtl 解 N_c=2+π、N_q=1、N_γ=0。分開淨值及上覆壓力，補形狀深度修正。 |
| 33 | 立即沉陷 | FHWA 淺基礎沉陷章，彈性半空間尺度 qB/E 乘泊松比及影響因子，依基礎剛性與求值位置選係數。 |
| 34 | 黏土 α 樁 | [FHWA α、β 法](https://www.fhwa.dot.gov/publications/research/infrastructure/geotechnical/04107/chapt3.cfm)，補端承 9 與 α 的選用條件及 s_u、面積的量綱。 |
| 35 | 砂土 β 樁 | 同 FHWA α、β 法。f_s=Kσ′_v tanδ，臨界深度封頂屬個別方法，去掉普遍 15D～20D 的宣稱。 |
| 36 | 液化 | 基礎規範圖解 10.3-2、[耐震規範 §11.2](https://www.nlma.gov.tw/uploads/files/040e5f9b6b72d27a8fef6c52c6175e1a.pdf#page=2)，核對 0.65、總應力／有效應力次序及方法相符的 CRR。 |
| 37 | 開挖底隆起 | 用基礎規範式 (8.8-2) 與 1.20 門檻，依圖搜尋最小圓弧安全係數。 |
| 38 | 不排水圓弧穩定 | 圓心矩平衡，等值 c_u 沿弧抗力乘 R，除以自重乘水平力臂，補假設與每米寬。 |
| 39 | SPT | FHWA 調查與基礎規範圖解 10.3-2，列各修正因子，1.7 的上限限 NCEER 示例，ER 代百分數數值。 |
| 40 | 地盤改良 | 基礎規範第 9 章與 FHWA Ground Modification Methods，區分排水、固化、擠密機制與適用土。 |
