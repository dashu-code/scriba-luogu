'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const library = require('../src/library.json');
const { rows, labels, tones, colors } = library;
const diagrams = vm.runInNewContext(
  fs.readFileSync(require.resolve('../src/diagrams.js'), 'utf8') + ';diagrams;',
);
const official = require('../src/lesson.json').reference;
const text = (s) => typeof s === 'string' && !!s.trim();
const counts = { 互动精讲: 0, 代码联动: 0, 样例推演: 0, 关键步骤: 0 };
const totals = { ...counts };
assert.equal(rows.length, 200);
assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
assert.equal(labels.length, 9);
assert.deepEqual(tones.slice(1), ['红', '橙', '黄', '绿', '青', '蓝', '紫', '黑']);
assert.equal(new Set(colors.slice(1)).size, 8);
assert.deepEqual(
  labels.slice(1).map((_, i) => rows.filter((r) => r.level === i + 1).length),
  [17, 79, 48, 29, 7, 10, 5, 5],
);
assert.equal(diagrams.size, 13);
for (const [index, r] of rows.entries()) {
  const pid = 'P' + r.id;
  assert(Number.isSafeInteger(r.id) && r.id > (rows[index - 1]?.id ?? 0), pid);
  assert([r.name, r.fullName, r.topic, r.tag, labels[r.level], tones[r.level]].every(text), pid);
  assert.match(colors[r.level], /^#[a-f0-9]{6}$/i);
  assert(Object.hasOwn(counts, r.kind), pid);
  counts[r.kind]++;
  assert.equal(
    Number(diagrams.has(r.id)) + Number(!!r.frames) + Number(!!r.steps) + Number(r.id === 1115),
    1,
    pid,
  );
  if (r.id === 1115) {
    assert.equal(r.kind, '互动精讲');
    totals[r.kind] += official.sample.length;
    continue;
  }
  assert(text(r.q), pid);
  if (r.task != null) assert(text(r.task), pid);
  if (r.tip != null) assert(text(r.tip), pid);
  if (r.steps) {
    assert.equal(r.kind, '关键步骤');
    assert(r.steps.length >= 2 && r.steps.every(text), pid);
    totals[r.kind] += r.steps.length;
  } else if (r.frames) {
    assert.equal(r.kind, '样例推演');
    assert(r.cols.length > 0 && r.cols.every(text) && r.frames.length >= 2, pid);
    for (const [values, why] of r.frames) {
      assert.equal(values.length, r.cols.length, pid);
      assert(values.every((v) => text(v) || Number.isFinite(v)) && text(why), pid);
    }
    totals[r.kind] += r.frames.length;
  } else {
    assert.equal(r.kind, '代码联动');
    const d = diagrams.get(r.id);
    const model = d.build();
    assert.equal(d.id, pid);
    assert(text(d.btitle) && text(r.task) && text(r.tip) && text(r.check), pid);
    assert.equal(typeof d.draw, 'function');
    assert(model.frames.length >= 2 && model.vb.split(' ').length === 4, pid);
    for (const f of model.frames) {
      assert(Number.isInteger(f.line) && text(d.code[f.line - 1]), pid + ' line ' + f.line);
      assert(text(f.note), pid + ' missing explanation');
    }
    totals[r.kind] += model.frames.length;
  }
}
assert.deepEqual(counts, { 互动精讲: 1, 代码联动: 13, 样例推演: 157, 关键步骤: 29 });
assert.deepEqual(totals, { 互动精讲: 7, 代码联动: 350, 样例推演: 665, 关键步骤: 87 });
console.log(
  'PASS: 200 unique problems in numeric order, 8 difficulty bands, 4 archive formats, 1,109 archive steps',
);
