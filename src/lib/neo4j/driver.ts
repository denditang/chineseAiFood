import neo4j, { Driver, Session } from 'neo4j-driver'

// Use global to prevent multiple instances in development (hot reload)
declare global {
  // eslint-disable-next-line no-var
  var __neo4j_driver__: Driver | undefined
}

function createDriver(): Driver {
  return neo4j.driver(
    process.env.NEO4J_URI || 'bolt://localhost:7687',
    neo4j.auth.basic(
      process.env.NEO4J_USER || 'neo4j',
      process.env.NEO4J_PASSWORD || 'neo4j'
    ),
    {
      maxConnectionPoolSize: 10,
      connectionAcquisitionTimeout: 5000,
    }
  )
}

export function getDriver(): Driver {
  if (process.env.NODE_ENV === 'development') {
    if (!global.__neo4j_driver__) {
      global.__neo4j_driver__ = createDriver()
    }
    return global.__neo4j_driver__
  }
  // In production, create a module-level singleton
  if (!_driver) {
    _driver = createDriver()
  }
  return _driver
}

let _driver: Driver | null = null

export async function withSession<T>(
  fn: (session: Session) => Promise<T>
): Promise<T> {
  const session = getDriver().session({
    database: process.env.NEO4J_DATABASE || 'neo4j',
  })
  try {
    return await fn(session)
  } finally {
    await session.close()
  }
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDriver().verifyConnectivity()
    return true
  } catch {
    return false
  }
}
