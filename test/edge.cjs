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
    await snap('desktop');
    await size(390);
    await snap('phone');
    await size(1280);
    await go('audit');
    await snap('audit');
    await size(375);
    await snap('auditPhone');
    await size(1280);
    if (process.argv.includes('--preview')) return;
    await go('learn');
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
      await go('case', i);
      let n = await sel('.cell').count();
      for (let j = 0; j < n; j++) {
        await go('jump', j);
        assert.equal(await txt('#pos'), `${j + 1} / ${n}`);
        assert.ok((await txt('#why')).length > 35);
        assert.ok(await sel('#code .lit').count());
      }
      assert.equal(await txt('.finalsum b'), ['4', '4', '−2', '4', '6'][i]);
    }
    console.log('PASS: official + warm-up + 3 edge cases; all frames, controls, code, derivation');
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
    await go('audit');
    await go('original');
    assert.match(await txt('.modalbody'), /−3/);
    await go('close');
    const test = async (str) => {
      await sel('#lab input').fill(str);
      await click('#lab button');
      return txt('#checkResult');
    };
    assert.match(await test('2 -3 2 2'), /不加减分/);
    assert.match(await test('5 -2 4 -9 6'), /\+3 分/);
    assert.match(await test('5,-2,4,-9,6'), /已对照/);
    assert.match(await test('7,-1,5'), /不重复/);
    for (let k of [1, 2]) {
      await sel('#rule').selectOption('' + k);
      assert.match(await txt('#contrast'), /看不出[\s\S]*能区分/);
      await click('#lab button');
      assert.match(await txt('#checkResult'), /\+3 分/);
    }
    for (const w of wides) {
      await size(w);
      await layout('audit');
    }
    await go('log');
    await layout('log');
    await go('shareExample', 1);
    await layout('share');
    const feedback = await sel('#draft').inputValue();
    assert.match(feedback, /5，−2，4，−9，6/);
    assert.match(feedback, /正确.*7/);
    await go('close');
    await go('join');
    await layout('join');
    await go('close');
    assert.equal(await txt('.totals b'), '9');
    await p.reload();
    await go('log');
    assert.equal(await txt('.totals b'), '9');
    await go('replayExample', 1);
    assert.equal(await sel('.cell').count(), 5);
    await go('audit');
    await go('see', 1);
    assert.match(await txt('#scene'), /原题样例 · 第 4 步/);
    await go('help');
    await go('reset');
    await click('#form button[type=submit]');
    await go('log');
    assert.equal(await txt('.totals b'), '0');
    assert.equal(await sel('.noterow').count(), 0);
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
