// 出發前檢查：id 會存在使用者瀏覽器裡，改字可以，不要改 id
export const CHECKS = [
{ id:'book', t:'訂票之前', items:[
 ['passport','護照效期夠用到回國那天','外交部建議留六個月以上，換發約需十個工作天，連假前更久。','https://www.boca.gov.tw/'],
 ['visa','確認是短期觀光、90 天以內','持台灣護照觀光免簽，停留上限 90 天。打工、長住不適用。JESTA 預計 2028 年度才上路，現在不用申請。','https://www.koryu.or.jp/tw/visa/'],
 ['tax','機票總價已含出國稅 3,000 日圓','2026 年 7 月 1 日起調漲，開票時一起收，不用到機場另外付。','https://www.mlit.go.jp/kankocho/yosan_zeisei/ryokakuzei.html'] ]},
{ id:'two', t:'出發前兩週', items:[
 ['stay','訂好第一晚住宿，記下地址電話','填入境資料會用到。'],
 ['ins','旅平險與醫療險','日本看診自費不便宜，買含海外醫療的。'],
 ['net','eSIM 或漫遊','先確認手機支援 eSIM，出發前裝好，落地再開。'],
 ['ic','手機裡準備一張交通卡','iPhone 可以直接在錢包加 Suica 或 PASMO；Android 國外機種多數不支援，改買實體卡。'],
 ['med','常備藥帶原包裝','含偽麻黃鹼的感冒藥、安眠藥等有限制，量多或處方藥先查規定。','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iyakuhin/yakubuturanyou/index_00005.html'] ]},
{ id:'week', t:'出發前三天', items:[
 ['vjw','填 Visit Japan Web，把 QR Code 截圖','入境審查和海關申報用同一個 QR Code。不是強制，但沒填要在現場寫紙本。只用官方網站，免費。','https://www.vjw.digital.go.jp/'],
 ['cash','換一點日圓現金','神社香油錢、老店、部分巴士只收現金，帶兩到三萬日圓夠用。'],
 ['card','刷卡海外功能與通知','確認卡片有開海外交易，額度夠。'],
 ['weather','看一次天氣再打包','同一天北海道和沖繩可以差二十五度。'] ]},
{ id:'air', t:'去機場那天', items:[
 ['power','行動電源最多兩顆，放隨身行李','2026 年 4 月 24 日起往返日本的班機適用：每顆 160Wh 以下，不能託運、不能放頭頂行李架，機上不能充電也不能拿來供電。'],
 ['liquid','液體超過 100ml 改託運','放在 1 公升夾鏈袋裡的小瓶才可以手提。'],
 ['early','起飛前兩個半到三小時到','連假再多抓一小時。'] ]},
{ id:'japan', t:'在日本的時候', items:[
 ['pp','護照隨身帶','外國旅客依法要隨身攜帶，買免稅品也要用。'],
 ['taxfree','退稅改成先付後退','2026 年 11 月 1 日起：結帳付含稅價並登錄護照，同店同日未稅滿 5,000 日圓才適用。90 天內帶出日本，離境時海關確認後才退款。','https://www.mlit.go.jp/kankocho/tax-free/index.html'],
 ['trash','垃圾帶回飯店丟','路上很少有垃圾桶，準備一個小袋子。'] ]},
{ id:'back', t:'回台灣之前', items:[
 ['kiosk','託運行李前先辦海關確認','到出境大廳的海關機台掃護照，綠色就完成，紅色要到櫃檯給人看商品。所以退稅品不要先塞進託運箱底。'],
 ['meat','行李裡沒有肉類和生鮮水果','豬牛雞製品、含肉泡麵配料、水果都不能帶，違規會重罰。不確定就丟進機場的棄置箱。','https://www.aphia.gov.tw/'],
 ['duty','超過免稅額要走紅線申報','酒、菸和高單價物品先查財政部關務署的規定。','https://web.customs.gov.tw/'] ]},
];
export const CHECK_TOTAL = CHECKS.reduce((n,g)=>n+g.items.length,0);
