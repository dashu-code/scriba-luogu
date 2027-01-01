'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { rows } = require('../src/library.json');
const published = require('../src/published.json');
const base = pathToFileURL(require.resolve('../docs/index.html')).href;
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    const p = await browser.newPage({ viewport: { width: 1314, height: 850 }, offline: true });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const el = (s) => p.locator(s),
      click = (s) => el(s).first().click(),
      go = (a) => click(`[data-act=${a}]:visible`);
    const resize = (width) => p.setViewportSize({ width, height: 850 });
    const books = el('#books a');
    const goto = async (hash, selector) => {
      await p.goto(base + hash);
      await el(selector).waitFor();
    };
    const lookup = (q) => el('#lookup').fill(q);
    const overflow = async (name) =>
      assert.deepEqual(
        await p.evaluate(() =>
          [
            document.documentElement,
            ...document.querySelectorAll(
              '.readerGrid,.readerStage,.readerTask,.readerControls,.readerBottom,.bookHeading,.libHead,.filters,.filterline,.bookRow,.bookMeta,.chips,dialog,.modalbody,.noterow,.varCell,.tipbox,#stepList li',
            ),
          ]
            .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 2)
            .slice(0, 4)
            .map((e) => [e.className, e.clientWidth, e.scrollWidth]),
        ),
        [],
        name + ':' + p.viewportSize().width,
      );
    await goto('', '#lookup');
    assert.deepEqual(
      await books.evaluateAll((all) => all.map((e) => e.dataset.pid)),
      published.map((id) => 'P' + id),
    );
    assert.equal(await el('[data-pid=P1115]').count(), 1);
    assert.equal(await el('#levels i').count(), 3);
    assert.equal(rows.length, 200);
    assert.equal(await el('#colorGuide i').count(), 8);
    await click('#colorGuide summary');
    for (const [i, color] of ['红', '橙', '黄', '绿', '青', '蓝', '紫', '黑'].entries())
      assert((await el('#colorGuide span').nth(i).innerText()).startsWith(color + '色'));
    await click('#colorGuide summary');
    assert.equal(await el('#lab,#rule,#pitfall,[data-act=audit]').count(), 0);
    assert.doesNotMatch(await el('body').innerText(), /千问|Qwen|教学评审/);
    for (const w of [1440, 1130, 921, 920, 851, 768, 721, 720, 600, 420, 390, 375, 360, 320]) {
      await resize(w);
      await overflow('catalog');
      const overlap = await books.evaluateAll((list) =>
        list
          .filter((a) => {
            const rects = [...a.querySelectorAll('.bookNo,b,.grade,.bookTag,.bookKind,svg')].map((x) =>
              x.getBoundingClientRect(),
            );
            return rects.some((r, i) =>
              rects
                .slice(i + 1)
                .some(
                  (s) =>
                    Math.min(s.right, r.right) > Math.max(s.left, r.left) + 1 &&
                    Math.min(s.bottom, r.bottom) > Math.max(s.top, r.top) + 1,
                ),
            );
          })
          .map((a) => a.dataset.pid),
      );
      assert.deepEqual(overlap, [], 'metadata collision at ' + w);
    }
    await resize(1280);
    for (const [i, n] of [
      [0, 15],
      [2, 9],
      [3, 5],
      [4, 1],
    ]) {
      await click(`#levels [data-no="${i}"]`);
      assert.equal(await books.count(), n);
    }
    await go('clearFilter');
    for (const [i, n] of [15, 1, 14].entries()) {
      await click(`#kinds [data-no="${i}"]`);
      assert.equal(await books.count(), n);
    }
    await go('clearFilter');
    await lookup('P99999');
    assert.equal(await books.count(), 0);
    assert(await el('#emptyBooks').isVisible());
    await click('#emptyBooks [data-act=clearFilter]');
    await lookup('采药 0/1');
    assert.equal(await books.count(), 1);
    await lookup('ｐ１０４８');
    await click('#levels [data-no="2"]');
    await click('#kinds [data-no="2"]');
    await el('#libTopic').selectOption({ label: '动态规划' });
    assert.equal(await books.count(), 1);
    const filtered = p.url();
    assert.match(filtered, /#find:/);
    await p.reload();
    assert.equal(await el('#libTopic').inputValue(), '动态规划');
    assert.equal(await books.first().getAttribute('data-pid'), 'P1048');
    await el('#lookup').press('Enter');
    await el('#bookSVG').waitFor();
    await go('bookNext');
    assert.equal(new URL(p.url()).hash, '#P1048&step=2');
    await p.goBack();
    await el('#lookup').waitFor();
    assert.equal(p.url(), filtered);
    assert.equal(await books.count(), 1);
    await p.goForward();
    await el('#bookPos').waitFor();
    assert.equal(await el('#bookPos').innerText(), '2 / 53');
    await p.keyboard.press('ArrowRight');
    assert.equal(await el('#bookPos').innerText(), '3 / 53');
    await p.keyboard.press('ArrowLeft');
    assert.equal(await el('#bookCode .lit i').innerText(), '6');
    await el('#bookScrub').press('End');
    assert.equal(await el('#bookPos').innerText(), '53 / 53');
    await go('bookRate');
    await go('bookRate');
    assert.equal(await el('[data-act=bookRate]').innerText(), '2×');
    await go('bookRestart');
    await p.waitForFunction(() => document.querySelector('#bookPos').innerText === '2 / 53');
    await go('bookPlay');
    assert.equal(await el('[data-act=bookPlay]').getAttribute('aria-label'), '播放');
    await resize(375);
    await overflow('diagram');
    const clipped = () => el('.svgWrap').evaluate((x) => x.scrollWidth > x.clientWidth + 1);
    assert.equal(await clipped(), false);
    await go('zoomDiagram');
    assert.equal(await clipped(), true);
    await go('zoomDiagram');
    assert.equal(await clipped(), false);
    await go('catalog');
    assert.equal(p.url(), filtered);
    await go('clearFilter');
    await el('[data-pid=P2758]').scrollIntoViewIfNeeded();
    const scrolled = await p.evaluate(() => scrollY);
    assert(scrolled > 400);
    await click('[data-pid=P2758]');
    await el('#bookSVG').waitFor();
    await click('.crumbs [data-act=catalog]:visible');
    assert(Math.abs(scrolled - (await p.evaluate(() => scrollY))) < 3, 'return to scroll position');
    for (const id of ['3374', '3372', '1001']) {
      await lookup(id);
      assert.equal(await books.count(), 0);
    }
    await go('clearFilter');
    await goto('#P3374&step=1', '.archived');
    await el('#cells').waitFor();
    await click('[data-act=bookJump][data-no="3"]');
    assert.equal(await el('#bookPos').innerText(), '4 / 4');
    await overflow('variable reader');
    await click('.crumbs [data-act=catalog]:visible');
    await goto('#P3372&step=1', '.archived');
    await el('#stepList').waitFor();
    assert.equal(await el('#stepList li:visible').count(), 1);
    await go('bookNext');
    assert.equal(await el('#stepList li:visible').count(), 2);
    await overflow('steps');
    await goto('#P3372&step=500', '#stepList');
    await p.waitForFunction(() => document.querySelector('#bookPos')?.innerText === '1 / 3');
    await goto('#P99999', '#lookup');
    assert.equal(await books.count(), 15);
    console.log(
      'PASS: all filters, deep links, browser history, scroll, keyboard, timer, zoom and 14 directory widths',
    );
    // Use the real reader while avoiding per-frame history writes in this exhaustive render sweep.
    await resize(320);
    const sweep = await p.evaluate(() => {
      const failures = [];
      let steps = 0;
      const check = (ok, msg) => {
        if (!ok && failures.length < 25) failures.push(msg);
      };
      const get = (s) => document.querySelector(s);
      restoring = true;
      try {
        for (const r of library.rows) {
          const pid = 'P' + r.id;
          openLesson(r.id, 0, r.id === 1002 ? 'center' : undefined);
          const scope = r.id === 1115 ? '#learn' : '#other';
          check(
            get(scope + ' h1').textContent.includes(pid) && get(scope + ' h1').textContent.includes(r.name),
            pid + ' heading',
          );
          check(get(scope + ' a').href === 'https://www.luogu.com.cn/problem/' + pid, pid + ' source');
          check(
            get(scope + (r.id === 1115 ? ' .task' : ' .readerTask')).textContent.trim().length > 5,
            pid + ' empty task',
          );
          const n = lessonLength(pid);
          check(n >= 2, pid + ' length');
          for (let i = 0; i < n; i++) {
            steps++;
            if (r.id === 1115) {
              move(i);
              check(
                get('#pos').innerText === `${i + 1} / ${n}` &&
                  get('#code .lit') &&
                  get('#why').textContent.trim(),
                pid + ' step ' + i,
              );
              continue;
            }
            jumpReader(i);
            const where = pid + ' step ' + (i + 1);
            check(
              get('#bookPos').textContent === `${i + 1} / ${n}` && +get('#bookScrub').value === i,
              where + ' progress',
            );
            check(
              act('bookPrev').disabled === (i === 0) && act('bookNext').disabled === (i === n - 1),
              where + ' buttons',
            );
            check(document.documentElement.scrollWidth <= innerWidth + 1, where + ' page width');
            const f = reader.frames[i];
            if (reader.diagram) {
              const svg = get('#bookSVG');
              check(
                svg.childElementCount > 0 && !/NaN|undefined|Infinity/.test(svg.innerHTML),
                where + ' drawing',
              );
              check(
                get('#bookCode .lit code')?.textContent === reader.diagram.code[f.line - 1],
                where + ' code',
              );
              check(
                get('#bookLive').textContent.trim() || get('#bookNote').textContent.trim(),
                where + ' explanation',
              );
              check(get('.svgWrap').scrollWidth <= get('.svgWrap').clientWidth + 1, where + ' fit');
              const box = svg.getBBox(),
                vb = svg.viewBox.baseVal;
              check(
                box.x >= -1 &&
                  box.y >= -1 &&
                  box.x + box.width <= vb.width + 1 &&
                  box.y + box.height <= vb.height + 1,
                where +
                  ` clipped drawing at ${box.x},${box.y} size ${box.width}×${box.height} in ${vb.width}×${vb.height}`,
              );
            } else if (r.frames) {
              const cells = [...document.querySelectorAll('#cells strong')].map((x) => x.textContent);
              check(
                JSON.stringify(cells) === JSON.stringify(f[0].map(String)) &&
                  get('#bookNote').textContent === f[1],
                where + ' variables',
              );
              check(get('.traceTable .chosen')?.sectionRowIndex === i, where + ' row');
            } else {
              check(
                get('#stepList .chosen span')?.textContent === f &&
                  document.querySelectorAll('#stepList li:not([hidden])').length === i + 1,
                where + ' detail',
              );
            }
          }
          for (let i = n - 2; i >= 0; i--) {
            if (r.id === 1115) move(i);
            else jumpReader(i);
            check(
              get(r.id === 1115 ? '#pos' : '#bookPos').innerText === `${i + 1} / ${n}`,
              pid + ' reverse ' + i,
            );
          }
        }
      } finally {
        restoring = false;
      }
      return { failures, steps };
    });
    assert.deepEqual(sweep.failures, []);
    assert.equal(sweep.steps, 1243);
    console.log(
      'PASS: 15 lessons + 185 historical replays, all 1,243 forward steps and reverse playback, SVG bounds, highlights, values and sources',
    );
    await p.goto(base);
    await p.reload();
    await resize(375);
    const submit = async (text) => {
      await el('[name=text]').fill(text);
      await click('#form button[type=submit]');
    };
    const draft = async () => {
      await el('#githubDraft').waitFor();
      const issue = new URL(await el('#githubDraft').getAttribute('href'));
      const title = issue.searchParams.get('title'),
        body = issue.searchParams.get('body');
      assert.equal(await el('#draft').inputValue(), body);
      return { title, body };
    };
    const subject = el('#feedbackPid');
    const neutral = async () => {
      assert.equal(await subject.inputValue(), '');
      assert.equal(await el('#attachStep').count(), 0);
      assert.doesNotMatch(await el('dialog').innerText(), /P1115|千问|Qwen|第 \d+ 步/);
    };
    await goto('#P1048&step=2', '#bookPos');
    await go('feedback');
    assert.equal(await subject.inputValue(), 'P1048');
    assert(await el('[name=attach]').isChecked());
    await submit('请解释表格的第一列');
    const a = await draft();
    assert.match(a.title, /^\[题库反馈\] P1048/);
    assert.match(a.body, /#P1048&step=2/);
    assert.match(await el('dialog .notice').innerText(), /不会交给 AI/);
    await go('close');
    await p.reload();
    await go('replayNote');
    assert.equal(await el('#bookPos').innerText(), '2 / 53');
    await go('feedback');
    await subject.fill('https://www.luogu.com.cn/problem/P3372');
    assert(await el('#attachStep').isHidden());
    await submit('换一道题提问');
    const changed = await draft();
    assert.match(changed.body, /P3372 线段树/);
    assert.doesNotMatch(changed.title + changed.body, /P1048|P1115|step=|第 2 步/);
    await go('close');
    await go('learn');
    await go('feedback');
    await el('[name=attach]').uncheck();
    await submit('不附带回放');
    assert.doesNotMatch((await draft()).body, /step=|第 2 步/);
    await go('close');
    await go('learn');
    await go('feedback');
    await subject.fill('');
    assert(await el('#attachStep').isHidden());
    await submit('改成网站建议');
    const general = await draft();
    assert.match(general.title, /^\[网站反馈\]/);
    assert.doesNotMatch(general.body, /P\d|数列|step=/);
    await go('close');
    await click('.logbox [data-act=toFeedback]');
    await neutral();
    await subject.fill('不是题号');
    await submit('推荐这道题');
    assert.match(await el('#error').innerText(), /请填题号/);
    await subject.fill('99999');
    assert.match(await el('#subjectHelp').innerText(), /尚未收录/);
    await submit('推荐这道题');
    const proposed = await draft();
    assert.match(proposed.title, /P99999/);
    assert.doesNotMatch(proposed.body, /P1115|P1048|step=/);
    await go('close');
    await goto('#P1115', '#why');
    await go('jump');
    await go('toFeedback');
    await neutral();
    await go('close');
    await go('feedback');
    await subject.fill('3374');
    await subject.fill('1115');
    assert.equal(await el('[name=attach]').isChecked(), false);
    await subject.fill('3374');
    await submit('数列不应带过来');
    const different = await draft();
    assert.match(different.body, /P3374/);
    assert.doesNotMatch(different.body, /P1115|数列：|step=/);
    await go('close');
    await go('board');
    await click('.boardrail [data-act=toFeedback]');
    await neutral();
    await submit('通用建议 <b>字面文本</b>');
    const site = await draft();
    assert.match(site.title, /^\[网站反馈\]/);
    assert.doesNotMatch(site.body, /P\d|数列|step=/);
    await overflow('preview');
    await go('close');
    await p.reload();
    assert.equal(await el('.noterow').count(), 7);
    assert.equal(await el('.noterow p b').count(), 0);
    assert.equal(await el('[data-act=replayNote]').count(), 1);
    await go('join');
    assert.doesNotMatch(await el('dialog').innerText(), /千问|Qwen|P1115/);
    await click('dialog [data-act=toFeedback]');
    await neutral();
    await go('close');
    assert.deepEqual(errors, []);
    console.log(
      'PASS: generic, uncatalogued, reassigned and step-linked drafts, reload, share preview, no network or page errors',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
