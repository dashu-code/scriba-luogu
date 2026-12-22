'use strict';
const assert = require('node:assert/strict');
const { inspect, decide, fixture, hashText } = require('../review/judge.cjs');
const vote = { topic: 'state', decision: 'adopt' },
  sample = { topic: 'example', decision: 'adopt' };
assert.equal(inspect(fixture).valid, true);
assert.match(inspect(fixture).summary, /结尾和 2，历史最优 3/);
assert.equal(decide(fixture, vote).decision, 'adopt');
assert.equal(decide(fixture, null).decision, 'manual');
assert.equal(decide(fixture.replace('step=4', 'step=8'), vote).decision, 'manual');
assert.equal(decide(fixture.replace('2，−4', '2，4'), vote).decision, 'manual');
assert.equal(decide(fixture, { topic: '__proto__', decision: 'adopt' }).model, 'none');
assert.equal(decide(fixture, { topic: 'other', decision: 'adopt' }).decision, 'manual');
assert.equal(
  decide(fixture + '\n@everybody [link](https://example.com)', vote).text.includes('@everybody'),
  false,
);
assert.equal(hashText(fixture), hashText(fixture.replace(/\n/g, '\r\n')));
assert.equal(hashText(fixture).length, 64);
function example(a) {
  return `希望检验的误解：遇到负数就断开\n数列：${a.join('，')}\n回放：https://dashu-code.github.io/scriba-luogu/#a=${a}&step=${a.length}`;
}
assert.equal(decide(example([3, 2, 1]), sample).decision, 'clarify');
assert.equal(decide(example([8, -2, 3]), sample).decision, 'adopt');
assert.equal(decide(example([8, -2, 3]), vote).decision, 'clarify');
assert.equal(decide(example([2, -4, 3, -1, 2, -4, 3]), sample).decision, 'clarify');
assert.equal(decide(example([8, -2, 3]) + '\n错误方法得到 2，正确最大和为 8', sample).decision, 'manual');
console.log(
  'PASS: numeric evidence, missing model, stale or invalid suggestions, existing samples, comment boundaries',
);
