'use client';

import { useState } from 'react';
import HomeView from './HomeView';
import ProfileView from './ProfileView';
import InputOverlay from './InputOverlay';
import BottomTabBar from './BottomTabBar';
import ChatView from './ChatView';
import { Card } from '@/types';
import { AnimatePresence } from 'framer-motion';

export default function MainApp({ initialCards }: { initialCards: Card[] }) {
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [view, setView] = useState<'main' | 'chat'>('main');
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [initialComment, setInitialComment] = useState<string>("");
  const [isNewCard, setIsNewCard] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<'home' | 'profile'>('home');
  const [showInputOverlay, setShowInputOverlay] = useState(false);

  const handleCardClick = (card: Card) => {
    setActiveCard(card);
    setInitialComment("");
    setIsNewCard(false);
    setView('chat');
  };

  const handleBackToMain = () => {
    // 重新获取最新的卡片列表以获取更新后的标签和数据
    fetch('/api/cards').then(res => res.json()).then(data => {
      setCards(data);
    }).catch(console.error);

    setView('main');
    setActiveCard(null);
    setInitialComment("");
    setIsNewCard(false);
  };

  const handleCardCreated = (newCard: Card, comment?: string) => {
    setCards((prev) => [newCard, ...prev]);
    setActiveCard(newCard);
    setInitialComment(comment || "");
    setIsNewCard(true);
    setView('chat');
    setShowInputOverlay(false);
  };

  const handleDeleteCard = async (id: string) => {
    try {
      await fetch(`/api/cards/${id}`, { method: 'DELETE' });
      setCards((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      console.error('Failed to delete card', e);
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full h-full relative">
      <AnimatePresence mode="wait">
        {view === 'main' && (
          <div key="main-view" className="flex-1 overflow-y-auto hide-scrollbar pt-16 pb-24 px-5">
            {currentTab === 'home' && <HomeView cards={cards} onCardClick={handleCardClick} onDeleteCard={handleDeleteCard} />}
            {currentTab === 'profile' && <ProfileView />}
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {view === 'main' && (
          <BottomTabBar 
            key="tab-bar"
            currentTab={currentTab} 
            setCurrentTab={setCurrentTab} 
            onAddClick={() => setShowInputOverlay(true)} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {view === 'chat' && activeCard && (
          <ChatView key="chat-view" card={activeCard} onBack={handleBackToMain} initialComment={initialComment} isNewCard={isNewCard} />
        )}
      </AnimatePresence>

      <InputOverlay 
        isVisible={showInputOverlay} 
        onClose={() => setShowInputOverlay(false)}
        onCardCreated={handleCardCreated}
      />
    </div>
  );
}