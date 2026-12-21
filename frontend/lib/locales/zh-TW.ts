import type { TranslationSet } from '../i18n'
import { RECIPE_COUNT } from '../counts'

const zhTW: TranslationSet = {
  // Navigation
  nav_home: '首頁',
  nav_engine: '配方引擎',
  nav_recipes: '配方庫',
  nav_academy: '調酒學院',
  nav_tools: '工具箱',
  nav_myBar: '我的酒櫃',
  nav_mySpace: '個人空間',
  nav_favorites: '我的收藏',
  nav_allFeatures: '全部功能',
  nav_prep: '備料工坊',
  nav_batch: '批次換算',
  nav_compare: '配方比較',
  nav_quiz: '知識測驗',
  nav_search: '搜尋配方…',
  nav_flavorPref: '風味偏好設定',

  // Mega menu columns
  mega_create: '調酒創作',
  mega_mySpace: '個人空間',
  mega_tools: '實用工具',
  mega_learn: '學習成長',

  // Mega menu items
  mega_engineDesc: 'AI 驅動風味配對',
  mega_recipesDesc: `${RECIPE_COUNT} 道經典與創意酒譜`,
  mega_prepDesc: '糖漿・苦精・浸泡酒',
  mega_compareDesc: '雷達圖並排比較',
  mega_dashboardLabel: '個人儀表板',
  mega_dashboardDesc: '統計數據與學習進度',
  mega_myBarDesc: '材料庫存與配方推薦',
  mega_favoritesDesc: '收藏配方與品飲筆記',
  mega_achievementsLabel: '成就徽章',
  mega_achievementsDesc: '解鎖挑戰與里程碑',
  mega_batchDesc: '多人份量自動換算',
  mega_abvLabel: 'ABV 計算',
  mega_abvDesc: '酒精濃度即時計算',
  mega_costLabel: '成本計算',
  mega_costDesc: '每杯成本精算',
  mega_convertLabel: '單位換算',
  mega_convertDesc: 'oz・ml・cl 互轉',
  mega_academyDesc: '系統化知識體系',
  mega_wineLabel: '葡萄酒百科',
  mega_wineDesc: '產區・品種・年份',
  mega_spiritsLabel: '烈酒百科',
  mega_spiritsDesc: '蒸餾・陳年・風味',
  mega_techniquesLabel: '技法圖解',
  mega_techniquesDesc: '10 種調酒手法',
  mega_quizDesc: '40 題挑戰你的實力',
  mega_flavorWheelLabel: '互動風味輪',
  mega_flavorWheelDesc: '視覺化探索風味',
  mega_worldMapLabel: '產地地圖',
  mega_worldMapDesc: '世界產區風土探索',
  mega_historyLabel: '歷史時間軸',
  mega_historyDesc: '數千年調酒文明',
  mega_hallOfFameLabel: '名人堂',
  mega_hallOfFameDesc: '15 位傳奇調酒師',

  // Common UI
  loading: '載入中…',
  error: '發生錯誤',
  back: '返回',
  search: '搜尋',
  filter: '篩選',
  viewMore: '查看更多',
  viewAll: '查看全部',
  close: '關閉',
  save: '儲存',
  reset: '重置',
  confirm: '確認',
  cancel: '取消',
  submit: '提交',
  searchPlaceholder: '搜尋配方、材料、技法…',

  // Homepage
  home_subtitle: '⟡ Cyberpunk Speakeasy ⟡',
  home_tagline: '「從認識一瓶酒，到掌握一杯酒的藝術」',
  home_aiPlatform: 'AI-Powered Cocktail Intelligence Platform',
  home_ctaEngine: '智慧配方引擎',
  home_ctaAcademy: '調酒學院',
  home_ctaRecipes: '配方庫',
  home_coreModules: 'Core Modules',
  home_coreTitle: '平台核心功能',
  home_featuredCocktail: 'Featured Cocktail',
  home_todayClassic: '今日經典',
  home_viewRecipe: '查看完整配方 →',
  home_statRecipes: '配方',
  home_statIngredients: '材料',
  home_statLevels: '學習等級',
  home_statDimensions: '風味維度',

  // Feature cards
  home_engineTitle: '智慧風味引擎',
  home_engineDesc: '輸入手邊材料，AI 計算最佳酸甜比，動態調配 ABV，生成你的專屬簽名調酒。',
  home_academyTitle: '調酒學院',
  home_academyDesc: '器材手法、葡萄酒風土、烈酒百科。五級學習路徑，從新手到大師工匠。',
  home_recipesTitle: '配方資料庫',
  home_recipesDesc: '收錄經典 IBA 配方與 AI 引擎獨家創意配方，完整記錄風味結構與調製手法。',

  // Engine
  engine_title: '智慧配方引擎',
  engine_subtitle: '輸入你手邊的材料，AI 為你調配完美配方',
  engine_selectIngredients: '選擇材料',
  engine_generate: '生成配方',
  engine_generating: '生成中…',
  engine_result: '配方結果',
  engine_tryAgain: '再試一次',

  // Recipes
  recipes_title: '配方庫',
  recipes_subtitle: '經典與創意調酒配方集',
  recipes_difficulty: '難度',
  recipes_ingredients: '材料',
  recipes_steps: '步驟',
  recipes_flavorProfile: '風味結構',
  recipes_method: '調製方法',
  recipes_origin: '起源',
  recipes_servings: '份量',

  // Academy
  academy_title: '調酒學院',
  academy_subtitle: '從零開始的系統化調酒學習',
  academy_wine: '葡萄酒百科',
  academy_spirits: '烈酒百科',
  academy_techniques: '技法圖解',
  academy_moreCourses: '更多課程',

  // Footer
  footer_coreFeatures: '核心功能',
  footer_tools: '調酒工具',
  footer_academy: '調酒學院',
  footer_developer: '開發者',
  footer_apiDocs: 'API 文件',
  footer_status: '服務狀態',
  footer_platformData: '平台數據',
  footer_copyright: '© 2026 MixMaster · AI-Powered Cocktail Intelligence',
  footer_madeWith: 'Next.js 14 + FastAPI + Tailwind CSS',
  footer_tagline: '「從認識一瓶酒，到掌握一杯酒的藝術」',

  // Theme
  theme_toggleLight: '切換淺色模式',
  theme_toggleDark: '切換深色模式',

  // Achievements / Progress
  achievement_title: '成就系統',
  achievement_badges: '徽章',
  achievement_progress: '進度',
  achievement_level: '等級',
  achievement_xp: '經驗值',

  // Language
  lang_switch: '切換語言',
}

export default zhTW
