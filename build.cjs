'use strict';
const fs = require('node:fs');
const path = require('node:path');
const read = (name) => fs.readFileSync(path.join(__dirname, 'src', name), 'utf8').replace(/\r\n/g, '\n');
const content = { ...JSON.parse(read('lesson.json')), cpp: read('P1115.cpp') };
const published = JSON.parse(read('published.json'));
const packages = {};
const files = fs.readdirSync(path.join(__dirname, 'src/lessons')).sort();
for (const file of files) {
  const m = /^P(\d+)\.(cpp|json)$/.exec(file);
  if (!m) continue;
  const pid = 'P' + m[1];
  if (!files.includes(pid + '.cpp') || !files.includes(pid + '.json')) throw Error(pid + ' 缺少题解或代码');
  if (m[2] !== 'json' || !published.includes(+m[1])) continue;
  const { tests, ...info } = JSON.parse(read('lessons/' + file));
  packages[m[1]] = { ...info, cpp: read('lessons/' + pid + '.cpp') };
}
if (published.some((id) => id !== 1115 && !packages[id])) throw Error('发布清单中有题目缺少教学包');
const embed = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
const scripts = [
  "'use strict';",
  `const lesson=${JSON.stringify(content).replace(/</g, '\\u003c')};`,
  read('trace.js'),
  read('lesson.js'),
  '// START UI',
  `const library=${JSON.stringify(JSON.parse(read('library.json'))).replace(/</g, '\\u003c')};`,
  `const published=${embed(published)}, packages=${embed(packages)};`,
  read('diagrams.js'),
  read('river.js'),
  'diagrams.set(1002,riverDiagram(packages[1002]));',
  read('kit.js'),
  read('class.js'),
  read('community.js'),
  read('credits.js'),
  read('board.js'),
  read('classroom.js'),
  read('library.js'),
  read('panel.js'),
].join('\n');
const styles = ['theme.css', 'class.css', 'board.css', 'library.css', 'classroom.css'].map(read).join('\n');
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
