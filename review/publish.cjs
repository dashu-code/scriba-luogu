'use strict';
// Separate publication job: no user content or raw model prose is posted.
const fs = require('node:fs');
const { decide, hashText } = require('./judge.cjs');
async function publish() {
  const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  if (process.env.GITHUB_EVENT_NAME !== 'issues' || event.action !== 'opened' || event.issue?.pull_request)
    return;
  const n = event.issue.number;
  if (!Number.isSafeInteger(n) || n <= 1 || event.repository.full_name !== 'dashu-code/scriba-luogu')
    return;
  const token = process.env.GITHUB_TOKEN;
  async function api(endpoint, body) {
    const res = await fetch('https://api.github.com/repos/dashu-code/scriba-luogu/issues/' + n + endpoint, {
      method: body ? 'POST' : 'GET',
      headers: {
        authorization: `Bearer ${token}`,
        accept: 'application/vnd.github+json',
        'content-type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw Error(`GitHub ${res.status}`);
    return res.json();
  }
  const issue = await api('');
  if (
    issue.state !== 'open' ||
    !issue.body ||
    issue.body !== event.issue.body ||
    issue.title !== event.issue.title
  )
    return;
  const existing = await api('/comments?per_page=100');
  if (
    existing.length === 100 ||
    existing.some(
      (c) => c.user?.id === 41898282 && c.body?.startsWith(`<!-- scriba-v1 ${hashText(issue.body)} `),
    )
  )
    return;
  const [model, topic, decision] = (process.env.JUDGMENT || '').split(':');
  const result = decide(issue.body, model === 'qwen25-15b' ? { topic, decision } : null);
  await api('/comments', { body: result.text });
}
publish().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
