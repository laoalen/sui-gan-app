'use client';

import { Calendar, ChevronRight, Settings, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { useMemo } from 'react';

export default function ProfileView() {
  const currentMonthStr = new Date().getMonth() + 1;

  const heatmapData = useMemo(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const grid = [];
    for (let i = 0; i < 42; i++) {
        if (i < firstDay || i >= firstDay + daysInMonth) {
            grid.push({ currentMonth: false, level: 0, date: 0 });
        } else {
            const dateNum = i - firstDay + 1;
            const isFuture = dateNum > today.getDate() && month === today.getMonth() && year === today.getFullYear();
            let level = 0;
            if (!isFuture) {
                level = Math.floor(Math.random() * 4); // Simulated past/present data
            }
            grid.push({ currentMonth: true, level: level, date: dateNum });
        }
    }
    // Remove 6th week if empty
    if (!grid.slice(35, 42).some(cell => cell.currentMonth)) {
        grid.splice(35, 7);
    }
    return grid;
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
      className="pt-4"
    >
      <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-purple-600 to-blue-500 p-[1px] mb-3 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
              <div className="w-full h-full bg-zinc-900 rounded-full flex items-center justify-center text-xl font-serif">K</div>
          </div>
          <h2 className="text-lg font-medium">Kira</h2>
          <p className="text-xs text-zinc-500">ID: reflect_9527</p>
      </div>

      <div className="space-y-2">
          <div className="bg-surface border border-surfaceBorder rounded-xl p-4 flex justify-between items-center text-sm hover:bg-white/5 active:scale-[98%] transition-all cursor-pointer">
              <span className="flex items-center gap-3"><Settings className="w-4 h-4 text-zinc-400" /> 偏好设置</span>
              <ChevronRight className="w-4 h-4 text-zinc-600" />
          </div>
          <div className="bg-surface border border-surfaceBorder rounded-xl p-4 flex justify-between items-center text-sm hover:bg-white/5 active:scale-[98%] transition-all cursor-pointer">
              <span className="flex items-center gap-3"><Shield className="w-4 h-4 text-zinc-400" /> 隐私与安全</span>
              <ChevronRight className="w-4 h-4 text-zinc-600" />
          </div>
      </div>
      
      {/* Heatmap Section */}
      <div className="mt-6 bg-[#09090b]/80 border border-white/20 rounded-2xl p-5 shadow-[0_8px_30px_rgba(0,0,0,0.5)] flex flex-col items-center">
          <h3 className="text-sm font-medium text-zinc-300 mb-5 flex items-center justify-between w-full">
              <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-purple-400" /> 本月探索足迹
              </div>
              <span className="text-[10px] text-zinc-500 font-serif tracking-widest bg-white/5 px-2 py-1 rounded border border-white/10">{currentMonthStr} 月</span>
          </h3>
          
          <div className="w-full flex justify-center">
              <div className="grid grid-cols-7 gap-2">
                  {['日', '一', '二', '三', '四', '五', '六'].map((day) => (
                      <div key={day} className="text-[10px] text-center text-zinc-600 font-medium pb-2">{day}</div>
                  ))}
                  
                  {heatmapData.map((cell, index) => {
                      let levelClass = "opacity-0 pointer-events-none"; // hidden if not in month
                      if (cell.currentMonth) {
                          if (cell.level === 0) levelClass = "bg-white/5 border border-white/10";
                          else if (cell.level === 1) levelClass = "bg-indigo-900/40 border border-indigo-500/20";
                          else if (cell.level === 2) levelClass = "bg-purple-600/60 border border-purple-500/30";
                          else if (cell.level === 3) levelClass = "bg-gradient-to-tr from-purple-500 to-indigo-400 shadow-[0_0_8px_rgba(168,85,247,0.4)] border border-purple-400/50";
                      }
                      
                      return (
                          <div 
                              key={index} 
                              className={`w-5 h-5 rounded-[4px] transition-all ${levelClass}`}
                              title={cell.currentMonth ? `${currentMonthStr}月${cell.date}日, 活跃度: ${cell.level}` : ''}
                          />
                      );
                  })}
              </div>
          </div>
      </div>
    </motion.div>
  );
}
