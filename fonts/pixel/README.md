# 六套免費繁中點陣字型（UI 靈感庫 TY-01）

整理來源：Threads 上 yangmicky（Micky 的字型清單）的貼文〈提款機、跑馬燈、電腦當機那種字，6 套免費的繁中點陣字型〉。
字型檔於 2026-12-20 從下列各作者的官方出處取得，**未修改**；`.woff2` 是由原檔直接轉成網頁格式（fontTools），`sub/` 是示範頁只用到的字的子集。

| 資料夾 | 字型 | 作者 | 版本 | 字級用 | 原始出處 | 授權 |
|---|---|---|---|---|---|---|
| `cubic-11/` | 俐方體11號 Cubic 11 | ACh-K | tag v1.500（commit 4c566f7；檔內版本字串 1.451） | 12 的倍數 | https://github.com/ACh-K/Cubic-11 （`fonts/` 資料夾） | SIL OFL 1.1 |
| `changban-16/` | 長坂點宋 16 TC | yzdnn | 1.3.1（commit d5c59db） | 16 的倍數 | https://github.com/yzdnn/ChangBanDianSong-16 （繁體抓檔名有 TC 的） | SIL OFL 1.1 |
| `unifont-t/` | GNU Unifont（unifont_t，Unicode T-source 台灣字形） | GNU 專案：Roman Czyborra、Paul Hardy 等 | 18.0.02 | 16 的倍數 | https://unifoundry.com/unifont/ （也在 https://ftp.gnu.org/gnu/unifont/ ；繁體抓檔名有 _t 的） | 雙授權：GPLv2+ 加 GNU 字型嵌入例外（`COPYING`），或 SIL OFL 1.1（`OFL-1.1.txt`） |
| `boutique-7x7/` | 精品點陣體 7×7 BoutiqueBitmap7x7 | Luke Liu（scott0107000） | 1.71（tag 1.71） | 8 的倍數 | https://github.com/scott0107000/BoutiqueBitmap7x7 （Releases） | SIL OFL 1.1 |
| `renou-16/` | 人偶仿宋 16 RenOuFangSong 16 | yzdnn | 1.1.2（commit 2ca3a3f） | 16 的倍數 | https://github.com/yzdnn/RenOuFangSong-16 | SIL OFL 1.1 |
| `qiuye-16/` | 秋葉圓體 16 QiuYeYuanTi 16 | yzdnn | 1.0.1（commit 45d831c） | 16 的倍數 | https://github.com/yzdnn/QiuYeYuanTi-16 | SIL OFL 1.1 |

## 授權重點（OFL 1.1）
- 可以免費使用、商用、嵌入網頁與 App、跟軟體一起散布；散布時要附上授權檔（每個資料夾裡的 `OFL.txt`／`OFL-1.1.txt`）。
- **不能單獨販售字型檔。**
- 改作要改名，不能使用保留名稱（例如 Cubic／俐方體、BoutiqueBitmap／精品點陣體、長坂点宋 16、人偶仿宋 16、秋叶圆体 16）。

## 怎麼用才不會糊
1. 字級用設計格數的倍數：俐方體 12，精品點陣體 8，其他 4 套 16。
2. 軟體裡的「消除鋸齒」關掉。
3. 放大圖片時，縮放方式選「最近鄰」；存成 PNG，不要存 JPG，邊緣才不會長雜點。
4. 網頁：用 canvas 以原生字級畫、二值化後整數倍最近鄰放大（見 `../../ty01.js`），或至少讓 CSS 字級＝倍數並加 `image-rendering: pixelated` 給放大的圖。
