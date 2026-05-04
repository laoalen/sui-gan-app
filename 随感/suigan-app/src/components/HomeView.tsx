"use client";

import { useState } from 'react';
import { Play, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card } from '@/types';

const colorOptions = [
  'from-purple-500/20 to-blue-500/20',
  'from-blue-500/20 to-emerald-500/20',
  'from-amber-500/20 to-rose-500/20',
];

export default function HomeView({ cards, onCardClick, onDeleteCard }: { cards: Card[], onCardClick: (card: Card) => void, onDeleteCard?: (id: string) => void }) {
  const [cardToDelete, setCardToDelete] = useState<Card | null>(null);

  return (
    <>
      <div className="animate-slide-up">
        <h1 className="text-3xl font-serif font-medium mb-6 animate-breath gradient-text w-fit">
        Hi，这里是随感。
      </h1>

      <div className="space-y-4">
        {cards.map((card, index) => {
          const colorClass = colorOptions[index % colorOptions.length];
          return (
            <div
              key={card.id}
              onClick={() => onCardClick(card)}
              className="bg-surface border border-surfaceBorder rounded-2xl p-4 flex items-stretch gap-4 active:scale-[0.98] transition-transform relative overflow-hidden group cursor-pointer"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${colorClass} opacity-5 group-hover:opacity-10 transition-opacity duration-500`}></div>
              
              <div className="w-[84px] h-[112px] bg-zinc-800 rounded-xl shrink-0 overflow-hidden relative">
                {card.coverUrl && (
                  <img
                    src={card.coverUrl}
                    alt=""
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                )}
                <div className={`absolute inset-0 bg-gradient-to-br ${colorClass} mix-blend-color opacity-30`}></div>
                <div className="absolute bottom-1 right-1 bg-black/60 backdrop-blur-sm rounded text-[8px] px-1.5 py-0.5 text-zinc-300">
                  <Play className="w-2.5 h-2.5 inline-block -mt-0.5 mr-0.5" />视频
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setCardToDelete(card);
                }}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-black/40 backdrop-blur-sm text-zinc-400 hover:text-red-400 hover:bg-black/60 transition-all z-20"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <div className="flex flex-col flex-1 relative z-10 py-1">
                <div className="pr-10">
                  <h3 className="text-sm font-medium leading-snug mb-1.5 line-clamp-2 pr-2">
                    {card.title}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-1">
                    {card.fullSummary || '暂无摘要信息...'}
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-auto overflow-hidden">
                  {(() => {
                    if (card.tags) {
                      try {
                        const parsed = JSON.parse(card.tags);
                        if (Array.isArray(parsed) && parsed.length > 0) {
                          return parsed.map((tag: string, i: number) => (
                            <span key={i} className="text-[10px] bg-zinc-800/80 px-2 py-1 rounded-md text-zinc-300 backdrop-blur-sm shadow-sm border border-white/5 shrink-0 whitespace-nowrap">
                              # {tag}
                            </span>
                          ));
                        }
                      } catch {}
                    }
                    return null;
                  })()}
                  {(card._count?.chats !== undefined && card._count.chats > 0) && (
                    <span className="text-[10px] bg-purple-900/30 px-2 py-1 rounded-md text-purple-300 border border-purple-500/20 font-medium">
                      {card._count.chats} 总结
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {cards.length === 0 && (
          <div className="text-center py-10 text-zinc-500 text-sm">
            暂无内容，点击下方 + 按钮采集灵感吧。
          </div>
        )}
      </div>
      </div>

      <AnimatePresence>
        {cardToDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm"
            onClick={(e) => { e.stopPropagation(); setCardToDelete(null); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1a1a1a] border border-white/10 p-6 rounded-3xl w-full max-w-sm shadow-2xl"
            >
              <h3 className="text-lg font-serif text-white/90 mb-2 font-medium">删除灵感卡片</h3>
              <p className="text-sm text-zinc-400 mb-6 font-light leading-relaxed">确定要删除《{cardToDelete.title}》吗？此操作不可恢复。</p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={(e) => {
                     e.stopPropagation();
                     if(onDeleteCard) onDeleteCard(cardToDelete.id);
                     setCardToDelete(null);
                  }}
                  className="w-full py-3.5 rounded-2xl bg-red-500/10 text-red-400 hover:bg-red-500/20 active:scale-95 transition-all font-medium text-sm border border-red-500/20"
                >
                  确认删除
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); setCardToDelete(null); }}
                  className="w-full py-3.5 rounded-2xl bg-white/5 text-zinc-300 hover:bg-white/10 active:scale-95 transition-all text-sm font-medium border border-white/10"
                >
                  取消
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
