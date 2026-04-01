import neo4j from 'neo4j-driver'
import { withSession } from '@/lib/neo4j/driver'
import {
  FULLTEXT_SEARCH_RECIPES,
  GET_SIMILAR_RECIPES,
  SEARCH_RECIPES_BY_NAME,
} from '@/lib/neo4j/queries'
import { parseIntent } from './intentParser'
import { buildContext } from './contextBuilder'
import type { RecipeResult, RetrievalContext } from '@/types/recipe'

const LOG_PREFIX = '[GraphRAG]'

export async function retrieve(userQuery: string): Promise<RetrievalContext> {
  const intent = parseIntent(userQuery)
  let recipes: RecipeResult[] = []

  console.log(`\n${LOG_PREFIX} ─────────────────────────────`)
  console.log(`${LOG_PREFIX} 用户问题: "${userQuery}"`)
  console.log(`${LOG_PREFIX} 意图解析:`, {
    type: intent.type,
    ingredients: intent.ingredients,
    recipeName: intent.recipeName,
    technique: intent.technique,
  })

  try {
    // Strategy 1: fulltext search
    console.log(`\n${LOG_PREFIX} [策略1] 全文检索...`)
    recipes = await retrieveByFulltext(userQuery, intent.recipeName)
    console.log(`${LOG_PREFIX} [策略1] 结果: ${recipes.length} 条`)
    if (recipes.length > 0) {
      recipes.forEach((r, i) => {
        console.log(`${LOG_PREFIX}   ${i + 1}. "${r.name}" (score: ${r.score.toFixed(3)}, 步骤数: ${r.instructions.length})`)
      })
    }

    // Strategy 2: keyword fallback
    if (recipes.length === 0 && intent.recipeName) {
      console.log(`\n${LOG_PREFIX} [策略2] 关键词回退检索: "${intent.recipeName}"`)
      recipes = await retrieveByKeyword(intent.recipeName)
      console.log(`${LOG_PREFIX} [策略2] 结果: ${recipes.length} 条`)
      if (recipes.length > 0) {
        recipes.forEach((r, i) => {
          console.log(`${LOG_PREFIX}   ${i + 1}. "${r.name}" (步骤数: ${r.instructions.length})`)
        })
      }
    }

    // Strategy 3: ingredient as keyword
    if (recipes.length === 0 && intent.ingredients.length > 0) {
      console.log(`\n${LOG_PREFIX} [策略3] 食材关键词检索: "${intent.ingredients[0]}"`)
      recipes = await retrieveByKeyword(intent.ingredients[0])
      console.log(`${LOG_PREFIX} [策略3] 结果: ${recipes.length} 条`)
      if (recipes.length > 0) {
        recipes.forEach((r, i) => {
          console.log(`${LOG_PREFIX}   ${i + 1}. "${r.name}" (步骤数: ${r.instructions.length})`)
        })
      }
    }

    // Graph context enrichment
    if (recipes.length > 0) {
      console.log(`\n${LOG_PREFIX} [图扩展] 获取相似菜谱...`)
      recipes = await enrichWithGraphContext(recipes.slice(0, 3))
      recipes.forEach((r) => {
        const similar = r.graphContext?.similarRecipes || []
        console.log(`${LOG_PREFIX}   "${r.name}" → 相似: [${similar.join(', ')}]`)
      })
    }

    if (recipes.length === 0) {
      console.log(`\n${LOG_PREFIX} ⚠ 所有检索策略均未找到相关菜谱`)
    }

  } catch (error) {
    console.error(`${LOG_PREFIX} ✗ 检索错误:`, error)
  }

  const context = buildContext(userQuery, recipes, intent)
  console.log(`\n${LOG_PREFIX} 上下文长度: ${context.contextText.length} 字符`)
  console.log(`${LOG_PREFIX} 推荐追问: ${context.suggestedQuestions.join(' | ')}`)
  console.log(`${LOG_PREFIX} ─────────────────────────────\n`)

  return context
}

async function retrieveByFulltext(
  query: string,
  recipeName: string | null
): Promise<RecipeResult[]> {
  return withSession(async (session) => {
    const searchTerm = (recipeName || query)
      .replace(/[？?！!，,。.【】""''「」]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    if (!searchTerm) return []

    const result = await session.run(FULLTEXT_SEARCH_RECIPES, {
      query: searchTerm,
      limit: neo4j.int(5),
    })
    return result.records.map((r) => ({
      name: r.get('name') || '',
      dish: r.get('dish') || '',
      ingredients: [],
      instructions: r.get('instructions') || [],
      author: r.get('author') || '',
      score: r.get('score')?.toNumber?.() || 0,
    }))
  })
}

async function retrieveByKeyword(keyword: string): Promise<RecipeResult[]> {
  return withSession(async (session) => {
    const result = await session.run(SEARCH_RECIPES_BY_NAME, {
      keyword,
      limit: neo4j.int(5),
    })
    return result.records.map((r) => ({
      name: r.get('name') || '',
      dish: r.get('dish') || '',
      ingredients: [],
      instructions: r.get('instructions') || [],
      author: r.get('author') || '',
      score: r.get('score')?.toNumber?.() || 0,
    }))
  })
}

async function enrichWithGraphContext(
  recipes: RecipeResult[]
): Promise<RecipeResult[]> {
  return Promise.all(
    recipes.map(async (recipe) => {
      try {
        const context = await withSession(async (session) => {
          const result = await session.run(GET_SIMILAR_RECIPES, {
            dishName: recipe.dish || recipe.name,
            recipeName: recipe.name,
          })
          if (result.records.length === 0) return null
          const record = result.records[0]
          return {
            cuisines: [],
            techniques: [],
            similarRecipes: record.get('similarRecipes') || [],
          }
        })
        return { ...recipe, graphContext: context || undefined }
      } catch {
        return recipe
      }
    })
  )
}
