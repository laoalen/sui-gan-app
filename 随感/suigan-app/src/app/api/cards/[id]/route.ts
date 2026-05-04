import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const card = await prisma.card.findUnique({
      where: { id: params.id },
      include: {
        chats: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!card) {
      return NextResponse.json({ error: '找不到该卡片' }, { status: 404 });
    }

    return NextResponse.json(card);
  } catch (error) {
    console.error('Fetch card detail error:', error);
    return NextResponse.json({ error: '获取卡片详情失败' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.card.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: '卡片已删除' });
  } catch (error) {
    console.error('Delete card error:', error);
    return NextResponse.json({ error: '删除卡片失败' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const { tags } = await request.json();
    const updatedCard = await prisma.card.update({
      where: { id: params.id },
      data: { tags },
    });
    return NextResponse.json(updatedCard);
  } catch (error) {
    console.error('Update card error:', error);
    return NextResponse.json({ error: '更新卡片失败' }, { status: 500 });
  }
}
