import fs from 'fs';
const p = 'src/data/guide-products/disfrutar-del-otono.json';
let s = fs.readFileSync(p, 'utf8');
s = s.replace('"context": "B�sicos que mejoran cualquier d�a de oto�o",\n    },', '"context": "B�sicos que mejoran cualquier d�a de oto�o"\n    },');
fs.writeFileSync(p, s);
console.log('done');