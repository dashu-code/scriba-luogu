'use strict';
const fs = require('node:fs');
const path = require('node:path');
const read = (name) => fs.readFileSync(path.join(__dirname, 'src', name), 'utf8').replace(/\r\n/g, '\n');
const content = { ...JSON.parse(read('lesson.json')), cpp: read('P1115.cpp') };
const scripts = [
  "'use strict';",
  `const lesson=${JSON.stringify(content).replace(/</g, '\\u003c')};`,
  read('trace.js'),
  read('lesson.js'),
  '// START UI',
  `const library=${JSON.stringify(JSON.parse(read('library.json'))).replace(/</g, '\\u003c')};`,
  read('diagrams.js'),
  read('kit.js'),
  read('class.js'),
  read('community.js'),
  read('credits.js'),
  read('board.js'),
  read('library.js'),
  read('panel.js'),
].join('\n');
const styles = ['theme.css', 'class.css', 'board.css', 'library.css'].map(read).join('\n');
const html = read('index.html')
  .replace('/* STYLES */', () => styles)
  .replace('/* SCRIPTS */', () => scripts);
if (!html.includes(scripts) || !html.includes(styles) || /<\/script/i.test(scripts))
  throw Error('模板或脚本标记有误');
require('node:vm').createScript(scripts);
const dest = path.join(__dirname, 'docs', 'index.html');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(dest, 'utf8').replace(/\r\n/g, '\n') !== html)
    throw Error('请执行 node build.cjs 更新 docs/index.html');
} else {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}
console.log('OK: docs/index.html');
