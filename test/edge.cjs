const { chromium } = require('playwright-core'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url'),
  assert = require('node:assert/strict');
process.chdir(__dirname);
const url = pathToFileURL(path.resolve('../docs/index.html')).href;
(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const p = await b.newPage({ viewport: { width: 1370, height: 916 }, offline: true });
    p.setDefaultTimeout(3300);
    const errs = [];
    p.on('pageerror', (e) => {
      console.error('error', e);
      errs.push(e.message);
    });
    p.on('console', (m) => {
      if (m.type() === 'error') errs.push(m.text());
    });
    p.on('request', (r) => {
      if (r.url().startsWith('http')) errs.push(r.url());
    });
    await p.goto(url);
    const snap = (name) =>
        process.env.CAPTURE ? p.screenshot({ path: name + '.png', fullPage: true }) : Promise.resolve(),
      sel = (s) => p.locator(s),
      txt = (s) => sel(s).first().innerText(),
      click = (s) => sel(s).first().click(),
      go = (a, k = null) => click(`[data-act="${a}"]${k == null ? '' : `[data-no="${k}"]`}:visible`),
      size = (width) => p.setViewportSize({ width, height: 912 });
    const layout = async (name) => {
      let ov = await p.evaluate(() => {
        let arr = [];
        if (document.documentElement.scrollWidth > innerWidth + 1) arr.push('body');
        for (const el of document.querySelectorAll(
          '.paper,.row,nav,.band,.comparison,.line,.stage,.task,.track,.arow,.legends,.cell b,.controls,dialog,.answers,.modalbody,.qvalues',
        ))
          if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2)
            arr.push([el.className, el.scrollWidth, el.clientWidth]);
        return arr;
      });
      if (ov.length) errs.push([p.viewportSize().width, name, ov]);
    };
    const wides = [1440, 1100, 1024, 885, 851, 850, 775, 681, 680, 520, 420, 390, 375, 360, 320];
    assert.equal(await sel('#books a').count(), 200);
    await snap('catalog');
    await click('#books [data-pid=P1115]');
    await sel('#scene').waitFor();
    assert.equal(await txt('#pos'), '4 / 7');
    assert.equal(await sel('#rule,#lab,#pitfall,[data-act=audit],[data-act=case][data-no="1"]').count(), 0);
    await snap('desktop');
    await size(390);
    await snap('phone');
    await size(1280);
    if (process.argv.includes('--preview')) return;
    await go('prev');
    assert.match(await txt('#scene'), /第 3 步/);
    await go('next');
    await go('jump', 6);
    assert.match(await txt('.legends'), /3[\s\S]*4/);
    await go('jump', 3);
    await go('rate');
    await go('rate');
    await go('restart');
    await p.waitForFunction(() => document.querySelector('#pos').innerText === '2 / 7');
    await go('play');
    assert.equal(await sel('[data-act=play]').getAttribute('aria-label'), '播放');
    await p.keyboard.press('ArrowRight');
    assert.equal(await txt('#pos'), '3 / 7');
    await go('derive');
    assert.match(await txt('.modalbody'), /右端点|第 i 项/);
    await go('close');
    await go('fullcode');
    assert.equal(await sel('.source span').count(), 18);
    await go('close');
    for (let i = 0; i < 5; i++) {
      if (i === 1) {
        // Already shared four-number links still work, but the picker no longer advertises this sample.
        await p.goto(url + '#a=2,-3,2,2&step=2');
        await p.waitForFunction(() => document.querySelector('#pos').innerText === '2 / 4');
        assert.match(await txt('#scene'), /历史回放/);
      } else await go('case', i);
      let n = await sel('.cell').count();
      for (let j = 0; j < n; j++) {
        await go('jump', j);
        assert.equal(await txt('#pos'), `${j + 1} / ${n}`);
        assert.ok((await txt('#why')).length > 35);
        assert.ok(await sel('#code .lit').count());
      }
      assert.equal(await txt('.finalsum b'), ['4', '4', '−2', '4', '6'][i]);
    }
    console.log(
      'PASS: official + historical replay + 3 edge cases; all frames, controls, code, derivation',
    );
    await go('case', 0);
    await go('feedback');
    await sel('[name=text]').fill('  ');
    await click('#form button[type=submit]');
    assert.match(await txt('#error'), /写出/);
    await sel('[name=text]').fill('为什么要留 3？<b>不懂</b>');
    await click('#form button[type=submit]');
    const issue = new URL(await sel('#githubDraft').getAttribute('href'));
    assert.equal(issue.origin + issue.pathname, 'https://github.com/dashu-code/scriba-luogu/issues/new');
    assert.ok(issue.searchParams.get('body').includes('为什么要留 3？'));
    assert.equal(await sel('#dialog .modalbody b b').count(), 0);
    assert.ok(issue.searchParams.get('body').includes('step=4'));
    assert.match(issue.searchParams.get('title'), /^\[P1115\]/);
    assert.match(await txt('dialog .notice'), /先由 AI 初审/);
    await go('close');
    assert.match(await txt('.noterow p'), /<b>/);
    assert.equal(await sel('.noterow p b').count(), 0);
    await go('replayNote', 0);
    assert.equal(await txt('#pos'), '4 / 7');
    await go('custom');
    await sel('[name=array]').fill('0,100,3');
    await click('#form button[type=submit]');
    assert.match(await txt('#error'), /99/);
    await sel('[name=array]').fill('−9');
    await click('#form button[type=submit]');
    assert.equal(await sel('[data-act=play]').isDisabled(), true);
    assert.equal(await txt('.finalsum b'), '−9');
    await go('custom');
    await sel('[name=array]').fill('99 99 99 99 −99 −99 −99 −99');
    await click('#form button[type=submit]');
    await go('jump', 4);
    for (const w of wides) {
      await size(w);
      await layout('custom');
    }
    await go('case', 0);
    for (const w of wides) {
      await size(w);
      await layout('official');
    }
    await go('quiz');
    for (const v of [6, 15, 7]) {
      await go('answer', v);
      assert.match(await txt('.notice'), /7/);
    }
    await go('qpick', 1);
    for (const v of [0, -8, -3]) {
      await go('answer', v);
      assert.match(await txt('.notice'), /−3/);
    }
    await layout('quiz');
    await go('qdemo');
    assert.equal(await sel('.cell').count(), 3);
    await go('jump', 2);
    assert.equal(await txt('.finalsum b'), '−3');
    await go('quiz');
    await go('again');
    assert.equal(await sel('.notice:visible').count(), 0);
    console.log('PASS: tied feedback, custom arrays and both transfer quizzes incl. distractor options');
    await go('log');
    assert.equal(await sel('.noterow').count(), 1);
    assert.equal(await sel('details.logbox').count(), 0);
    await p.reload();
    assert.match(await txt('.noterow p'), /<b>/);
    await go('replayNote', 0);
    assert.match(await txt('#scene'), /原题样例 · 第 4 步/);
    await go('join');
    await layout('join');
    await go('close');
    await go('help');
    await go('reset');
    await click('#form button[type=submit]');
    await go('log');
    assert.equal(await sel('.noterow,details.logbox').count(), 0);
    // Exercise migration in a different, disposable browser profile. Never write the user's profile.
    const old = await b.newPage({ offline: true });
    old.setDefaultTimeout(4000);
    old.on('pageerror', (e) => errs.push(e.message));
    old.on('request', (r) => {
      if (r.url().startsWith('http')) errs.push(r.url());
    });
    await old.goto(url + '#log');
    await old.evaluate(() => {
      localStorage.setItem(
        'scriba.teaching.p1115.2',
        JSON.stringify({
          examples: [
            { k: 0, a: [2, -3, 2, 2] },
            { k: 0, a: [5, -2, 4, -9, 6] },
            { k: 0, a: [7, -1, 5] },
            { k: 1, a: [-8, -3, -7] },
            { k: 2, a: [-2, 4, -1, 3, -5] },
          ],
          notes: [{ a: [2, -4, 3, -1, 2, -4, 3], step: 3, kind: 1, text: '老草稿原文' }],
          answers: [7, -3],
        }),
      );
    });
    await old.reload();
    assert.equal(await old.locator('details.logbox[open]').count(), 0);
    assert.equal(await old.locator('.noterow:visible').count(), 1);
    assert.match(await old.locator('.noterow:visible').innerText(), /P1115[\s\S]*老草稿原文/);
    assert.deepEqual(await old.evaluate(() => db.answers), [7, -3]);
    assert.equal(await old.evaluate(() => db.examples.reduce((s, x) => s + x.points, 0)), 9);
    await old.locator('details.logbox summary').click();
    assert.equal(await old.locator('details.logbox .noterow:visible').count(), 5);
    await old.locator('[data-act=shareExample][data-no="1"]').click();
    const feedback = await old.locator('#draft').inputValue();
    assert.match(feedback, /5，−2，4，−9，6/);
    assert.match(feedback, /正确.*7/);
    for (const w of wides) {
      await old.setViewportSize({ width: w, height: 912 });
      assert.equal(
        await old.evaluate(() =>
          [
            document.documentElement,
            ...document.querySelectorAll('.logbox,.noterow,dialog,.modalbody'),
          ].some((e) => e.scrollWidth > e.clientWidth + 2),
        ),
        false,
        'legacy layout ' + w,
      );
    }
    await old.locator('dialog [data-act=close]').first().click();
    await old.locator('[data-act=replayExample][data-no="1"]').click();
    assert.equal(await old.locator('.cell').count(), 5);
    await old.locator('[data-act=help]').first().click();
    await old.locator('[data-act=reset]').click();
    await old.locator('#form button[type=submit]').click();
    await old.locator('nav [data-act=log]').click();
    await old.reload();
    assert.equal(await old.locator('.noterow,details.logbox').count(), 0);
    assert.equal(await old.evaluate(() => db.examples.length), 0);
    await old.close();
    await p.goto(url + '#a=5,-2,4,-9,6&step=3');
    await p.waitForFunction(() => document.querySelector('#pos').innerText === '3 / 5');
    assert.equal(await txt('.finalsum b'), '7');
    await p.goto(url + '#a=1,2,3&step=99');
    await p.waitForFunction(() => document.querySelector('#pos').innerText === '4 / 7');
    console.log('PASS: original, 3 misconception tests, duplicates, scoring, local persistence, reset');
    assert.deepEqual(errs, []);
    console.log('PASS: 15 widths 320–1440, Edge, no external requests, overflows or page errors');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
