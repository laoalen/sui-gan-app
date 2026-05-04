const fs = require('fs');

let cardsRouteCode = fs.readFileSync('D:/Research/随感/suigan-app/src/app/api/cards/route.ts', 'utf8');
if (!cardsRouteCode.includes("import * as fs from 'fs';")) {
  cardsRouteCode = "import * as fs from 'fs';\n" + cardsRouteCode;
  fs.writeFileSync('D:/Research/随感/suigan-app/src/app/api/cards/route.ts', cardsRouteCode, 'utf8');
}
