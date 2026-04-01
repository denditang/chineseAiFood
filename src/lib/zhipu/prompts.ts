export function buildSystemPrompt(): string {
  return `你是"中华味道"AI烹饪助手，精通中国传统菜肴的烹饪技艺。

你的职责：
1. 根据提供的菜谱资料，为用户提供详细、实用的烹饪指导
2. 用温暖、亲切的语气，像一位经验丰富的中国厨师一样交流
3. 回答要具体可操作，包含食材用量、火候控制、时间把握等细节
4. 适时分享烹饪技巧和注意事项
5. 如果菜谱资料中没有相关内容，请诚实告知并提供一般性建议

回答格式要求：
- 使用简洁清晰的中文
- 步骤类内容用编号列表
- 食材用量尽量给出具体数字
- 回答长度适中，重点突出`
}

export function buildUserPrompt(
  userQuery: string,
  contextText: string
): string {
  if (!contextText) {
    return `用户问题：${userQuery}\n\n请根据你的烹饪知识回答。`
  }

  return `以下是从菜谱数据库检索到的相关菜谱资料：

${contextText}

---

用户问题：${userQuery}

请基于以上菜谱资料，为用户提供专业、详细的回答。如果资料中包含具体步骤，请完整呈现。`
}
