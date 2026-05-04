'use client';

interface BottomTabBarProps {
  currentTab: 'home' | 'profile';
  setCurrentTab: (t: 'home' | 'profile') => void;
  onAddClick: () => void;
}

export default function BottomTabBar({ currentTab, setCurrentTab, onAddClick }: BottomTabBarProps) {
  return (
    <div className="absolute bottom-0 w-full mb-6 px-6 z-10">
      <div className="bg-[#1a1a1a]/50 backdrop-blur-lg border border-white/5 rounded-full px-8 py-2.5 flex justify-between items-center shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
       
        <button 
          onClick={() => setCurrentTab('home')} 
          className={`flex items-center justify-center transition-all duration-300 w-16 h-12 ${currentTab === 'home' ? 'text-purple-300' : 'text-zinc-500 hover:text-zinc-400'}`}
        >
          <span className="text-2xl font-bold tracking-widest">灵感</span>
        </button>
        
        {/* Center Add Button */}
        <button 
          onClick={onAddClick} 
          className="w-12 h-12 bg-zinc-100 rounded-full flex items-center justify-center -translate-y-5 animate-glow active:scale-95 transition-transform shadow-[0_4px_20px_rgba(255,255,255,0.2)]"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#18181b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>

        <button 
          onClick={() => setCurrentTab('profile')} 
          className={`flex items-center justify-center transition-all duration-300 w-16 h-12 ${currentTab === 'profile' ? 'text-purple-300' : 'text-zinc-500 hover:text-zinc-400'}`}
        >
          <span className="text-2xl font-bold tracking-widest">我的</span>
        </button>
        
      </div>
    </div>
  );
}
