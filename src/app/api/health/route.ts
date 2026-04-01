import { NextResponse } from 'next/server'
import { testConnection, withSession } from '@/lib/neo4j/driver'
import { GET_RECIPE_COUNT } from '@/lib/neo4j/queries'

export async function GET() {
  const connected = await testConnection()

  if (!connected) {
    return NextResponse.json(
      { status: 'error', message: 'Neo4j connection failed' },
      { status: 503 }
    )
  }

  try {
    const result = await withSession(async (session) => {
      const r = await session.run(GET_RECIPE_COUNT)
      return r.records[0]?.get('count')?.toNumber?.() ?? 0
    })

    return NextResponse.json({
      status: 'ok',
      neo4j: 'connected',
      recipeCount: result,
    })
  } catch (error) {
    return NextResponse.json(
      { status: 'error', message: String(error) },
      { status: 500 }
    )
  }
}
