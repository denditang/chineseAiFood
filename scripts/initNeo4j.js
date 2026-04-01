const neo4j = require('neo4j-driver')

const driver = neo4j.driver(
  'bolt://localhost:7687',
  neo4j.auth.basic('neo4j', '12345678')
)

async function createIndexIfNeeded(session, name, query) {
  try {
    await session.run(query)
    console.log(`   ✓ 索引 [${name}] 已创建`)
  } catch (e) {
    if (e.message && (e.message.includes('already exists') || e.message.includes('An equivalent index already exists'))) {
      console.log(`   ℹ 索引 [${name}] 已存在，跳过`)
    } else {
      console.log(`   ✗ 索引 [${name}] 创建失败: ${e.message}`)
    }
  }
}

async function init() {
  const session = driver.session({ database: 'neo4j' })
  try {
    console.log('=== Neo4j 初始化脚本 ===\n')

    // 1. Check recipe count
    const countResult = await session.run('MATCH (r:Recipe) RETURN count(r) AS count')
    const count = countResult.records[0]?.get('count')?.toNumber?.() ?? 0
    console.log(`0. 菜谱节点总数: ${count}`)

    if (count === 0) {
      console.log('   ✗ 没有找到 Recipe 节点，请先导入数据！')
      return
    }

    // 2. Check actual Recipe node fields
    console.log('\n1. 检查 Recipe 节点字段...')
    const sampleResult = await session.run('MATCH (r:Recipe) RETURN keys(r) AS k LIMIT 1')
    const fields = sampleResult.records[0]?.get('k') || []
    console.log(`   字段: ${fields.join(', ')}`)

    // 3. Create fulltext index on name, dish, keywords
    console.log('\n2. 创建全文搜索索引...')
    await createIndexIfNeeded(session, 'recipe_fulltext', `
      CREATE FULLTEXT INDEX recipe_fulltext IF NOT EXISTS
      FOR (n:Recipe) ON EACH [n.name, n.dish, n.keywords]
      OPTIONS { indexConfig: { \`fulltext.analyzer\`: 'standard' } }
    `)

    // 4. Create index on name for fast lookup
    console.log('\n3. 创建 Recipe.name 属性索引...')
    await createIndexIfNeeded(session, 'recipe_name_index', `
      CREATE INDEX recipe_name_index IF NOT EXISTS FOR (r:Recipe) ON (r.name)
    `)

    // 5. Check if ingredients field exists under any other name
    console.log('\n4. 检查是否存在食材字段...')
    const ingCheckResult = await session.run(`
      MATCH (r:Recipe)
      WHERE any(k IN keys(r) WHERE toLower(k) CONTAINS 'ingred' OR toLower(k) CONTAINS 'material' OR toLower(k) CONTAINS 'food')
      RETURN keys(r) LIMIT 1
    `)
    if (ingCheckResult.records.length > 0) {
      console.log(`   ℹ 找到可能的食材字段: ${ingCheckResult.records[0].get('keys(r)')}`)
    } else {
      console.log('   ℹ 未找到食材字段（recipeIngredient 未导入），跳过食材图构建')
    }

    // 6. Final stats
    console.log('\n5. 最终统计...')
    const r1 = await session.run('MATCH (r:Recipe) RETURN count(r) AS c')
    console.log(`   菜谱节点: ${r1.records[0]?.get('c')?.toNumber?.() ?? 0}`)

    // Check indexes
    const idxResult = await session.run('SHOW INDEXES YIELD name, type, state WHERE name IN ["recipe_fulltext", "recipe_name_index"]')
    idxResult.records.forEach(r => {
      console.log(`   索引 ${r.get('name')}: ${r.get('state')} (${r.get('type')})`)
    })

    console.log('\n✅ 初始化完成！')
    console.log('\n提示：')
    console.log('  - 全文索引创建后需要等待 Neo4j 在后台建立索引，首次查询可能稍慢')
    console.log('  - 访问 http://127.0.0.1:7474/browser/ 可在 Neo4j Browser 验证')
    console.log('  - 运行 npm run dev 启动应用后访问 http://localhost:3000/api/health 验证连接')

  } finally {
    await session.close()
    await driver.close()
  }
}

init().catch((err) => {
  console.error('\n✗ 初始化失败:', err.message)
  process.exit(1)
})
