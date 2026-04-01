import { NextRequest, NextResponse } from 'next/server'
import { withSession } from '@/lib/neo4j/driver'
import { SEARCH_RECIPES_BY_NAME, GET_RANDOM_RECIPES } from '@/lib/neo4j/queries'
import neo4j from 'neo4j-driver'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const keyword = searchParams.get('q') || ''

  try {
    const recipes = await withSession(async (session) => {
      if (keyword) {
        const result = await session.run(SEARCH_RECIPES_BY_NAME, {
          keyword,
          limit: neo4j.int(10),
        })
        return result.records.map((r) => ({
          name: r.get('name'),
          dish: r.get('dish'),
          ingredients: r.get('ingredients') || [],
          instructions: r.get('instructions') || [],
          author: r.get('author'),
        }))
      } else {
        const result = await session.run(GET_RANDOM_RECIPES)
        return result.records.map((r) => ({
          name: r.get('name'),
          dish: r.get('dish'),
        }))
      }
    })

    return NextResponse.json({ recipes })
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    )
  }
}
