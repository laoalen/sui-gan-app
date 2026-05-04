const fs = require('fs');

const content = `'use client';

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
  const [currentTab, setCurrentTab] = useState<'home' | 'profile'>('home');
  const [showInputOverlay, setShowInputOverlay] = useState(false);

  const handleCardClick = (card: Card) => {
    setActiveCard(card);
    setInitialComment("");
    setView('chat');
  };

  const handleBackToMain = () => {
    setView('main');
    setActiveCard(null);
    setInitialComment("");
  };

  const handleCardCreated = (newCard: Card, comment?: string) => {
    setCards((prev) => [newCard, ...prev]);
    setActiveCard(newCard);
    setInitialComment(comment || "");
    setView('chat');
    setShowInputOverlay(false);
  };

  return (
    <div className="flex-1 flex flex-col w-full h-full relative">
      <AnimatePresence mode="wait">
        {view === 'main' && (
          <div key="main-view" className="flex-1 overflow-y-auto hide-scrollbar pt-16 pb-24 px-5">
            {currentTab === 'home' && <HomeView cards={cards} onCardClick={handleCardClick} />}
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
          <ChatView key="chat-view" card={activeCard} onBack={handleBackToMain} initialComment={initialComment} />
        )}
      </AnimatePresence>

      <InputOverlay 
        isVisible={showInputOverlay} 
        onClose={() => setShowInputOverlay(false)}
        onCardCreated={handleCardCreated}
      />
    </div>
  );
}`;

fs.writeFileSync('D:/Research/随感/suigan-app/src/components/MainApp.tsx', content, 'utf8');
