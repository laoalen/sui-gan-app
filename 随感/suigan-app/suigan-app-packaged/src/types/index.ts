export interface Card {
  id: string;
  title: string;
  videoUrl?: string | null;
  coverUrl?: string | null;
  fullSummary?: string | null;
  crystals?: string | null; // JSON string of string[]
  tags?: string | null; // JSON string of tags
  createdAt: Date;
  updatedAt: Date;
  _count?: { chats: number };
}

export interface ChatHistory {
  id: string;
  cardId: string;
  role: string;
  content: string;
  createdAt: Date;
}
