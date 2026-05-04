/* eslint-disable */
import { NextResponse } from 'next/server';
import { createOpenAI } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const customOpenAI = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-test',
  baseURL: process.env.OPENAI_BASE_URL || 'https://llmapi.paratera.com/v1'
});

export async function POST(req: Request) {
  try {
    const { messages, cardTitle, fullSummary, cardId } = await req.json();

    const result = await generateObject({
      model: customOpenAI('DeepSeek-V3.2'),
      system: `你是一名深度的内容总结者。用户刚才进行了一段关于《${cardTitle}》的对话。
摘要：${fullSummary || '无'}。
请针对这段**对话记录**，进行整体总结与“灵感碰撞”提取，具体要求：
1. 总结对话中用户自己的核心观点输出；
2. 总结AI给出的观点补充、逻辑拆解或情感共鸣；
3. 对整个对话进行整体总结，提炼出双方碰撞产生的关键思考内容。
最终输出一个精炼的总结卡片。结构要清晰，语言高度精华且富于启发性。`,
      prompt: `对话记录如下：\n${messages.map((m: any) => `[${m.role === 'user' ? '用户' : 'AI'}]: ${m.content}`).join('\n')}`,
      schema: z.object({
        title: z.string().describe('一个精炼而有哲理的标题（15字以内）'),
        content: z.string().describe('深度总结对话中用户的观点、AI的补充以及碰撞出的关键思考（建议分段阐述，总共150到400字）'),
        tags: z.array(z.string()).describe('3个相关的标签，必须带#号')
      }),
    });

    const newCrystal = {
      id: Date.now().toString(),
      isHistoryCollapsed: true,
      historyMessages: messages,
      summaryCard: result.object
    };

    // Optionally: Store this back to the DB to persist crystals.
    // The schema has "crystals" field as a String.
    const card = await prisma.card.findUnique({ where: { id: cardId }});
    if (card) {
      let existingCrystals = [];
      if (card.crystals) {
        try {
          existingCrystals = JSON.parse(card.crystals);
        } catch(e){}
      }
      existingCrystals.push(newCrystal);
      await prisma.card.update({
        where: { id: cardId },
        data: { crystals: JSON.stringify(existingCrystals) }
      });
      // Delete the active chat history since it's now folded into a crystal
      await prisma.chatHistory.deleteMany({
        where: { cardId }
      });
    }

    return NextResponse.json({ crystal: newCrystal });
  } catch (error: any) {
    console.error('Crystallize Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
