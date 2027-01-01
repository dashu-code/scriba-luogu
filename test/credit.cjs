'use strict';
const assert = require('node:assert/strict');
const { approval, issueReceipt } = require('../review/credit.cjs');
const { tally, ownerUid } = require('../src/credits.js');
const { fixture, decide } = require('../review/judge.cjs');
const who = (id, login) => ({ type: 'User', id, login });
const alice = who(63, 'reader-a'),
  bob = who(64, 'reader-b'),
  owner = who(ownerUid, 'author');
const suggestion =
  '希望检验的误解：遇到负数就断开\n数列：8，-2，3\n回放：https://dashu-code.github.io/scriba-luogu/#a=8,-2,3&step=3';
const release = (n) => ({
  sha: 'c'.repeat(40),
  commit: { message: `Improve the lesson\n\nScriba-Accept: #${n}` },
  files: [{ filename: 'src/lesson.js' }, { filename: 'docs/index.html' }],
});
const issue = (n, u, body = fixture) => ({
  number: n,
  user: u,
  title: '[P1115] test',
  state: 'closed',
  body,
});
const note = issue(3, alice),
  sample = issue(4, alice, suggestion),
  self = issue(2, owner),
  patch = { ...issue(5, bob), pull_request: {} };
const pr = {
  merged: true,
  merge_commit_sha: release(5).sha,
  base: { ref: 'main', repo: { full_name: 'dashu-code/scriba-luogu' } },
  number: 5,
  user: bob,
};
const bot = { type: 'Bot', id: 41898282 };
let cid = 1;
const comment = (t, body, user = bot) => ({
  user,
  body,
  id: cid++,
  issue_url: `https://api.github.com/repos/dashu-code/scriba-luogu/issues/${t.number}`,
});
const vote = (t) =>
  comment(t, decide(t.body, { topic: t === sample ? 'example' : 'state', decision: 'adopt' }).text);
const credited = (t) => comment(t, issueReceipt(release(t.number), t, [vote(t)], t === patch ? pr : null));
const notes = [credited(self), credited(note), credited(sample), credited(patch)];
assert.equal(approval({ ...release(5), files: [] }), null);
assert.equal(
  approval({ ...release(5), commit: { message: 'Scriba-Accept: #4\nScriba-Accept: #2' } }),
  null,
);
assert.equal(issueReceipt(release(3), note, [notes[1]]), null);
assert.throws(() => issueReceipt(release(3), note, []));
const known = issue(
  6,
  alice,
  suggestion
    .replaceAll('8，-2，3', '2，-4，3，-1，2，-4，3')
    .replace('8,-2,3&step=3', '2,-4,3,-1,2,-4,3&step=7'),
);
const existingVote = vote(known);
assert.throws(() => issueReceipt(release(6), known, [existingVote]));
// A new sample is already present by the time its release commit is checked.
const atReview = existingVote.body.replace(' -->', ' -->\n<!-- scriba-new-example-v1 -->');
assert.match(issueReceipt(release(6), known, [comment(known, atReview)]), /example .* -->/);
const weak = issue(7, alice, suggestion.replace('8，-2，3', '1，2，3').replace('8,-2,3', '1,2,3'));
assert.throws(() => issueReceipt(release(7), weak, [vote(weak)]));
assert.throws(() => issueReceipt(release(3), { ...note, body: 'edited' }, [vote(note)]));
assert.throws(() => issueReceipt(release(5), patch, [], { ...pr, merged: false }));
assert.throws(() => issueReceipt(release(5), patch, [], { ...pr, merge_commit_sha: 'd'.repeat(40) }));
assert.throws(() => issueReceipt(release(2), patch, [], pr));
const rows = [self, note, sample, patch];
assert.equal(
  tally(rows, [comment(note, notes[1].body, alice), comment(sample, notes[1].body)]).people.length,
  0,
);
assert.equal(tally([{ ...note, user: bob }], notes).people.length, 0);
const table = tally([...rows, note], [...notes, ...notes]);
assert.deepEqual(
  table.people.map((x) => [x.id, x.count, x.points]),
  [
    [63, 2, 5],
    [64, 1, 5],
  ],
);
assert.equal(table.rows.length, 4);
assert.equal(table.rows.at(-1).points, 0);
console.log(
  'PASS: accepted changes, PR merge proof, stale reviews, contributor IDs, duplicates, owner exclusion, non-bot comments',
);
const manual = [
  { ...issue(8, bob, '界面建议'), title: '[网站反馈] 题库', state: 'open' },
  { ...issue(9, alice, '动画建议'), title: '[题库反馈] P1048', state: 'open' },
];
const pending = tally([...manual, note], []);
assert.deepEqual(
  pending.rows.map((x) => [x.number, x.manual, x.points]),
  [
    [9, true, 0],
    [8, true, 0],
    [3, false, 0],
  ],
);
assert.equal(pending.people.length, 0);
for (const item of manual) assert.throws(() => issueReceipt(release(item.number), item, []), /缺少/);
assert.doesNotMatch(notes.at(-1).body, /P1115 精讲/);
console.log('PASS: site and library feedback display without a fabricated review or score');
