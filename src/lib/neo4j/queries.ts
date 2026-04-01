// Full-text search on recipes (name, dish, keywords)
// Note: Neo4j Recipe nodes have fields: name, dish, author, description, instructions, keywords
export const FULLTEXT_SEARCH_RECIPES = `
CALL db.index.fulltext.queryNodes('recipe_fulltext', $query)
YIELD node AS r, score
WHERE score > 0.1
RETURN r.name AS name,
       r.dish AS dish,
       r.instructions AS instructions,
       r.author AS author,
       r.keywords AS keywords,
       score
ORDER BY score DESC
LIMIT $limit
`

// Search recipes by name/keyword with CONTAINS (fallback when fulltext index not ready)
export const SEARCH_RECIPES_BY_NAME = `
MATCH (r:Recipe)
WHERE r.name CONTAINS $keyword
   OR r.dish CONTAINS $keyword
   OR any(k IN r.keywords WHERE k CONTAINS $keyword)
RETURN r.name AS name,
       r.dish AS dish,
       r.instructions AS instructions,
       r.author AS author,
       1.0 AS score
LIMIT $limit
`

// Get similar recipes using fulltext search on dish name (fast, index-backed)
export const GET_SIMILAR_RECIPES = `
CALL db.index.fulltext.queryNodes('recipe_fulltext', $dishName)
YIELD node AS similar, score
WHERE similar.name <> $recipeName AND score > 0.1
RETURN collect(similar.name)[0..3] AS similarRecipes
`

// Get recipe count
export const GET_RECIPE_COUNT = `
MATCH (r:Recipe) RETURN count(r) AS count
`

// Get random recipes for welcome screen
export const GET_RANDOM_RECIPES = `
MATCH (r:Recipe)
RETURN r.name AS name, r.dish AS dish
ORDER BY rand()
LIMIT 6
`
