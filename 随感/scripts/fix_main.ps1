$f = "D:\Research\随感\suigan-app\src\components\MainApp.tsx"
$c = Get-Content $f -Raw
$c = $c.Replace("const [activeCard, setActiveCard] = useState<Card | null>(null);", "const [activeCard, setActiveCard] = useState<Card | null>(null);`r`n  const [initialComment, setInitialComment] = useState<string>(`"`");")
$c = $c.Replace("const handleCardCreated = (newCard: Card) => {", "const handleCardCreated = (newCard: Card, comment?: string) => {")
$c = $c.Replace("setActiveCard(newCard);", "setActiveCard(newCard);`r`n    setInitialComment(comment || `"`");")
$c = $c.Replace("<ChatView key=`"chat-view`" card={activeCard} onBack={handleBackToMain} />", "<ChatView key=`"chat-view`" card={activeCard} onBack={handleBackToMain} initialComment={initialComment} />")
Set-Content $f -Value $c -Encoding UTF8
Get-Content $f | Select-String "initialComment"
