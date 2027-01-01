const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  vm = require('node:vm'),
  { execFileSync } = require('node:child_process');
process.chdir(__dirname);
const html = fs.readFileSync('../docs/index.html', 'utf8');
const c = {};
vm.runInNewContext(
  html.split('<script>')[1].split('// START UI')[0] + ';Object.assign(this,{lesson,scenes,rules});',
  c,
);
assert.equal(c.lesson.cpp, fs.readFileSync('../src/P1115.cpp', 'utf8').replace(/\r\n/g, '\n'));
const os = require('node:os'),
  path = require('node:path');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'scriba-test-'));
const exe = path.join(temp, process.platform === 'win32' ? 'demo.exe' : 'demo');
process.on('exit', () => {
  if (fs.existsSync(exe)) fs.unlinkSync(exe);
  fs.rmdirSync(temp);
});
execFileSync(process.env.CXX || 'g++', [
  '-std=c++17',
  '-O2',
  '-Wall',
  '-Wextra',
  '-pedantic',
  '../src/P1115.cpp',
  '-o',
  exe,
]);
function run(a, want) {
  const result = execFileSync(exe, [], {
    input: a.length + '\n' + a.join(' ') + '\n',
    encoding: 'utf8',
  }).trim();
  assert.equal(result, String(want));
}
for (const { values: a } of [...c.scenes, ...c.lesson.quizzes]) {
  const d = c.trace(a).at(-1);
  assert(c.verify({ values: a }).agree);
  run(a, d.best);
}
for (const [a, answer] of [
  [[0], 0],
  [[-10000], -10000],
  [[10000], 10000],
  [Array(200000).fill(10000), 2000000000],
  [Array(200000).fill(-10000), -10000],
  [Array(100000).fill([-10000, 10000]).flat(), 10000],
])
  run(a, answer);
console.log(
  'PASS: compiled code in artifact, 5 examples, 2 quizzes, singleton + 200000 values at both limits',
);
let count = 0;
function test(a, depth) {
  if (a.length) {
    let sum = 0,
      lo = 0,
      best = -Infinity,
      tail = -Infinity,
      nonneg = -Infinity;
    for (const x of a) {
      sum += x;
      tail = sum - lo;
      best = Math.max(best, tail);
      lo = Math.min(lo, sum);
    }
    for (let i = 0; i < a.length; i++) {
      let z = 0;
      for (let j = i; j < a.length && a[j] >= 0; j++) {
        z += a[j];
        nonneg = Math.max(nonneg, z);
      }
    }
    if (!isFinite(nonneg)) nonneg = Math.max(...a);
    for (const [k, w] of [nonneg, Math.max(best, 0), tail].entries()) {
      const d = c.contrast(a, k);
      assert.equal(d.wrong, w);
      assert.equal(d.correct, best);
      assert.equal(d.diff, w !== best);
    }
    count++;
  }
  if (depth) for (let i = -2; i <= 2; i++) test([...a, i], depth - 1);
}
test([], 5);
console.log(`PASS: verified three incorrect strategies vs exact answers on ${count} arrays`);
for (const [k, j] of [0, 2, 4].entries()) {
  assert(!c.contrast(c.scenes[1].values, k).diff);
  assert(c.contrast(c.scenes[j].values, k).diff);
}
const db = c.restore();
c.addExample(db, { a: [2, -3, 2, 2], k: 0 });
c.addExample(db, { a: [4, -1, 4], k: 0 });
c.addExample(db, { a: [2, -1, 2], k: 0 });
assert.deepEqual(
  [...db.examples].map((t) => t.points),
  [0, 3, 0],
);
db.examples[0].points = 500;
assert.equal(c.restore(db).examples[0].points, 0);
console.log('PASS: lesson comparisons and scoring');
const archive = c.restore();
for (const [k, a] of [
  [0, [2, -3, 2, 2]],
  [0, [5, -2, 4, -9, 6]],
  [0, [7, -1, 5]],
  [1, [-8, -3, -7]],
  [2, [-2, 4, -1, 3, -5]],
]) {
  c.addExample(archive, { k, a });
}
assert.throws(() => c.addExample(archive, { k: 0, a: [5, -2, 4, -9, 6] }), /已对照/);
const stored = c.restore(JSON.parse(JSON.stringify(archive)));
assert.deepEqual(
  Array.from(stored.examples, (t) => t.points),
  [0, 3, 0, 3, 3],
);
assert.equal(
  stored.examples.reduce((n, t) => n + t.points, 0),
  9,
);
assert.equal(stored.examples[0].status, 'weak');
assert.equal(stored.examples[2].status, 'covered');
assert.equal(c.lesson.old.frames.length, 4);
assert.match(c.lesson.old.frames[1][1], /−3/);
assert.equal(c.restore({ examples: [{}, ...archive.examples] }).examples.length, 5);
assert.equal(c.normalizePid('　３３７２　'), 'P3372');
assert.equal(c.normalizePid('https://www.luogu.com.cn/problem/P3372?lang=zh-CN#x'), 'P3372');
assert.equal(c.normalizePid('cf123a'), 'CF123A');
assert.equal(c.normalizePid('at_abc123_c'), 'AT_ABC123_C');
assert.throws(() => c.normalizePid('not a pid'));
assert.equal(c.normalizePid(' '), '');
const drafts = c.restore({
  notes: [
    { a: [7], step: 1, text: '无效回放' },
    { a: [7], step: 0, text: '旧草稿' },
    { pid: '', text: '网站' },
  ],
});
assert.deepEqual(
  Array.from(drafts.notes, (t) => t.pid),
  ['P1115', ''],
);
assert.throws(() => c.addNote(drafts, { pid: '', text: '网站' }), /相同反馈/);
assert.throws(() => c.addNote(drafts, { pid: '', text: '空题号不能带回放', step: 0 }), /无效/);
console.log(
  'PASS: archived exercises, duplicate detection, recomputed scores, old drafts and subject validation',
);
