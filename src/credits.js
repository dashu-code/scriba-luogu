'use strict';
// Only authenticated bot receipts written after a main-branch release count. Never use local storage or quoted usernames for scoring.
const botUid = 41898282;
const ownerUid = 191487565;
const publicPoints = { note: 2, example: 3, patch: 5 };
const topicLabels = {
  task: '题意与规模',
  example: '教学样例',
  logic: '思路推导',
  state: '两个变量的区别',
  code: '动画与代码',
  other: '待复核',
};
function officialMessage(c) {
  return (
    c.user?.type === 'Bot' &&
    c.user.id === botUid &&
    typeof c.body === 'string' &&
    Number.isSafeInteger(c.id)
  );
}
function receipt(c) {
  if (!officialMessage(c)) return null;
  const m = /^<!-- scriba-credit-v1 (\d+) (\d+) (note|example|patch) ([0-9a-f]{40}) -->/.exec(c.body);
  return m ? { number: +m[1], uid: +m[2], kind: m[3], sha: m[4], id: c.id } : null;
}
function readVerdict(c) {
  if (!officialMessage(c)) return null;
  const m =
    /^<!-- scriba-v1 ([a-f0-9]{64}) (qwen3-4b|none) (task|example|logic|state|code|other) (adopt|clarify|manual) -->/.exec(
      c.body,
    );
  if (!m) return null;
  const newExample = /^\r?\n<!-- scriba-new-example-v1 -->/.test(c.body.slice(m[0].length));
  return { digest: m[1], model: m[2], topic: m[3], decision: m[4], id: c.id, newExample };
}
function tally(issues, comments) {
  const people = new Map(),
    rows = [],
    seen = new Set(),
    indexed = new Map();
  for (const c of comments) {
    const id = Number(c.issue_url?.split('/').pop());
    if (!Number.isSafeInteger(id) || !officialMessage(c)) continue;
    if (!indexed.has(id)) indexed.set(id, []);
    indexed.get(id).push(c);
  }
  for (const issue of issues) {
    const { number: n, user: u } = issue;
    if (
      !Number.isSafeInteger(n) ||
      n < 2 ||
      seen.has(n) ||
      !Number.isSafeInteger(u?.id) ||
      u.type !== 'User' ||
      !/^[A-Za-z0-9-]{1,39}$/.test(u.login)
    )
      continue;
    seen.add(n);
    const notes = (indexed.get(n) || []).sort((a, b) => a.id - b.id);
    const vote = notes.map(readVerdict).filter(Boolean).at(-1);
    const item = notes
      .map(receipt)
      .find(
        (t) =>
          t && t.number === n && t.uid === u.id && Boolean(issue.pull_request) === (t.kind === 'patch'),
      );
    if (!item && !vote && !/^\[(P1115|教学反馈|教学建议|题库反馈|网站反馈)\]/.test(issue.title)) continue;
    const points = item && u.id !== ownerUid ? publicPoints[item.kind] : 0;
    if (points) {
      const person = people.get(u.id) || { id: u.id, login: u.login, points: 0, count: 0 };
      person.points += points;
      person.count++;
      people.set(u.id, person);
    }
    rows.push({
      number: n,
      login: u.login,
      points,
      item,
      vote,
      manual: !/^\[(?:P1115\]|教学反馈\] P1115(?:\s|$))/.test(issue.title),
      closed: issue.state === 'closed',
      title: String(issue.title).slice(0, 120),
    });
  }
  return {
    rows: rows.sort((a, b) => b.number - a.number),
    people: [...people.values()].sort((a, b) => b.points - a.points || b.count - a.count || a.id - b.id),
  };
}
if (typeof module !== 'undefined' && module.exports)
  module.exports = { receipt, readVerdict, tally, publicPoints, ownerUid };
