# UI 靈感庫

收藏網路上看到的 UI 樣式，拆成可重用的規格，一頁管理。純前端靜態頁。

- 範例庫式版面：範例卡片牆 + 單款示範頁（網址用 `#bn-02` 這種錨點），每款有自己的色相（條目可加 `hue` 0–359 指定，否則由 id 推算）
- 手機：單欄卡片，分類是橫向捲動列；900px 以上：左側固定分類欄、卡片多欄、示範頁左右兩欄（右側預覽固定）
- 頂部：狀態篩選（全部／星號／想用／已用）、搜尋、同步狀態（點了開同步設定）
- 卡片牆上方是 UIBOWL 式篩選列（`fbarHTML`）：排序（代號／最新加入／星號優先／名稱，記在 localStorage `uilib.sort`）、平台（`platform`）、互動方式（`interact`）、只看可操作（有 `preview`）、流程檢視（`flow`／`step`）。同一組內是「或」、不同組之間是「且」，每顆的數字是加上它之後會有幾款（`match(e, skip)`）。手機橫向捲動，電腦換行
- 流程檢視（`flowsHTML`）把同一個 `flow` 的頁面照 `step` 排成一列可左右滑；示範頁裡有 `flow` 的條目會列出整組頁面（`flowStripHTML`）
- 資料夾：分類欄最上面「我的資料夾」，可新增、改名、刪除（刪資料夾不刪條目）；卡片和示範頁的資料夾按鈕可把一款放進多個資料夾。資料夾清單存在資料檔最上層的 `folders`，每筆條目的 `folders` 記它在哪些資料夾，跟星號一樣是裝置端標記，同步時保留本機的
- 有預覽的樣式可直接操作；卡片上示範以外的地方點了進示範頁
- 條目與分類表由 Claude 直接寫進資料 repo，網頁上沒有新增功能，只能標星號、改狀態、寫備註、編輯、刪除
- 分類兩層：大類（導覽／頁面／內容／輸入／回饋／風格）› 類別（底部選單、儀表板…），定義在資料檔的 `categories`
- 同步採合併：分類表與條目內容以遠端為準，裝置端改過的星號、狀態、備註、資料夾會保留，不會蓋掉 Claude 新加的條目
- 參照（`use.js`）：卡片與示範頁的「參照」把代號放進這一批、複製成一句給 Claude 的話並記一次；30 分鐘沒動作或按「換下一批」就另起一批。次數存成單號清單 `refs`，同步取聯集。「成效」頁（`#use`）依 `refs` 與 Claude 寫的 `log` 分成好用、要修、還在試、可以淘汰、已淘汰；規則見 ui-library-data 的 README「參照紀錄」
- 可加到手機主畫面（manifest ＋ apple-touch-icon）；沒有 service worker，不會有舊版快取問題
- 儲存：localStorage ＋ GitHub Contents API 同步（「同步設定」填 owner / repo / 分支 / 路徑 / token）
- Token：Fine-grained PAT，只勾 private repo `ui-library-data`、Contents: Read and write；只存在裝置瀏覽器，不進 repo
- 沒設定同步的裝置，每次開啟都會把 `entries.default.json`（內建資料）合進來：補上新條目與分類，保留這台改過的星號、狀態、備註。這個檔是資料 repo `entries.json` 去掉星號、狀態、備註後的公開副本，新增條目後要一起更新
- 資料格式：`{ "categories": [ { group, name, code } ], "folders": [ { id, name } ], "entries": [ { id, code, category, name, en, desc, spec, tags[], platform[], interact[], flow, step, status, star, note, folders[], source, preview, hue, addedAt } ] }`（欄位說明見資料 repo 的 README；`entries.default.json` 不含 `folders`）
- `preview` 對應 `app.js` 的 `PREVIEWS`（bn-01 到 bn-11）或 `previewHTML` 裡的專屬示範（db-01；bg-01 到 bg-06 的背景效果由 `bgHTML`／`bgTap` 處理；nt-01 到 nt-06 的通知動效由 `ntHTML`／`NT_PLAY` 處理，看得到時自動播；mo-01 由 `moHTML` 處理；sw-01 到 sw-06 的下拉選單展開由 `swHTML`／`SW_FX` 處理，看得到時自動示範；cd-01 的三檢視卡片展示獨立在 `cd01.js`（`cdHTML`／`initCds`，自己處理點擊與拖曳，14 張卡片的小動效畫在 canvas 上，沒人操作時自動輪播）；mo-02 到 mo-15 是同一批小動效各自獨立的示範（`cdFxHTML`／`initCdFx`，點一下切換疏密））
- lp-01 的捷運路線導覽獨立在 `lp01.js`（`lpHTML`／`initLps`）：地圖、路線、三節列車用 canvas 自己做透視投影，頂部列、到站卡片、總結卡是 DOM（720×900 圖層整層縮放）；時間表 `LP_SCHED` 循環播放，看得到時才畫，點一下跳到下一段
- ic-01 到 ic-06 的會動小圖示（每款 6 個，共 36 個）由 `icHTML` 加 style.css 的 `k-*` 動畫處理，純 SVG＋CSS，點一下重播
- ui-01 到 ui-12 的介面風格示範獨立在 `ui12.js`（`uiHTML`／`uiTap`）：同一組元件（數字與圖表、分段切換、開關、環圈、待辦、按鈕、加減器）共用一份結構，12 種外皮寫在 style.css 的 `.u01`–`.u12`；各款文案與數字在 `UI_C`
- sd-01 的收合按鈕對照獨立在 `sd01.js`（`sdHTML`／`sdTap`／`initSds`）：上面的視窗收起後按鈕換位置，會量出游標要移動的實際距離並畫箭頭；下面的視窗按鈕固定在左上角。沒人操作時由假游標自動示範，點過之後停 9 秒再接手；外觀在 style.css 的 `.sdx`
- sd-02 的毛玻璃膠囊側邊欄獨立在 `sd02.js`（`sgHTML`／`sgTap`／`initSgs`）：收起是直向圖示膠囊，展開後右側多一條白色工具條；選中項的白色膠囊（`.sgsel`，位置由 `--i` 決定）往右和工具條連成一片，上下兩個內凹圓角用 radial-gradient 畫。收起時游標沿著膠囊移動會做 Dock 式放大（`sgZoom`）。沒人操作時自動示範，碰過之後停 9 秒再接手；外觀在 style.css 的 `.sgx`
- fm-01 的投籃上傳獨立在 `fm01.js`（`fmHTML`／`initFms`，自己處理指標事件）：檔案用彈弓投進籃框（重力 70em/s²、力道係數 9），拉的時候畫軌跡點；也能直接拖到籃板、按「幫我投」、選檔或從桌面拖檔案進來（只換檔名，不會真的上傳）。沒人操作時自動示範，碰過之後停 9 秒再接手；外觀在 style.css 的 `.fmx`
- ln-01 的步驟式等角互動課獨立在 `ln01.js`（`lnHTML`／`lnTap`／`initLns`）：等角場景用 SVG 字串組出來（`lnP` 投影、`lnBox` 三面方塊）。每一步的流程是「道具彈出 → 鏡頭框住相關物件（`lnCam`，最後一步拉遠看全景）→ 小人用 requestAnimationFrame 一步一步走過去並留下點狀軌跡 → 做動作（`lnAct`：拋物線飛入、水滴、進度膠囊、打勾彩點）→ 數字卡翻上來閃一下」。每個示範各自用 `_run` 編號作廢還沒跑完的動畫。沒人操作時自動播放，碰過之後停 9 秒再接手；示範內容是通用的手沖咖啡四步驟；外觀在 style.css 的 `.lnx`
- ln-02 的章節式 3D 解說短片獨立在 `ln02.js`（`lmHTML`／`lmTap`／`initLms`）：直式畫面三層（章節標頭、等角場景、一行字幕），場景用 SVG 字串組出來（`lmP` 投影、`lmBox` 三面方塊，面的描邊與填色同色所以角是鈍的）。每章一個平台，換章時整個場景沿 `LM_NEXT` 的方向橫移（`lmGo`）；各章的時間表寫在 `LM_CH[i].play`，用 `at(毫秒, fn)` 排程，角色跳躍與長條長高用 `lmTw` 逐格算，標籤是蓋在場景上的 HTML（`lmTag`）。自動循環，看得到時才換章；點進度點跳章，示範頁裡點畫面換下一章。示範內容是通用的泡茶四個重點；外觀在 style.css 的 `.lmx`
- lp-02 的復古桌面入口頁獨立在 `lp02.js`（`lqHTML`／`initLqs`，自己處理點擊與拖曳）：桌面資料夾圖示、可拖曳的視窗（開啟時虛線外框分 6 格放大過去）、開始選單、工作列、開機與關機畫面；圖示是 16×16 像素圖用 canvas 產生。沒人操作時由假游標自動示範，碰過之後停 9 秒再接手；外觀在 style.css 的 `.lqx`。字型是 Cubic 11（`Cubic_11.woff2`，SIL OFL 1.1，授權檔 `Cubic_11-OFL.txt`）
- sw-07 的花瓣放射選單獨立在 `sw07.js`（`rmHTML`／`rmTap`／`initRms`，指標事件自己處理）：SVG 座標原點在圓心，每瓣三個路徑（外層 `.rmo`、內層 `.rmp`、整片 `.rmf`），`rmArc` 畫出兩側與分隔線平行的環形扇片；指到哪一瓣用角度 ÷ 45° 算（`rmAt`），眼睛由 `rmLook` 位移。開合靠 `.shut` 加每瓣 `--k` 的交錯延遲。示範頁裡可按住拖曳選取（`touch-action:none` 只加在示範頁），卡片牆上只吃點擊，不擋捲動。沒人操作時由假游標自動示範，碰過之後停 9 秒再接手；外觀在 style.css 的 `.rmx`
- db-04 到 db-07 是同一個招募管理系統的四頁（流程看板、面談評議、面談排程、錄取通知），都在 `db04.js`（`hkHTML(page, name)`／`initHks`，點擊、拖曳、鍵盤都自己處理）：`.hka` 是固定 1120×700 的應用畫面，依容器寬度整層縮放（`hkFit` 設 `--s`）。卡片牆上只自動播放（假游標 `hkDemo`），點了進示範頁；示範頁內嵌的畫面太小（縮放低於 0.55）時點一下會先放大成全螢幕（`hkFull`，把節點搬到 body，手機直向時改成可左右捲動），碰過之後不再自動播放，按「播放示範」才重來。資料在 `x._S.d`（`hkData` 用固定種子產生 125 人），每個動作走 `hkDo`：先存 JSON 快照再改，提示列的「復原」就是還原快照。跨頁連動集中在 `hkMove`（進錄取＝佔職缺＋開草稿、進複試＝開一輪待排面談）。排程引擎是 `hkBad`（單場衝突）、`hkSlot`／`hkFix`（找改動最小的解）、`hkPlan`（幫還沒排的場次找位置）。外觀在 style.css 的 `.hkx`，裡面的尺寸是設計稿的 px；大數字用 Anton（index.html 的 Google Fonts 連結）。class 名稱一律用 `hk` 開頭或掛在 `.hkx` 底下，避開全域的 `.sc`、`.dr`、`.g`、`.bars`、`.ghost`
- au-01 的斜切布幕登入註冊獨立在 `au01.js`（`auHTML`／`initAus`，點擊、送出、鍵盤都自己處理）：`.aua` 是固定 880×553 的設計畫面（卡片 840×510），依容器寬度整層縮放（`auFit` 設 `--s`）。切換登入／註冊只在 `.auc` 加減 `.on`（`auSet`），兩片斜切布幕 `.auk1`／`.auk2` 與每一項內容（`.an`，順序寫在 `--k`）的時間、延遲、緩動全在 style.css，數值照原作。縮放低於 0.62（`.sm`）時畫面設 inert，點卡片只切換畫面；按「放大操作」（`auFull`，把節點搬到 body）才能打字，放大後縮放至少 16/14.5，手機直向時左右捲動並自動捲到正在用的那一半（`auPan`）。輸入框宣告 16px 再縮回 14.5px，避免 iOS 聚焦放大。下方「管理者看到的」是延伸（原作沒有）：註冊＝送出申請（`auSubmit`），按同意後才能登入（`auAdm`）；帳號只放在 `x._S.ac`，不存密碼、不送出。沒人操作時自動示範整個流程（`auDemo`），卡片牆上只來回切換；碰過之後停下，按「播放示範」重來。標題字型是 Playfair Display＋Noto Serif TC，內文 Plus Jakarta Sans（index.html 的 Google Fonts 連結）；外觀在 style.css 的 `.aux`
- cl-01（十款四色漸層色票）和 bg-07（漸層紙七種材質）共用 `cl01.js`（`gsHTML(mode, name)`／`initGss`，點擊與拖曳自己處理）：十張「漸層研究卡」排在一條軌道上左右滑，資料在 `GS`（色碼、色標位置、點綴色、資料夾色、暈染的色團位置）。尺寸全部用 `cqw`（`.gsv` 是 container，原稿 1180×1475，1cqw＝原稿 11.8px），所以不用 JS 縮放。`gsPaint` 依目前色標位置與材質重畫漸層條、把手與漸層紙；材質是 `.gstex` 這層：細顆粒與抖色顆粒是 SVG feTurbulence 的 data URI（`GS_NOISE`、`GS_DITHER`），玻璃磚是 `GS_TILE` 圖樣，長虹玻璃、柔光、摺紙斜面寫在 style.css 的 `.gspaper[data-tex=…]`，暈染是 `gsGlow` 產生的多層放射漸層。`pal` 模式沒人碰時自動換下一張，`tex` 模式停在同一張輪流換材質；碰過之後停 9 秒。畫面外的卡片設 `inert`，避免被聚焦時瀏覽器把軌道捲走。外觀在 style.css 的 `.gsx`；字體 Inter Tight 與 Noto Sans TC 300 在 index.html 的 Google Fonts 連結
- lp-03（可以玩的首頁主視覺）、bg-08（互動點陣場）、sw-08（單色控制元件六件）、bt-02（著火按鈕）、bt-03（長按確認按鈕）共用 `lp03.js`（`fkHTML(mode, name)`／`initFks`，模式是 `page`／`field`／`kit`／`fire`／`hold`，點擊與拖曳自己處理）：`.fka` 是固定尺寸的設計稿（`FK_SIZE`），整層用 `--s` 縮放，放大與太小時先放大的邏輯和 db04.js 相同（`fkFit`／`fkFull`）。每格 `fkFrame` 依序跑 `fkPhys`（小卡剛體：拖曳彈簧、重力、方塊碰撞、傾斜）、`fkField`（canvas 點陣場：緩慢起伏＋以 `x._F` 為圓心的透鏡與波紋＋`x._pulse` 的脈衝，畫法點／線／網）、`fkFire`（按鈕後面的小 canvas：粒子相加後把亮度切成紅橘黃三階）。畫面狀態在 `x._S`（主題、重力、畫法、強度、密度、靜音），`fkSync` 把狀態寫回各元件；`fkDemo` 是假游標自動示範。音效用 WebAudio 的短音，預設靜音。外觀在 style.css 的 `.fkx`；字體 Manrope 在 index.html 的 Google Fonts 連結
- db-13 的語音系統自檢頁與 mo-17 的語音光波絲帶獨立在 `db13.js`（`vcHTML(name, mode)`／`initVcs`）：光波、背景漸層與爆發時的泛光都在同一支 WebGL 片段著色器裡逐像素算（24 條絲，每條是幾個正弦波乘上高斯包絡的總和；亮芯＝高斯白芯＋兩層勞侖茲光暈，細絲＝細高斯＋淡光暈，相加後用 1−exp(−x) 壓縮），沒有 WebGL 時退回 canvas 2D 描線＋低解析度複本加 CSS blur。時間軸在 `VC.T`／`VC.OK`／`VC.BAD`，只改左側語音、右側運算、全幅爆發三組權重的目標值，實際值用指數趨近。標題、進度底線、清單是 DOM，放在設計座標的 `.vcpg` 圖層裡整層縮放：預設是精簡版面（390×430），「原比例」是照原片量的 1180×940。mo-17 用 `vcHTML(name, 'wave')` 只留光波，按鈕直接切五種狀態。離開畫面時會停掉迴圈並釋放 WebGL context。外觀在 style.css 的 `.vcx`
- db-22 的 Windows 桌面外殼獨立在 `db22.js`（`vlHTML`／`initVls`）：`.vl-sc` 是 1600×900 的桌面，鏡頭是 `CAM` 表（焦點、倍率、舞台 y）改 `.vl-mon` 的 transform；面板都在 `PN`，動作集中在 `act`；桌布由 `vlWall` 用 canvas 畫好存成 JPEG 共用；換桌布 `setWall`（圓形遮罩）、換風格 `setSty`（舊畫面複本斜切裁掉）。七種風格只換 `.vl-sc[data-st=…]` 的變數。自動示範 `run`，碰了就停，按「自動示範」重來。注意全站有註冊過 `@property --r`，別拿它當角度用
- db-21 的時間手帳獨立在 `db21.js`：`TimeBook(容器, {store, phone, sample})` 是可搬走的模組（日和手帳、日光手帳用同一份，靈感庫裡根類別改名 `.tbx` 避開既有的 `.tb`），`tbdHTML`／`initTbds` 是外面的薄荷綠場景與自動示範。電腦版固定 1190×876 設計稿整層縮放，手機版另排。翻頁是「摺角的垂直平分線＋clip-path＋反射矩陣」逐格算（`flipper`）。沒人操作時照原片走一輪，碰過之後停 14 秒再接手。外觀在 style.css 的 `.tbx`、`.tb-*`、`.tbd`；字體 LXGW WenKai TC、Poppins 在 index.html 的 Google Fonts 連結
- dr-01 的 UI 底層規則獨立在 `dr01.js`（`ruHTML`／`initRus`，點擊自己處理）：同一個小儀表板，13 條規則各一顆開關；狀態寫成 `.rux` 上的 `r-s1`…`r-c8` 類別，外觀差異全部是 style.css 的變數覆寫。沒人操作時逐條套用，碰過之後停 9 秒再接手。規則正本在 `ui-foundation-rules` 技能，改規則先改技能，再更新這裡
- 所有底部選單示範的選中指示器都由 `place()` 的雙彈簧驅動（前緣 ω₀ 19／ζ 0.55、後緣 ω₀ 11／ζ 0.72，即 MO-01），不用 CSS transition；新的可操作預覽要同時加 `PREVIEWS` 與 `style.css` 的樣式
- `tools/check_demos.py`：把每一筆有示範的條目開一次，抓出壞掉的（顯示成只有文字規格、JavaScript 錯誤、示範區沒有大小、畫面幾乎單色），只讀不改，輸出 JSON；每週的系統自檢排程會跑它。`CHECK_IDS=db-13,mo-17` 可只查指定幾筆
- 改版時 `index.html` 的 `?v=N` 要一起改號
- 版面用 `100dvh`，不用 `vh`；表單一律 16px（iOS 聚焦不放大）

## 部署

GitHub Pages：Settings → Pages → Deploy from a branch → `main` / root。push 到 `main` 即更新。

## 動態效果

參考 Motion Prompt（MIT, © Shohei Ohtaki）的規格重寫為 CSS：#057 Tabs、#001 Pop-in、#002 Stagger、#085 Ripple。

## 設計

版面結構參考 motion.dev 的範例庫（卡片牆 + 單款頁、等寬小字標籤、髮線分隔），配色與識別為自訂。
