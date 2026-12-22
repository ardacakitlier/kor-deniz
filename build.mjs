import {readFileSync as r,writeFileSync as w,readdirSync as d} from 'node:fs';
const js=d('src').filter(f=>f.endsWith('.js')).sort().map(f=>r('src/'+f,'utf8')).join('\n');
w('kor-deniz.html',r('src/index.html','utf8').replace('/*CSS*/',()=>r('src/style.css','utf8').trim()).replace('/*JS*/',()=>js.trim()));
new Function('{'+js+'}');console.log('kor-deniz.html',js.length);
