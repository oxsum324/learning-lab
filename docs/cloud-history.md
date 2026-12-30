# 私人雲端歷史與跨裝置練習

## v0.59.6　Android 手機登入與關頁收件

在電腦「備份與還原」展開「用手機掃碼開啟登入頁」，或在 Android Chrome 一般分頁直接開啟[手機登入頁](https://oxsum324.github.io/learning-lab/studio/?view=backup&delivery=1&setup=phone)。QR Code 僅含這個公開網址。它不轉移登入、帳戶或推播訂閱。

1. 在私人手機按「連接 Google 並記住這台手機」，選擇與電腦相同的帳戶。僅連接本頁不會建立可續期的裝置。回到原分頁時，平台會重新讀取這個瀏覽器已保存的裝置登入，再向伺服器確認。其他分頁只傳遞狀態變更訊息。
2. 若授權視窗中斷，可按「取消等待並重試登入」，舊回呼會失效。畫面會區分 [Google 視窗未開啟或提前關閉](https://developers.google.com/identity/oauth2/web/reference/js-reference)、帳戶不符、私人資料夾驗證失敗和裝置儲存失敗。
3. 等「已記住這台裝置」出現，再按「開啟失敗推播」。若電腦已預約兩台關頁測試，手機顯示預定時間後立即關閉所有平台分頁。重新開頁後可在任一已登入裝置查看各自的收件狀態。測試使用模擬同步失敗通知，正式歷程不變。

若沒有手機登記紀錄，無法單憑電腦端的清單判定原因。推播權限、登入、訂閱及關頁收件須分開核對。

## v0.59.5　檢查系統通知與瀏覽器訂閱

當網站通知已允許、但推播註冊遭瀏覽器拒絕，請先查看 [Windows 的系統通知與應用程式設定](https://support.microsoft.com/en-gb/windows/experience/notifications-and-do-not-disturb-in-windows) 或 [Android 上的 Chrome 通知設定](https://support.google.com/chrome/answer/3220216?co=GENIE.Platform%3DAndroid&hl=zh-Hant)。網頁只能提供對應裝置的檢查路徑，無法讀取或變更系統總開關。伺服器保留登記但無法讀取本機訂閱時，不會標示已驗證收件。

## v0.59.4　釐清允許通知後仍未訂閱的原因

[推播檢查頁](https://oxsum324.github.io/learning-lab/studio/?topic=structural-analysis&view=backup&delivery=1)會顯示目前裝置、網站通知及登入進度。只勾選保持登入、短效登入、完成裝置登入是不同階段。手機請在一般瀏覽器開啟，確認「已記住這台裝置」再開啟失敗推播。電腦若查不到手機登入紀錄，無法代為確認手機權限。

已允許通知時，先準備公鑰及背景程式，再從點擊動作呼叫 [PushManager.subscribe](https://developer.mozilla.org/en-US/docs/Web/API/PushManager/subscribe)。準備階段不訂閱。若訂閱當下權限退回「詢問」或「封鎖」，畫面會顯示前後變化。若仍允許但瀏覽器拒絕訂閱、或伺服器尚未登記，會分別說明。顯示的錯誤類別不包含帳號、推播網址或金鑰。

關頁時已經送出的訂閱登記可用 [keepalive](https://developer.mozilla.org/en-US/docs/Web/API/Request/keepalive) 繼續送出。請等到本機顯示「已訂閱」及預定發送時間才關閉全部平台分頁。以個別裝置回報的關頁收件結果為準。

## v0.59.3　分別等候手機與電腦訂閱

在已保持登入的電腦按「預約兩台關頁測試」，可在兩台都還沒訂閱時預約。預約只限這台電腦、同一帳戶與網站的一支手機。已有一支手機訂閱時會選用該手機，沒有時等候第一支完成訂閱的手機。已訂閱的裝置立即倒數，其餘裝置自各自完成訂閱起倒數 60 秒。若有多支手機已訂閱，請改用一般關頁測試。

預約最長 24 小時。請保留登入，在各裝置訂閱後隨即關閉所有學習平台分頁。原電腦可取消未發送的預約。預約不會變更通知權限或代為訂閱。訂閱未完成時不發送，預約成功也不代表已收件。預約不會延長登入期限或更改七天驗證時間。

## v0.59.2　回到平台後重新核對通知權限

測試連結會引導未保持登入的裝置先完成登入。回到頁面時，平台會重新讀取[網站通知權限](https://developer.mozilla.org/en-US/docs/Web/API/PermissionStatus/change_event)，並用 [getSubscription](https://developer.mozilla.org/en-US/docs/Web/API/PushManager/getSubscription) 核對這台裝置是否仍保有學習平台訂閱。只有伺服器留有登記時，可按「重新訂閱推播」。其他裝置顯示的是伺服器最後的登記狀態，實際收件請以各自的關頁測試回報為準。

## v0.59.1　確認推播訂閱

在各裝置以同一 Google 帳戶保持登入。按「開啟失敗推播」並允許通知，等到「這台」顯示已訂閱再關頁。只允許通知尚未完成訂閱。若未看到權限提示，可檢查網址列的通知圖示與該網站的通知權限，再回到平台重試。手機與電腦都列為已訂閱後，只需從一台安排關頁測試。

## v0.59.0　關頁通知實測

「安排關頁測試」限定已保持登入的裝置發起。伺服器將在 60 秒後，透過與故障通知相同的 Web Push 通道對同一帳戶、相同網站已訂閱的裝置發送一則標記為測試的模擬同步失敗通知。保留瀏覽器及網路連線，關閉學習平台所有分頁。此操作不會撤銷憑證、寫入正式失敗歷程或延長閒置期限。

- 推播服務接受只表示已送件。各裝置的服務工作者在通知前後用 [Clients.matchAll](https://developer.mozilla.org/en-US/docs/Web/API/Clients/matchAll) 查詢平台視窗，隱藏分頁也計入。只回報兩次較大的數量、[通知清單](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/getNotifications)是否有這則測試通知與一次性驗證碼，不傳回視窗網址、帳戶資料或 Drive 憑證。
- 回報須符合來源、尚有效的訂閱和該裝置獨有的短效驗證碼。只有零個平台視窗且瀏覽器確認通知列出才判定關頁收件。此結果不能證明使用者看到系統橫幅。五分鐘沒收到回報會顯示未確認，請先確認訂閱、網路、系統通知，再重新測試。
- 雲端僅保留各裝置最近一次測試摘要。移除訂閱或登入後該裝置的待測資格一併取消。清理、測試及原七天驗證共用最近一次觸發時間，分開判讀結果。

## v0.58.0　續期與同步歷程及失敗通知

- 使用同一帳戶與網站，在「備份與還原」展開「最近 30 天」。每頁顯示 20 筆，依台灣時間由新到舊排列。可篩選手機、電腦、平板、類別未回報的瀏覽器，另可選擇只看失敗、自動續期或特訓與加練同步。
- 只計保持登入裝置的自動續期與正式特訓、加練的同步結果。初次授權、手動續期驗證、一般課程備份和伺服器預演不列入。多份草稿已同步會標示待選擇。舊版僅帶入有效裝置保有的最新摘要。無法回推更早事件，沒有明確原因時不猜測故障。
- 使用原有帳戶的 [Cloudflare Durable Object SQLite](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/) 保存近 720 小時的事件。查詢時排除過期資料，並用[同一個 alarm](https://developers.cloudflare.com/durable-objects/api/alarms/) 排定最早的清理、裝置到期或七天驗證。登出清除該瀏覽器登入憑證及伺服器的推播訂閱，歷程仍可在重新連接原帳戶後查看。離線失敗暫存本機，重新連線時以原裝置補登，並標明來源，不改寫最新狀態。若先登出或清除網站資料，未上傳項目將無法補登。
- 站內即時提示本機失敗，另一台開啟中的裝置在狀態更新後可收到提醒。重複失敗逐筆記錄，相同裝置、項目、科目及原因不連續推播。變更原因或恢復後再失敗才重發。未連線或服務無法接收回報時，可能只有本機看得到提示。
- 背景推播採用 [Web Push](https://developer.mozilla.org/en-US/docs/Web/API/PushManager/subscribe)，須在各瀏覽器授權。iPhone 和 iPad 可從[主畫面網頁應用程式](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)開啟。通知權限是授予網站來源，訂閱則限定學習平台的服務工作者。沒有開啟平台就不會產生新的瀏覽器續期或同步嘗試。推播服務、系統設定與網路會影響送達。按「測試推播」只傳至目前訂閱，不寫入失敗歷程。推播服務接受後，瀏覽器顯示通知並回報才列為確認收到。
- 伺服器以現有登入處理訂閱，僅接受支援的瀏覽器推播服務，禁止重新導向。通知只含裝置類別、活動、原因及建議，無帳號、檔案內容或作答。可按「關閉背景推播」。歷程 API 不會傳回憑證、推播端點或上游錯誤本文。

## v0.57.0　各裝置登入與同步

- 「備份與還原」的裝置卡使用同一私人帳戶、同一網站的有效瀏覽器紀錄，按手機、電腦與平板分類。同類有多個瀏覽器時依起算時間分列，以「這台裝置」標示目前的登入。舊版紀錄會先列為尚未辨識，下次在該瀏覽器開啟新版並自動續期後補上類別。尚未回報的類別不顯示推測時間。
- 以台灣時間顯示伺服器記錄的起算、滿 168 小時的預計驗證時間、自動續期結果及特訓與加練最後回報的同步時間、科目與結果。續期只計背景自動續期與自動接續，不計手動驗證、首次登入及伺服器排程。同步失敗與草稿衝突分開標示。實際七天驗證仍需該裝置開啟平台，時間到了不代表已通過。
- 成功連線、定期同步、返回畫面或按「更新狀態」會讀取最新摘要。離線或雲端無法接收回報時，另一台只能看到前次紀錄。檢視本身不延長登入、觸發續期或改變七天排程。登入失效或登出後，該瀏覽器會自有效清單移除。單次登入可檢視清單，不列入保持登入裝置。
- 伺服器只將類別、最近自動續期、當科同步摘要及七天驗證結果附加在既有裝置紀錄。狀態回報限原裝置，僅接受固定類別、科目與結果，時間由伺服器產生。清單不含帳號、憑證、裝置識別碼或作答內容。介面只讀取摘要，不輪詢私人 Drive 檔案。

## v0.56.0　瀏覽器首次開啟驗證

- 每個保持登入的瀏覽器分開計時。新連線從伺服器核發裝置授權起算，舊連線從可確認的最後一次使用時間起算。一般續期延長 30 天閒置期限，保留七天起點。登出後重新連接會重新計時。若清除網站資料、使用不同瀏覽器或無痕視窗，原來的登入可能無法接續。
- 滿 168 小時後第一次開啟、回前景或恢復連線，使用原有的裝置登入向伺服器請求續期。只採認伺服器回報的起算與續期時間。按鈕手動驗證、新登入、背景定時更新與 Cloudflare 排程均不計入。手機、電腦、平板依瀏覽器提供的類別資訊標示，桌面版模式可能影響辨識。
- 先確認當前科目特訓與加練同步，再透過兩份臨時紀錄在私人驗證資料夾測試草稿、錯題、訂正。讓頁面開著直到顯示結果。每個瀏覽器獨立驗證與 Drive 的同步，沒有在兩台實體裝置間交換正式測試作答。
- 網頁即時顯示結果，備份頁保留通過時間。取得私人雲端收據並讀回後才標記通過。多分頁會協調執行，成功後換科及重整不會重做。未完成時下次開啟重試。若登入已失效，須自行重新授權，程式不會跳出登入視窗。
- 私人收據檔名為 `LearningLab-Browser-裝置類別-起算毫秒-續期毫秒.txt`，內容含 `source=browser-open`、時間、裝置類別、續期及同步核對結果。失敗時若仍能存取私人資料夾，僅記失敗階段與狀態。登入中斷或雲端無法寫入時只在站內通知。獨立的雲端追蹤依手機、電腦分別查核新收據，沒有收據時無法判定裝置是否已開啟。

## v0.55.3　關機時的七天雲端驗證

由 [Cloudflare Durable Object alarm](https://developers.cloudflare.com/durable-objects/api/alarms/) 在伺服器端一次執行。只有管理者在正式 Worker 設定 `DRIVE_CHECK_AT`（含時區的 ISO 8601 時間），且指定帳戶以已記住的裝置成功續期後，才建立排程。目標時間須離原授權取得時間至少 168 小時，並在設定後 30 天內。時間與 Google 憑證都不需交給 GitHub Actions。設定值移除後停止執行，最後一台裝置登出時移除登入及計時器。

- 啟用後先預演一次。在「備份與還原」重整可查看預演與排程狀態。若已排程，繼續使用平台不會將驗證日期往後推。
- 到期後確認原授權未變、裝置仍有效，再向 Google 續期。雲端不延長任何裝置的閒置期限。若已換授權、沒有可用裝置或逾時，不判定通過。瞬時錯誤最多重試兩次。
- 使用與手動驗證相同的兩份記憶體測試資料與同步程式。僅在「Learning Lab 私人雲端驗證」建立檔案。通過後寫入並讀回文字收據。檔名以 `LearningLab-Drive-` 開頭，包含 UTC 排程時間。預演收據為 `-probe.txt`，正式收據為 `-final.txt`。授權時間、實測時間、五項核對結果與筆數均須吻合。只有預演、沒有正式收據或僅服務上線都不能判定滿七天通過。
- 即使平台已關頁，七天雲端正式驗證重試後仍無法完成，或排程超時，Cloudflare 也會通知目前已訂閱的裝置。Google 撤銷授權時立即發送最後一次續期失敗通知，並維持登出。伺服器驗證結果與各裝置的登入、同步紀錄分開，預演與等待重試期間不重複通知。
- 雲端通知工作獨立檢查私人收據。雲端實測涵蓋伺服器續期及 Drive 實際雙向讀寫。個別手機與電腦是否保留裝置登入，仍須在該瀏覽器確認。

## v0.55.2　正式發布與密鑰輪替

Google Auth Platform 的目標對象已切換為「實際運作中」。同意頁使用正式首頁與隱私權說明。OAuth 允許外部帳戶發起登入，私人歷史服務仍逐次檢查指定帳戶、來源、用戶端與 `drive.file` 權限。正式發布和 Google 品牌審查是兩件事。

- 轉正式後重新授權一次。先前測試階段的授權可能仍有原本的期限。[Google 正式發布與測試限制](https://support.google.com/cloud/answer/15549945?hl=zh-TW)
- 「續期授權取得於」顯示後端首次收到該份更新憑證的時間。既有資料缺少時間時不補填。換科、重整、重新取得短效存取憑證及輪替用戶端密鑰都不改這個時間。只有 Google [提供授權期限](https://developers.google.com/identity/protocols/oauth2/web-server#exchange-authorization-code) 才顯示，未提供時仍可能因撤銷授權、帳戶政策等事由失效。
- [輪替用戶端密鑰](https://support.google.com/cloud/answer/15549257?hl=zh-TW) 時保留正在使用的密鑰。先將新值部署為正式 Worker 的加密 Secret，確認自動續期及雙向同步後才停用舊值，並於停用後重新驗證。保留指定帳戶和裝置儲存繫結。不要將密鑰、授權碼、帳號、個人收據或裝置資料提交至 Git。
- 驗證時先確認登入頁的授權取得時間晚於正式發布時間，再重新載入頁面，核對會自動連接、同步並保留取得時間。最後執行下方雙向驗證。即時續期成功不能證明已連續使用超過七天。

## v0.55.1　寫入前複核版本

[Drive 版本號](https://developers.google.com/workspace/drive/api/reference/rest/v3/files)也會受檔案內容以外的伺服器變更影響。清單與寫入前版本不一致時，先核對裝置和內容摘要，再略過快取重新下載、重算 SHA-256，最後複查權限及檔案資訊。若有其他裝置、分享權限或內容變動，停止覆寫，保留本機紀錄。

## v0.55.0　驗證自動續期與同步

1. 使用正式版，在「備份與還原」勾選「在這台私人裝置保持登入」並連接 Google。若後端已啟用續期，而裝置仍保留舊短效授權，按「啟用自動續期」重新同意。若只顯示到期時間，該次授權未取得長效登入。
2. 按「驗證並下載結果」。程式從 IndexedDB 重新讀取裝置憑證，立即觸發自動續期使用的同一條路徑。後端向 Google 交換授權並驗證指定帳戶，瀏覽器再使用取得的授權連到「Learning Lab 私人雲端驗證」。
3. 兩個獨立的記憶體資料庫透過與正式同步相同的程式往返。先由甲寫入一份特訓及一份加練草稿，乙讀回後送出錯答，甲核對待重練並訂正，乙確認仍有兩筆作答、錯題已移出、另一份草稿不變。每批使用獨立編號，會留下兩個名為「同步驗證」開頭的測試檔，與個人正式題目、圖解及分數分開。
4. 所有檢查都通過才下載 `learning-lab-renewal-*.json`。結果包含起訖時間、驗證項目及筆數，不含帳號、憑證、檔案識別或原始作答。這是立即觸發的續期與兩份獨立資料的測試，實際隔日開啟與手機實機操作須分別確認。

若 OAuth 同意畫面仍為外部測試模式，含 Drive 權限的 Google 更新憑證可能在七天後到期，詳見 [Google 的授權期限說明](https://developers.google.com/identity/protocols/oauth2#expiration)。後端的 30 天設定是裝置閒置上限，無法延長 Google 設定的期限。

## v0.54.0　保持登入

在私人手機與電腦各自勾選一次「在這台私人裝置保持登入」，再連接同一指定 Google 帳戶。只在正式學習區讀寫裝置登入。原版與工作台共用，驗證區與 `sandbox=1` 不讀取。自動接續時重新檢查帳戶和私人資料夾，成功後同步該科特訓、加練與錯題。若工作台首頁有草稿，按「接續」回到最近一份。離線期間先留在本機。

| 選項下方的訊息 | 可用範圍 |
| --- | --- |
| 本次連線僅限這個頁面 | 未勾選保持登入。離開頁面後不自動恢復。 |
| 已記住至某時間 | 換科、重整、關閉重開可沿用本次短效授權。期限不因重開而延長。 |
| 登入會自動續期 | 後端已啟用且取得 Google 更新憑證。單一裝置閒置 30 天、撤銷授權或 Google 使憑證失效時需要重新授權。 |

- 短效模式依 [Google 權杖模式](https://developers.google.com/identity/oauth2/web/guides/use-token-model) 取得授權。勾選後僅在原效期內保留加密的短效存取憑證。無法續期時不自動開彈窗。
- 自動續期使用 [Google 授權碼流程](https://developers.google.com/identity/oauth2/web/guides/use-code-model)。後端核對來源、帳戶、授權範圍及用戶端。Cloudflare Durable Object 保存 Google 更新憑證、裝置識別摘要及閒置期限。瀏覽器只保留加密的隨機裝置憑證，當次 Google 存取憑證只在記憶體中使用。最後一個裝置登出或到期後會清理授權。若 Google 未發新更新憑證且後端沒有同一帳戶的有效授權，沿用短效模式。
- 瀏覽器透過 IndexedDB 保存 AES-GCM 密文及不可匯出金鑰，作答匯出、網址及 localStorage 都不含登入憑證。同一來源的程式仍可能使用金鑰，請限用可信任的私人瀏覽器。按「登出並忘記這台裝置」會清除這個瀏覽器的授權並通知其他分頁。若網路中斷無法確認伺服器登出，可至 [Google 帳戶的第三方連線](https://myaccount.google.com/connections) 撤銷授權，這會影響其他裝置。
- 若 Google OAuth 應用仍在 Testing 狀態，Google 可能較早使更新憑證失效。請依 [Google 更新憑證到期規則](https://developers.google.com/identity/protocols/oauth2#expiration) 確認。

### 管理者啟用跨日續期

GitHub Pages 只發布前端。正式 Worker 的 `/config` 必須回傳 `deviceSessions: true`，已登入短效模式的使用者也要在每台裝置登出後重新勾選授權一次。一般使用者不需要安裝 Wrangler。

在專案根目錄以 PowerShell 執行下列指令。加上 `-CheckOnly` 可先驗證打包及檢查正式設定，不登入、不部署。

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\enable-drive-sessions.ps1
```

腳本核對現有 `learning-lab-history` Worker、Google 用戶端及允許帳戶設定，必要時啟動 Cloudflare 登入。請在 Wrangler 提示中輸入該 Google OAuth 網頁用戶端的 `GOOGLE_CLIENT_SECRET`，或事先在 Cloudflare Worker 設定同名 Secret。不要貼到對話、指令參數或 Git。腳本透過 [Wrangler 的 Secret 管理](https://developers.cloudflare.com/workers/configuration/secrets/) 及 [Durable Object 遷移](https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/) 部署，完成後再檢查服務能力。請另以實際 Google 帳戶驗證授權和續期，模擬測試不代表已啟用正式服務。

## v0.53.0　趨勢複合特訓與 30 天加練

1. 在正式網站選科目，從「同步設定」或「備份與還原」連接指定 Google 帳戶。連接成功即合併本科既有及新增紀錄。測試網址帶有 `sandbox=1` 時停用。
2. 輸入暫停約 1.6 秒會同步草稿。核對後立即排入同步。切換裝置前等「特訓與加練已同步」，必要時按「立即同步特訓與加練」。
3. 另一台裝置選同一科、連接同一帳戶。從「作答與重練 → 特訓與加練」接續草稿。最近一次核對有錯的小題列入「待重練」，訂正全對後移出，原錯答仍保留。
4. 同一小題在兩端各自修改時，按「比較並選擇草稿」，選擇接續其中一份。兩端核對過的紀錄都保留。各裝置請使用自動校時，核對先後以紀錄時間排序。
5. 連線時回到頁面、網路恢復或前景每分鐘都會重讀。未連線時先存本機，請在原裝置重新連接補同步。未保持登入時，換科、重整與授權過期時重新連接。一般課程的「合併作答」仍保留本機草稿。

### 資料與權限

- 沿用原 Google 授權與 Worker 的 `/session` 指定帳戶驗證。取得私人資料夾後，瀏覽器用同一短效授權直接存取 Google Drive，無須擴大權限或改動 Worker。參考 [Google 權杖模式](https://developers.google.com/identity/oauth2/web/guides/use-token-model)。
- 每科每個寫入的瀏覽器以隨機識別碼建立進度檔，在私人「Learning Lab 私人學習歷史」資料夾內僅更新自己的檔案。以 [appProperties](https://developers.google.com/workspace/drive/api/guides/properties) 區分特訓與一般課程。檔案以 [multipart 上傳](https://developers.google.com/workspace/drive/api/guides/manage-uploads)，不會列在一般課程的歷史版本中。
- 讀寫檢查本人、資料夾、分享權限、科目及檔案大小。每份上限 4 MiB，寫入後讀回內容核對 SHA-256。雲端檔案被分享、檢查失敗或本機儲存衝突時停止並顯示原因。一般課程的歷史版本不變，公式抽背及補充註記仍僅隨完整 JSON 匯出。
- 同一題依原題快照比對，核對紀錄依唯一編號合併。記住各裝置已取代的草稿版本，避免已核對或清空的草稿在舊裝置重連時回復。個別移除 Drive 檔案不會清除其他裝置的副本。
- 自動化測試使用模擬 Google 授權和 Drive 服務，涵蓋五科、雙裝置、舊資料與連線異常。未驗證真實私人帳戶或實體手機。

## 啟用進度（2026-10-11）

Google OAuth 網站用戶端、本人測試帳戶及 Drive API 已設定完成；Cloudflare 生產環境已設定公開用戶端 ID 與加密的允許帳戶。正式服務 `/config` 已回傳 `ready:true`。正式網站重新整理或按「重新檢查雲端設定」後可開始 Google 授權。

已實測設定讀取為 200、缺少授權為 401、非指定來源為 403、正式來源預檢為 204；56 項程式測試及後端打包通過。本人已完成 Google 授權，Drive 已建立獨立私人資料夾，資料夾與備份檔皆確認只有擁有者權限。

Chrome 與 Codex 內建瀏覽器的獨立儲存環境已完成真實雲端備份、雙向列表／下載、雲端作答合併、JSON 還原、重複匯入及相同內容備份去重。讀回的作答、計時、核對結果與對應原稿一致；合併保留目的端原有草稿，含草稿的備份亦完整讀回。實體手機／平板尚未測試；本次真實資料未包含非空圖形，因此不把既有圖解程式測試視為真實雲端圖形驗收。

## 一般課程歷史版本使用方式

1. 打開「備份與還原」→「連接 Google」。由使用者自行完成 Google 授權，不提供密碼給維護者。
   - 除登入識別，須允許「透過這個應用程式使用的特定 Google 雲端硬碟檔案」。若漏選，重新連接並補授權；不需要開放整個雲端硬碟。
2. 後端在 Google Drive 根目錄建立「Learning Lab 私人學習歷史」，不放在任何既有共享資料夾內。
3. 第一次連接不傳送既有作答。按「備份目前紀錄」保存該科作答、圖解、當時草稿、時間及錯因。
4. 本頁授權有效期間，每次提交作答會自動新增一份版本。未提交的草稿會自動寫入 D1；要在 Drive 留下版本仍需手動備份。
5. 換裝置後連接同一帳戶，再「查看這一科的雲端歷史」。「合併作答」只加入歷史作答，保留目前草稿。欲還原當時草稿，先下載完整版本，再以原有 JSON 匯入功能合併。
6. 保持登入依本頁 v0.54.0 說明。未保持登入時，重新整理、切換科目或授權到期後重新連線。

本機刪除不追溯刪除雲端版本。Drive 空間用量隨版本累積；使用者可在私人資料夾自行管理。沒有定期 AI 回饋或新的計費服務訂閱。

## 一般課程部署架構

GitHub Pages 前端 → HTTPS / Bearer token → Cloudflare Worker → Google Drive 私人 JSON 版本。

- 一般課程快照成功寫入 Drive 後，Worker 以 `DB` binding 將作答、草稿與同步事件 upsert 至 D1 `learning_records`、`learning_drafts`、`learning_sync_events`；重複快照也會補寫 D1。驗證空間不寫入正式 D1。D1 失敗不刪除 Drive 備份，畫面會提示稍後重試。帳戶限制使用 Worker `ALLOWED_EMAIL` secret；請勿寫入公開儲存庫。
- `GOOGLE_CLIENT_ID` 為公開 OAuth 用戶端識別碼，`ALLOWED_ORIGINS` 僅允許正式網站 origin；正式站不加入 localhost。
- OAuth Web client JavaScript origin 為 `https://oxsum324.github.io`，不能包含 `/learning-lab/` 路徑。
- 啟用 Google Drive API；OAuth 授權範圍為 `openid email https://www.googleapis.com/auth/drive.file`。不使用可讀整個 Drive 的 `drive` 權限。
- Google 專案測試模式需加入實際使用者為測試帳戶。此服務即使 Google 專案允許更多帳戶，後端仍僅允許 `ALLOWED_EMAIL`。
- `backend/wrangler.jsonc` 不含私人帳戶資料。部署時填入用戶端 ID、以 secret 設定帳戶，再更新 `site/cloud-history.js` 的公開服務網址。
- 打包指令：`npm run build:backend`；輸出 `output/history-worker.mjs`。將此檔作為 ES module Worker 的 main module，停用應用程式 observability，避免收集授權及內容。

## 一般課程保護與限制

- 每次請求由 Google 驗證 token 的 audience、期限、email、verified flag、scope；不記錄 token。
- `drive.file` 權限只涵蓋本應用建立／獲授權的檔案。appProperties 再以應用、帳戶、科目分類；檔案須由本人擁有、置於所屬資料夾。
- 每次讀寫檢查資料夾；讀取及寫入完成時另查檔案權限。只接受唯一 owner 權限；任何分享、權限資訊缺漏一律停止。此檢查不會撤銷使用者自行做出的分享，亦無法阻止在檢查後立即改權限的競態。
- 每份最多 4 MiB，串流讀取也施加上限。由既有模型驗證五科、30 天、作答與圖形，不接受其他主題或壞資料。
- 每份內容有 SHA-256。重試相同內容可去重，且讀回內容確認；下載時雜湊不符拒絕載入。雜湊是意外修改檢查，並非防擁有者竄改的簽章。
- 並行裝置可能同時建立資料夾或相同快照；會查詢同帳戶所有對應私人資料夾，版本都可讀取，不以覆寫消除並行歷史。
- 各科獨立保存；沒有跨裝置自動覆寫草稿。合併重複作答不增加份數，遇相同 ID 不同內容即停止。
- 網路失敗、未授權、Google 儲存空間或 API 限制都不刪除本機紀錄。失敗後須重連／重試，不能把畫面本機保存狀態當作雲端收據。
- 登出只中斷本頁；撤銷 Google 授權請使用 Google 帳戶「第三方連線」。

## 驗證

`npm test` 涵蓋權限拒絕、私人資料夾、科目／帳戶隔離、不可變版本、重試、變更偵測、大小限制、佇列取消、合併衝突，以及原有本機作答與圖解測試。

真實 Google 授權／Drive 讀寫須另以正式網站實測，不能用模擬測試宣稱完成。

## 官方文件

- [Google token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model)
- [OAuth 用戶端設定](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid)
- [Drive 範圍](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)
- [Drive multipart 上傳](https://developers.google.com/workspace/drive/api/guides/manage-uploads)
- [Cloudflare Worker metadata](https://developers.cloudflare.com/workers/configuration/multipart-upload-metadata/)

## v0.16.0 題組格式

雲端設定另宣告 `studioVersions:[1]` 與 `studioContentRevisions:[1,2]`。前端在上傳包含題組草稿或作答的備份前先核對支援；未支援就停止，不丟棄題組資料以強行相容。新版保留題設快照、首答、訂正、暖身、圖解及各組草稿；舊快照讀回仍維持原文。

本輪本機以真正 Worker 路由搭配模擬 Drive 驗證資料契約；實體裝置與真實私人 Drive 往返仍須使用者實測，服務部署與設定讀取不能代替其驗收。補充註記僅隨完整 JSON 匯出，不在雲端作答快照內；舊欄名 `practiceNotes` 與正式 `localPracticeNotes` 均可讀取。


## Cloudflare D1 鏡像

- D1 資料庫為 `muse-web-db`，Worker binding 為 `DB`；結構定義見 `backend/d1-schema.sql`。
- `learning_records` 保存科目、課次、提交時間、練習時間、提示等級、錯因、數值核對與完整 JSON payload；`learning_drafts` 保存各科各課最新鏡像草稿；`learning_sync_events` 保存快照同步事件。
- Drive 仍是不可變歷史版本與完整原稿來源。單筆 payload 超過 D1 安全上限時，D1 只省略圖解並標記 `d1PayloadTruncated`，完整圖解仍保留在 Drive 快照。
- 連接 Google 後，瀏覽器經 `POST /sync?topic=` 自動寫入五科尚未送出的作答與草稿；`GET /sync` 回報各科筆數與最後寫入時間。Drive 版本仍只在提交或手動備份時新增。首頁顯示最後成功同步時間。
- `learning_attempts` 為結構化作答紀錄，附 `learning_retry_queue`、`learning_concept_stats` 兩個檢視。欄位、查詢與深連結見 [教練空間資料契約](coach-data-contract.md)。
- 特訓、加練與歷屆題的核對結果寫入 `learning_attempts`；完整進度與草稿仍由瀏覽器直接同步至 Drive。
- 缺少資料表時由 Worker 自行建立，既有資料不變。`backend/d1-schema.sql` 與程式內的定義由測試比對。
- 部署順序：先 Worker，後前端。前端先上線時，首頁顯示「尚未在雲端啟用」，原有備份照常運作。
