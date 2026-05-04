import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const prompts = await prisma.aiPrompt.findMany({
      orderBy: { createdAt: 'asc' }
    });
    return NextResponse.json(prompts);
  } catch (error) {
    console.error('Fetch prompts error:', error);
    return NextResponse.json({ error: '获取系统提示词失败' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { key, content, description } = await request.json();
    
    if (!key || !content) {
      return NextResponse.json({ error: '标识符 (key) 和提示词内容 (content) 是必填项' }, { status: 400 });
    }

    const updatedPrompt = await prisma.aiPrompt.upsert({
      where: { key },
      update: { content, description },
      create: { key, content, description },
    });

    return NextResponse.json(updatedPrompt);
  } catch (error) {
    console.error('Update prompt error:', error);
    return NextResponse.json({ error: '更新系统提示词失败' }, { status: 500 });
  }
}
