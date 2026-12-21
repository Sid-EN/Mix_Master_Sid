'use client';

import { useState, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import SourceLinks, { type Source } from '../../components/SourceLinks';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface GlossaryTerm {
  en: string;
  zh: string;
  ja: string;
  category: string;
  definition: string;
  source?: Source;
}

/* ------------------------------------------------------------------ */
/*  Categories                                                         */
/* ------------------------------------------------------------------ */
const CATEGORIES = [
  { key: '全部', label: '全部', icon: '' },
  { key: '技法', label: '技法 Technique', icon: '🧪' },
  { key: '器具', label: '器具 Equipment', icon: '🍸' },
  { key: '材料', label: '材料 Ingredient', icon: '🧊' },
  { key: '計量', label: '計量 Measurement', icon: '📐' },
  { key: '品飲', label: '品飲 Tasting', icon: '🍷' },
  { key: '風格', label: '風格 Style', icon: '📖' },
  { key: '製程', label: '製程 Production', icon: '🏭' },
] as const;

/* ------------------------------------------------------------------ */
/*  100+ Glossary Terms                                                */
/* ------------------------------------------------------------------ */
const GLOSSARY_TERMS: GlossaryTerm[] = [
  // ─── 技法 Technique (22) ──────────────────────────────────────────
  { en: 'Shake', zh: '搖盪', ja: 'シェイク', category: '技法', definition: '使用搖酒器將材料與冰塊一起劇烈搖晃，達到快速冷卻、稀釋與混合的效果。適用於含果汁、糖漿或蛋白的調酒。' },
  { en: 'Stir', zh: '攪拌', ja: 'ステア', category: '技法', definition: '使用吧匙在調酒杯中輕柔攪拌，適合純烈酒調酒如Martini、Manhattan，保持酒液清澈透明。' },
  { en: 'Build', zh: '直調', ja: 'ビルド', category: '技法', definition: '直接在杯中依序加入材料，無需額外器具。常用於Highball等簡單長飲調酒。' },
  { en: 'Muddle', zh: '搗壓', ja: 'マドル', category: '技法', definition: '用搗棒在杯底或搖酒器中壓碎水果、香草等材料以釋放風味。Mojito和Old Fashioned常用此技法。' },
  { en: 'Strain', zh: '過濾', ja: 'ストレイン', category: '技法', definition: '將調酒從搖酒器或調酒杯倒出時，使用隔冰器隔除冰塊與固體殘渣。' },
  { en: 'Double Strain', zh: '雙重過濾', ja: 'ダブルストレイン', category: '技法', definition: '在一般過濾之外額外使用細網篩，過濾碎冰、果肉和細小顆粒，讓酒液更加清澈。' },
  { en: 'Dry Shake', zh: '乾搖', ja: 'ドライシェイク', category: '技法', definition: '不加冰的搖盪，專門用於乳化蛋白或鷹嘴豆水，產生綿密泡沫。通常乾搖後再加冰搖盪一次。' },
  { en: 'Roll', zh: '滾動', ja: 'ロール', category: '技法', definition: '在兩個容器間來回倒動酒液，溫和地混合材料。Bloody Mary常用此技法，避免過度稀釋。' },
  { en: 'Layer / Float', zh: '分層/漂浮', ja: 'レイヤー', category: '技法', definition: '利用不同酒液的比重差異，沿吧匙背面緩緩倒入，疊出美麗的分層效果。B-52是經典分層調酒。' },
  { en: 'Flame', zh: '火焰', ja: 'フレイム', category: '技法', definition: '點火引燃高酒精度的烈酒或柑橘精油，增加視覺效果和焦香風味。操作時須注意安全。' },
  { en: 'Express', zh: '擠壓', ja: 'エクスプレス', category: '技法', definition: '擠壓柑橘皮使精油噴灑在酒面上，增添芳香。常用柳橙皮或檸檬皮進行。' },
  { en: 'Churn', zh: '攪動', ja: 'チャーン', category: '技法', definition: '用吧匙在碎冰中快速上下攪動，使酒液與碎冰充分混合。常見於Julep類調酒。' },
  { en: 'Swizzle', zh: '轉攪', ja: 'スウィズル', category: '技法', definition: '使用swizzle stick或吧匙在碎冰中快速旋轉，讓杯壁結霜。源自加勒比海的傳統技法。' },
  { en: 'Throwing', zh: '拋接', ja: 'スローイング', category: '技法', definition: '將酒液從高處倒至低處容器，增加空氣接觸。這是古老的調酒技法，可增添質感和柔和度。' },
  { en: 'Rinse', zh: '杯壁沖洗', ja: 'リンス', category: '技法', definition: '少量烈酒（如苦艾酒）塗抹杯壁後倒掉，為調酒增加微妙香氣層次。Sazerac必用此技法。' },
  { en: 'Infuse', zh: '浸泡', ja: 'インフューズ', category: '技法', definition: '將香草、水果或香料長時間浸漬在烈酒中萃取風味，製作風味烈酒的基本方法。' },
  { en: 'Fat-Wash', zh: '脂洗', ja: 'ファットウォッシュ', category: '技法', definition: '用融化的脂肪（如奶油、培根油）浸泡烈酒，冷凍後去除凝固脂肪，保留豐富油脂風味。' },
  { en: 'Sous Vide', zh: '真空低溫', ja: 'スーヴィッド', category: '技法', definition: '將材料真空密封後以精確低溫長時間萃取風味，可快速製作浸泡酒或糖漿，風味萃取更均勻。' },
  { en: 'Batch', zh: '批次', ja: 'バッチ', category: '技法', definition: '預先大量調配雞尾酒，適合派對或大量服務場合。需精確計算稀釋率和比例。' },
  { en: 'Carbonate', zh: '碳酸化', ja: 'カーボネート', category: '技法', definition: '使用氣泡水機或CO2鋼瓶將調酒注入二氧化碳，製作自製碳酸調酒。需注意壓力安全。' },
  { en: 'Whip Shake', zh: '輕搖', ja: 'ウィップシェイク', category: '技法', definition: '僅用少量碎冰快速短搖，使碎冰完全融化。常用於Tiki和碎冰調酒，控制稀釋。' },
  { en: 'Blend', zh: '攪打', ja: 'ブレンド', category: '技法', definition: '使用果汁機將冰塊與材料攪打成冰沙狀。Frozen Daiquiri和Piña Colada的必備技法。' },

  // ─── 器具 Equipment (16) ──────────────────────────────────────────
  { en: 'Jigger', zh: '量酒器', ja: 'ジガー', category: '器具', definition: '雙頭量杯，通常為1oz/2oz或30ml/45ml，用於精確測量酒液。是專業調酒師的必備工具。' },
  { en: 'Boston Shaker', zh: '波士頓搖酒器', ja: 'ボストンシェイカー', category: '器具', definition: '由一個金屬杯和一個玻璃杯（或兩個金屬杯）組成的搖酒器。專業調酒師最常使用的款式。' },
  { en: 'Cobbler Shaker', zh: '三件式搖酒器', ja: 'コブラーシェイカー', category: '器具', definition: '由杯身、內建過濾蓋和小蓋子三部分組成的搖酒器。適合初學者，日式調酒師也偏好此款。' },
  { en: 'Hawthorne Strainer', zh: '霍桑隔冰器', ja: 'ホーソンストレーナー', category: '器具', definition: '帶有彈簧圈的過濾器，搭配波士頓搖酒器使用。彈簧可攔截冰塊和大部分固體。' },
  { en: 'Julep Strainer', zh: '朱利普隔冰器', ja: 'ジュレップストレーナー', category: '器具', definition: '碗型打孔過濾器，搭配調酒杯使用。造型優雅，適合攪拌法調酒的過濾。' },
  { en: 'Bar Spoon', zh: '吧匙', ja: 'バースプーン', category: '器具', definition: '長柄螺旋攪拌匙，用於攪拌調酒、分層和測量。一匙約等於5ml，螺旋柄幫助順暢攪拌。' },
  { en: 'Muddler', zh: '搗棒', ja: 'マドラー', category: '器具', definition: '用於搗壓水果、草本和糖的木棒或不鏽鋼棒。底部通常有齒狀紋路增加摩擦力。' },
  { en: 'Mixing Glass', zh: '調酒杯', ja: 'ミキシンググラス', category: '器具', definition: '厚壁玻璃攪拌杯，用於攪拌法調酒。高品質款式常帶有優美刻紋，容量約500-700ml。' },
  { en: 'Fine Strainer', zh: '細網篩', ja: 'ファインストレーナー', category: '器具', definition: '細孔茶漏型過濾器，用於雙重過濾。能攔截碎冰、果肉和香草碎片，使酒液更加清澈。' },
  { en: 'Channel Knife', zh: '通道刀', ja: 'チャネルナイフ', category: '器具', definition: '用於削出長條螺旋狀柑橘皮的專用刀具，製作裝飾性的citrus twist。' },
  { en: 'Peeler', zh: 'Y型削皮器', ja: 'ピーラー', category: '器具', definition: '用於削取寬幅柑橘皮的工具。削出的皮片可做express噴油或裝飾用途。' },
  { en: 'Pour Spout', zh: '酒嘴', ja: 'ポアラー', category: '器具', definition: '安裝在酒瓶口的流量控制裝置，幫助穩定倒酒速度。自由倒酒法(free pour)的必備工具。' },
  { en: 'Speed Rail', zh: '快速酒架', ja: 'スピードレール', category: '器具', definition: '安裝在吧台工作區域的金屬瓶架，放置最常用的基酒，方便調酒師快速取用。' },
  { en: 'Lewis Bag', zh: '碎冰布袋', ja: 'ルイスバッグ', category: '器具', definition: '厚帆布袋，將冰塊放入後用木槌敲碎。能製作大小均勻的碎冰，適合Julep和Swizzle。' },
  { en: 'Absinthe Fountain', zh: '苦艾酒噴泉', ja: 'アブサンファウンテン', category: '器具', definition: '精美的玻璃冰水滴漏裝置，用於儀式性地將冰水慢慢滴入苦艾酒中，使其產生乳化濁變。' },
  { en: 'Citrus Press', zh: '柑橘壓汁器', ja: 'シトラスプレス', category: '器具', definition: '用於快速壓榨檸檬、萊姆等柑橘類水果的手動工具。新鮮果汁是優質調酒的關鍵。' },

  // ─── 材料 Ingredient (16) ─────────────────────────────────────────
  { en: 'Simple Syrup', zh: '糖漿', ja: 'シンプルシロップ', category: '材料', definition: '以1:1比例（重量）混合白砂糖與水煮溶而成的基礎甜味劑，是最常用的調酒糖漿。' },
  { en: 'Rich Syrup', zh: '濃糖漿', ja: 'リッチシロップ', category: '材料', definition: '以2:1比例（糖：水）製作的高濃度糖漿，質地更濃稠，甜度更高，保存期限更長。' },
  { en: 'Grenadine', zh: '紅石榴糖漿', ja: 'グレナデン', category: '材料', definition: '以石榴汁為基底的紅色糖漿。手工版用新鮮石榴汁和糖製作，風味遠勝市售加色素產品。' },
  { en: 'Orgeat', zh: '杏仁糖漿', ja: 'オルジェ', category: '材料', definition: '以杏仁為基底的乳白色糖漿，帶有杏仁和橙花香氣。Mai Tai的靈魂材料。' },
  { en: 'Bitters', zh: '苦精', ja: 'ビターズ', category: '材料', definition: '以高濃度酒精浸泡草本、香料等萃取的濃縮苦味劑。如同調酒的調味料，少量即可改變整杯風味。' },
  { en: 'Tincture', zh: '酊劑', ja: 'ティンクチャー', category: '材料', definition: '高濃度酒精萃取單一風味的濃縮液。與苦精不同，酊劑通常只含一種主要風味。' },
  { en: 'Shrub', zh: '灌木醋飲', ja: 'シュラブ', category: '材料', definition: '水果加糖加醋發酵製成的酸甜濃縮飲品。源自殖民時代的保存技術，近年在調酒界復興。' },
  { en: 'Oleo Saccharum', zh: '油糖', ja: 'オレオサッカルム', category: '材料', definition: '將柑橘皮與糖混合靜置，利用滲透壓萃取精油而成的糖漿。是製作Punch的傳統祕方。' },
  { en: 'Aquafaba', zh: '鷹嘴豆水', ja: 'アクアファバ', category: '材料', definition: '罐頭鷹嘴豆的浸泡液，可替代蛋白製作泡沫。素食友善的調酒選擇。' },
  { en: 'Egg White', zh: '蛋白', ja: '卵白', category: '材料', definition: '用於創造絲滑綿密泡沫的經典調酒材料。Whiskey Sour和Pisco Sour的標誌性口感來源。' },
  { en: 'Cream of Coconut', zh: '椰子奶油', ja: 'ココナッツクリーム', category: '材料', definition: '加糖椰子奶油，濃稠甜潤。Piña Colada的核心材料，注意與不甜的椰奶(coconut milk)區分。' },
  { en: 'Falernum', zh: '法勒南', ja: 'ファレナム', category: '材料', definition: '源自加勒比海的糖漿或利口酒，結合杏仁、薑、丁香和萊姆風味。Tiki調酒的經典材料。' },
  { en: 'Absinthe', zh: '苦艾酒', ja: 'アブサン', category: '材料', definition: '以苦艾草為主要原料的高酒精度蒸餾酒，帶有獨特茴香風味。曾被禁售近百年，現已合法。' },
  { en: 'Mezcal', zh: '梅斯卡爾', ja: 'メスカル', category: '材料', definition: '墨西哥龍舌蘭蒸餾酒，使用地下坑烤龍舌蘭心製成，帶有獨特煙燻風味。Tequila是其子類別。' },
  { en: 'Demerara Syrup', zh: '德梅拉拉糖漿', ja: 'デメララシロップ', category: '材料', definition: '以德梅拉拉紅糖製作的糖漿，帶有焦糖和太妃糖風味。比白糖漿多了深度和複雜性。' },
  { en: 'Honey Syrup', zh: '蜂蜜糖漿', ja: 'ハニーシロップ', category: '材料', definition: '蜂蜜與溫水以3:1或2:1稀釋，降低黏稠度使其更容易在冷飲中混合。Bee\'s Knees的關鍵材料。' },

  // ─── 計量 Measurement (12) ────────────────────────────────────────
  { en: 'ABV (Alcohol By Volume)', zh: '酒精濃度', ja: 'アルコール度数', category: '計量', definition: '酒精體積百分比，表示酒液中酒精所佔比例。例如40% ABV表示100ml酒液含40ml純酒精。' },
  { en: 'Proof', zh: '酒精標度', ja: 'プルーフ', category: '計量', definition: '美國制酒精標度等於ABV的兩倍。例如80 proof = 40% ABV。英國自 1816 年起的舊制約為 ABV 的 1.75 倍，1980 年改用 ABV。' },
  { en: 'Dash', zh: '少許', ja: 'ダッシュ', category: '計量', definition: '約0.6-0.9ml的微量計量單位，常用於苦精。快速倒出一下約為一dash。' },
  { en: 'Barspoon', zh: '吧匙量', ja: 'バースプーン', category: '計量', definition: '以吧匙為單位的計量，約等於5ml或1茶匙。常用於少量甜味劑或利口酒的添加。' },
  { en: 'Jigger (measure)', zh: '基格量', ja: 'ジガー', category: '計量', definition: '標準量酒單位，1 jigger = 1.5 oz = 約44ml。雙頭量酒器大端的容量。' },
  { en: 'Pony', zh: '波尼量', ja: 'ポニー', category: '計量', definition: '等於1 oz（約30ml）的量酒單位。通常為雙頭量酒器小端的容量。' },
  { en: 'Shot', zh: '一份', ja: 'ショット', category: '計量', definition: '一般指1至1.5 oz（30-44ml）的酒量，依各國標準不同。常用於快速飲用烈酒。' },
  { en: 'Finger', zh: '指幅', ja: 'フィンガー', category: '計量', definition: '以手指橫放在杯上測量的非正式單位。一指幅約等於3/4 oz的威士忌量。' },
  { en: 'Free Pour', zh: '自由倒酒', ja: 'フリーポア', category: '計量', definition: '不使用量杯，依靠計數倒酒時間來估計份量。專業調酒師常用，約4秒計數等於1.5oz。' },
  { en: 'Standard Drink', zh: '標準飲品', ja: 'スタンダードドリンク', category: '計量', definition: '含10至14克純酒精的飲品單位（各國定義不同）。用於衡量飲酒量和健康建議的基準。' },
  { en: 'Split', zh: '半份', ja: 'スプリット', category: '計量', definition: '將配方中的基酒份量一分為二，使用兩種不同烈酒各半。增加風味複雜度的常用手法。' },
  { en: 'Rinse (measure)', zh: '沖洗量', ja: 'リンス', category: '計量', definition: '極少量酒液（約1/4 oz以下），僅用於塗抹杯壁。常見於苦艾酒或泥煤威士忌的使用。' },

  // ─── 品飲 Tasting (16) ────────────────────────────────────────────
  { en: 'Nose', zh: '鼻感/香氣', ja: 'ノーズ', category: '品飲', definition: '品飲時的嗅覺感受，包含酒液散發的所有香氣。品酒的第一步通常是聞香。' },
  { en: 'Palate', zh: '口感', ja: 'パレット', category: '品飲', definition: '酒液入口後的味覺感受，包含甜、酸、苦、鹹和鮮味的綜合體驗。' },
  { en: 'Finish', zh: '餘韻', ja: 'フィニッシュ', category: '品飲', definition: '吞嚥後殘留在口中的風味及其持續時間。長餘韻通常被視為高品質的指標。' },
  { en: 'Body', zh: '酒體', ja: 'ボディ', category: '品飲', definition: '酒液在口中的厚度感和重量感。分為輕酒體、中等酒體和重酒體。受酒精度和糖分影響。' },
  { en: 'Mouthfeel', zh: '口腔觸感', ja: 'マウスフィール', category: '品飲', definition: '酒液在口中的物理觸感，包括滑順度、澀感、氣泡感、溫度感等非味覺的口腔感受。' },
  { en: 'Tannin', zh: '單寧', ja: 'タンニン', category: '品飲', definition: '來自葡萄皮、種子和橡木桶的多酚化合物，產生收斂乾澀感。紅酒和木桶陳年烈酒的重要元素。' },
  { en: 'Acidity', zh: '酸度', ja: 'アシディティ', category: '品飲', definition: '酒中酸味的強度。適當的酸度帶來清新活力，是調酒平衡的關鍵因素之一。' },
  { en: 'Dry', zh: '乾/不甜', ja: 'ドライ', category: '品飲', definition: '指殘糖量低、不甜的口感。Dry Martini即以不甜著稱。在葡萄酒和調酒中都是重要的風味描述。' },
  { en: 'Sweet', zh: '甜', ja: 'スウィート', category: '品飲', definition: '含糖量較高的甜潤口感。調酒中的甜味來源包括糖漿、利口酒、甜香艾酒等。' },
  { en: 'Umami', zh: '鮮味', ja: '旨味', category: '品飲', definition: '第五種基本味覺，帶有鹹鮮豐厚的滋味。在調酒中可透過番茄汁、味噌或昆布等食材引入。' },
  { en: 'Terroir', zh: '風土', ja: 'テロワール', category: '品飲', definition: '產地的氣候、土壤、地形等自然環境對原料風味的影響。葡萄酒和精品烈酒常強調風土特色。' },
  { en: 'Legs / Tears', zh: '酒淚', ja: 'レッグス', category: '品飲', definition: '搖晃酒杯後，酒液沿杯壁緩慢流下形成的液滴痕跡。與酒精度和糖分有關，非品質指標。' },
  { en: 'Bouquet', zh: '花束香', ja: 'ブーケ', category: '品飲', definition: '陳年後發展出的複雜香氣，區別於年輕酒的果香(aroma)。瓶中陳年和氧化會發展更豐富的花束香。' },
  { en: 'Oxidation', zh: '氧化', ja: '酸化', category: '品飲', definition: '酒液接觸空氣後產生的化學變化，可能改善或劣化風味。雪莉酒利用氧化發展獨特風味。' },
  { en: 'Decant', zh: '醒酒', ja: 'デキャンタージュ', category: '品飲', definition: '將酒液從瓶中倒入醒酒器，讓酒接觸空氣以釋放香氣、軟化單寧，或分離沉澱物。' },
  { en: 'Balance', zh: '平衡', ja: 'バランス', category: '品飲', definition: '調酒中甜、酸、苦、烈各元素的和諧程度。良好的平衡是一杯優秀調酒的核心標準。' },

  // ─── 風格 Style (14) ──────────────────────────────────────────────
  { en: 'Neat', zh: '純飲', ja: 'ストレート', category: '風格', definition: '不加冰、不加水，以室溫直接飲用烈酒。最能品嚐烈酒原始風味的飲用方式。' },
  { en: 'On the Rocks', zh: '加冰', ja: 'オンザロックス', category: '風格', definition: '在大冰塊上倒入烈酒或調酒飲用。冰塊緩慢融化會逐步稀釋和改變風味。' },
  { en: 'Up / Straight Up', zh: '冰鎮後不加冰', ja: 'アップ', category: '風格', definition: '經搖盪或攪拌冷卻後，過濾掉冰塊倒入冰鎮的雞尾酒杯中。Martini的經典呈現方式。' },
  { en: 'Dirty', zh: '混濁', ja: 'ダーティ', category: '風格', definition: '在Martini中加入橄欖汁（olive brine），使酒液呈現混濁狀。Dirty Martini是最常見的變體。' },
  { en: 'Perfect', zh: '完美', ja: 'パーフェクト', category: '風格', definition: '使用等量的甜香艾酒(sweet vermouth)和不甜香艾酒(dry vermouth)。Perfect Manhattan即用此比例。' },
  { en: 'Twist', zh: '加皮', ja: 'ツイスト', category: '風格', definition: '以柑橘皮作為裝飾，扭轉釋放精油。標註「with a twist」表示加檸檬皮裝飾。' },
  { en: 'Sour', zh: '酸味系', ja: 'サワー', category: '風格', definition: '由烈酒、柑橘汁和甜味劑組成的經典調酒結構。Whiskey Sour、Daiquiri都屬此家族。' },
  { en: 'Fizz', zh: '費茲', ja: 'フィズ', category: '風格', definition: 'Sour的延伸，額外加入蘇打水。Gin Fizz是代表作，Ramos Gin Fizz更加入奶油和蛋白。' },
  { en: 'Highball', zh: '高球', ja: 'ハイボール', category: '風格', definition: '烈酒加上大量碳酸飲料的長飲調酒。Whisky Highball在日本極為流行，講究冰塊和注氣技巧。' },
  { en: 'Tiki', zh: '提基', ja: 'ティキ', category: '風格', definition: '1930年代起源的熱帶風格調酒文化，特色是複雜配方、異國材料、蘭姆酒和華麗裝飾。' },
  { en: 'Cobbler', zh: '考伯勒', ja: 'コブラー', category: '風格', definition: '以碎冰、水果和糖為基礎的經典長飲風格。Sherry Cobbler是19世紀最流行的調酒之一。' },
  { en: 'Julep', zh: '朱利普', ja: 'ジュレップ', category: '風格', definition: '以碎冰、糖和薄荷為基礎的調酒風格。Mint Julep是肯塔基德比的官方飲品。' },
  { en: 'Punch', zh: '潘趣', ja: 'パンチ', category: '風格', definition: '多人分享的大型調酒，通常混合烈酒、柑橘、糖、水和香料。是現代雞尾酒文化的始祖。' },
  { en: 'Flip', zh: '翻轉', ja: 'フリップ', category: '風格', definition: '含全蛋的調酒風格，口感濃郁滑順。歷史上以熱飲為主，現代則多為冷飲。' },

  // ─── 製程 Production (13) ─────────────────────────────────────────
  { en: 'Distillation', zh: '蒸餾', ja: '蒸留', category: '製程', definition: '加熱發酵液使酒精蒸發後冷凝收集，提高酒精度並純化風味的核心製程。所有烈酒都經過蒸餾。' },
  { en: 'Fermentation', zh: '發酵', ja: '発酵', category: '製程', definition: '酵母將糖分轉化為酒精和二氧化碳的生化過程。是所有酒精飲料的起點。' },
  { en: 'Aging / Maturation', zh: '陳年', ja: '熟成', category: '製程', definition: '將烈酒存放在橡木桶中，讓酒液與木材交互作用，發展顏色、香氣和風味的過程。' },
  { en: 'Malting', zh: '製麥', ja: 'モルティング', category: '製程', definition: '將大麥浸水發芽後烘乾的過程，啟動酵素將澱粉轉化為可發酵糖分。威士忌和啤酒的關鍵步驟。' },
  { en: 'Mashing', zh: '糖化', ja: 'マッシング', category: '製程', definition: '將磨碎的麥芽與熱水混合，讓酵素將澱粉轉化為糖的過程。產出的甜液稱為麥汁(wort)。' },
  { en: 'Pot Still', zh: '壺式蒸餾器', ja: 'ポットスチル', category: '製程', definition: '傳統銅製蒸餾器，以批次方式蒸餾。保留較多原料風味和個性，常見於威士忌和干邑白蘭地。' },
  { en: 'Column Still', zh: '柱式蒸餾器', ja: 'コラムスチル', category: '製程', definition: '連續式蒸餾設備，可不間斷運作。產出更純淨、更高酒精度的烈酒，常用於伏特加和穀物威士忌。' },
  { en: 'Charring', zh: '炭化', ja: 'チャーリング', category: '製程', definition: '用火焰燒烤橡木桶內壁使其炭化。炭化層如同過濾器，賦予威士忌焦糖和香草風味。' },
  { en: 'Angel\'s Share', zh: '天使份額', ja: 'エンジェルズシェア', category: '製程', definition: '陳年過程中透過木桶蒸發損失的酒液，每年約2-4%。浪漫的說法是天使偷喝了這部分。' },
  { en: 'Blending', zh: '調配', ja: 'ブレンディング', category: '製程', definition: '將不同來源、年份或批次的烈酒混合，達到一致風味的技藝。調配師(Master Blender)是極受尊敬的職位。' },
  { en: 'Cask Strength', zh: '桶強', ja: 'カスクストレングス', category: '製程', definition: '直接從桶中取出、未加水稀釋的原酒。通常酒精度在50-65% ABV之間，風味更加濃縮強烈。' },
  { en: 'Single Malt', zh: '單一麥芽', ja: 'シングルモルト', category: '製程', definition: '由單一蒸餾廠使用100%大麥麥芽以壺式蒸餾製成的威士忌。展現蒸餾廠的獨特風格。' },
  { en: 'Solera', zh: '索雷拉系統', ja: 'ソレラ', category: '製程', definition: '源自西班牙的分級陳年系統，年輕酒不斷補入老酒桶中混合。雪莉酒和部分蘭姆酒採用此法。' },

  /* ── 附來源的新增術語 ── */
  { en: 'Directional Freezing', zh: '定向冷凍', ja: 'ディレクショナルフリージング', category: '技法', definition: '讓水只從一個方向結冰以製作透明冰的方法，由 Camper English 於 2009 年在 Alcademics 發表。最簡單的做法是把硬殼保冷箱裝水、開蓋放進冷凍庫，冰由上往下結，只有最後約 25% 會混濁。', source: { name: 'Alcademics: What is Directional Freezing?', url: 'https://alcademics.com/what-is-directional-freezing/' } },
  { en: 'Clarified Milk Punch', zh: '澄清牛奶潘趣', ja: 'クラリファイドミルクパンチ', category: '技法', definition: '把酸性調酒倒入牛奶使蛋白凝結，再過濾掉凝乳與懸浮物，得到清澈的酒液。常見比例是牛奶占 20%。牛奶潘趣最早的食譜紀錄出自 1711 年的烹飪書。', source: { name: 'Wikipedia: Milk punch', url: 'https://en.wikipedia.org/wiki/Milk_punch' } },
  { en: 'Swizzle Stick', zh: '轉攪棒', ja: 'スウィズルスティック', category: '器具', definition: '用來轉攪碎冰調酒的細棒。最初是 18 世紀西印度群島的蘭姆酒莊園以 Quararibea turbinata 樹的分岔枝條製成，馬丁尼克稱為 bois lélé。', source: { name: 'Wikipedia: Swizzle stick', url: 'https://en.wikipedia.org/wiki/Swizzle_stick' } },
  { en: 'Atomizer', zh: '霧化噴瓶', ja: 'アトマイザー', category: '器具', definition: '把苦艾酒或香艾酒噴成細霧、附著在杯壁或酒面的小噴瓶。用途與杯壁沖洗相同，但用量更少；以 Cocktail Kingdom 的款式為例，每按一下約 0.06ml。', source: { name: 'Difford\'s Guide: Cocktail Kingdom Atomizer', url: 'https://www.diffordsguide.com/bar-equipment-and-barware/248/cocktail-kingdom-atomizer' } },
  { en: 'Cocktail Glass', zh: '雞尾酒杯', ja: 'カクテルグラス', category: '器具', definition: '倒圓錐形杯身的高腳杯，主要盛裝冰鎮後不加冰的調酒，常與馬丁尼杯互稱。', source: { name: 'Wikipedia: Cocktail glass', url: 'https://en.wikipedia.org/wiki/Cocktail_glass' } },
  { en: 'Coupe', zh: '碟形香檳杯', ja: 'クープグラス', category: '器具', definition: '淺而寬的高腳杯，與笛型杯並列為最常見的兩種香檳杯，容量約 180–240ml。', source: { name: 'Wikipedia: Champagne glass', url: 'https://en.wikipedia.org/wiki/Champagne_glass' } },
  { en: 'Champagne Flute', zh: '笛型香檳杯', ja: 'フルートグラス', category: '器具', definition: '杯身細長的高腳杯，容量約 180–200ml。', source: { name: 'Wikipedia: Champagne glass', url: 'https://en.wikipedia.org/wiki/Champagne_glass' } },
  { en: 'Old Fashioned Glass', zh: '古典杯', ja: 'ロックグラス', category: '器具', definition: '又稱 Rocks 或 Lowball。寬口厚底的矮杯，容量約 180–300ml；厚底讓材料可以直接在杯中搗壓。', source: { name: 'Wikipedia: Old fashioned glass', url: 'https://en.wikipedia.org/wiki/Old_fashioned_glass' } },
  { en: 'Collins Glass', zh: '柯林斯杯', ja: 'コリンズグラス', category: '器具', definition: '平底直身的高杯，容量約 300–410ml，比高球杯（約 240–350ml）大。', source: { name: 'Wikipedia: Tall glass', url: 'https://en.wikipedia.org/wiki/Tall_glass' } },
  { en: 'Vermouth', zh: '香艾酒', ja: 'ベルモット', category: '材料', definition: '以草本、根、樹皮與香料調味的加烈葡萄酒，多為 16–18% ABV，現代版本於 18 世紀中後期起源於都靈。名稱來自德文的苦艾（Wermut），但與苦艾酒（Absinthe）是不同的酒。', source: { name: 'Wikipedia: Vermouth', url: 'https://en.wikipedia.org/wiki/Vermouth' } },
  { en: 'Fortified Wine', zh: '加烈葡萄酒', ja: '酒精強化ワイン', category: '材料', definition: '加入蒸餾酒（多為白蘭地）的葡萄酒，如波特、雪莉、馬德拉、瑪薩拉與香艾酒。加烈最初是為了保存。', source: { name: 'Wikipedia: Fortified wine', url: 'https://en.wikipedia.org/wiki/Fortified_wine' } },
  { en: 'Sherry', zh: '雪莉酒', ja: 'シェリー', category: '材料', definition: '西班牙赫雷斯一帶以白葡萄釀造的加烈葡萄酒。發酵完成後才加烈，因此多數原本不甜；Fino 與 Manzanilla 加烈到 15.5%，Oloroso 至少 17%。', source: { name: 'Wikipedia: Sherry', url: 'https://en.wikipedia.org/wiki/Sherry' } },
  { en: 'Quinquina', zh: '金雞納酒', ja: 'キンキナ', category: '材料', definition: '以金雞納樹皮（奎寧的來源）調味的加香葡萄酒，屬於餐前酒，如 Lillet Blanc、Cocchi Americano、Dubonnet、Byrrh。', source: { name: 'Wikipedia: Quinquina', url: 'https://en.wikipedia.org/wiki/Quinquina' } },
  { en: 'Amaro', zh: '義式苦酒', ja: 'アマーロ', category: '材料', definition: '義大利的苦甜草本利口酒，多在餐後飲用，酒精度約 16–40%。以草本、根、花、樹皮或柑橘皮浸泡，再加焦糖糖漿。沒有正式定義。', source: { name: 'Wikipedia: Amaro (liqueur)', url: 'https://en.wikipedia.org/wiki/Amaro_(liqueur)' } },
  { en: 'Fernet', zh: '費奈特', ja: 'フェルネット', category: '材料', definition: '苦味強烈的一種 Amaro，通常含沒藥、大黃、洋甘菊、荳蔻、蘆薈與番紅花。阿根廷的消費量占全球 75% 以上，多與可樂混合。', source: { name: 'Wikipedia: Fernet', url: 'https://en.wikipedia.org/wiki/Fernet' } },
  { en: 'Crème de …', zh: '濃甜利口酒', ja: 'クレーム・ド', category: '材料', definition: '歐盟規定以「Crème de」命名的利口酒每公升至少含 250 克糖，黑醋栗的 Crème de cassis 須超過 400 克。名稱指濃稠口感，不含奶油。', source: { name: 'Regulation (EU) 2019/787, Annex I', url: 'https://www.legislation.gov.uk/eur/2019/787/annex/I' } },
  { en: 'Triple Sec', zh: '橙味利口酒', ja: 'トリプルセック', category: '材料', definition: '源自法國的柳橙風味利口酒，酒精度通常 20–40%。Margarita、Cosmopolitan 與 Sidecar 都會用到。', source: { name: 'Wikipedia: Triple sec', url: 'https://en.wikipedia.org/wiki/Triple_sec' } },
  { en: 'Curaçao', zh: '庫拉索酒', ja: 'キュラソー', category: '材料', definition: '以加勒比海庫拉索島的苦橙品種 Laraha 的乾燥果皮調味的利口酒。常見橙色的 Dry Curaçao 與染成藍色的 Blue Curaçao。', source: { name: 'Wikipedia: Curaçao (liqueur)', url: 'https://en.wikipedia.org/wiki/Cura%C3%A7ao_(liqueur)' } },
  { en: 'Pimento Dram', zh: '多香果利口酒', ja: 'ピメントドラム', category: '材料', definition: '又稱 Allspice Dram。以蘭姆酒浸泡多香果的牙買加利口酒，風味令人聯想到丁香、肉桂與肉豆蔻，1850 年代起就有販售。', source: { name: 'Wikipedia: Pimento dram', url: 'https://en.wikipedia.org/wiki/Pimento_dram' } },
  { en: 'Old Tom Gin', zh: '老湯姆琴酒', ja: 'オールドトムジン', category: '材料', definition: '18 世紀英格蘭流行的琴酒，比倫敦干琴酒稍甜、比荷蘭的 Jenever 稍乾，因此被稱為「失落的環節」。近年隨精釀調酒運動復甦。', source: { name: 'Wikipedia: Old Tom gin', url: 'https://en.wikipedia.org/wiki/Old_Tom_gin' } },
  { en: 'London Dry Gin', zh: '倫敦干琴酒', ja: 'ロンドンドライジン', category: '材料', definition: '歐盟規定 London gin 的風味只能來自與天然植物原料一起蒸餾，不得染色，每公升含糖不超過 0.1 克，最低 37.5%。這是製法規範，不限定在倫敦生產。', source: { name: 'Regulation (EU) 2019/787, Annex I', url: 'https://www.legislation.gov.uk/eur/2019/787/annex/I' } },
  { en: 'Jenever', zh: '荷蘭琴酒', ja: 'ジュネヴァ', category: '材料', definition: '荷蘭、比利時及鄰近法、德地區的杜松子風味傳統烈酒，最初以蒸餾麥芽酒（moutwijn）製成。傳入英國後演變為現代琴酒，名稱受歐盟原產地保護。', source: { name: 'Wikipedia: Jenever', url: 'https://en.wikipedia.org/wiki/Jenever' } },
  { en: 'Rhum Agricole', zh: '農業蘭姆酒', ja: 'アグリコールラム', category: '材料', definition: '以新鮮甘蔗汁而非糖蜜製成的蘭姆酒，多產自海地、馬丁尼克與瓜地洛普。「AOC Martinique Rhum Agricole」是馬丁尼克專屬的法定產區名稱。', source: { name: 'Wikipedia: Rhum agricole', url: 'https://en.wikipedia.org/wiki/Rhum_agricole' } },
  { en: 'Sotol', zh: '索托爾', ja: 'ソトル', category: '材料', definition: '以奇瓦瓦沙漠的 Dasylirion 屬植物製成的墨西哥烈酒。2002 年取得法定產區名稱，只能在奇瓦瓦、科阿韋拉與杜蘭戈三州生產。', source: { name: 'Wikipedia: Sotol', url: 'https://en.wikipedia.org/wiki/Sotol' } },
  { en: 'Raicilla', zh: '萊西亞', ja: 'ライシージャ', category: '材料', definition: '墨西哥哈利斯科州西南部的龍舌蘭屬烈酒，約有 300 年歷史，受原產地名稱保護。名稱意為「小根」。', source: { name: 'Wikipedia: Raicilla', url: 'https://en.wikipedia.org/wiki/Raicilla' } },
  { en: 'Citric Acid', zh: '檸檬酸', ja: 'クエン酸', category: '材料', definition: '檸檬與萊姆的主要酸味來源，1784 年由化學家 Scheele 從檸檬汁中結晶分離。粉末狀的檸檬酸可用來調整酸度與製作超級果汁。', source: { name: 'Wikipedia: Citric acid', url: 'https://en.wikipedia.org/wiki/Citric_acid' } },
  { en: 'Malic Acid', zh: '蘋果酸', ja: 'リンゴ酸', category: '材料', definition: '帶來水果酸味的有機酸，也是食品添加物，1785 年首次從蘋果汁中分離，名稱來自拉丁文的「蘋果」。與檸檬酸一起用於超級果汁。', source: { name: 'Wikipedia: Malic acid', url: 'https://en.wikipedia.org/wiki/Malic_acid' } },
  { en: 'Super Juice', zh: '超級果汁', ja: 'スーパージュース', category: '材料', definition: '美國路易維爾調酒師 Nickle Morris 研發的柑橘汁替代品：以檸檬酸與蘋果酸萃取果皮精油，再加水與原本的果汁攪打過濾。冷藏約可放 1–2 週，產量比直接榨汁多好幾倍。', source: { name: 'VinePair: Super Juice', url: 'https://vinepair.com/articles/what-is-super-juice-citrus/' } },
  { en: 'Oleo Citrate', zh: '酸萃柑橘油', ja: 'オレオシトレート', category: '材料', definition: '柑橘皮與酸粉混合靜置後釋出的精油漿，是超級果汁的基底。概念類似 Oleo Saccharum，但以酸取代糖。', source: { name: 'Punch: Super Juice', url: 'https://punchdrink.com/articles/super-juice-lime-daiquiri-recipe/' } },
  { en: 'No Age Statement (NAS)', zh: '無年份標示', ja: 'ノンエイジ', category: '計量', definition: '酒標上沒有標示年份的威士忌。以蘇格蘭威士忌來說，唯一的保證是瓶中所有酒液都至少陳年三年。', source: { name: 'Wikipedia: Scotch whisky', url: 'https://en.wikipedia.org/wiki/Scotch_whisky' } },
  { en: 'Louche', zh: '乳化濁變', ja: 'ウゾ効果', category: '品飲', definition: '又稱 Ouzo effect。茴香類烈酒（苦艾酒、Ouzo、Pastis 等）加水後，原本溶於酒精的茴香腦析出成微小油滴，散射光線而變成乳白色。', source: { name: 'Wikipedia: Ouzo effect', url: 'https://en.wikipedia.org/wiki/Ouzo_effect' } },
  { en: 'Apéritif', zh: '餐前酒', ja: 'アペリティフ', category: '風格', definition: '餐前飲用以開胃的酒，通常不甜，如香艾酒、香檳、Fino 雪莉。字源是拉丁文的「打開」。', source: { name: 'Wikipedia: Apéritif and digestif', url: 'https://en.wikipedia.org/wiki/Ap%C3%A9ritif_and_digestif' } },
  { en: 'Digestif', zh: '餐後酒', ja: 'ディジェスティフ', category: '風格', definition: '餐後飲用的酒，義大利的 Amaro 與格拉帕都常在此時飲用。', source: { name: 'Wikipedia: Apéritif and digestif', url: 'https://en.wikipedia.org/wiki/Ap%C3%A9ritif_and_digestif' } },
  { en: 'Crusta', zh: '克拉斯塔', ja: 'クラスタ', category: '風格', definition: '得名於杯緣的一圈糖霜，由紐奧良調酒師 Joseph Santini 創作，Jerry Thomas 於 1862 年首次刊載配方。', source: { name: 'Wikipedia: Brandy crusta', url: 'https://en.wikipedia.org/wiki/Brandy_crusta' } },
  { en: 'Michelada', zh: '米切拉達', ja: 'ミチェラーダ', category: '風格', definition: '墨西哥的啤酒調酒，以啤酒、萊姆汁、醬料、香料與辣椒調製，盛在冰鎮並沾鹽的杯中。', source: { name: 'Wikipedia: Michelada', url: 'https://en.wikipedia.org/wiki/Michelada' } },
  { en: 'Batida', zh: '巴蒂達', ja: 'バチーダ', category: '風格', definition: '以卡莎薩、果汁或椰奶與糖調製的巴西調酒，加冰搖盪或攪打。名稱在葡萄牙文中意為「搖過的」。', source: { name: 'Wikipedia: Batida', url: 'https://en.wikipedia.org/wiki/Batida' } },
  { en: 'Bottled in Bond', zh: '保稅裝瓶', ja: 'ボトルド・イン・ボンド', category: '製程', definition: '美國 1897 年法案訂立的標示：由單一酒廠在同一蒸餾季完成，在政府監管下陳年至少四年，並以 100 proof（50% ABV）裝瓶。', source: { name: 'Wikipedia: Bottled in bond', url: 'https://en.wikipedia.org/wiki/Bottled_in_bond' } },
  { en: 'Sour Mash', zh: '酸醪', ja: 'サワーマッシュ', category: '製程', definition: '把前一批發酵後的醪液加入新的糖化醪，調整酸度並抑制雜菌。Jim Beam 與 Jack Daniel\'s 都採用此法。', source: { name: 'Wikipedia: Sour mash', url: 'https://en.wikipedia.org/wiki/Sour_mash' } },
  { en: 'Small Batch', zh: '小批次', ja: 'スモールバッチ', category: '製程', definition: '以相對少量的精選酒桶調和而成的威士忌。美國聯邦法規沒有定義這個詞，實際數量由酒廠自行決定。', source: { name: 'Wikipedia: Small batch whiskey', url: 'https://en.wikipedia.org/wiki/Small_batch_whiskey' } },
  { en: 'Single Pot Still', zh: '單一壺式蒸餾', ja: 'シングルポットスチル', category: '製程', definition: '愛爾蘭威士忌的一種：由單一蒸餾廠以發芽與未發芽大麥混合，在壺式蒸餾器中蒸餾，兩種大麥各至少占 30%。起源於規避 1785 年開徵的麥芽稅。', source: { name: 'Wikipedia: Single pot still whiskey', url: 'https://en.wikipedia.org/wiki/Single_pot_still_whiskey' } },
  { en: 'Reposado', zh: '短陳（龍舌蘭）', ja: 'レポサド', category: '製程', definition: '在橡木桶中陳年至少兩個月的 Tequila，西班牙文意為「休息過的」。', source: { name: 'Wikipedia: Tequila', url: 'https://en.wikipedia.org/wiki/Tequila' } },
  { en: 'Añejo', zh: '陳年（龍舌蘭）', ja: 'アネホ', category: '製程', definition: '在橡木桶中陳年至少一年的 Tequila；陳年滿三年的稱為 Extra Añejo，是 2006 年起新增的等級。', source: { name: 'Wikipedia: Tequila', url: 'https://en.wikipedia.org/wiki/Tequila' } },
  { en: 'Flor', zh: '酒花（雪莉）', ja: 'フロール', category: '製程', definition: '雪莉酒表面自然形成的酵母膜，能隔絕氧氣並帶來新鮮麵包般的風味。酒桶只裝到約六分之五滿，好讓它生長；Fino 與 Manzanilla 全程在酒花下熟成。', source: { name: 'Wikipedia: Flor', url: 'https://en.wikipedia.org/wiki/Flor' } },
  { en: 'Dunder', zh: '蒸餾殘液', ja: 'ダンダー', category: '製程', definition: '蘭姆酒蒸餾後留在蒸餾器中的液體，加進下一批發酵液可降低 pH 並提供酵母養分，是牙買加蘭姆酒的傳統風味來源，作用類似波本的酸醪。', source: { name: 'Wikipedia: Dunder', url: 'https://en.wikipedia.org/wiki/Dunder' } },
  { en: 'Kōji', zh: '麴', ja: '麹', category: '製程', definition: '以 Aspergillus oryzae 等黴菌培養在米、大麥上製成，能把澱粉分解為糖，用於清酒、燒酎、醬油與味噌。沖繩泡盛使用黑麴。', source: { name: 'Wikipedia: Aspergillus oryzae', url: 'https://en.wikipedia.org/wiki/Aspergillus_oryzae' } },
  { en: 'Qū', zh: '酒麴', ja: '麹子', category: '製程', definition: '釀造中國白酒的發酵劑，多以小麥或米製成，能讓糖化與發酵同時進行，並以固態方式發酵。', source: { name: 'Wikipedia: Baijiu', url: 'https://en.wikipedia.org/wiki/Baijiu' } },
  { en: 'Pomace', zh: '果渣', ja: '搾りかす', category: '製程', definition: '葡萄、橄欖或其他水果榨汁後剩下的果皮、果肉、籽與梗。葡萄果渣可蒸餾成格拉帕、Orujo 等果渣白蘭地。', source: { name: 'Wikipedia: Pomace', url: 'https://en.wikipedia.org/wiki/Pomace' } },
  { en: 'Phylloxera', zh: '根瘤蚜蟲', ja: 'フィロキセラ', category: '製程', definition: '吸食葡萄根部與葉片汁液的微小昆蟲。19 世紀末的疫情摧毀了歐洲（尤其是法國）大部分的釀酒葡萄園。', source: { name: 'Wikipedia: Phylloxera', url: 'https://en.wikipedia.org/wiki/Phylloxera' } },
];

/* ------------------------------------------------------------------ */
/*  Alphabet list                                                      */
/* ------------------------------------------------------------------ */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/* ------------------------------------------------------------------ */
/*  Page Component                                                     */
/* ------------------------------------------------------------------ */
export default function GlossaryPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('全部');
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return GLOSSARY_TERMS.filter((t) => {
      const matchCategory = activeCategory === '全部' || t.category === activeCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        t.en.toLowerCase().includes(q) ||
        t.zh.includes(q) ||
        t.ja.includes(q) ||
        t.definition.includes(q) ||
        t.category.includes(q)
      );
    });
  }, [search, activeCategory]);

  const grouped = useMemo(() => {
    const map: Record<string, GlossaryTerm[]> = {};
    for (const t of filtered) {
      const letter = t.en[0].toUpperCase();
      if (!map[letter]) map[letter] = [];
      map[letter].push(t);
    }
    const sorted = Object.keys(map).sort();
    return sorted.map((letter) => ({
      letter,
      terms: map[letter].sort((a, b) => a.en.localeCompare(b.en)),
    }));
  }, [filtered]);

  const activeLetters = useMemo(() => new Set(grouped.map((g) => g.letter)), [grouped]);

  const scrollToLetter = useCallback((letter: string) => {
    const el = document.getElementById(`letter-${letter}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const categoryIcon = (cat: string) => {
    const found = CATEGORIES.find((c) => c.key === cat);
    return found?.icon ?? '';
  };

  return (
    <main className="min-h-screen bg-bg-primary">
      {/* ── Header ────────────────────────────────────────────── */}
      <section className="px-6 pt-24 pb-6 max-w-5xl mx-auto text-center animate-fade-in-up">
        <Link
          href="/"
          className="inline-block font-mono text-xs text-charcoal-500 hover:text-neon-amber transition-colors mb-6"
        >
          ← 返回首頁 / Back Home
        </Link>

        <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-gradient-amber leading-tight mb-4">
          💬 調酒術語辭典
        </h1>
        <p className="font-mono text-sm md:text-base text-text-secondary max-w-2xl mx-auto mb-2">
          Cocktail Glossary
        </p>
        <p className="text-text-secondary text-sm max-w-2xl mx-auto">
          從 Absinthe 到 Whip Shake——收錄 {GLOSSARY_TERMS.length} 個調酒術語，中英日三語對照
        </p>
        <div className="divider-amber mt-8 mb-2" />
      </section>

      {/* ── Sticky search + filters ──────────────────────────── */}
      <div className="sticky top-16 z-30 bg-bg-primary/80 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 py-4 space-y-3">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋術語 — 中文 / English / 日本語 ..."
              className="input-neon w-full pl-10 pr-4 py-3 text-sm"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-500 pointer-events-none">
              🔍
            </span>
          </div>

          {/* Category pills + result count */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`
                  font-mono text-xs px-3 py-1.5 rounded-full border transition-all duration-200 whitespace-nowrap
                  ${
                    activeCategory === cat.key
                      ? 'btn-neon-amber'
                      : 'border-charcoal-700 text-charcoal-400 hover:border-neon-amber/50 hover:text-neon-amber'
                  }
                `}
              >
                {cat.icon ? `${cat.icon} ` : ''}{cat.label}
              </button>
            ))}

            <span className="ml-auto font-mono text-xs text-charcoal-500 whitespace-nowrap">
              找到 {filtered.length} 個術語
            </span>
          </div>
        </div>
      </div>

      {/* ── Body: sidebar + list ─────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6 py-8 flex gap-4">
        {/* A-Z sidebar (desktop) */}
        {/*
          26 個字母約需 836px；在一般筆電（視窗高 720–900px）中放不下。
          先前沒有限制高度，sticky 讓整條列跟著頁面固定，
          落在畫面外的 R 之後字母因此永遠點不到。
          改為限制在視窗高度內並允許側欄自行捲動。
        */}
        <nav
          className="hidden lg:flex flex-col items-center gap-1 sticky top-44 self-start pt-2
                     max-h-[calc(100vh-12rem)] overflow-y-auto scrollbar-thin overscroll-contain"
          aria-label="字母快速跳段"
        >
          {ALPHABET.map((letter) => (
            <button
              key={letter}
              onClick={() => scrollToLetter(letter)}
              disabled={!activeLetters.has(letter)}
              className={`
                /* shrink-0：字母數超出側欄高度時，flex 預設會壓縮它們——
                   h-7（28px）被壓成 16px，小到按不準。改為維持尺寸、讓側欄自己捲動。 */
                font-mono text-xs w-7 h-7 shrink-0 rounded flex items-center justify-center transition-all duration-150
                ${
                  activeLetters.has(letter)
                    ? 'text-neon-amber hover:bg-neon-amber/10 cursor-pointer'
                    : 'text-charcoal-700 cursor-default'
                }
              `}
              aria-label={`Jump to ${letter}`}
            >
              {letter}
            </button>
          ))}
        </nav>

        {/* Term list */}
        <div ref={listRef} className="flex-1 space-y-10 min-w-0">
          {grouped.length === 0 && (
            <div className="text-center py-20 text-charcoal-500 font-mono text-sm">
              找不到符合的術語 — 試試其他關鍵字？
            </div>
          )}

          {grouped.map(({ letter, terms }) => (
            <section key={letter} id={`letter-${letter}`} className="scroll-mt-44">
              {/* Letter heading */}
              <div className="flex items-center gap-3 mb-4">
                <span className="font-display text-3xl text-gradient-amber">{letter}</span>
                <div className="flex-1 h-px bg-gradient-to-r from-neon-amber/30 to-transparent" />
              </div>

              {/* Cards */}
              <div className="grid gap-3">
                {terms.map((t) => (
                  <div
                    key={t.en}
                    className="glass-card p-4 md:p-5 hover:border-neon-amber/60 transition-all duration-300 group"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-1.5">
                      {/* English name */}
                      <span className="font-display text-lg md:text-xl text-neon-amber group-hover:text-neon-glow-amber transition-all">
                        {t.en}
                      </span>
                      {/* Chinese */}
                      <span className="text-text-warm text-sm md:text-base font-medium">
                        {t.zh}
                      </span>
                      {/* Japanese */}
                      <span className="text-charcoal-400 text-xs md:text-sm font-mono">
                        {t.ja}
                      </span>
                    </div>

                    {/* Category pill */}
                    <span className="inline-block font-mono text-[10px] px-2 py-0.5 rounded-full border border-charcoal-700 text-charcoal-400 mb-2">
                      {categoryIcon(t.category)} {t.category}
                    </span>

                    {/* Definition */}
                    <p className="text-text-secondary text-sm leading-relaxed">
                      {t.definition}
                    </p>
                    {t.source && <SourceLinks sources={[t.source]} className="mt-2" />}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="max-w-5xl mx-auto px-6 py-12 text-center">
        <p className="font-mono text-xs text-charcoal-600">
          共收錄 {GLOSSARY_TERMS.length} 個調酒術語 · MixMaster 調酒術語辭典
        </p>
      </footer>
    </main>
  );
}
