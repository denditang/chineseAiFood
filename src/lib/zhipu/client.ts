import ZhipuAI from 'zhipuai-sdk-nodejs-v4'

let _client: ZhipuAI | null = null

export function getZhipuClient(): ZhipuAI {
  if (!_client) {
    _client = new ZhipuAI({
      apiKey: process.env.ZHIPU_API_KEY || '',
    })
  }
  return _client
}
