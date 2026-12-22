const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { fixture, decide } = require('../review/judge.cjs');
const base = 'https://dashu-code.github.io/scriba-luogu/';
const api = 'https://api.github.com/repos/dashu-code/scriba-luogu/';
const testIssue = {
  number: 43,
  user: { login: 'tester', id: 137, type: 'User' },
  body: fixture,
  title: '[P1115] 怎么比较？<b>复核</b>',
};
const comments = [
  decide(fixture, { decision: 'adopt', topic: 'state' }).text,
  `<!-- scriba-credit-v1 43 137 note ${'a'.repeat(40)} -->`,
].map((body, i) => ({
  body,
  id: i + 1,
  issue_url: api + 'issues/43',
  user: { type: 'Bot', id: 41898282 },
}));
(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const p = await b.newPage({ viewport: { width: 1230, height: 900 } });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    let requests = 0,
      bad = false;
    await p.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base))
        return route.fulfill({
          contentType: 'text/html',
          body: fs.readFileSync(require.resolve('../docs/index.html')),
        });
      if (!url.startsWith(api)) return route.abort();
      ++requests;
      assert(!url.includes('tester'));
      return route.fulfill({
        status: bad ? 503 : 200,
        headers: { 'access-control-allow-origin': '*' },
        json: url.includes('/comments') ? comments : [testIssue],
      });
    });
    const sel = (s) => p.locator(s),
      go = (a, n = '') =>
        sel(`[data-act=${a}]${n !== '' ? `[data-no="${n}"]` : ''}:visible`)
          .first()
          .click();
    await p.goto(base);
    assert.equal(requests, 0);
    await go('board');
    await sel('.entry').waitFor();
    assert.equal(requests, 2);
    assert.equal(await sel('.entry h3 b').count(), 0);
    assert.match(await sel('.entry').innerText(), /两个变量的区别/);
    assert.match(await sel('.entry').innerText(), /\+2 分/);
    await go('switchBoard', 1);
    assert.match(await sel('.rankline').innerText(), /tester/);
    bad = true;
    await go('refresh');
    await p.waitForFunction(() => document.querySelector('.boardstatus').innerText.includes('暂时'));
    assert.equal(await sel('.rankline').count(), 1);
    bad = false;
    for (const w of [1280, 1024, 900, 851, 767, 681, 600, 390, 320]) {
      await p.setViewportSize({ width: w, height: 850 });
      for (const tab of [0, 1, 2]) {
        await go('switchBoard', tab);
        const overflow = await p.evaluate(() =>
          [
            document.documentElement,
            ...document.querySelectorAll('nav,.pane,.paneltop,.entry,.rankline,.revision'),
          ].some((e) => e.scrollWidth > e.clientWidth + 2),
        );
        assert.equal(overflow, false, 'overflow: ' + w + ' ' + tab);
      }
    }
    await go('fourth');
    assert.match(await sel('#why').innerText(), /单取 −1 不如取第 3–4 项.*只取第 3 项就有 3/);
    assert.equal(new URL(p.url()).hash, '#a=2,-4,3,-1,2,-4,3&step=4');
    await go('join');
    await sel('dialog[open] [data-act=board]').click();
    await sel('.entry').waitFor();
    assert.equal(await sel('dialog[open]').count(), 0);
    await p.goto(base + '#community');
    await p.reload();
    await sel('.entry').waitFor();
    await p.goto(base + '#a=8,-2,3&step=2');
    await p.waitForFunction(() => document.querySelector('#pos').innerText === '2 / 3');
    await go('board');
    await go('learn');
    assert.equal(new URL(p.url()).hash, '#a=8,-2,3&step=2');
    await p.reload();
    assert.equal(await sel('#pos').innerText(), '2 / 3');
    assert.deepEqual(errors, []);
    console.log(
      'PASS: public review, leaderboard, safe rendering, version comparison, API failure/reload, desktop and mobile',
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
