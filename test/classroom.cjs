'use strict';
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const published = require('../src/published.json');
const base = pathToFileURL(require.resolve('../docs/index.html')).href;
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const p = await browser.newPage({ offline: true, viewport: { width: 1350, height: 880 } });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text());
    });
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    // Keep tests away from the user's real clipboard; exercise both API and fallback paths.
    await p.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText(s) {
            window.copied = s;
          },
        },
      }),
    );
    const el = (s) => p.locator(s),
      click = (s) => el(s).first().click(),
      go = (a) => click(`[data-act=${a}]:visible`);
    const text = (s) => el(s).innerText();
    const visit = async (hash, target = '#bookSVG') => {
      await p.goto(base + hash);
      await el(target).waitFor();
    };
    const size = (width) => p.setViewportSize({ width, height: 850 });
    const fit = async (name) => {
      assert.deepEqual(
        await p.evaluate(() =>
          [
            document.documentElement,
            ...document.querySelectorAll(
              '.paper,.tryLine,.milestones,.chooseBoard,.ioGrid,.readerControls,.readerStage,.riverKey,.lessonQuiz,.bookOption,.lowerGrid,.codeGuide,.pathNav,dialog,.modalbody,#bookCode',
            ),
          ]
            .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 2)
            .map((e) => [e.id || e.className, e.scrollWidth, e.clientWidth]),
        ),
        [],
        name + ' ' + p.viewportSize().width,
      );
    };
    const visibleLine = async () => {
      assert(
        await el('#bookCode .lit').evaluate((l) => {
          const r = l.getBoundingClientRect(),
            p = l.parentNode.getBoundingClientRect();
          return r.top >= p.top - 1 && r.bottom <= p.bottom + 1;
        }),
        p.url() + ' code line clipped',
      );
    };
    await visit('', '#lookup');
    await click('[data-pid=P1002]');
    await el('#riverCase').waitFor();
    assert.equal(await text('#bookPos'), '48 / 139');
    assert.equal(await el('#bookSVG .cell').count(), 49);
    assert.equal(await el('#bookSVG .blocked').count(), 8);
    assert.equal(await el('#bookSVG .horse').count(), 1);
    assert.equal(await el('#bookSVG .sourceCell.blocked').count(), 2);
    assert.equal(await el('#bookSVG .current .value').textContent(), '0');
    assert.match(await text('#bookLive'), /dp\[2\]\[2\] = 0 \+ 0 = 0/);
    assert.match(await text('#bookCode .lit code'), /up \+ left/);
    await visibleLine();
    await go('bookPrev');
    assert.match(await text('#bookCode .lit code'), /long long left/);
    await go('bookPrev');
    assert.match(await text('#bookCode .lit code'), /long long up/);
    await click('[data-cell="3,3"]');
    assert.match(await text('#bookCode .lit code'), /dx == 0/);
    await go('bookNext');
    assert.match(await text('#bookCode .lit code'), /dp\[i\]\[j\] = 0/);
    await click('[data-cell="1,2"]');
    assert.match(await text('#bookCode .lit code'), /dx == 2/);
    await el('[data-cell="1,1"]').press('Enter');
    assert.match(await text('#bookLive'), /1 \+ 1 = 2/);
    await click('[data-cell="6,6"]');
    assert.match(await text('#bookLive'), /3 \+ 3 = 6/);
    assert.equal(await el('#bookSVG .from').count(), 2);
    await go('riverRoutes');
    const paths = new Set();
    for (let i = 0; i < 6; i++) {
      assert.match(await text('#routeCount'), i < 3 ? /上方/ : /左方/);
      assert.equal(await el('#routeBoard .travelDot').count(), 13);
      paths.add(await el('#routeBoard').getAttribute('aria-label'));
      if (i < 5) await click('#nextRoute');
    }
    assert.equal(paths.size, 6);
    assert(await el('#nextRoute').isDisabled());
    await click('#prevRoute');
    await go('close');
    assert.equal(await text('#bookPos'), '138 / 139');
    await go('bookNext');
    assert.match(await text('#bookCode .lit code'), /cout/);
    await el('#bookCode [data-line="20"]').press('Enter');
    assert.equal(await text('#bookPos'), '3 / 139');
    await click('#bookCode [data-line="25"]');
    const pos = await text('#bookPos');
    await click('#bookCode [data-line="25"]');
    assert.notEqual(await text('#bookPos'), pos);
    for (const [key, n, ans] of [
      ['cut', 100, 0],
      ['offset', 118, 14],
      ['center', 139, 6],
    ]) {
      await el('#riverCase').selectOption(key);
      assert.equal(await el('#riverCase').inputValue(), key);
      assert.equal(await el('[data-act=riverRoutes]').count(), ans ? 1 : 0);
      assert.equal(await el('#bookScrub').getAttribute('max'), String(n - 1));
      await el('#bookScrub').press('End');
      assert.match(await text('#bookLive'), new RegExp('= ' + ans + '$'));
      const hash = new URL(p.url()).hash;
      assert.equal(hash, `#P1002&step=${n}&case=${key}`);
      await p.reload();
      assert.equal(await el('#riverCase').inputValue(), key);
      assert.equal(await text('#bookPos'), `${n} / ${n}`);
    }
    await size(390);
    await el('#riverCase').selectOption('offset');
    await click('[data-cell="3,2"]');
    const current = await text('#bookPos');
    await go('feedback');
    await el('[name=text]').fill('马在这一格，为什么要跳过？');
    await click('#form [type=submit]');
    const note = await el('#draft').inputValue();
    assert.match(note, /#P1002&step=\d+&case=offset/);
    assert.match(note, /5 6 3 2/);
    await go('close');
    await p.reload();
    await go('replayNote');
    assert.equal(await text('#bookPos'), current);
    assert.equal(await el('#riverCase').inputValue(), 'offset');
    await click('#bookSVG [data-cell="0,1"]');
    assert.match(await text('#miniLine'), /up \+ left/);
    await go('seeLine');
    await visibleLine();
    for (const w of [1440, 1130, 921, 920, 721, 720, 480, 390, 360, 320]) {
      await size(w);
      await fit('board');
      await visibleLine();
      await go('riverRoutes');
      await fit('route modal');
      await go('close');
    }
    for (const [i, cell] of ['0,0', '0,1', '1,1', '1,2', '2,2'].entries()) {
      await visit('#P1002&step=' + (i + 1));
      await p.waitForFunction((x) => document.querySelector('#bookSVG .current')?.dataset.cell === x, cell);
      assert.equal(await el('#riverCase').inputValue(), 'old');
    }
    await visit('#P1002&step=300&case=bogus');
    await p.waitForFunction(() => document.querySelector('#riverCase').value === 'center');
    await visit('#P3374', '#lookup');
    assert.equal(await el('#books [data-pid=P3374]').count(), 0);
    await p.evaluate(() =>
      localStorage.setItem(
        'scriba.library.1',
        JSON.stringify({
          notes: [
            { pid: 'P1002', text: '旧回放', step: 3 },
            { pid: 'P1002', text: '错误棋盘', step: 4, example: 'other' },
            { pid: 'P3374', text: '归档回放', step: 1 },
          ],
        }),
      ),
    );
    await p.reload();
    await go('log');
    assert.equal(await el('.noterow').count(), 2);
    await click('[data-act=replayNote][data-no="0"]');
    assert.equal(await el('#bookSVG .current').getAttribute('data-cell'), '1,2');
    await go('log');
    await click('[data-act=replayNote][data-no="1"]');
    assert.equal(await text('#bookPos'), '2 / 4');
    assert(await el('.archived').isVisible());
    console.log(
      'PASS: P1002 cell-to-code and code-to-frame jumps, 6 routes, case-aware drafts, mobile, historical replays',
    );
    for (const id of published.filter((id) => id !== 1115)) {
      const pack = require('../src/lessons/P' + id + '.json');
      await visit('#P' + id);
      await p.waitForFunction(
        (x) => document.querySelector('.bookHeading')?.textContent.includes('P' + x),
        id,
      );
      assert((await text('.classroomTask')).includes(pack.task));
      await click('#problemIO summary');
      const info = await text('#problemIO');
      for (const field of [pack.input, pack.output, pack.limits])
        assert(info.replace(/\s/g, '').includes(field.replace(/\s/g, '')), id + ' ' + field);
      assert.deepEqual(await el('.demoIO pre').allTextContents(), [pack.demo.input, pack.demo.output]);
      await fit('P' + id + ' details');
      await click('#problemIO summary');
      for (const item of await el('.lessonWhy details').all()) {
        if (!(await item.evaluate((d) => d.open))) await item.locator('summary').click();
        assert((await item.locator('p').innerText()).length >= 15);
      }
      for (const choice of [0, 1, 2]) {
        await el('.bookOption').nth(choice).click();
        assert((await text('#bookAnswer')).endsWith(pack.quiz.answers[choice][1]));
        assert.equal(await el('.bookOption.rightChoice').count(), Number(choice === pack.quiz.correct));
      }
      await go('retryBook');
      assert(await el('#bookAnswer').isHidden());
      assert.equal(await el('.bookOption[aria-pressed=true]').count(), 0);
      await click('.milestone');
      await visibleLine();
      const cpp = require('node:fs')
        .readFileSync(require.resolve('../src/lessons/P' + id + '.cpp'), 'utf8')
        .replace(/\r\n/g, '\n');
      await go('program');
      await fit('P' + id + ' program');
      assert.equal(await el('.programSource span').count(), cpp.trimEnd().split('\n').length);
      if (id === 1177 || id === 1020) assert.equal(await el('.programSource .lit').count(), 0);
      else assert.equal(await el('.programSource .lit').count(), 1);
      await go('copy');
      assert.equal(await p.evaluate(() => window.copied), cpp);
      await go('close');
      await size(1280);
      await fit('P' + id + ' wide');
      await visibleLine();
      await size(320);
    }
    await go('program');
    await p.evaluate(() => {
      navigator.clipboard.writeText = () => Promise.reject(Error('no clipboard'));
    });
    await go('copy');
    await el('#error').filter({ hasText: 'Ctrl+C' }).waitFor();
    assert((await p.evaluate(() => String(window.getSelection()))).includes('int main()'));
    await go('close');
    assert.deepEqual(errors, []);
    console.log(
      'PASS: all 14 teaching packs, input/output, proof, challenges and retry, 14 copies of complete source; no network calls',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
