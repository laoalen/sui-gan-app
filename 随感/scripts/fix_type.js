const fs = require('fs');
let chatCode = fs.readFileSync('D:/Research/随感/suigan-app/src/components/ChatView.tsx', 'utf8');
chatCode = chatCode.replace(/e as unknown/g, "e as React.FormEvent");
fs.writeFileSync('D:/Research/随感/suigan-app/src/components/ChatView.tsx', chatCode, 'utf8');
