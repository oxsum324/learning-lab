// Usage: node scripts/report-focus.mjs
import {writeFileSync} from 'node:fs';
import {TOPICS} from '../site/topics.js';
import {fullPapers} from '../site/studio/past-papers.js';
import {classifications,orderedTopics,topicStats,years} from '../site/studio/exam-statistics.js';
import {focusCases,studyAdvice} from '../site/studio/focus-bank.js';
import {auditFocus} from './recalc-focus.mjs';

const base='https://oxsum324.github.io/learning-lab/studio/?sandbox=1&release=0.51.0&topic=';
const details=[['科目','年度','題號','配分','題名','主要考點','其他直接考點','考選部原卷']];
const audit=auditFocus();
const doc=[
 '# 105～115 年五科考頻與趨勢複合特訓',
 '',
 '以 [考選部試題清冊](https://wwwq.moex.gov.tw/exam/wFrmExamQandASearch.aspx?e=115180&y=2026)及各年度原卷為準，五科共 55 卷、222 道大題。題名與考點為本站整理。可下載 [逐題分類及原卷連結](exam-topics-v051.tsv) 或 [新題逐欄驗算](recalculation-v051.tsv)。',
 '',
 '## 統計方法',
 '',
 '同題涉及多個直接作答要求時，保留主考點與其他直接考點。同一類在同一年不論幾題只記一年。題數依大題計，跨類不可相加，未按配分加權。課程標示的是章別歷年出現年數，不代表單一公式逐年被考。0 年代表本次分類未標記該考點。',
 '',
 '以 105～112 年的 8 年為基準，比較 113～115 年的 3 年。百分比按各段有出題的年度數計算。近三年樣本少，一年即可改變約 33 個百分點，僅用於安排複習。高頻核心以 11 年至少出現 7 年為門檻。以章別分組重算全部年度，與舊版手填數字的差異包含分類改變。',
 '',
 '## 練習安排',
 '',
 '每科挑選五個能跨步驟驗算的題型，涵蓋 115 年四題及早期對照題。自編特訓先依近三年出現年數、再依十一年出現年數排序。每題 25 分，分三小題。30 天每五天輪練一遍，每輪更換數據或邊界，共六輪。路線頁可直接進入當日加練。原五組題與作答紀錄保留，加練與特訓只保留本頁試算。自編題為非官方參考解，並非整體工程設計檢核。',
 ''
];
for(const [topic,annual] of Object.entries(fullPapers)){
 const name=TOPICS[topic].name;
 const groups=topicStats[topic];
 for(const y of years)for(const q of annual[y]){
  const [main,...rest]=classifications[topic].years[y].split(' ')[q.no-1].split('+');
  details.push([name,y,q.no,q.points,q.title,groups[main].name,rest.map(k=>groups[k].name).join('、'),q.source]);
 }
 const url=base+topic;
 doc.push('## '+name,'',`[考頻與課次](${url}&view=route&radar=1)　[趨勢複合特訓](${url}&view=trends&set=focus)`,
  '',studyAdvice(topic),'','| 考點 | 題數 | 有出題年數 | 前八年 | 近三年 | 115 年題號 |','|---|---:|---:|---:|---:|---|');
 const ratio=(n,d)=>`${n}/${d}（${Math.round(100*n/d)}%）`;
 for(const g of orderedTopics(topic)){
  const last=g.refs.filter(([y])=>y===115).map(([,no])=>no).join('、')||'—';
  doc.push(`| ${g.name} | ${g.refs.length} | ${g.freq}/11 | ${ratio(g.prior,8)} | ${ratio(g.recent,3)} | ${last} |`);
 }
 doc.push('','| 自編題 | 參照年度及題號 | 加練課次 |','|---|---|---|');
 for(const q of focusCases(topic)){
  doc.push(`| ${q.title} | ${q.exams.map(([y,n])=>y+' 年第 '+n+' 題').join('、')} | ${q.relatedDays.join('、')} |`);
 }
 doc.push('');
}
doc.push('## 驗算與範圍','',
 `新增 ${audit.cards} 題、${audit.fields} 個答案欄。驗算程式另從題面擷取數據，依獨立列式、平衡或矩陣求解與評分器逐欄比對，並核對每小題詳解末行。${audit.matrices} 個矩陣或向量檢查列寬及缺項。表內絕對差以未格式化的評分值計算。`,
 '',
 '執行 node scripts/report-focus.mjs 重建本頁及兩份表。另執行 node scripts/recalculate.mjs output/recheck.tsv 產生含原課程、變題和舊特訓的總表。115 年原題的 81 個數值欄由 tests/past-115.test.js 另行核對。',
 '',
 '工程參照包括[混凝土結構設計規範](https://www.nlma.gov.tw/filesys/file/EMMA/c1130219-1.pdf)、[鋼結構極限設計法受壓章](https://www.nlma.gov.tw/uploads/files/331f2d66b85238f067b8d9aeab7cf5da.pdf)及[軸彎互制章](https://www.nlma.gov.tw/uploads/files/97e49551d11ff5b79d9ce63441c645e3.pdf)。採用簡化條件的題目以該題假設為界。');
writeFileSync('docs/exam-trends-v051.md',doc.join('\n')+'\n');
writeFileSync('docs/exam-topics-v051.tsv','\ufeff'+details.map(row=>row.join('\t')).join('\n')+'\n');
writeFileSync('docs/recalculation-v051.tsv','\ufeff'+audit.ledger);
