import { prisma } from '@/lib/prisma';
import MainApp from '@/components/MainApp';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const cards = await prisma.card.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { chats: true }
      }
    }
  });

  return <MainApp initialCards={cards} />;
}
