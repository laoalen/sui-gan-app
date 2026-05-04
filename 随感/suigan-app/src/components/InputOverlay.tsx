"use client";

import { useState, useEffect, useRef } from "react";
import { Link, ArrowUp, Send } from "lucide-react";
import { Card } from '@/types';

const THOUGHTS = ["正在解析视频内容...", "『原来是这样...』", "感受到了讲述者的跳跃情绪...", "总结视频内容中..."];

const POST_COMMENT_THOUGHTS = [
  "嗯，大概看到了...",
  "这个内容挺有趣的...",
  "我正在深入理解，稍等哦...",
  "试着为你总结出核心观点...",
  "作者的脑洞真大...",
  "这个角度很新颖，容我再拓展想想...",
  "感受到了讲述者的情感波动...",
  "正在把这些碎片信息串联起来...",
  "这让我联想到了一些其他的相关知识...",
  "内容背后的隐藏信息有些多，让我仔细找找...",
  "有些观点很有穿透力...",
  "整理好这些脉络还需要一点点时间...",
  "这篇素材的信息量确实不小...",
  "正在为你总结最精髓的灵魂拷问...",
  "马上就好了，思维的火花正在碰撞..."
];

export default function InputOverlay({
  isVisible,
  onClose,
  onCardCreated
}: {
  isVisible: boolean;
  onClose: () => void;
  onCardCreated: (card: Card, initialComment?: string) => void;
}) {
  const [linkInput, setLinkInput] = useState("");
  const [isAlchemyLoading, setIsAlchemyLoading] = useState(false);
  const [expandSphere, setExpandSphere] = useState(false);
  const [currentThoughtIndex, setCurrentThoughtIndex] = useState(0);
  const [thoughtOpacity, setThoughtOpacity] = useState(1);

  const [commentText, setCommentText] = useState("");
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [commentSubmitted, setCommentSubmitted] = useState(false);
  const [isCardApiDone, setIsCardApiDone] = useState(false);
  
  const commentTextRef = useRef("");
  const isApiDoneRef = useRef(false);
  const isCommentSubmittedRef = useRef(false);
  const newCardRef = useRef<Card | null>(null);

  useEffect(() => {
    if (!isVisible) {
      setLinkInput("");
      setIsAlchemyLoading(false);
      setExpandSphere(false);
      setCurrentThoughtIndex(0);
      setThoughtOpacity(1);
      setCommentText("");
      setShowCommentForm(false);
      setCommentSubmitted(false);
      setIsCardApiDone(false);
      commentTextRef.current = "";
      isApiDoneRef.current = false;
      isCommentSubmittedRef.current = false;
      newCardRef.current = null;
    }
  }, [isVisible]);

  const handleCommentChange = (val: string) => {
    setCommentText(val);
    commentTextRef.current = val;
  };

  const submitComment = () => {
    if(!commentTextRef.current.trim()) return;
    isCommentSubmittedRef.current = true;
    setCommentSubmitted(true);
    if (isApiDoneRef.current && newCardRef.current) {
      setExpandSphere(true);
      setTimeout(() => {
        onCardCreated(newCardRef.current!, commentTextRef.current);
      }, 650);
    }
  };

  const skipComment = () => {
    commentTextRef.current = "";
    isCommentSubmittedRef.current = true;
    setCommentSubmitted(true);
    if (isApiDoneRef.current && newCardRef.current) {
      setExpandSphere(true);
      setTimeout(() => {
        onCardCreated(newCardRef.current!, "");
      }, 650);
    }
  };

  const submitLink = async () => {
    if (!linkInput.trim() || isAlchemyLoading) return;
    setIsAlchemyLoading(true);
    setThoughtOpacity(1);

    setTimeout(() => {
      setShowCommentForm(true);
    }, 2500);

    const interval = setInterval(() => {
      setThoughtOpacity(0);
      setTimeout(() => {
        setCurrentThoughtIndex((prev) => prev + 1);
        setThoughtOpacity(1);
      }, 500);
    }, 2800);

    try {
      const response = await fetch('/api/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceText: linkInput }),
      });
      if (response.ok) {
        const newCard = await response.json();
        
        clearInterval(interval);
        setThoughtOpacity(0);
        
        isApiDoneRef.current = true;
        setIsCardApiDone(true);
        newCardRef.current = newCard;

        if (isCommentSubmittedRef.current) {
          setExpandSphere(true);
          setTimeout(() => {
            onCardCreated(newCard, commentTextRef.current);
          }, 650);
        }
      } else {
        console.error('API failed', response.statusText);
        clearInterval(interval);
        setIsAlchemyLoading(false);
      }
    } catch (error) {
      console.error('Failed to create card:', error);
      clearInterval(interval);
      setIsAlchemyLoading(false);
    }
  };

  if (!isVisible && !isAlchemyLoading) return null;

  return (
    <div className={`absolute inset-0 z-50 bg-[#09090b]/60 backdrop-blur-xl flex flex-col items-center justify-center px-6 transition-opacity duration-400 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      
      {/* Dismiss Background */}
      <div className="absolute inset-0 z-0" onClick={() => { if(!isAlchemyLoading) onClose(); }}></div>

      {/* Greeting */}
      <div className={`relative z-10 mb-8 transition-all duration-500 ${isAlchemyLoading ? 'opacity-0 -translate-y-4 scale-95 pointer-events-none absolute' : 'opacity-100 translate-y-0 scale-100'}`}>
        <h2 className="text-xl font-serif text-center animate-breath gradient-text opacity-90 tracking-wide">今天又有什么收获呢？</h2>
      </div>

      {/* Morphing Container for Input */}
      <div className={`relative z-10 flex items-center justify-center transition-all ease-[cubic-bezier(0.34,1.56,0.64,1)] duration-700 shadow-[0_0_30px_rgba(168,85,247,0.15)] ${
        isAlchemyLoading 
          ? (expandSphere ? 'w-16 h-16 rounded-full scale-[40] opacity-0 transition-all duration-700 ease-in' : 'w-16 h-16 bg-gradient-to-tr from-purple-500 to-blue-500 animate-blob-morph shadow-[0_0_40px_rgba(168,85,247,0.6)] absolute') 
          : 'w-full h-14 rounded-2xl bg-white/5 border border-white/10'
      }`}>
        
        {/* Input Mode */}
        <div className={`absolute inset-0 flex items-center px-4 w-full h-full transition-opacity duration-300 ${isAlchemyLoading ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <Link className="w-4 h-4 text-zinc-400 mr-3 shrink-0" />
          <input 
            type="text" 
            value={linkInput} 
            onChange={(e) => setLinkInput(e.target.value)} 
            onKeyDown={(e) => { if (e.key === 'Enter') submitLink(); }}
            placeholder="粘贴视频链接..." 
            className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none h-full"
          />
          <button 
            onClick={submitLink} 
            className={`w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shrink-0 active:scale-90 transition-transform ${!linkInput.trim() ? 'opacity-50 pointer-events-none' : ''}`}
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Thought Animation or Comment Modal */}
      {isAlchemyLoading && !expandSphere && (
        <div className={`relative z-10 w-full mt-4 flex flex-col items-center justify-center transition-all duration-500`}>
          {(!showCommentForm || commentSubmitted) ? (
            <p className="text-sm text-zinc-300 font-serif italic transition-opacity duration-500 absolute top-12" style={{ opacity: thoughtOpacity }}>
              {commentSubmitted
                  ? POST_COMMENT_THOUGHTS[currentThoughtIndex % POST_COMMENT_THOUGHTS.length]
                  : THOUGHTS[currentThoughtIndex % THOUGHTS.length]}
            </p>
          ) : null}

          {showCommentForm && (
            <div className={`w-full max-w-sm bg-[#121214] border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-md mt-12 transition-all duration-500 ease-out flex flex-col gap-3 ${commentSubmitted ? 'opacity-0 scale-95 pointer-events-none absolute' : 'opacity-100 scale-100'}`}>
              <h3 className="text-zinc-200 text-sm font-medium flex items-center justify-between">
                <span>有什么想评论的吗？</span>
                {isCardApiDone && <span className="text-[10px] text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">解析已完成</span>}
              </h3>
              <textarea 
                rows={3} 
                value={commentText}
                onChange={(e) => handleCommentChange(e.target.value)}
                placeholder="写下你看完视频的初步感悟..."
                className="w-full bg-black/20 border border-white/5 rounded-xl p-3 text-[14px] text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-purple-500/30 resize-none"
              />
              <div className="flex justify-between items-center mt-1">
                <button 
                  onClick={skipComment}
                  className="text-[12px] text-zinc-500 hover:text-zinc-300 px-2 py-1 transition-colors"
                >
                  跳过
                </button>
                <button 
                  onClick={submitComment}
                  className={`bg-white text-black px-4 py-1.5 rounded-full text-[13px] font-medium flex items-center justify-center gap-1.5 transition-transform ${!commentText.trim() ? 'opacity-50 pointer-events-none' : 'active:scale-95'}`}
                >
                  发送 <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
