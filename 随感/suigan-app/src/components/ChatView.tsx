/* eslint-disable */
﻿"use client";

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Target, ArrowUp, Sparkles, Share2, PlayCircle, X } from 'lucide-react';
import { useChat } from 'ai/react';
import { Card } from '@/types';
import SharePoster from './SharePoster';

const parseUserMessage = (text: string) => {
  if (typeof text !== 'string') return text;
  if (text.includes('这是我刚采集的想法，标题是《') || text.includes('给我一句话的灵魂拷问')) {
    return '';
  }
  let t = text;
  if (t.startsWith('这是看完《')) {
    t = t.replace(/^这是看完《.*》后我的评论：\n/, '');
  }
  if (t.includes('请分析这个评论是感性的、理性的还是两者兼有，然后切换到对应的人格进行回复。')) {
    t = t.replace(/\n\n请分析这个评论是感性的、理性的还是两者兼有，然后切换到对应的人格进行回复。/g, '');
  }
  return t.trim();
};

export default function ChatView({ card, onBack, initialComment, isNewCard }: { card: Card; onBack: () => void; initialComment?: string; isNewCard?: boolean }) {
  const [chatPhase, setChatPhase] = useState<number>(1);
  const [showShare, setShowShare] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [tags, setTags] = useState<string[]>(() => {
    if (card.tags) {
      try { return JSON.parse(card.tags) } catch { return ['记录', 'AI辅助', '灵感'] }
    }
    return ['记录', 'AI辅助', '灵感'];
  });
  const [selectedTags, setSelectedTags] = useState<string[]>(() => {
    if (card.tags && !isNewCard) {
       try { 
         const parsed = JSON.parse(card.tags);
         if (Array.isArray(parsed)) return parsed;
       } catch {}
    }
    return []; 
  });
  const [showTagInput, setShowTagInput] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [crystals, setCrystals] = useState<any[]>(() => {
    if (!card.crystals) return [];
    try {
      const parsed = JSON.parse(card.crystals);
      return Array.isArray(parsed) ? parsed.filter(c => typeof c === 'object' && c !== null && c.id) : [];
    } catch(e) {
      return [];
    }
  });
  const [isCrystallizing, setIsCrystallizing] = useState(false);
  const [showFirstReflectionModal, setShowFirstReflectionModal] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const initFetchRef = useRef(false);
  const initMsgRef = useRef(false);
  const [historyLoaded, setHistoryLoaded] = useState(!!isNewCard);

  const { messages, handleInputChange, handleSubmit, isLoading, append, input, setMessages } = useChat({
    api: '/api/chat',
    body: {
      cardId: card.id,
    },
    onFinish: () => {
      setChatPhase(prev => {
        if (prev === 1) {
          if (isNewCard && (!initialComment || initialComment.trim() === '')) {
            setShowFirstReflectionModal(true);
            return 2;
          }
          return 3;
        }
        return prev;
      });
    }
  });

  useEffect(() => {
    if (!isNewCard && !initFetchRef.current) {
      initFetchRef.current = true;
      fetch(`/api/chat?cardId=${card.id}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data) && data.length > 0) {
            setMessages(data);
          }
          setChatPhase(3);
          setHistoryLoaded(true);
        })
        .catch(err => {
          console.error("Failed to load chat history:", err);
          setChatPhase(3);
          setHistoryLoaded(true);
        });
    }
  }, [card.id, isNewCard, setMessages]);

  useEffect(() => {
    if (historyLoaded && messages.length === 0 && !isLoading && !initMsgRef.current) {
      initMsgRef.current = true;
      if (isNewCard) {
        setTimeout(() => {
          if (initialComment && initialComment.trim() !== '') {
            append({
              role: 'user',
              content: `这是看完《${card.title}》后我的评论：\n${initialComment}\n\n请分析这个评论是感性的、理性的还是两者兼有，然后切换到对应的人格进行回复。`
            });
          } else {
            append({
              role: 'user',
              content: `这是我刚采集的想法，标题是《${card.title}》，如果有摘要则是 ：${card.fullSummary || '暂无详细摘要'}。请简要结合这个卡片内容，以【数字知己】 的口吻，给我一句话的灵魂拷问，引导我写下第一笔感悟。`
            });
          }
        }, 500);
      } else {
        // Not a new card, skip Phase 1 and 2
        setChatPhase(3);
      }
    }
  }, [append, card.title, card.fullSummary, isLoading, messages.length, initialComment, isNewCard, historyLoaded]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, chatPhase]);

  const extractCrystal = async () => {
    if (messages.length === 0 || isCrystallizing) return;
    setIsCrystallizing(true);
    
    const msgsToCrystallize = [...messages];
    const tempId = Date.now().toString();
    const tempCrystal = {
      id: tempId,
      status: 'loading',
      historyMessages: msgsToCrystallize,
      summaryCard: {
        title: '思考总结中...',
        content: '对话总结中...',
      }
    };
    
    // 立即折叠
    setCrystals(prev => [...prev, tempCrystal]);
    setMessages([]);

    try {
      const res = await fetch('/api/chat/crystallize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: msgsToCrystallize,
          cardTitle: card.title,
          fullSummary: card.fullSummary,
          cardId: card.id
        })
      });
      const data = await res.json();
      if (data.crystal) {
        setCrystals(prev => prev.map(c => c.id === tempId ? data.crystal : c));
      } else {
        // 如果后端没有返回crystal，可以移除或提示失败
        setCrystals(prev => prev.filter(c => c.id !== tempId));
      }
    } catch (e) {
      console.error(e);
      setCrystals(prev => prev.filter(c => c.id !== tempId));
    } finally {
      setIsCrystallizing(false);
    }
  };

  const getPersonalityStyles = (content: string) => {
    if (content.includes('<personality>理性</personality>')) {
      return { dot: 'bg-blue-400', border: 'border-blue-500/20', text: 'text-blue-300', shadow: 'shadow-[0_0_15px_rgba(59,130,246,0.1)]' };
    }
    if (content.includes('<personality>中性</personality>')) {
      return { dot: 'bg-pink-400', border: 'border-pink-500/20', text: 'text-pink-300', shadow: 'shadow-[0_0_15px_rgba(236,72,153,0.1)]' };
    }
    return { dot: 'bg-purple-400', border: 'border-purple-500/20', text: 'text-purple-300', shadow: 'shadow-[0_0_15px_rgba(168,85,247,0.1)]' };
  };

  const renderMessageContent = (content: string, role: string) => {
    let cleanContent = content;
    if (role === 'assistant') {
      cleanContent = cleanContent.replace(/<personality>[\s\S]*?<\/personality>/g, '').trim();
    }
    if (role === 'assistant' && cleanContent.includes('<think>')) {
      const thinkMatch = cleanContent.match(/<think>([\s\S]*?)<\/think>/);
      const actualContent = cleanContent.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
      return (
        <div className="space-y-3">
          {thinkMatch && thinkMatch[1].trim() && (
            <div className="text-[11px] text-purple-300/70 border-l-2 border-purple-500/30 pl-2 py-1 mb-2 italic bg-purple-500/5 rounded-r">
              {thinkMatch[1].trim()}
            </div>
          )}
          {actualContent && <div className="text-zinc-200 whitespace-pre-line leading-relaxed">{actualContent}</div>}
        </div>
      );
    }
    return <div className="text-zinc-200 whitespace-pre-line leading-relaxed">{cleanContent}</div>;
  };

  const handleBack = async () => {
    // 逻辑：如果用户至少选中了一个，则丢弃其他标签；如果没有选中，则清空（或保持空），这样卡片之后只表现出他选中的那些（数组内只存选中的标签或空）。
    // 但是这里有个细节：如果用户一个没选，是全删掉，还是保留三个？
    // “当AI建议的三个标签有没选中的标签时，返回主页后自动删去这些没被选中的标签”
    // 这意味着没被打勾（选中的）标签被删去。全没选中也就是全删去。
    const finalTags = selectedTags;
    const finalTagsStr = JSON.stringify(finalTags);

    if (finalTagsStr !== card.tags) {
      try {
        await fetch(`/api/cards/${card.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tags: finalTagsStr })
        });
      } catch (error) {
        console.error('Failed to update tags on back', error);
      }
    }
    onBack();
  };

  const submitInitialReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setShowFirstReflectionModal(false);
    setChatPhase(3);
    handleSubmit(e as React.FormEvent);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 z-50 bg-[#09090b] flex flex-col w-full h-full overflow-hidden"
    >
      <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090b] via-purple-900/10 to-[#09090b] blur-2xl opacity-80" />
      </div>

      <div className="absolute top-0 left-0 w-full px-5 pt-12 pb-4 z-40 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-start gap-4">
          <button
            onClick={handleBack}
            className="mt-1 p-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 active:scale-90 transition-all flex items-center justify-center shrink-0"
          >
            <ChevronLeft className="w-5 h-5 text-zinc-200" />
          </button>
          <div className="flex-1 relative min-w-0 pr-2">
            <div className="flex justify-between items-start w-full">
              <h2 className="text-lg font-serif text-white/95 leading-tight break-words pr-2 line-clamp-1 max-w-[85%]">
                {card.title}
              </h2>
              <div className="flex gap-2">
                {card.videoUrl && (
                  <button
                    onClick={() => setShowVideo(true)}
                    className="p-1.5 rounded-full bg-white/5 border border-blue-500/30 active:scale-90 transition-all shrink-0 ml-1"
                  >
                    <PlayCircle className="w-4 h-4 text-blue-300" />
                  </button>
                )}
                <button
                  onClick={() => setShowShare(true)}
                  className="p-1.5 rounded-full bg-white/5 border border-purple-500/30 active:scale-90 transition-all shrink-0 ml-1"
                >
                  <Share2 className="w-4 h-4 text-purple-300" />
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-3 items-center relative">
              {tags.map((t, i) => (
                <span 
                  key={i} 
                  onClick={() => setSelectedTags(prev => prev.includes(t) ? prev.filter(tag => tag !== t) : [...prev, t])}
                  className={`text-[10px] px-2 py-1 rounded-md border whitespace-nowrap flex items-center gap-1 cursor-pointer transition-colors ${
                    selectedTags.includes(t)
                      ? 'bg-purple-600/50 text-white border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.3)]' 
                      : 'bg-purple-900/30 text-purple-300 border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.15)] hover:bg-purple-800/40'
                  }`}
                >
                  # {t}
                </span>
              ))}
              <button 
                onClick={() => setShowTagInput(!showTagInput)} 
                className="w-6 h-6 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                title="添加标签"
              >
                <span className="text-sm font-light">+</span>
              </button>

              <AnimatePresence>
                {showTagInput && (
                  <motion.div
                    initial={{ opacity: 0, y: 5, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.95 }}
                    className="absolute top-full left-0 mt-2 p-2 bg-[#1a1a1a]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-[0_15px_40px_rgba(0,0,0,0.8)] z-50 flex items-center gap-2"
                  >
                    <input 
                      type="text" 
                      value={newTag}
                      onChange={e => setNewTag(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && newTag.trim()) {
                          const tg = newTag.trim();
                          if (!tags.includes(tg)) {
                            setTags([...tags, tg]);
                          }
                          if (!selectedTags.includes(tg)) {
                            setSelectedTags([...selectedTags, tg]);
                          }
                          setNewTag('');
                          setShowTagInput(false);
                        } else if (e.key === 'Escape') {
                          setShowTagInput(false);
                        }
                      }}
                      placeholder="新标签..." 
                      className="w-24 bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-xs text-white placeholder-zinc-500 outline-none focus:border-purple-500/50"
                      autoFocus
                    />
                    <button 
                      onClick={() => {
                        if (newTag.trim()) {
                          const tg = newTag.trim();
                          if (!tags.includes(tg)) {
                            setTags([...tags, tg]);
                          }
                          if (!selectedTags.includes(tg)) {
                            setSelectedTags([...selectedTags, tg]);
                          }
                          setNewTag('');
                        }
                        setShowTagInput(false);
                      }}
                      className="bg-purple-600 hover:bg-purple-500 text-white rounded-lg px-2 py-1 text-xs transition-colors shrink-0"
                    >
                      确定
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        id="chat-container"
        className="flex-1 overflow-y-auto px-5 pt-[170px] pb-[280px] space-y-6 relative z-10 custom-scrollbar scroll-smooth w-full"
      >
        {card.videoUrl && (
          <div className="w-full rounded-2xl overflow-hidden border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.5)] bg-black relative shrink-0">
            <video src={card.videoUrl} controls className="w-full aspect-video object-cover" playsInline preload="metadata" poster={card.coverUrl || ''}></video>
          </div>
        )}

        {chatPhase >= 1 && card.fullSummary && (
          <div className="flex flex-col gap-2 relative group">
            <span className="text-[10px] text-zinc-500 ml-2">数字知己 / 内容总结</span>
            <div className="bg-[#1a1a1a]/40 backdrop-blur-md border border-white/5 rounded-3xl rounded-tl-sm p-6 text-sm text-zinc-200 font-light shadow-[0_4px_30px_rgba(0,0,0,0.4)] space-y-5">
              <div>
                <div className="text-purple-300 text-xs font-semibold tracking-wider font-sans mb-2 flex items-center justify-between w-full">
                  <span className="flex items-center gap-1.5"><Target className="w-3.5 h-3.5" />核心速览</span>
                </div>
                <p className="text-zinc-300 leading-relaxed text-[14.5px]">{card.fullSummary}</p>
              </div>

              {isLoading && chatPhase === 1 && (
                <div className="mt-4 flex items-center gap-2 text-zinc-500 text-xs">
                  <span className="inline-block w-1.5 h-3.5 bg-purple-400 animate-pulse align-middle" />
                  <span>AI 归纳与引导中...</span>
                </div>
              )}
            </div>
          </div>
        )}

        {crystals.map((crystal: any, idx: number) => (
          <div key={crystal.id}>
            <div className="mb-6 mt-8 border border-white/10 bg-[#121214]/60 rounded-3xl p-4 shadow-sm">
              <details className="w-full flex flex-col group/details">
                <summary className="cursor-pointer list-none flex items-center justify-between text-zinc-400 hover:text-zinc-200 transition-colors outline-none text-sm font-medium">
                  <span className="flex items-center gap-2 text-sm">
                    折叠的对话 {crystals.length > 1 && <span className="text-xs opacity-50">{idx + 1}</span>}
                  </span>
                  <span className="text-xs opacity-50 group-open/details:hidden">展开</span>
                  <span className="text-xs opacity-50 hidden group-open/details:block">收起</span>
                </summary>
                <div className="mt-6 space-y-6 pt-2 border-t border-white/5">
                  {crystal.historyMessages && crystal.historyMessages.filter((m:any)=>m.role!=='system').filter((m:any)=>!(m.role==='user' && parseUserMessage(m.content)==='')).map((msg:any) => {
                    const styles = msg.role === 'assistant' ? getPersonalityStyles(msg.content) : null;
                    return (
                    <div key={msg.id}>
                      {msg.role === 'user' ? (
                        <div className="flex justify-end mt-4">
                          <div className="bg-zinc-800/80 backdrop-blur-md border border-white/10 text-sm p-3 rounded-3xl rounded-tr-sm max-w-[85%] font-light text-zinc-100 shadow-md whitespace-pre-line">
                            {parseUserMessage(msg.content)}
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-3 mt-4 justify-start">
                          <div className={`bg-[#1a1a1a]/60 backdrop-blur-md border ${styles?.border} rounded-3xl rounded-tl-sm p-4 text-sm max-w-[95%] font-light leading-relaxed ${styles?.shadow}`}>
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <div className={`w-1.5 h-1.5 rounded-full ${styles?.dot} animate-pulse`}></div>
                                <p className={`text-[10px] ${styles?.text} tracking-wider`}>AI树洞</p>
                              </div>
                            </div>
                            {renderMessageContent(msg.content, msg.role)}
                          </div>
                        </div>
                      )}
                    </div>
                  )})}
                </div>
              </details>
            </div>
            
            <div className="mb-8 bg-gradient-to-br from-purple-900/30 to-blue-900/20 border border-purple-500/30 rounded-[32px] p-6 shadow-[0_0_30px_rgba(168,85,247,0.15)] relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 blur-[50px] rounded-full pointer-events-none"></div>
               <div className="flex items-center gap-3 mb-4 relative z-10">
                 <div className="p-2 bg-purple-500/20 rounded-full">
                     <Sparkles className={`w-5 h-5 text-purple-300 ${crystal.status === 'loading' ? 'animate-spin' : ''}`} />
                 </div>
                 <h4 className="text-lg font-serif tracking-wide text-purple-100">{crystal.summaryCard?.title || '总结阶段'}</h4>
               </div>
               <p className="text-sm text-zinc-300 leading-relaxed font-light mb-5 bg-[#09090b]/40 p-4 rounded-2xl border border-white/5 relative z-10">
                 {crystal.summaryCard?.content}
                 {crystal.status === 'loading' && <span className="inline-block ml-2 w-1.5 h-3.5 bg-purple-400 animate-pulse align-middle" />}
               </p>
            </div>
          </div>
        ))}

        {messages.filter(m => m.role !== 'system').filter(m => !(m.role === 'user' && parseUserMessage(m.content) === '')).map((msg) => {
          const styles = msg.role === 'assistant' ? getPersonalityStyles(msg.content) : null;
          return (
          <div key={msg.id}>
            {msg.role === 'user' ? (
              <div className="flex justify-end mt-6">
                <div className="bg-zinc-800/80 backdrop-blur-md border border-white/10 text-sm p-4 rounded-3xl rounded-tr-sm max-w-[85%] font-light text-zinc-100 shadow-md whitespace-pre-line">
                  {parseUserMessage(msg.content)}
                </div>
              </div>
            ) : (
              <div className="flex gap-3 mt-6 justify-start">
                <div className={`bg-[#1a1a1a]/60 backdrop-blur-md border ${styles?.border} rounded-3xl rounded-tl-sm p-5 text-sm max-w-[95%] font-light leading-relaxed ${styles?.shadow}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                       <div className={`w-1.5 h-1.5 rounded-full ${styles?.dot} animate-pulse`}></div>
                       <p className={`text-[10px] ${styles?.text} tracking-wider`}>AI树洞</p>
                    </div>
                  </div>
                  {renderMessageContent(msg.content, msg.role)}
                </div>
              </div>
            )}
          </div>
        )})}
         
        {isLoading && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
          <div className="flex gap-3 mt-6 justify-start">
             <div className="bg-[#1a1a1a]/60 backdrop-blur-md border border-purple-500/20 rounded-3xl rounded-tl-sm p-4">
                <span className="inline-block w-1.5 h-3.5 bg-purple-400 animate-pulse align-middle" />
             </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {chatPhase >= 2 && !showFirstReflectionModal && (
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            className="absolute bottom-0 w-full z-20"
          >
            <div className="bg-[#121214]/85 backdrop-blur-2xl border-t border-white/10 rounded-t-[32px] pt-6 pb-8 px-6 shadow-[0_-10px_50px_rgba(0,0,0,0.5)] flex flex-col gap-4 relative">
              <div className="absolute -top-12 left-0 w-full flex justify-center">
                 <button onClick={extractCrystal} disabled={messages.length === 0 || isCrystallizing} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-purple-500/30 text-xs text-purple-200 hover:bg-purple-900/30 transition-all shadow-[0_0_20px_rgba(168,85,247,0.2)] active:scale-95 disabled:opacity-50 disabled:scale-100 group">
                   <Sparkles className={"w-3.5 h-3.5 group-hover:rotate-12 transition-transform " + (isCrystallizing ? "animate-spin" : "")} /> {isCrystallizing ? '正在总结...' : '生成总结'}
                 </button>
              </div>

              {chatPhase === 2 && messages.length <= 2 && (
                <span className="text-[15px] font-serif gradient-text animate-breath tracking-wide ml-1">
                  有什么体会呢？写下来吧！
                </span>
              )}

              <form onSubmit={submitInitialReflection} className="relative">
                <textarea
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      submitInitialReflection(e as React.FormEvent);
                    }
                  }}
                  rows={3}
                  placeholder="写下你的感悟..."
                  className="w-full bg-white/5 border border-white/10 rounded-3xl p-4 pr-14 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/40 focus:bg-white/10 transition-all resize-none hide-scrollbar shadow-inner"
                />
                
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className={`absolute right-3 bottom-3 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shrink-0 active:scale-90 transition-all duration-300 ${
                    input.trim() ? "opacity-100 shadow-[0_0_15px_rgba(255,255,255,0.3)]" : "opacity-30 pointer-events-none scale-90"
                  }`}
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFirstReflectionModal && (
          <motion.div
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="absolute inset-0 z-[100] bg-[#09090b]/80 backdrop-blur-xl flex flex-col items-center justify-center px-6"
          >
             <div className="w-full bg-[#1a1a1a]/80 border border-white/10 rounded-[32px] p-6 shadow-2xl animate-slide-up relative">
                <button
                   onClick={() => setShowFirstReflectionModal(false)}
                   className="absolute top-6 left-6 p-1 active:scale-90 transition-transform"
                >
                   <ChevronLeft className="w-5 h-5 text-zinc-300 hover:text-white" />
                </button>

                <h3 className="text-xl font-serif text-white text-center mb-6 mt-12 tracking-wide gradient-text animate-breath">
                  有什么体会呢？写下来吧！
                </h3>
                
                <form onSubmit={submitInitialReflection} className="relative">
                  <textarea
                    value={input}
                    onChange={handleInputChange}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        submitInitialReflection(e as React.FormEvent);
                      }
                    }}
                    rows={4}
                    placeholder="写下你的感悟..."
                    className="w-full bg-white/5 border border-white/10 rounded-3xl p-4 pr-14 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all resize-none hide-scrollbar shadow-inner"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className={`absolute right-4 bottom-4 w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shrink-0 active:scale-90 transition-all duration-300 ${
                      input.trim() ? "opacity-100 shadow-[0_0_20px_rgba(255,255,255,0.4)]" : "opacity-30 pointer-events-none scale-90"
                    }`}
                  >
                    <ArrowUp className="w-4 h-4 text-zinc-900" />
                  </button>
                </form>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showShare && (
          <SharePoster 
            card={card} 
            onClose={() => setShowShare(false)} 
            userThoughts={messages
              .filter(m => m.role === 'user')
              .map(m => parseUserMessage(m.content))
              .filter(Boolean)
              .join('\n\n')}
            aiConsensus={crystals.length > 0 
              ? crystals.map((c: any) => `${c.summaryCard?.title ? `【${c.summaryCard.title}】\n` : ''}${c.summaryCard?.content || c.content || ''}`).join('\n\n')
              : ""}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showVideo && card.videoUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
          >
            <div className="relative w-full max-w-lg aspect-video bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
              <button
                onClick={() => setShowVideo(false)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/50 text-white backdrop-blur-md hover:bg-black/70 transition-colors"
                title="关闭视频"
              >
                <X className="w-5 h-5" />
              </button>
              {card.videoUrl.includes('bilibili.com') || card.videoUrl.includes('youtube.com') ? (
                <iframe
                  src={card.videoUrl.startsWith('http') ? card.videoUrl : `https://${card.videoUrl}`}
                  className="w-full h-full border-none"
                  allowFullScreen
                  sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                />
              ) : (
                <video
                  src={card.videoUrl}
                  controls
                  controlsList="nodownload pbr"
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              )}
            </div>
            {/* Click outside to close */}
            <div className="absolute inset-0 z-[-1]" onClick={() => setShowVideo(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
