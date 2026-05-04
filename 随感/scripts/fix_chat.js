const fs = require('fs');

let code = fs.readFileSync('D:/Research/随感/suigan-app/src/components/ChatView.tsx', 'utf8');

code = code.replace(
  "export default function ChatView({ card, onBack }: { card: Card; onBack: () => void }) {",
  "export default function ChatView({ card, onBack, initialComment }: { card: Card; onBack: () => void; initialComment?: string }) {"
);

const oldUseEffect = `
  useEffect(() => {
    if (messages.length === 0 && !isLoading && !initiated.current) {
      initiated.current = true;
      setTimeout(() => {
        append({
          role: 'user',
          content: \`这是我刚采集的想法，标题是《\${card.title}》，如果有摘要则是 ：\${card.fullSummary || '暂无详细摘要'}。请简要结合这个卡片内容，以【数字知己】 的口吻，给我一句话的灵魂拷问，引导我写下第一笔感悟。\`
        });
      }, 500);
    }
  }, [append, card.title, card.fullSummary, isLoading, messages.length]);
`;

const newUseEffect = `
  useEffect(() => {
    if (messages.length === 0 && !isLoading && !initiated.current) {
      initiated.current = true;
      setTimeout(() => {
        if (initialComment && initialComment.trim() !== '') {
          append({
            role: 'user',
            content: \`这是刚采集的内容《\${card.title}》。\n看完后我的第一笔感悟是：\n"\${initialComment}"\n\n请你分析我的这个评论是偏理性探讨、感性宣泄，还是兼而有之（先共情后理性）。请进入对应的人格（人格A、B或C）给出你的回应。\`
          });
        } else {
          append({
            role: 'user',
            content: \`这是我刚采集的想法，标题是《\${card.title}》，如果有摘要则是 ：\${card.fullSummary || '暂无详细摘要'}。请简要结合这个卡片内容，以【数字知己】 的口吻，给我一句话的灵魂拷问，引导我写下第一笔感悟。\`
          });
        }
      }, 500);
    }
  }, [append, card.title, card.fullSummary, isLoading, messages.length, initialComment]);
`;

code = code.replace(oldUseEffect.trim(), newUseEffect.trim());

fs.writeFileSync('D:/Research/随感/suigan-app/src/components/ChatView.tsx', code, 'utf8');
