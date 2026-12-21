import type { TranslationSet } from '../i18n'
import { RECIPE_COUNT } from '../counts'

const en: TranslationSet = {
  // Navigation
  nav_home: 'Home',
  nav_engine: 'Engine',
  nav_recipes: 'Recipes',
  nav_academy: 'Academy',
  nav_tools: 'Tools',
  nav_myBar: 'My Bar',
  nav_mySpace: 'My Space',
  nav_favorites: 'Favorites',
  nav_allFeatures: 'All Features',
  nav_prep: 'Prep Lab',
  nav_batch: 'Batch Calc',
  nav_compare: 'Compare',
  nav_quiz: 'Quiz',
  nav_search: 'Search recipes…',
  nav_flavorPref: 'Flavor Preferences',

  // Mega menu columns
  mega_create: 'Create',
  mega_mySpace: 'My Space',
  mega_tools: 'Tools',
  mega_learn: 'Learn',

  // Mega menu items
  mega_engineDesc: 'AI-driven flavor pairing',
  mega_recipesDesc: `${RECIPE_COUNT} classic & creative recipes`,
  mega_prepDesc: 'Syrups · Bitters · Infusions',
  mega_compareDesc: 'Side-by-side radar charts',
  mega_dashboardLabel: 'Dashboard',
  mega_dashboardDesc: 'Stats & learning progress',
  mega_myBarDesc: 'Inventory & recipe suggestions',
  mega_favoritesDesc: 'Saved recipes & tasting notes',
  mega_achievementsLabel: 'Achievements',
  mega_achievementsDesc: 'Unlock challenges & milestones',
  mega_batchDesc: 'Auto-scale for multiple servings',
  mega_abvLabel: 'ABV Calc',
  mega_abvDesc: 'Instant ABV calculation',
  mega_costLabel: 'Cost Calc',
  mega_costDesc: 'Per-drink cost breakdown',
  mega_convertLabel: 'Unit Convert',
  mega_convertDesc: 'oz · ml · cl converter',
  mega_academyDesc: 'Systematic knowledge base',
  mega_wineLabel: 'Wine Encyclopedia',
  mega_wineDesc: 'Regions · Varieties · Vintages',
  mega_spiritsLabel: 'Spirits Encyclopedia',
  mega_spiritsDesc: 'Distillation · Aging · Flavors',
  mega_techniquesLabel: 'Technique Guide',
  mega_techniquesDesc: '10 bartending methods',
  mega_quizDesc: '40-question challenge',
  mega_flavorWheelLabel: 'Flavor Wheel',
  mega_flavorWheelDesc: 'Visual flavor exploration',
  mega_worldMapLabel: 'World Map',
  mega_worldMapDesc: 'Global terroir exploration',
  mega_historyLabel: 'History Timeline',
  mega_historyDesc: 'Millennia of cocktail history',
  mega_hallOfFameLabel: 'Hall of Fame',
  mega_hallOfFameDesc: '15 legendary bartenders',

  // Common UI
  loading: 'Loading…',
  error: 'An error occurred',
  back: 'Back',
  search: 'Search',
  filter: 'Filter',
  viewMore: 'View More',
  viewAll: 'View All',
  close: 'Close',
  save: 'Save',
  reset: 'Reset',
  confirm: 'Confirm',
  cancel: 'Cancel',
  submit: 'Submit',
  searchPlaceholder: 'Search recipes, ingredients, techniques…',

  // Homepage
  home_subtitle: '⟡ Cyberpunk Speakeasy ⟡',
  home_tagline: '"From knowing a bottle to mastering the art of a glass"',
  home_aiPlatform: 'AI-Powered Cocktail Intelligence Platform',
  home_ctaEngine: 'Smart Recipe Engine',
  home_ctaAcademy: 'Cocktail Academy',
  home_ctaRecipes: 'Recipe Library',
  home_coreModules: 'Core Modules',
  home_coreTitle: 'Platform Core Features',
  home_featuredCocktail: 'Featured Cocktail',
  home_todayClassic: "Today's Classic",
  home_viewRecipe: 'View Full Recipe →',
  home_statRecipes: 'Recipes',
  home_statIngredients: 'Ingredients',
  home_statLevels: 'Levels',
  home_statDimensions: 'Dimensions',

  // Feature cards
  home_engineTitle: 'Smart Flavor Engine',
  home_engineDesc: 'Input your ingredients — AI calculates optimal sour-sweet ratio, dynamic ABV, and generates your signature cocktail.',
  home_academyTitle: 'Cocktail Academy',
  home_academyDesc: 'Equipment, techniques, wine terroir, spirits encyclopedia. Five-tier learning path from novice to master craftsman.',
  home_recipesTitle: 'Recipe Database',
  home_recipesDesc: 'Classic IBA recipes and AI-generated originals with full flavor profiles and mixing instructions.',

  // Engine
  engine_title: 'Smart Recipe Engine',
  engine_subtitle: 'Input your ingredients and let AI craft the perfect recipe',
  engine_selectIngredients: 'Select Ingredients',
  engine_generate: 'Generate Recipe',
  engine_generating: 'Generating…',
  engine_result: 'Recipe Result',
  engine_tryAgain: 'Try Again',

  // Recipes
  recipes_title: 'Recipe Library',
  recipes_subtitle: 'Classic & creative cocktail recipe collection',
  recipes_difficulty: 'Difficulty',
  recipes_ingredients: 'Ingredients',
  recipes_steps: 'Steps',
  recipes_flavorProfile: 'Flavor Profile',
  recipes_method: 'Method',
  recipes_origin: 'Origin',
  recipes_servings: 'Servings',

  // Academy
  academy_title: 'Cocktail Academy',
  academy_subtitle: 'Systematic bartending education from scratch',
  academy_wine: 'Wine Encyclopedia',
  academy_spirits: 'Spirits Encyclopedia',
  academy_techniques: 'Technique Guide',
  academy_moreCourses: 'More Courses',

  // Footer
  footer_coreFeatures: 'Core Features',
  footer_tools: 'Bar Tools',
  footer_academy: 'Academy',
  footer_developer: 'Developer',
  footer_apiDocs: 'API Docs',
  footer_status: 'Service Status',
  footer_platformData: 'Platform Data',
  footer_copyright: '© 2026 MixMaster · AI-Powered Cocktail Intelligence',
  footer_madeWith: 'Next.js 14 + FastAPI + Tailwind CSS',
  footer_tagline: '"From knowing a bottle to mastering the art of a glass"',

  // Theme
  theme_toggleLight: 'Switch to Light Mode',
  theme_toggleDark: 'Switch to Dark Mode',

  // Achievements / Progress
  achievement_title: 'Achievements',
  achievement_badges: 'Badges',
  achievement_progress: 'Progress',
  achievement_level: 'Level',
  achievement_xp: 'XP',

  // Language
  lang_switch: 'Language',
}

export default en
