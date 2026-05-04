const fs = require('fs');
let code = fs.readFileSync('D:/Research/随感/suigan-app/src/components/MainApp.tsx', 'utf8');

code = code.replace(
  "const [activeCard, setActiveCard] = useState<Card | null>(null);",
  "const [activeCard, setActiveCard] = useState<Card | null>(null);\n  const [initialComment, setInitialComment] = useState<string>(\"\");"
);

code = code.replace(
  "const handleCardCreated = (newCard: Card) => {\n    setCards((prev) => [newCard, ...prev]);\n    setActiveCard(newCard);\n    setView('chat');\n    setShowInputOverlay(false);\n  };",
  "const handleCardCreated = (newCard: Card, comment?: string) => {\n    setCards((prev) => [newCard, ...prev]);\n    setActiveCard(newCard);\n    setInitialComment(comment || \"\");\n    setView('chat');\n    setShowInputOverlay(false);\n  };"
);

code = code.replace(
  "<ChatView key=\"chat-view\" card={activeCard} onBack={handleBackToMain} />",
  "<ChatView key=\"chat-view\" card={activeCard} onBack={handleBackToMain} initialComment={initialComment} />"
);

fs.writeFileSync('D:/Research/随感/suigan-app/src/components/MainApp.tsx', code, 'utf8');
