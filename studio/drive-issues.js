// Stable categories only. Never persist the upstream response, URL or account.
export const issues={
 offline:['裝置離線','連上網路後回到平台，等候自動重試。'],
 network:['無法連到雲端服務','檢查網路，回到平台後重試。'],
 timeout:['連線逾時','確認網路穩定後再試。'],
 auth:['登入已到期或授權已失效','在「備份與還原」重新連接 Google 並勾選保持登入。'],
 account:['帳戶不符或授權不足','確認使用原本的 Google 帳戶並允許存取應用程式檔案。'],
 permission:['Drive 拒絕存取','檢查檔案權限與應用程式授權，再重新同步。'],
 private:['無法確認資料夾或檔案僅限本人存取','將 Drive 的存取權改為「受限制」，移除其他共用對象後重試。'],
 quota:['Drive 儲存空間不足','確認 Google 帳戶可用空間，再重新同步。'],
 limited:['雲端請求次數受限','請稍候再試，避免連續按同步。'],
 missing:['找不到私人進度檔或資料夾','確認檔案未移入垃圾桶，再重新連接。'],
 large:['進度檔超過大小限制','先匯出完整 JSON 保留作答，再檢查進度檔大小。'],
 changed:['雲端版本已變更','先等另一台同步完畢，再按「立即同步特訓與加練」。'],
 invalid:['無法確認進度檔格式或來源','先匯出完整 JSON，檢查原始檔案，勿覆寫雲端紀錄。'],
 service:['雲端服務暫時無法完成請求','稍候回到平台重試，持續失敗請檢查服務狀態。'],
 settings:['無法讀取自動續期設定','確認網路後按「重新檢查設定」。'],
 unknown:['未收到明確的失敗原因','保留本機作答，確認網路與 Google 連線後再試。']
};
export const validReason=r=>typeof r==='string'&&Object.hasOwn(issues,r);
export function reasonFor(error,online=true){
 if(validReason(error?.reason))return error.reason;
 if(online===false)return 'offline';
 if(error?.name==='TimeoutError')return 'timeout';
 if(error?.status===401)return 'auth';
 if(error?.status===403)return 'account';
 if(error?.status===409)return 'private';
 if(error?.status===429)return 'limited';
 if(error?.status>=500)return 'service';
 return error instanceof TypeError?'network':'unknown';
}
export const advice=reason=>issues[validReason(reason)?reason:'unknown'].join('。');
export const deviceNames={phone:'手機',desktop:'電腦',tablet:'平板',unknown:'尚未辨識'};
export const activityName=type=>type==='auto'?'自動續期':'特訓與加練同步';
export const retention=30*86400000;
