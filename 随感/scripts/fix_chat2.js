const fs = require('fs');

let code = fs.readFileSync('D:/Research/随感/suigan-app/src/components/ChatView.tsx', 'utf8');

code = code.replace(
  /export default function ChatView\(.*?\{ card, onBack \}: \{ card: Card; onBack: \(\) => void \}\) \{/,
  "export default function ChatView({ card, onBack, initialComment }: { card: Card; onBack: () => void; initialComment?: string }) {"
);

code = code.replace(
  /setTimeout\(\(\) => \{\s+append\(\{\s+role: 'user',\s+content: `这是我刚采集.*/g,
  `setTimeout(() => {
        if (initialComment && initialComment.trim() !== '') {
          append({
            role: 'user',
            content: \`这是看完《\${card.title}》后我的评论：\\n\${initialComment}\\n\\n请分析这个评论是感性的、理性的还是两者兼有，然后切换到对应的人格进行回复。\`
          });
        } else {
          append({
            role: 'user',
            content: \`这是我刚采集的想法，标题是《\${card.title}》，如果有摘要则是 ：\${card.fullSummary || '暂无详细摘要'}。请简要结合这个卡片内容，以【数字知己】 的口吻，给我一句话的灵魂拷问，引导我写下第一笔感悟。\`
          });
        }
      }, 500);`
);

code = code.replace(
  /}, \[append, card\.title, card\.fullSummary, isLoading, messages\.length\]\);/g,
  "}, [append, card.title, card.fullSummary, isLoading, messages.length, initialComment]);"
);

fs.writeFileSync('D:/Research/随感/suigan-app/src/components/ChatView.tsx', code, 'utf8');
