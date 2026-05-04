const fs = require('fs');
let code = fs.readFileSync('D:/Research/随感/suigan-app/src/components/MainApp.tsx', 'utf8');

code = code.replace(
  "const [activeCard, setActiveCard] = useState<Card | null>(null);",
  "const [activeCard, setActiveCard] = useState<Card | null>(null);\n  const [initialComment, setInitialComment] = useState<string>(\"\");"
);

code = code.replace(
  /const handleCardCreated \= \(newCard: Card\) \=\> \{\n\s+setCards\(\(prev\) \=\> \[newCard, \.\.\.prev\]\);\n\s+setActiveCard\(newCard\);\n\s+setView\(\'chat\'\);\n\s+setShowInputOverlay\(false\);\n\s+?\};/g,
  `const handleCardCreated = (newCard: Card, comment?: string) => {
    setCards((prev) => [newCard, ...prev]);
    setActiveCard(newCard);
    setInitialComment(comment || "");
    setView('chat');
    setShowInputOverlay(false);
  };`
);

code = code.replace(
  "<ChatView key=\"chat-view\" card={activeCard} onBack={handleBackToMain} />",
  "<ChatView key=\"chat-view\" card={activeCard} onBack={handleBackToMain} initialComment={initialComment} />"
);

fs.writeFileSync('D:/Research/随感/suigan-app/src/components/MainApp.tsx', code, 'utf8');
