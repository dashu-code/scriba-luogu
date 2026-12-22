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
