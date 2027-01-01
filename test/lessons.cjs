'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const published = require('../src/published.json');
const archive = require('../src/library.json').rows;
const ids = [1002, 1020, 1048, 1090, 1091, 1094, 1115, 1177, 1182, 1216, 1223, 1434, 1605, 2678, 2758];
assert.deepEqual(published, ids);
assert.equal(archive.filter((row) => !published.includes(row.id)).length, 185);
const dir = path.resolve(__dirname, '../src/lessons');
const read = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const html = read(path.resolve(__dirname, '../docs/index.html'));
const core = html.split('<script>')[1].split('const paths = {')[0];
assert(!core.includes('</script>'));
const { diagrams, packages, chapters, mappedLine } = vm.runInNewContext(
  core + '\n' + read(require.resolve('../src/classroom.js')) + ';({diagrams,packages,chapters,mappedLine})',
  { window: { addEventListener() {} } },
);
assert.deepEqual(
  Object.keys(packages).map(Number),
  ids.filter((id) => id !== 1115),
);
assert.deepEqual(
  Array.from(diagrams.keys()).sort((a, b) => a - b),
  Object.keys(packages).map(Number),
);
const words = (s) => typeof s === 'string' && !!s.trim();
const normalize = (s) =>
  String(s)
    .trim()
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ');
// Independent oracle: generate legal moves forward, not the classroom's backward recurrence.
const attack = [
  [0, 0],
  [1, 2],
  [2, 1],
  [-1, 2],
  [-2, 1],
  [1, -2],
  [2, -1],
  [-1, -2],
  [-2, -1],
];
const forbidden = (i, j, x, y) => attack.some(([a, b]) => x + a === i && y + b === j);
function enumerate(n, m, x, y) {
  const seen = new Map(),
    routes = [];
  function visit(i, j, s) {
    if (i > n || j > m || forbidden(i, j, x, y)) return;
    const k = i + ',' + j;
    seen.set(k, (seen.get(k) || 0) + 1);
    if (i === n && j === m) {
      routes.push(s);
      return;
    }
    visit(i + 1, j, s + 'D');
    visit(i, j + 1, s + 'R');
  }
  visit(0, 0, '');
  return { seen, routes };
}
const river = diagrams.get(1002);
const expectedSizes = { center: 139, offset: 118, cut: 100, old: 25 };
for (const { key, input, output } of packages[1002].cases) {
  const model = river.build(key);
  const data = input.split(' ').map(Number);
  const [n, m, x, y] = data;
  const { seen, routes } = enumerate(...data);
  assert.equal(routes.length, Number(output));
  assert.equal(model.frames.length, expectedSizes[key]);
  assert.equal(model.cells.length, (n + 1) * (m + 1));
  const drawn = Array.from(model.routes, (route) =>
    Array.from(route.slice(1), (c, i) => (c.i > route[i].i ? 'D' : 'R')).join(''),
  );
  assert.deepEqual(drawn.sort(), routes.sort());
  for (const cell of model.cells) {
    const { i, j, write, blocked, value } = cell;
    const f = model.frames[write];
    assert.equal(blocked, forbidden(i, j, x, y));
    assert.equal(value, seen.get(i + ',' + j) ?? 0);
    assert.equal(f.cell, cell);
    if (blocked) {
      assert.equal(f.phase, 'block');
      assert.equal(model.frames[write - 1].phase, 'test');
    } else if (!i && !j) assert.equal(f.phase, 'start');
    else {
      assert.equal(f.phase, 'sum');
      assert.equal(model.frames[write - 2].phase, 'up');
      assert.equal(model.frames[write - 1].phase, 'left');
      assert.match(river.code[f.line - 1], /dp\[i\]\[j\] = up \+ left;/);
      const up = seen.get(`${i - 1},${j}`) || 0,
        left = seen.get(`${i},${j - 1}`) || 0;
      assert(f.live.includes(`${up} + ${left} = <b>${value}</b>`));
    }
  }
  for (const [label, i] of model.stops) assert(model.frames[i], label);
  if (key === 'center') {
    assert.equal(model.cells.filter((c) => c.blocked).length, 9);
    assert.equal(model.at(2, 2).blocked, false);
    assert.equal(model.at(2, 2).value, 0);
    assert.equal(model.at(6, 5).value, 3);
    assert.equal(model.at(5, 6).value, 3);
    assert.equal(model.first, model.at(2, 2).write);
  }
}
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'scriba-lessons-'));
const binary = path.join(temp, process.platform === 'win32' ? 'lesson.exe' : 'lesson');
let count = 0,
  frameCount = 0;
try {
  for (const id of ids.filter((id) => id !== 1115)) {
    const pid = 'P' + id,
      pack = packages[id],
      data = JSON.parse(read(path.join(dir, pid + '.json')));
    const cpp = read(path.join(dir, pid + '.cpp'));
    assert.equal(pack.cpp, cpp, pid);
    assert(!Object.hasOwn(pack, 'tests'));
    const { tests, ...lesson } = data;
    assert.deepEqual(JSON.parse(JSON.stringify(pack)), { ...lesson, cpp });
    for (const key of ['task', 'input', 'output', 'limits', 'complexity', 'bridge'])
      assert(words(pack[key]), pid + ' ' + key);
    assert(pack.reason.length >= 3 && pack.reason.every((p) => p.length === 2 && p.every(words)), pid);
    const quiz = pack.quiz;
    assert(
      words(quiz.question) &&
        quiz.answers.length === 3 &&
        quiz.answers.every((a) => a.length === 2 && a.every(words)),
    );
    assert(Number.isInteger(quiz.correct) && quiz.correct >= 0 && quiz.correct < 3);
    assert.equal(new Set(quiz.answers.map((a) => a[0])).size, 3);
    const diagram = diagrams.get(id),
      model = diagram.build();
    if (id === 1002) assert.equal(diagram.code.join('\n'), cpp.trimEnd());
    else
      for (const [label, n] of chapters[id]) assert(words(label) && model.frames[n - 1], pid + ' ' + label);
    for (const f of model.frames) {
      frameCount++;
      assert(words(f.note) && words(diagram.code[f.line - 1]), pid + ' ' + f.line);
      const mapped = mappedLine(id, f.line);
      if (!mapped) {
        assert(
          id === 1177 || (id === 1020 && f.line <= 7) || (id === 1048 && f.line > 10),
          pid + ' ' + f.line,
        );
      } else assert(words(cpp.split('\n')[mapped - 1]), pid + ' ' + mapped);
    }
    // Use stdin for the source, and a file-backed object in an isolated temporary directory.
    execFileSync(
      process.env.CXX || 'g++',
      ['-std=c++17', '-pedantic', '-Wall', '-Wextra', '-O2', '-x', 'c++', '-', '-o', binary],
      { input: cpp, encoding: 'utf8', timeout: 30000 },
    );
    function check(input, output) {
      const got = execFileSync(binary, [], { input: input + '\n', encoding: 'utf8', timeout: 5000 });
      assert.equal(normalize(got), normalize(output), pid + ' input: ' + input.slice(0, 80));
      count++;
    }
    assert(tests.length >= 4);
    for (const tc of [data.demo, ...tests]) check(tc.input, tc.output);
    if (id === 1002) {
      for (let x = 0; x <= 6; x++)
        for (let y = 0; y <= 6; y++) {
          if (forbidden(0, 0, x, y)) continue;
          const n = 3 + (x % 3),
            m = 3 + (y % 3);
          check([n, m, x, y].join(' '), enumerate(n, m, x, y).routes.length);
        }
      // At (0,20) the horse excludes three points near the corner. Count safe paths
      // by forward distribution; unlike small grids, enumerating every route is infeasible.
      const a = Array.from({ length: 22 }, () => Array(22).fill(0n));
      a[0][0] = 1n;
      for (let i = 0; i <= 20; i++)
        for (let j = 0; j <= 20; j++)
          if (!forbidden(i, j, 0, 20)) {
            a[i + 1][j] += a[i][j];
            a[i][j + 1] += a[i][j];
          }
      assert(a[20][20] > 2147483647n);
      check('20 20 0 20', a[20][20]);
    } else if (id === 1020) check(Array(100000).fill(50000).join(' '), '100000\n1');
    else if (id === 1182) check('100000 50000\n' + Array(100000).fill(99999999).join(' '), '199999998');
    else if (id === 2758) check('a'.repeat(2000) + '\n' + 'b'.repeat(2000), '2000');
    else if (id === 1223)
      check(
        '1000\n' + Array(1000).fill(1000000).join(' '),
        Array.from({ length: 1000 }, (_, i) => i + 1).join(' ') + '\n499500000.00',
      );
    else if (id === 1177) {
      const a = Array.from({ length: 100000 }, (_, i) => i + 1);
      check('100000\n' + a.slice().reverse().join(' '), a.join(' '));
    } else if (id === 1048) check('1000 100\n' + '10 100\n'.repeat(100), '10000');
    else if (id === 1216)
      check('1000\n' + Array.from({ length: 1000 }, (_, i) => '100 '.repeat(i + 1)).join('\n'), '100000');
    else if (id === 1094) check('100\n30000\n' + '50\n'.repeat(30000), '15000');
    else if (id === 1091) check('100\n' + Array(100).fill(130).join(' '), '99');
    else if (id === 1605) check('2 3 1\n1 1 1 3\n1 2', '1');
    else if (id === 1090) check('4\n2 3 4 5', '28');
    else if (id === 2678) check('20 3 1\n4\n9\n15', '5');
  }
} finally {
  if (fs.existsSync(binary)) fs.unlinkSync(binary);
  fs.rmdirSync(temp);
}
assert.equal(frameCount, 489);
console.log(
  `PASS: 15 published lessons, 14 linked C++17 programs, ${count} inputs, ${frameCount} default frames and 4 independently enumerated boards`,
);
