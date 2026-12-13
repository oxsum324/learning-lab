// Immutable v0.18.0 questions and keys, only for existing exam-cm-v2 drafts and records.
const previous={
  "5": {
    "problem": "依下列條件作答；公式及係數採題設模型。\n\n---\n\n本日核對短題（先完成，再填下方欄位）\n\nD05-A｜塊狀剪裂兩破壞路徑\n\n條件：路徑 A：Agv=18、Ant=4、Anv=15、Agt=4.5 cm²；路徑 B：Agv=15、Ant=5.5、Anv=12、Agt=6 cm²；Fy=2.5 tf/cm²、Fu=4.1 tf/cm²、φ=0.75。採題設 Rn=min(0.6FyAgv+FuAnt, 0.6FuAnv+FyAgt)。題目：求各路徑設計強度，並判斷控制路徑。\n\n原卷單位：應力與 E 用 tf/cm²，力用 tf，彎矩用 tf·m；斷面性質（A、I、S、Z、r）與構材長度用 cm 系，型鋼標稱尺寸沿原卷以 mm 標示。",
    "fields": [
      {
        "id": "st_c05_path_a_strength",
        "label": "A 路徑塊狀剪裂設計強度",
        "value": 32.55,
        "unit": "tf"
      },
      {
        "id": "st_c05_path_b_strength",
        "label": "B 路徑塊狀剪裂設計強度",
        "value": 33.39,
        "unit": "tf"
      }
    ]
  },
  "6": {
    "problem": "依下列條件作答；公式及係數採題設模型。\n\n---\n\n本日核對短題（先完成，再填下方欄位）\n\nD06-A｜雙軸壓桿屈曲\n\n條件：A=60 cm²、KL=360 cm、rx=5.5 cm、ry=3.5 cm、Fy=2.5 tf/cm²、E=2040 tf/cm²、φc=0.90。採題設 λc=(KL/r)/π×sqrt(Fy/E) 與 Fcr=0.658^(λc²)Fy。題目：分別求 x、y 軸 KL/r 及設計壓力強度，並判斷控制軸。\n\n原卷單位：應力與 E 用 tf/cm²，力用 tf，彎矩用 tf·m；斷面性質（A、I、S、Z、r）與構材長度用 cm 系，型鋼標稱尺寸沿原卷以 mm 標示。",
    "fields": [
      {
        "id": "st_c06_slenderness_x",
        "label": "x 軸細長比 KL/rx",
        "value": 65.45455,
        "unit": "—"
      },
      {
        "id": "st_c06_slenderness_y",
        "label": "y 軸細長比 KL/ry",
        "value": 102.8571,
        "unit": "—"
      },
      {
        "id": "st_c06_strength_x",
        "label": "x 軸壓力設計強度",
        "value": 108.0525,
        "unit": "tf"
      },
      {
        "id": "st_c06_strength_y",
        "label": "y 軸壓力設計強度",
        "value": 77.90164,
        "unit": "tf"
      }
    ]
  },
  "7": {
    "problem": "依下列條件作答；公式及係數採題設模型。\n\n---\n\n本日核對短題（先完成，再填下方欄位）\n\nD07-A｜壓桿細長比變化\nA=60 cm²、KL=360 cm、ry=3 cm、Fy=2.5 tf/cm²、E=2040 tf/cm²、φc=0.90。採題設 λc=(KL/ry)/π×sqrt(Fy/E)、Fcr=0.658^(λc²)Fy、φPn=φc AFcr。求 y 軸 KL/ry 與設計壓力強度；另說明其相對於 ry=3.5 cm、其他條件相同的柱，強度如何變化。本題未給外載，不能判定安全餘度。\n\nD07-B｜拉力破壞模式快判\n\n條件：Ag=18 cm²、An=14.5 cm²、U=0.85、Fy=2.5 tf/cm²、Fu=4.1 tf/cm²、φy=0.90、φu=0.75。題目：求降伏及斷裂設計強度，並判斷控制破壞模式。\n\n原卷單位：應力與 E 用 tf/cm²，力用 tf，彎矩用 tf·m；斷面性質（A、I、S、Z、r）與構材長度用 cm 系，型鋼標稱尺寸沿原卷以 mm 標示。",
    "fields": [
      {
        "id": "st_w07a_slenderness_y",
        "label": "y 軸細長比 KL/ry",
        "value": 120,
        "unit": "—"
      },
      {
        "id": "st_w07a_strength_y",
        "label": "y 軸壓力設計強度",
        "value": 63.87308,
        "unit": "tf"
      },
      {
        "id": "st_w07b_yield_strength",
        "label": "毛斷面降伏設計強度",
        "value": 40.5,
        "unit": "tf"
      },
      {
        "id": "st_w07b_fracture_strength",
        "label": "淨斷面斷裂設計強度",
        "value": 37.89937,
        "unit": "tf"
      }
    ]
  },
  "14": {
    "problem": "依下列條件作答；公式及係數採題設模型。\n\n---\n\n本日核對短題（先完成，再填下方欄位）\n\nD14-A｜梁側扭屈曲簡化插值\n\n條件：Lb=5 m、Lp=3 m、Lr=9 m、Mp=20 tf·m、Mr=10 tf·m、φb=0.90；Lp<Lb<Lr 時採題設線性插值 Mn=Mp-(Mp-Mr)(Lb-Lp)/(Lr-Lp)。題目：求 Mn、φbMn，並判斷不支撐長度所在區間與是否可直接採 Mp。\n\nD14-B｜梁柱軸力與彎矩互制\n\n條件：題設設計壓力強度 70 tf、設計彎矩強度 16 tf·m，需求 Pu=35 tf、Mu=6 tf·m；採題設互制比 Pu/φPn+Mu/φMn。題目：求軸力比、彎矩比與互制比；判斷結論寫入評分要點。\n\n原卷單位：應力與 E 用 tf/cm²，力用 tf，彎矩用 tf·m；斷面性質（A、I、S、Z、r）與構材長度用 cm 系，型鋼標稱尺寸沿原卷以 mm 標示。",
    "fields": [
      {
        "id": "st_c07_mn",
        "label": "梁名義彎矩強度 Mn",
        "value": 16.66667,
        "unit": "tf·m"
      },
      {
        "id": "st_c07_design_strength",
        "label": "梁設計彎矩強度 φbMn",
        "value": 15,
        "unit": "tf·m"
      },
      {
        "id": "st_w23b_axial_ratio",
        "label": "梁柱軸力比",
        "value": 0.5,
        "unit": "—"
      },
      {
        "id": "st_w23b_moment_ratio",
        "label": "梁柱彎矩比",
        "value": 0.375,
        "unit": "—"
      },
      {
        "id": "st_w23b_interaction",
        "label": "梁柱題設互制比",
        "value": 0.875,
        "unit": "—"
      }
    ]
  }
};
export function previousSteelDay(day){return previous[day.day]?{...day,...structuredClone(previous[day.day])}:day;}
export function previousSteelCourse(_,course){
 return {...course,version:'steel-structures-2026-11-v5',days:course.days.map(previousSteelDay)};
}
