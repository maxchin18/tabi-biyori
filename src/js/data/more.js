// 十二座主要城市以外，也有直飛的地方。只用在找機票（沒有住宿區、行程介紹）。
// 依 2026 冬季班表的公開整理；兩份整理互相矛盾的航線不列。班次會調整，以航空公司公告為準。
import { byId, AIRPORT_CITY } from './cities.js';
const T='台灣虎航';
export const MORE = [
 ['hakodate','函館','函館','HKD','百萬夜景、早市海鮮丼',{TPE:[T,'星宇航空']}],
 ['aomori','青森','青森','AOJ','睡魔祭、蘋果、奧入瀨溪流',{TPE:['長榮航空']}],
 ['akita','秋田','秋田','AXT','角館武家屋敷、乳頭溫泉',{TPE:[T]}],
 ['hanamaki','花卷（岩手）','花巻','HNA','平泉中尊寺、盛岡冷麵',{TPE:[T]}],
 ['fukushima','福島','福島','FKS','會津若松、大內宿',{TPE:[T]}],
 ['ibaraki','茨城','茨城','IBR','常陸海濱公園的粉蝶花',{TPE:[T]}],
 ['niigata','新潟','新潟','KIJ','米、清酒、越後湯澤滑雪',{TPE:[T]}],
 ['toyama','富山','富山','TOY','立山黑部雪牆，只在 4 到 6 月飛',{TPE:['中華航空']}],
 ['kobe','神戶','神戸','UKB','神戶牛、港邊夜景、有馬溫泉',{TPE:[T],RMQ:['星宇航空']}],
 ['yonago','米子（鳥取）','米子','YGJ','鳥取沙丘、柯南小鎮',{TPE:[T]}],
 ['okayama','岡山','岡山','OKJ','倉敷美觀地區、後樂園',{TPE:[T],KHH:[T]}],
 ['matsuyama','松山（愛媛）','松山','MYJ','道後溫泉、松山城',{TPE:['長榮航空']}],
 ['kochi','高知','高知','KCZ','炙燒鰹魚、桂濱、四萬十川',{TPE:[T]}],
 ['kitakyushu','北九州','北九州','KKJ','小倉城、門司港',{TPE:['星悅航空']}],
 ['saga','佐賀','佐賀','HSG','有田燒、嬉野溫泉',{TPE:[T]}],
 ['oita','大分','大分','OIT','別府、由布院溫泉',{TPE:[T]}],
 ['miyazaki','宮崎','宮崎','KMI','高千穗峽、日南海岸',{TPE:['中華航空']}],
 ['kagoshima','鹿兒島','鹿児島','KOJ','櫻島、指宿砂浴、黑豬肉',{TPE:['中華航空']}],
 ['shimojishima','宮古・下地島','宮古島','SHI','宮古島的海、伊良部大橋',{TPE:['星宇航空'],RMQ:['星宇航空']}],
 ['ishigaki','石垣島','石垣島','ISG','川平灣、離島跳島',{TPE:[T],KHH:[T]}],
].map(([id,zh,ja,code,line,airlines])=>({ id, zh, ja, line, airlines, codes:[code], metro:code.toLowerCase(), more:true }));
export const PLACE = { ...byId, ...Object.fromEntries(MORE.map(m=>[m.id,m])) };
export const AIRPORT_PLACE = { ...AIRPORT_CITY, ...Object.fromEntries(MORE.map(m=>[m.codes[0],m.id])) };
