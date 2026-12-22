'use strict';
const { hashText, inspect } = require('./judge.cjs');
const { ownerUid, receipt, readVerdict, publicPoints } = require('../src/credits.js');
const slug = 'dashu-code/scriba-luogu';
// A maintainer deliberately names a specific Issue or a merged PR in the release commit.
function approval(commit) {
  if (!/^[0-9a-f]{40}$/.test(commit.sha)) return null;
  const files = new Set(commit.files.filter((f) => f.status !== 'removed').map((f) => f.filename));
  if (!files.has('docs/index.html') || ![...files].some((f) => /^src\//.test(f))) return null;
  const links = [...commit.commit.message.matchAll(/^Scriba-Accept: #([1-9][0-9]{0,8})\s*$/gm)];
  return links.length === 1 ? Number(links[0][1]) : null;
}
function issueReceipt(commit, issue, comments, pr = null) {
  const n = approval(commit),
    u = issue.user;
  if (!n || n < 2 || n !== issue.number || u?.type !== 'User' || !Number.isSafeInteger(u.id))
    throw Error('无效的关联贡献');
  if (comments.some((c) => receipt(c)?.number === n)) return null;
  let kind = 'note';
  if (issue.pull_request) {
    if (
      !pr?.merged ||
      pr.base.ref !== 'main' ||
      pr.base.repo.full_name !== slug ||
      pr.merge_commit_sha !== commit.sha ||
      pr.number !== n ||
      pr.user.id !== u.id
    )
      throw Error('PR 未合入本次 main 版本');
    kind = 'patch';
  } else {
    const v = comments.map(readVerdict).filter(Boolean).at(-1);
    if (!v || v.digest !== hashText(issue.body || '')) throw Error('缺少本次原文对应的评审，需人工复核');
    const f = inspect(issue.body);
    if (!f.valid || (f.example && (!f.distinct || !v.newExample)))
      throw Error('未通过计算验证或在初审时已是课内样例');
    if (f.example) kind = 'example';
  }
  const points = u.id === ownerUid ? 0 : publicPoints[kind];
  const tag = `<!-- scriba-credit-v1 ${n} ${u.id} ${kind} ${commit.sha} -->`;
  return `${tag}\n### 已收录到 P1115 精讲\n\n[查看改动](https://github.com/${slug}/commit/${commit.sha}) · ${points ? '原提议人的公开贡献 +' + points + ' 分' : '维护者自提，展示流程但不计分'}。同一条贡献只结算一次。\n\n[共建记录与排行榜](https://dashu-code.github.io/scriba-luogu/#community)`;
}
async function record() {
  const { GITHUB_SHA: sha, GITHUB_REPOSITORY: repo, GITHUB_REF: ref, GITHUB_TOKEN: token } = process.env;
  if (repo !== slug || ref !== 'refs/heads/main' || !/^[0-9a-f]{40}$/.test(sha))
    throw Error('需要正式版本');
  async function request(endpoint, body) {
    const r = await fetch('https://api.github.com/repos/' + slug + '/' + endpoint, {
      method: body ? 'POST' : 'GET',
      headers: {
        authorization: `Bearer ${token}`,
        accept: 'application/vnd.github+json',
        'content-type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) throw Error(`GitHub ${r.status}`);
    return r.json();
  }
  const commit = await request('commits/' + sha),
    n = approval(commit);
  if (!n) throw Error('缺少版本或采纳标记');
  const issue = await request('issues/' + n),
    comments = [];
  for (let page = 1; ; page++) {
    const list = await request(`issues/${n}/comments?per_page=100&page=${page}`);
    comments.push(...list);
    if (list.length < 100) break;
  }
  const pr = issue.pull_request ? await request('pulls/' + n) : null;
  const msg = issueReceipt(commit, issue, comments, pr);
  if (msg) await request(`issues/${n}/comments`, { body: msg });
  console.log(msg ? 'Recorded #' + n : 'Already counted #' + n);
}
if (require.main === module)
  record().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { approval, issueReceipt };
