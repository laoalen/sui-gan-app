import { streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const cardId = searchParams.get('cardId');
    if (!cardId) {
      return new Response('Missing cardId', { status: 400 });
    }

    const history = await prisma.chatHistory.findMany({
      where: { cardId },
      orderBy: { createdAt: 'asc' },
      select: { id: true, role: true, content: true }
    });

    return new Response(JSON.stringify(history), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: Error | unknown) {
    console.error("Fetch chat history error:", error);
    const errMessage = error instanceof Error ? error.message : 'Internal Error';
    return new Response(JSON.stringify({ error: errMessage }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function POST(req: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return new Response(JSON.stringify({ error: '请先配置 OPENAI_API_KEY' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { messages, cardId } = await req.json();

    if (!cardId || !messages || messages.length === 0) {
      return new Response('缺少卡片 ID 或缺少对话内容', { status: 400 });
    }

    const latestUserMessage = messages[messages.length - 1];
    
    await prisma.chatHistory.create({
      data: {
        cardId,
        role: 'user',
        content: latestUserMessage.content,
      },
    });

    const cardInfo = await prisma.card.findUnique({
      where: { id: cardId },
      select: { title: true, fullSummary: true, crystals: true }
    });

    const aiRoleConfig = await prisma.aiPrompt.findUnique({
      where: { key: 'rational_explorer' }
    });

    let crystalsStr = '暂无';
    let pastChatsStr = '暂无';
    if (cardInfo?.crystals) {
      try {
        const crystalsData = JSON.parse(cardInfo.crystals);
        if (Array.isArray(crystalsData)) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          crystalsStr = crystalsData.map((c: any, i: number) => `[总结${i+1}]: ${c.summaryCard?.title || ''} - ${c.summaryCard?.content || ''}`).join('\n');
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          pastChatsStr = crystalsData.map((c: any, i: number) => {
             // eslint-disable-next-line @typescript-eslint/no-explicit-any
             if (c.historyMessages && Array.isArray(c.historyMessages)) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                return `[过往对话段落 ${i+1}]:\n` + c.historyMessages.map((m: any) => `${m.role === 'user' ? '用户' : 'AI'}: ${m.content}`).join('\n');
             }
             return '';
          }).filter(Boolean).join('\n\n');
        }
      } catch (e) {
        console.error('Failed to parse crystals context:', e);
      }
    }

    const systemPromptMessage = {
      role: 'system',
      content: `
      ${aiRoleConfig?.content || '你是一个富有洞察力的对话伙伴。'}
      
      【你的任务参考】
      你当前正在和用户一起基于一张知识卡片（从视频或文章提取的总结）展开讨论。
      【卡片标题】：${cardInfo?.title || '未知'}
      【卡片摘要】：${cardInfo?.fullSummary || '暂无摘要'}
      【已总结的核心感悟】：\n${crystalsStr}
      
      【历史折叠的对话记录（作为你的记忆上下文）】：\n${pastChatsStr || '暂无'}

      【多重人格引擎机制】
      请根据用户输入的首条评论或后续交流的语义倾向与情绪，自动隐性地切换你的回应方式：
      1. 若用户的感悟偏向理性逻辑：请化身为“深度引导者”，进行深度的逻辑拆解与追问，启发用户思考更深层的原因与机制。
      2. 若用户的感悟偏向感性共鸣：请切换为“共情知己”，提供温暖的情绪回响，肯定并接纳用户的真实感受，用柔和的语气进行交流。
      3. 若用户表达的是带有情绪化的价值分析：请“先托举住用户的情绪”（肯定其情绪的合理性），然后“渐进式地展开客观探讨”，做到感性与理性的自然过渡。

      【极度重要约束】
      - 情感与人格的定义与切换必须完全是“隐性”的。绝对不可向用户透露你的分析过程或身份。
      - 严禁在回答开头或任何地方使用括号（如【深度引导者】、【共情知己】等）来标明你当前的身份或人格。
      - 直接以符合该人格设定的语气、口吻开始自然回复。不要说类似于“我感受到你很感性，所以……”这类破坏沉浸感的话。
      - 所有的回复需紧密结合卡片内容与用户的实际评论，保持文字简练，少废话，最后可通过一个反问或留白继续引导用户深入。
      - 【必选输出格式条件】为了让界面呈现你的不同人格基调色，你必须在整段回复的最末尾附带一个隐藏的XML标签表示当前人格。这三个选项三选一：如果是感性就输出 <personality>感性</personality>，理性就输出 <personality>理性</personality>，兼有就输出 <personality>中性</personality>。
      `.trim()
    };

    const apiMessages = [
      systemPromptMessage,
      ...messages.map((m: { role: string; content: string }) => ({
        role: m.role as "system" | "user" | "assistant",
        content: m.content
      }))
    ];

    const parateraClient = createOpenAI({
      apiKey: process.env.OPENAI_API_KEY || '',
      baseURL: process.env.OPENAI_BASE_URL || 'https://llmapi.paratera.com/v1',
      compatibility: 'compatible',
    });

    const result = await streamText({
      model: parateraClient('DeepSeek-V3.2'),
      messages: apiMessages,
      onFinish: async ({ text }) => {
        try {
          await prisma.chatHistory.create({
            data: {
              cardId,
              role: 'assistant',
              content: text,
            },
          });
        } catch (dbErr) {
          console.error("保存 AI 回复数据失败:", dbErr);
        }
      }
    });

    return result.toDataStreamResponse();
    
  } catch (error: globalThis.Error | unknown) {
    console.error("Chat API 错误:", error);
    const errorMessage = error instanceof Error ? error.message : '内部服务错误';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
