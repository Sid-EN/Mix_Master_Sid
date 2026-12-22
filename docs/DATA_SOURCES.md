# 資料來源

本站內容的出處、推算方式，以及**沒有出處**的部分。
v2.10.0 起新增的資料一律附上來源；查不到來源的欄位寧可留空或標示為估計值。

---

## 1. 哪些有出處，哪些沒有

| 內容 | 有逐項出處 | 沒有逐項出處 |
|---|---|---|
| 配方 | v2.10.0 新增的 63 道（材料、用量、作法、裝飾取自 IBA 官方頁面） | 原有的 49 道。其中 40 道附 IBA 官方頁連結供對照，用量可能與官方版本不同 |
| 配方典故 | 頁面上顯示「來源」的 71 則 | 其餘原有典故 |
| 原料 | v2.10.0 新增的 81 種，以及訂正過的 1 種 | 原有的 120 種；新增但只有估計值的 5 種（水、甘蔗汁、橙花水、接骨木花與洋甘菊風味飲） |
| 烈酒百科 | 新增的 8 類（頁尾列出來源） | 原有的 8 類、蒸餾、橡木桶與調酒家族 |
| 術語辭典 | 新增的 48 個（各附一個來源） | 原有的 109 個 |
| 調酒技法 | 轉攪法、超級果汁、定向冷凍；牛奶澄清法的比例 | 其餘技法 |
| 器材 | 霧化噴瓶、轉攪棒、透明冰製冰器 | 其餘器材 |

「沒有逐項出處」不代表內容有誤，而是當初撰寫時沒有留下紀錄，無法指出依據。
發現錯誤時歡迎[回報](https://github.com/Sid-EN/Mix_Master_Sid/issues)。

## 2. 主要來源

| 來源 | 用於 |
|---|---|
| [International Bartenders Association](https://iba-world.com/) | 官方調酒的材料、用量、作法、分類 |
| [Wikipedia](https://en.wikipedia.org/)（CC BY-SA 4.0，內容經改寫） | 典故、烈酒百科、術語 |
| [Regulation (EU) 2019/787, Annex I](https://www.legislation.gov.uk/eur/2019/787/annex/I) | 琴酒、利口酒、果渣蒸餾酒等的法定定義 |
| [USDA FoodData Central](https://fdc.nal.usda.gov/) | 果汁、乳製品、糖漿的糖分與熱量 |
| [Oregon OLCC 價目資料](https://data.oregon.gov/) | 市售酒款的酒精度 |
| [Reddy et al., 2016, J Am Dent Assoc](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4808596/) | 飲料的 pH 值 |
| 酒廠與產區官網（Hayman's、Tempus Fugit、Luxardo、Clément、Chartreuse、Nonino、Nikka、sherry.wine 等） | 個別酒款的酒精度與規格 |
| Difford's Guide、VinePair、Punch、Alcademics、Jeffrey Morgenthaler | 技法、器材、個別酒款與現代經典的由來 |

逐筆連結記錄在資料檔中：

- `classic_recipes.json`：`source`（配方）、`ibaUrl`（官方對照頁）、`storySource`（典故）
- `ingredients.json`：`sources`（逐欄位）
- `spirits_knowledge.json`：`sources`

USDA 的數值取自官方提供下載的 SR Legacy 資料集，連結中的數字即 FDC ID。
2026-12-21 檢查時，USDA 網站的食品明細頁對所有編號都回報載入錯誤；
若連結打不開，可[下載資料集](https://fdc.nal.usda.gov/download-datasets/)後以 FDC ID 查詢。

## 3. 推算與估計的數值

新增的原料以三個欄位說明每個數字從何而來：

| 欄位 | 意義 |
|---|---|
| `sources` | 直接取自所附連結 |
| `calculated` | 由其他有出處的數字算出，例如以酒精度與糖分計算熱量；無酒精或不含苦味成分者為 0 |
| `estimated` | 沒有公開數據，參考同類原料估計 |

**風味向量（`flavorVector`）、苦味值（`bitterUnit`）與多數烈酒的 pH 都是估計值。**
它們沒有公開的標準量測，只用於本站的推薦與平衡計算，不應視為實測資料。

## 4. 平衡分數

分數由本站的平衡模型計算，不是 IBA 或任何機構的評分。
下列 11 道配方不顯示分數，因為模型以酸、甜、酒精的比例評分，
不適用於以可樂、鮮奶油、番茄汁為主，或幾乎沒有酸甜成分的調酒：

Americano、Bloody Mary、Cuba Libre、Dry Martini、Garibaldi、Grasshopper、
Irish Coffee、Mimosa、Missionary's Downfall、Sea Breeze、Vesper

## 5. 刻意留空的內容

- 10 道新增配方沒有典故、17 道沒有發源地：查不到可靠出處。
- 新增配方沒有「調酒師提示」與「搭配餐點」：官方頁面沒有這些內容，不自行編寫。
- v2.10.1 移除兩道舊配方：與 Corpse Reviver No.2 重複、且誤用不甜香艾酒的 `corpse-reviver-2`，以及查不到出處的「沖繩版 Penicillin」（`penicillin-okinawa`）。

## 6. 新增資料時

1. 先找到來源再寫，並把連結填入對應欄位。
2. 找不到來源的數值必須列入 `estimated`；`tests/data/test_data_integrity.py` 會檢查。
3. 改變配方或原料數量時，同步更新 `frontend/lib/counts.ts` 與 README，
   否則 `counts.test.ts` 會失敗。
