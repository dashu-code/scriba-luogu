'use strict';

// 洛谷 P1115 最大非空连续子段和教学评审：zh.json 发布前自测。
// 仅使用 Node 内置模块，运行时只读取同目录下的 zh.json。

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ZH_PATH = path.join(__dirname, 'zh.json');
const TOP_KEYS = ['task', 'example', 'logic', 'state', 'code', 'other'];
const FIELD_KEYS = ['label', 'signal', 'advice'];
const LIMITS = {
  label: { min: 1, max: 10 },
  signal: { min: 15, max: 55 },
  advice: { min: 30, max: 90 },
};

const FORBIDDEN_MARKUP = [
  ['HTML 标签', /<\/?[A-Za-z][^>]*>/],
  ['HTML 实体', /&(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]+);/i],
  ['Markdown 链接或图片', /!?\[[^\]]*\]\([^)]*\)/],
  ['Markdown 强调或行内代码', /\*\*|__|~~|`/],
  ['Markdown 标题、引用或列表', /(?:^|\n)\s{0,3}(?:#{1,6}\s|>\s|[-+*]\s|\d+[.)]\s)/],
  ['裸链接', /(?:https?:\/\/|ftp:\/\/|www\.|\.(?:com|cn|org|net|io)(?:[\/\s]|$))/i],
  ['尖括号或方括号', /[<>\[\]]/],
];

function codePointLength(text) {
  return Array.from(text).length;
}

function assertExactKeys(value, expected, name) {
  assert.ok(
    value !== null && typeof value === 'object' && !Array.isArray(value),
    `${name} 必须是对象`
  );
  assert.deepEqual(
    Object.keys(value).sort(),
    [...expected].sort(),
    `${name} 的键必须恰好是 ${expected.join('、')}`
  );
}

function assertPlainText(value, name) {
  assert.equal(typeof value, 'string', `${name} 必须是字符串`);
  assert.ok(value.trim().length > 0, `${name} 不能为空`);
  assert.equal(value, value.trim(), `${name} 首尾不能有空白`);
  assert.equal(
    /[\u0000-\u001f\u007f]/.test(value),
    false,
    `${name} 不能含换行、制表符或其他控制字符`
  );
  for (const [kind, pattern] of FORBIDDEN_MARKUP) {
    assert.equal(pattern.test(value), false, `${name} 不得含 ${kind}`);
  }
}

const raw = fs.readFileSync(ZH_PATH, 'utf8').replace(/^\uFEFF/, '');
const zh = JSON.parse(raw);

assertExactKeys(zh, TOP_KEYS, 'zh.json 顶层');

for (const name of TOP_KEYS) {
  const entry = zh[name];
  assertExactKeys(entry, FIELD_KEYS, `${name}`);
  for (const field of FIELD_KEYS) {
    const text = entry[field];
    assertPlainText(text, `${name}.${field}`);
    const length = codePointLength(text);
    const { min, max } = LIMITS[field];
    assert.ok(
      length >= min && length <= max,
      `${name}.${field} 长度为 ${length}，应在 ${min}~${max} 字之间`
    );
  }
}

// 原题样例：7 个数，答案 4；n 最大 20 万。
const SAMPLE = [2, -4, 3, -1, 2, -4, 3];
const N_MAX = 200000;
const SAMPLE_TEXT = '2 −4 3 −1 2 −4 3';

function maxSubarrayBruteForce(values) {
  assert.ok(values.length > 0, '最大非空子段和至少需要一个数');
  let best = -Infinity;
  for (let left = 0; left < values.length; left++) {
    let sum = 0;
    for (let right = left; right < values.length; right++) {
      sum += values[right];
      if (sum > best) best = sum;
    }
  }
  return best;
}

function maxSubarrayScan(values) {
  assert.ok(values.length > 0, '最大非空子段和至少需要一个数');
  let endingHere = values[0];
  let best = values[0];
  for (let i = 1; i < values.length; i++) {
    endingHere = Math.max(values[i], endingHere + values[i]);
    best = Math.max(best, endingHere);
  }
  return best;
}

assert.equal(SAMPLE.length, 7, '原题样例必须有 7 个数');
assert.equal(maxSubarrayBruteForce(SAMPLE), 4, '原题样例最大非空连续子段和应为 4');
assert.equal(maxSubarrayScan(SAMPLE), 4, '线性扫描应复现样例答案 4');
assert.equal(maxSubarrayScan([-5, -2, -7]), -2, '全负数组 −5 −2 −7 的最大非空连续子段和应为 −2');
assert.equal(N_MAX, 200000, 'n 的上限应为 200000');

const corpus = TOP_KEYS
  .flatMap((name) => FIELD_KEYS.map((field) => zh[name][field]))
  .join(' ');

assert.ok(corpus.includes(SAMPLE_TEXT), `判据中应出现原题样例 ${SAMPLE_TEXT}`);
assert.ok(
  corpus.includes('20 万') && corpus.includes('200000'),
  '判据中应同时标明 20 万与 200000 的输入规模'
);
assert.ok(/输出 4|得到 4|和为 4/.test(corpus), '判据中应写明样例答案为 4');

assert.ok(
  zh.task.signal.includes('非空') && zh.task.signal.includes('连续'),
  'task.signal 应覆盖非空与连续'
);
assert.ok(zh.task.signal.includes('200000'), 'task.signal 应包含 n 上限 200000');
assert.ok(
  zh.example.signal.includes('不能判断'),
  'example.signal 应说明仅靠举例不能判断误解'
);
assert.ok(
  zh.example.advice.includes('−5 −2 −7') && zh.example.advice.includes('−2'),
  'example.advice 应给出全负反例及预期 −2'
);
assert.ok(
  zh.logic.signal.includes('接上') && zh.logic.signal.includes('重开'),
  'logic.signal 应说明接上或重开'
);
assert.equal(
  zh.state.signal,
  '能算出结尾和，但不理解它为何能降而历史最优和不降',
  'state.signal 必须使用指定文案'
);
assert.equal(
  zh.state.advice,
  '试着画两行：第一行强制在当前项结束，第二行可以停在前面。原题第 4 步读到 −1 后，第一行是 2，第二行仍是 3。',
  'state.advice 必须使用指定文案'
);
assert.ok(
  zh.state.advice.includes('第 4 步') && zh.state.advice.includes('−1'),
  'state.advice 应包含第 4 步读到 −1 的示例'
);
assert.ok(
  zh.state.advice.includes('第一行是 2') && zh.state.advice.includes('第二行仍是 3'),
  'state.advice 应保留第 4 步两个变量的值 2 与 3'
);
assert.ok(
  zh.code.signal.includes('动画') && zh.code.signal.includes('代码'),
  'code.signal 应覆盖动画与代码'
);
assert.ok(
  zh.code.advice.includes('动画') && zh.code.advice.includes('代码'),
  'code.advice 应要求对照动画与代码'
);
assert.ok(
  zh.other.label.includes('信息不足') && zh.other.advice.includes('人工复核'),
  'other 应指向信息不足与人工复核'
);

console.log('PASS zh.json：键、字段、字数、纯文本、样例数值与教学关键点全部通过');
