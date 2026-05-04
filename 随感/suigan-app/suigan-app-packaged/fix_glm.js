const fs = require('fs');
let code = fs.readFileSync('D:/Research/随感/suigan-app/src/app/api/cards/glmService.ts', 'utf8');
code = code.replace("import { zhipu } from './route.ts';", "// import removed");
fs.writeFileSync('D:/Research/随感/suigan-app/src/app/api/cards/glmService.ts', code, 'utf8');
