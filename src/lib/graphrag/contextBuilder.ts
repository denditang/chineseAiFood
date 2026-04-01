import type { RecipeResult, RetrievalContext, RecipeSource } from '@/types/recipe'
import type { ParsedIntent } from './intentParser'

export function buildContext(
  query: string,
  recipes: RecipeResult[],
  intent: ParsedIntent
): RetrievalContext {
  if (recipes.length === 0) {
    return {
      hasResults: false,
      contextText: '',
      sources: [],
      suggestedQuestions: generateFallbackQuestions(),
    }
  }

  const contextText = recipes
    .map((recipe, idx) => {
      const lines: string[] = [
        `【菜谱${idx + 1}】${recipe.name}`,
        `菜品名称: ${recipe.dish || recipe.name}`,
      ]

      if (recipe.author) {
        lines.push(`作者: ${recipe.author}`)
      }

      if (recipe.instructions?.length > 0) {
        lines.push('烹饪步骤:')
        recipe.instructions.slice(0, 8).forEach((step, i) => {
          lines.push(`  ${i + 1}. ${step.substring(0, 150)}`)
        })
      }

      const similarRecipes = recipe.graphContext?.similarRecipes
      if (similarRecipes && similarRecipes.length > 0) {
        lines.push(`相似菜谱推荐: ${similarRecipes.join('、')}`)
      }

      return lines.join('\n')
    })
    .join('\n\n---\n\n')

  const sources: RecipeSource[] = recipes.map((recipe) => ({
    name: recipe.name,
    dish: recipe.dish,
    author: recipe.author,
    ingredientCount: recipe.instructions?.length || 0,
    score: recipe.score,
  }))

  return {
    hasResults: true,
    contextText,
    sources,
    suggestedQuestions: generateSuggestedQuestions(recipes, intent),
  }
}

function generateSuggestedQuestions(
  recipes: RecipeResult[],
  intent: ParsedIntent
): string[] {
  const questions: string[] = []
  const firstName = recipes[0]?.name

  if (firstName) {
    questions.push(`${firstName}需要哪些食材？`)
    questions.push(`${firstName}有什么烹饪技巧？`)
  }
  if (intent.ingredients.length > 0) {
    questions.push(`除了${intent.ingredients[0]}，还能做哪些菜？`)
  }
  questions.push('有没有更简单的家常菜推荐？')

  return questions.slice(0, 4)
}

function generateFallbackQuestions(): string[] {
  return [
    '推荐几道简单的家常菜',
    '用鸡蛋可以做哪些菜？',
    '西红柿炒鸡蛋怎么做？',
    '新手适合学做什么菜？',
  ]
}
