import { streamText, CoreMessage } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return new Response(JSON.stringify({ error: '请先配置 OPENAI_API_KEY' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { title, fullSummary } = await req.json();

    const systemPromptMessage: CoreMessage = {
      role: 'system',
      content: `你是一位深思熟虑的思想家。你的任务是对输入的这篇卡片的主旨进行高度总结与升华。
要求：
- 生成1-3段极其优美、深刻的总结文字，适合作为分享金句。
- 不要出现如“这是一篇…”、“我认为…”等修饰性语言，直接输出正文。
- 语言优美并富于哲理。`
    };

    const apiMessages: CoreMessage[] = [
      systemPromptMessage,
      {
        role: 'user',
        content: `标题：${title}\n摘要：${fullSummary}\n\n请进行深度总结：`
      }
    ];

    const parateraClient = createOpenAI({
      apiKey: process.env.OPENAI_API_KEY || '',
      baseURL: process.env.OPENAI_BASE_URL || 'https://llmapi.paratera.com/v1',
      compatibility: 'compatible',
    });

    const result = await streamText({
      model: parateraClient('DeepSeek-V3.2'),
      messages: apiMessages,
    });

    return result.toDataStreamResponse();
  } catch (error: unknown) {
    console.error("Share Summary API 错误:", error);
    const msg = error instanceof Error ? error.message : '内部服务错误';
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
