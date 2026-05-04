"use client";

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Download, MessageCircle, Share2, Send, ChevronLeft, RotateCcw } from 'lucide-react';
import { Card } from '@/types';
import html2canvas from 'html2canvas';

export default function SharePoster({ card, userThoughts, aiConsensus, onClose }: { card: Card; userThoughts: string; aiConsensus: string; onClose: () => void }) {
  const [summary, setSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showRefined, setShowRefined] = useState(false);
  const posterRef = useRef<HTMLDivElement>(null);

  const generateSummary = async () => {
    if (summary && !showRefined) {
        setShowRefined(true);
        return;
    }
    if (summary && showRefined) {
        setShowRefined(false);
        return;
    }

    setIsGenerating(true);
    setShowRefined(true);
    setSummary('');
    try {
      const res = await fetch('/api/share-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: card.title,
          fullSummary: card.fullSummary,
        }),
      });

      if (!res.body) throw new Error('No response body');
      
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const textChunk = decoder.decode(value);
        const lines = textChunk.split('\n').filter(l => l.startsWith('0:'));
        for (const line of lines) {
           try {
             const str = JSON.parse(line.slice(2));
             setSummary(prev => prev + str);
// eslint-disable-next-line @typescript-eslint/no-unused-vars
           }catch(e){}
        }
      }
    } catch (error) {
      console.error(error);
      setSummary("生成失败，请稍后重试。");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!posterRef.current) return;
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2, // High resolution
        useCORS: true,
        backgroundColor: '#000000',
      });
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `share-${card.title.slice(0, 10)}.png`;
      a.click();
    } catch (err) {
      console.error('保存失败:', err);
    }
  };

  return (
    <motion.div 
      className="absolute inset-0 z-50 bg-black/80 backdrop-blur flex justify-center items-start overflow-y-auto pt-16 pb-20 px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
        {/* Return Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 left-4 p-2 bg-white/10 rounded-full text-white/70 hover:text-white hover:bg-white/20 transition-all flex items-center justify-center backdrop-blur-md"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

      <div className="flex flex-col items-center w-full max-w-sm gap-6">
        
        {/* The Poster Itself */}
        <div 
          ref={posterRef}
          className="w-full bg-zinc-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10"
        >
            <div className="p-6 pb-4">
                 <div className="min-h-[120px] mb-4">
                    {showRefined && (summary || isGenerating) ? (
                        <div className="font-serif text-base text-white/90 leading-loose" style={{ fontFamily: '"Kaiti", "STKaiti", serif' }}>
                           {isGenerating && !summary ? (
                                <div className="flex items-center justify-center h-full text-zinc-500 font-serif italic text-sm py-10">
                                   静候哲思...
                                </div>
                           ) : (
                               summary.split('\\n').map((paragraph, i) => (
                                 paragraph.trim() ? <p key={i} className="mb-4">{paragraph}</p> : null
                               ))
                           )}
                        </div>
                    ) : (
                          <div className="flex flex-col h-full gap-6">
                             {/* 1. 视频核心 */}
                             <div>
                               <h2 className="text-xl font-serif text-white/95 leading-tight break-words mb-3" style={{ fontFamily: '"Kaiti", "STKaiti", serif' }}>
                                   {card.title}
                               </h2>
                               {card.fullSummary && (
                                   <div className="text-sm text-zinc-300 leading-relaxed font-sans whitespace-pre-wrap bg-white/5 p-4 rounded-xl border border-white/5">
                                       <div className="text-xs text-zinc-500 mb-2 font-serif font-bold tracking-widest">❖ 视频核心</div>
                                       {card.fullSummary}
                                   </div>
                               )}
                             </div>
                             
                             {/* 2. 我的感想 */}
                             {userThoughts && userThoughts.trim() !== '' && (
                                <div>
                                    <div className="text-sm text-zinc-300 leading-relaxed font-sans whitespace-pre-wrap bg-white/5 p-4 rounded-xl border border-white/5">
                                        <div className="text-xs text-blue-400/80 mb-2 font-serif font-bold tracking-widest">❖ 我的感想</div>
                                        {userThoughts}
                                    </div>
                                </div>
                             )}

                             {/* 3. 灵感碰撞 */}
                             {aiConsensus && aiConsensus.trim() !== '' && (
                                <div>
                                    <div className="text-sm text-white/90 leading-relaxed font-serif whitespace-pre-wrap bg-purple-500/10 p-4 rounded-xl border border-purple-500/20" style={{ fontFamily: '"Kaiti", "STKaiti", serif' }}>
                                        <div className="text-xs text-purple-300 mb-2 font-serif font-bold tracking-widest">❖ 灵感碰撞</div>
                                        {aiConsensus}
                                    </div>
                                </div>
                             )}
                        </div>
                    )}
                 </div>
                 
                 {/* Footer Watermark */}
                 <div className="mt-8 flex justify-between items-end border-t border-white/5 pt-4">
                    <div className="text-[10px] text-zinc-600 font-sans tracking-wider">
                        @随感 | 深思熟虑
                    </div>
                </div>
            </div>
        </div>

        {/* Action Controls */}
        <div className="w-full flex flex-col gap-3">
             <button
                onClick={generateSummary}
                disabled={isGenerating}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/40 text-purple-200 font-serif text-lg tracking-widest hover:border-purple-400/60 transition-all active:scale-[0.98] flex items-center justify-center disabled:opacity-50"
             >
                {showRefined ? <RotateCcw className="w-5 h-5 mr-3" /> : <Sparkles className="w-5 h-5 mr-3" />}
                  {isGenerating ? "总结中..." : (showRefined ? "回到卡片" : "深度总结")}             </button>
             {(summary || !showRefined) && !isGenerating && (
                <button
                    onClick={handleDownload}
                    className="w-full py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-serif text-base transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                    <Download className="w-4 h-4" />
                    保存分享图
                </button>
             )}

             {/* Social Links */}
             <div className="flex justify-center gap-6 mt-4">
                <button className="p-3 bg-white/5 rounded-full text-zinc-400 hover:text-white transition-colors">
                    <MessageCircle className="w-5 h-5" />
                </button>
                <button className="p-3 bg-white/5 rounded-full text-zinc-400 hover:text-blue-400 transition-colors">
                    <Send className="w-5 h-5" />
                </button>
                <button className="p-3 bg-white/5 rounded-full text-zinc-400 hover:text-green-400 transition-colors">
                    <Share2 className="w-5 h-5" />
                </button>
             </div>
        </div>
      </div>
    </motion.div>
  );
}
