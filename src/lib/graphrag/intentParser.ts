export interface ParsedIntent {
  type: 'ingredient_based' | 'recipe_name' | 'general'
  ingredients: string[]
  recipeName: string | null
  technique: string | null
  originalQuery: string
}

const COMMON_INGREDIENTS = [
  '猪肉', '五花肉', '排骨', '猪蹄', '猪肝',
  '牛肉', '牛腩', '牛排',
  '鸡肉', '鸡腿', '鸡胸肉', '鸡翅', '鸡爪',
  '鱼', '草鱼', '鲫鱼', '带鱼', '鲈鱼', '鲤鱼',
  '虾', '大虾', '基围虾', '螃蟹',
  '金枪鱼', '三文鱼', '沙丁鱼',
  '豆腐', '嫩豆腐', '老豆腐', '千张',
  '鸡蛋', '鸭蛋', '皮蛋',
  '土豆', '红薯', '山药', '莲藕',
  '番茄', '西红柿', '茄子', '青椒', '红椒', '柿椒',
  '白菜', '大白菜', '菠菜', '青菜', '油菜',
  '生菜', '黄瓜', '苦瓜', '冬瓜', '南瓜', '丝瓜',
  '胡萝卜', '白萝卜', '芹菜', '韭菜', '葱', '洋葱',
  '大蒜', '生姜', '香菜',
  '蘑菇', '香菇', '木耳', '金针菇',
  '豆芽', '绿豆芽', '黄豆芽',
  '圣女果', '小番茄',
  '花生', '腰果', '核桃',
  '豆干', '豆皮', '腐竹',
  '米饭', '面条', '饺子皮',
  '紫洋葱',
]

const TECHNIQUE_KEYWORDS = ['炒', '蒸', '炸', '煮', '烤', '焖', '炖', '煎', '拌', '卤', '红烧', '清蒸', '爆炒']

export function parseIntent(query: string): ParsedIntent {
  const ingredients: string[] = []
  let technique: string | null = null

  // Extract ingredients
  for (const ingredient of COMMON_INGREDIENTS) {
    if (query.includes(ingredient)) {
      ingredients.push(ingredient)
    }
  }

  // Extract cooking technique
  for (const tech of TECHNIQUE_KEYWORDS) {
    if (query.includes(tech)) {
      technique = tech
      break
    }
  }

  // Determine intent type
  let type: ParsedIntent['type'] = 'general'

  if (
    ingredients.length > 0 &&
    (query.includes('做什么') ||
      query.includes('能做') ||
      query.includes('有什么菜') ||
      query.includes('做哪些') ||
      query.includes('有哪些菜'))
  ) {
    type = 'ingredient_based'
  } else if (
    query.includes('怎么做') ||
    query.includes('做法') ||
    query.includes('菜谱') ||
    query.includes('怎样做') ||
    query.includes('如何做') ||
    query.includes('怎么烹饪') ||
    query.includes('步骤')
  ) {
    type = 'recipe_name'
  }

  return {
    type,
    ingredients,
    recipeName: extractRecipeName(query),
    technique,
    originalQuery: query,
  }
}

function extractRecipeName(query: string): string | null {
  const cleaned = query
    .replace(/怎么做|的做法|菜谱|怎样做|如何做|怎么烹饪|步骤|请问|告诉我|帮我|我想学|做法是什么/g, '')
    .replace(/[？?！!，,。.]/g, '')
    .trim()
  return cleaned.length >= 2 && cleaned.length <= 15 ? cleaned : null
}
