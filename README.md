# 棕色塵埃 2・冒險手帳

[開啟攻略網站](https://crescentlilyouo.github.io/BrownDust2/)

繁體中文非官方攻略站。資料整理至 2026 年 12 月 24 日，活動時程採台灣時間，後續調整以遊戲內公告為準。

## 功能

- 88 位角色、194 件服裝，可依屬性、稀有度、攻擊類型與技能效果篩選。
- 比較 +0 至 +5 的技能效果、SP、冷卻、連鎖、攻擊範圍與潛能，查詢專用裝備和 UR IV 製作裝備。
- 記錄收藏與持有等級，依現有服裝推薦配隊，最多儲存三隊。
- 查閱活動日曆、16 篇攻略和延伸參考連結。配隊屬情境建議，社群戰術碼沒有逐一在遊戲內驗證。

收藏、隊伍與筆記只會存在目前瀏覽器的本機儲存空間。從其他網址或裝置搬移時，先在原站「我的收藏」匯出 JSON，再到新站匯入。匯入會替換現有紀錄。

## 12 月 24 日更新

- `#arena` 提供 S56 規則、第四版及只換庇護對照、五路首擊預覽、同費替換與本機服裝等級。站位為試排，沒有實戰勝率資料。
- `#raid` 保存已結束的第 17 季回合紀錄。光魔獸的狩獵與任務分別列在 `#events`。
- 在「我的收藏」選「合併持有狀態」可只讀入 JSON 的 lv 欄位，預設保留較高等級，+0 為持有。完整備份還原與合併為不同操作。持有連結中的片段包含等級，請勿公開轉貼。版本 v1 的圖鑑 ID 順序需維持固定。

## 開發與維護

本站由靜態 HTML、CSS 與 JavaScript 組成，無須安裝相依套件。在專案根目錄執行 `python3 -m http.server 8000` 後，瀏覽 http://localhost:8000/ 即可預覽。GitHub Pages 使用 main 分支根目錄。

| 檔案 | 用途 |
| --- | --- |
| index.html、style.css、app.js | 介面、篩選、編隊與本機紀錄 |
| db.js、gear.js | 角色、服裝與裝備資料 |
| content.js、articles.js | 配隊、活動及攻略 |
| p/、r/、e/、w/ | 服裝頭像、技能範圍、屬性和裝備圖示 |

## 來源與權利

- [遊戲官方網站](https://www.browndust2.com/zh-tw/news)、[BD2DB](https://browndust2-db.souseha.com/tw/costumes)、[GameKee](https://www.gamekee.com/zsca2/)、[巴哈姆特](https://forum.gamer.com.tw/B.php?bsn=76207) 與 B 站，詳細連結列於站內資源庫。
- [主視覺來源](https://www.zerochan.net/4199821)。角色與遊戲圖像權利歸 NEOWIZ、GAMFS N 及相關權利人所有。
- [Lucide 圖示授權](lucide-license.txt) 及 [Noto Serif CJK 字型授權](font-license.txt)。
