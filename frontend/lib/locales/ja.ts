import type { TranslationSet } from '../i18n'
import { RECIPE_COUNT } from '../counts'

const ja: TranslationSet = {
  // Navigation
  nav_home: 'ホーム',
  nav_engine: 'レシピエンジン',
  nav_recipes: 'レシピ集',
  nav_academy: 'カクテル学院',
  nav_tools: 'ツール',
  nav_myBar: 'マイバー',
  nav_mySpace: 'マイスペース',
  nav_favorites: 'お気に入り',
  nav_allFeatures: '全機能',
  nav_prep: '下準備工房',
  nav_batch: 'バッチ計算',
  nav_compare: 'レシピ比較',
  nav_quiz: 'クイズ',
  nav_search: 'レシピを検索…',
  nav_flavorPref: 'フレーバー設定',

  // Mega menu columns
  mega_create: 'クリエイト',
  mega_mySpace: 'マイスペース',
  mega_tools: 'ツール',
  mega_learn: 'ラーニング',

  // Mega menu items
  mega_engineDesc: 'AI駆動のフレーバーペアリング',
  mega_recipesDesc: `${RECIPE_COUNT}のクラシック＆創作レシピ`,
  mega_prepDesc: 'シロップ・ビターズ・インフュージョン',
  mega_compareDesc: 'レーダーチャートで並列比較',
  mega_dashboardLabel: 'ダッシュボード',
  mega_dashboardDesc: '統計データと学習進捗',
  mega_myBarDesc: '在庫管理とレシピ提案',
  mega_favoritesDesc: '保存レシピとテイスティングノート',
  mega_achievementsLabel: 'アチーブメント',
  mega_achievementsDesc: 'チャレンジ＆マイルストーン解除',
  mega_batchDesc: '複数人分の自動スケーリング',
  mega_abvLabel: 'ABV計算',
  mega_abvDesc: 'アルコール度数をリアルタイム計算',
  mega_costLabel: 'コスト計算',
  mega_costDesc: '一杯あたりの原価計算',
  mega_convertLabel: '単位変換',
  mega_convertDesc: 'oz・ml・cl 相互変換',
  mega_academyDesc: '体系的な知識ベース',
  mega_wineLabel: 'ワイン百科',
  mega_wineDesc: '産地・品種・ヴィンテージ',
  mega_spiritsLabel: 'スピリッツ百科',
  mega_spiritsDesc: '蒸留・熟成・フレーバー',
  mega_techniquesLabel: 'テクニックガイド',
  mega_techniquesDesc: '10種のバーテンディング手法',
  mega_quizDesc: '40問チャレンジ',
  mega_flavorWheelLabel: 'フレーバーホイール',
  mega_flavorWheelDesc: 'フレーバーの視覚的探索',
  mega_worldMapLabel: 'ワールドマップ',
  mega_worldMapDesc: '世界のテロワール探索',
  mega_historyLabel: '歴史タイムライン',
  mega_historyDesc: '数千年のカクテル文明',
  mega_hallOfFameLabel: '殿堂',
  mega_hallOfFameDesc: '15人の伝説的バーテンダー',

  // Common UI
  loading: '読み込み中…',
  error: 'エラーが発生しました',
  back: '戻る',
  search: '検索',
  filter: 'フィルター',
  viewMore: 'もっと見る',
  viewAll: 'すべて表示',
  close: '閉じる',
  save: '保存',
  reset: 'リセット',
  confirm: '確認',
  cancel: 'キャンセル',
  submit: '送信',
  searchPlaceholder: 'レシピ、材料、テクニックを検索…',

  // Homepage
  home_subtitle: '⟡ Cyberpunk Speakeasy ⟡',
  home_tagline: '「一本の酒を知ることから、一杯の芸術を極めるまで」',
  home_aiPlatform: 'AI-Powered Cocktail Intelligence Platform',
  home_ctaEngine: 'スマートレシピエンジン',
  home_ctaAcademy: 'カクテル学院',
  home_ctaRecipes: 'レシピ集',
  home_coreModules: 'Core Modules',
  home_coreTitle: 'プラットフォーム主要機能',
  home_featuredCocktail: 'Featured Cocktail',
  home_todayClassic: '今日のクラシック',
  home_viewRecipe: 'フルレシピを見る →',
  home_statRecipes: 'レシピ',
  home_statIngredients: '材料',
  home_statLevels: '学習レベル',
  home_statDimensions: 'フレーバー次元',

  // Feature cards
  home_engineTitle: 'スマートフレーバーエンジン',
  home_engineDesc: '手持ちの材料を入力すると、AIが最適な酸味と甘味の比率を計算し、あなただけのシグネチャーカクテルを生成します。',
  home_academyTitle: 'カクテル学院',
  home_academyDesc: '器具・技法・ワインテロワール・スピリッツ百科。初心者からマスター職人への5段階学習パス。',
  home_recipesTitle: 'レシピデータベース',
  home_recipesDesc: 'クラシックIBAレシピとAI生成のオリジナルレシピ。フレーバープロファイルと調合手順を完全収録。',

  // Engine
  engine_title: 'スマートレシピエンジン',
  engine_subtitle: '材料を入力すると、AIが完璧なレシピを調合します',
  engine_selectIngredients: '材料を選択',
  engine_generate: 'レシピ生成',
  engine_generating: '生成中…',
  engine_result: 'レシピ結果',
  engine_tryAgain: 'もう一度',

  // Recipes
  recipes_title: 'レシピ集',
  recipes_subtitle: 'クラシック＆クリエイティブカクテルレシピコレクション',
  recipes_difficulty: '難易度',
  recipes_ingredients: '材料',
  recipes_steps: '手順',
  recipes_flavorProfile: 'フレーバープロファイル',
  recipes_method: '調合方法',
  recipes_origin: '起源',
  recipes_servings: '分量',

  // Academy
  academy_title: 'カクテル学院',
  academy_subtitle: 'ゼロから始める体系的カクテル学習',
  academy_wine: 'ワイン百科',
  academy_spirits: 'スピリッツ百科',
  academy_techniques: 'テクニックガイド',
  academy_moreCourses: 'その他のコース',

  // Footer
  footer_coreFeatures: '主要機能',
  footer_tools: 'バーツール',
  footer_academy: 'カクテル学院',
  footer_developer: 'デベロッパー',
  footer_apiDocs: 'APIドキュメント',
  footer_status: 'サービス状態',
  footer_platformData: 'プラットフォームデータ',
  footer_copyright: '© 2026 MixMaster · AI-Powered Cocktail Intelligence',
  footer_madeWith: 'Next.js 14 + FastAPI + Tailwind CSS',
  footer_tagline: '「一本の酒を知ることから、一杯の芸術を極めるまで」',

  // Theme
  theme_toggleLight: 'ライトモードに切替',
  theme_toggleDark: 'ダークモードに切替',

  // Achievements / Progress
  achievement_title: 'アチーブメント',
  achievement_badges: 'バッジ',
  achievement_progress: '進捗',
  achievement_level: 'レベル',
  achievement_xp: '経験値',

  // Language
  lang_switch: '言語切替',
}

export default ja
