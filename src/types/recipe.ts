export interface RecipeResult {
  name: string
  dish: string
  ingredients: string[]
  instructions: string[]
  author: string
  score: number
  matchedIngredients?: string[]
  graphContext?: {
    cuisines: string[]
    techniques: string[]
    similarRecipes: string[]
  }
}

export interface RetrievalContext {
  hasResults: boolean
  contextText: string
  sources: RecipeSource[]
  suggestedQuestions: string[]
}

export interface RecipeSource {
  name: string
  dish: string
  author: string
  ingredientCount: number
  score: number
}
