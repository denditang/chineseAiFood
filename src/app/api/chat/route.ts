import { NextRequest } from 'next/server'
import { ZhipuAI } from 'zhipuai-sdk-nodejs-v4'
import { buildSystemPrompt, buildUserPrompt } from '@/lib/zhipu/prompts'
import { retrieve } from '@/lib/graphrag/retriever'
import { IncomingMessage } from 'http'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const { message, history = [] } = await req.json()

    if (!message?.trim()) {
      return new Response(
        JSON.stringify({ error: '请输入您的问题' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Step 1: GraphRAG retrieval
    const retrievalContext = await retrieve(message)

    // Step 2: Build messages
    const systemPrompt = buildSystemPrompt()
    const userPrompt = buildUserPrompt(message, retrievalContext.contextText)

    type MsgRole = 'system' | 'user' | 'assistant'
    const messages: Array<{ role: MsgRole; content: string }> = [
      { role: 'system', content: systemPrompt },
      ...history
        .slice(-8)
        .map((h: { role: string; content: string }) => ({
          role: h.role as MsgRole,
          content: h.content,
        })),
      { role: 'user', content: userPrompt },
    ]

    // Step 3: ZhipuAI streaming
    const zhipu = new ZhipuAI({
      apiKey: process.env.ZHIPU_API_KEY || '',
    })

    const streamResult = await zhipu.createCompletions({
      model: 'glm-4-flash',
      stream: true,
      messages,
      temperature: 0.7,
      maxTokens: 2048,
    })

    const encoder = new TextEncoder()
    const sourcesPayload = JSON.stringify({
      type: 'sources',
      sources: retrievalContext.sources,
      suggestedQuestions: retrievalContext.suggestedQuestions,
    })

    const readable = new ReadableStream({
      async start(controller) {
        // First push sources metadata
        controller.enqueue(encoder.encode(`data: ${sourcesPayload}\n\n`))

        try {
          const nodeStream = streamResult as IncomingMessage
          let buffer = ''

          await new Promise<void>((resolve, reject) => {
            nodeStream.on('data', (chunk: Buffer) => {
              buffer += chunk.toString()
              const lines = buffer.split('\n')
              buffer = lines.pop() || ''

              for (const line of lines) {
                const trimmed = line.trim()
                if (!trimmed || trimmed === 'data: [DONE]') continue
                if (!trimmed.startsWith('data:')) continue

                try {
                  const json = JSON.parse(trimmed.slice(5).trim())
                  const content = json?.choices?.[0]?.delta?.content
                  if (content) {
                    const data = JSON.stringify({ type: 'text', content })
                    controller.enqueue(encoder.encode(`data: ${data}\n\n`))
                  }
                  const finishReason = json?.choices?.[0]?.finish_reason
                  if (finishReason === 'stop') {
                    controller.enqueue(
                      encoder.encode(
                        `data: ${JSON.stringify({ type: 'done' })}\n\n`
                      )
                    )
                  }
                } catch {
                  // skip malformed JSON lines
                }
              }
            })

            nodeStream.on('end', resolve)
            nodeStream.on('error', reject)
          })
        } catch (err) {
          console.error('[Stream Error]', err)
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: 'error', message: '生成失败' })}\n\n`
            )
          )
        } finally {
          controller.close()
        }
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    })
  } catch (error) {
    console.error('[Chat API Error]', error)
    return new Response(
      JSON.stringify({ error: '服务暂时不可用，请稍后重试' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
