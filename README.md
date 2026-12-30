# 旅日和 Tabi Biyori

從台灣出發的日本旅行工具站。免費、免註冊，資料只存在使用者自己的瀏覽器。

**網站：https://maxchin18.github.io/tabi-biyori/**

![旅日和](src/img/og.jpg)

## 有什麼

| 頁面 | 做什麼 |
|---|---|
| 首頁 | 今天的匯率、天氣、下個連假、最低票價；可點的日本地圖；準備進度 |
| 找機票 | 票價直接列在頁面上：每條航線多組日期、可排序篩選，全部直飛航線一覽、每月最低價、票價貴不貴、請假小幫手；決定要買再帶日期和人數去 Google 機票／Trip.com／Skyscanner |
| 選住宿區 | 三個問題推薦住哪一區，帶日期、人數、小孩年齡去 Booking.com |
| 匯率與退稅 | 雙向換算、90 天走勢、2026/11 新制退稅試算 |
| 算旅費 | 預算能玩到哪一級、每項花多少 |
| 叫車估價 | 五個城市的現行費率、給司機看的日文 |
| 日文小卡 | 放大、發音、中翻日，離線可用 |
| 幾月去 | 每月天氣、祭典、櫻花紅葉時間 |
| 購物清單 | 加總、按店家算退稅、能不能帶回台灣 |
| 抽一趟旅行 | 依出發地和假期抽城市和日期 |
| 出發前檢查 | 入境、行李、退稅新規定 |
| 十二座城市 | 三天行程、住宿區、機場交通、本週天氣 |

城市、日期、大人小孩人數設定一次，每一頁都會帶入，也能用連結分享給同行的人。

## 開發

需要 Node.js 22 以上，沒有任何套件要裝。

```sh
npm run build         # src/ + data/ → dist/
npm run dev           # http://localhost:4173
npm test              # 日期、費率、退稅等計算
npm run test:browser  # 開 Chrome 跑 24 頁 × 2 種寬度和各工具流程（要先 build）
npm run fares         # 抓最新票價紀錄
```

```
build.mjs, build/   靜態頁產生器與版型
src/js/data/        城市、假期、費率、句子等資料（人工整理，附來源與日期）
src/js/lib/         日期、計算、外部服務、畫面共用函式
src/js/pages/       各頁互動
data/               每天自動更新的票價紀錄
art/                插畫原始碼：SVG 繪製 → 無頭 Chrome 截圖 → WebP
```

推到 `main` 會自動測試並部署到 GitHub Pages；每天台灣時間 09:20 抓一次票價再部署。

## 讓更多航線有價格（選用）

FareThai 目前只有 6 條台灣飛日本的航線有價格，其餘直飛航線在網站上會寫明「沒有價格紀錄」。想補上的話：

1. 到 [Travelpayouts](https://www.travelpayouts.com/) 註冊，取得 Aviasales Data API 的 token。
2. 在 GitHub 的 Settings → Secrets and variables → Actions 新增 `TRAVELPAYOUTS_TOKEN`。
3. 到 Actions 手動執行一次「更新票價並部署」，之後每天會自動抓。

這個來源是最近有人查到的快取價。解析程式照官方文件的欄位寫，還沒有用真的 token 跑過；抓不到或格式不對時會略過，不影響原本的票價。token 不要寫進任何檔案。

## 資料來源

- 票價紀錄：[FareThai](https://farethai.com/)（附查價時間與航線頁連結；是紀錄，不是即時報價）
- 匯率：[Rates By Exchange Rate API](https://www.exchangerate-api.com)、[Frankfurter](https://frankfurter.dev)
- 天氣：[Open-Meteo](https://open-meteo.com/)（CC BY 4.0）
- 翻譯：[MyMemory](https://mymemory.translated.net/)，按下翻譯才會送出文字
- 計程車費率、假期、入境與退稅規定的出處列在網站的「資料來源」頁

住宿、餐飲、購物的金額是粗略估計，畫面上都有標示。
