function feedback() {
  modal(
    '这一步没看懂',
    `<small>P1115 · ${scenes[scene].title} · 第 ${step + 1} 步</small><blockquote>${esc(explainStep(data(), step, trace(data()))[0])}</blockquote>
 <label class="field">哪里需要补充？<select name="kind">${categories.map((c, k) => `<option value="${k}" ${k === 2 ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
 <label class="field">你能跟到哪一步？是哪句话让你卡住了？<textarea name="text" required maxlength="260" rows="4" placeholder="例如：我明白 3 − 1 = 2，但不知道为什么画面上还要留下 3。"></textarea></label><p>不必先想出正确解法。保存后可复制给朋友，或预览并前往 GitHub 提交。请勿填写个人隐私。</p>`,
    '保存并预览',
    (f) => {
      addNote(db, { kind: +f.get('kind'), a: data(), step, text: f.get('text') });
      save();
      dialog.close();
      navigate('log');
      shareNote(db.notes.length - 1);
    },
  );
}
const compareRow = (name, a, k) => {
  const z = contrast(a, k);
  return `<div class="arow"><span><b>${name}</b><code>${formatArr(a)}</code></span><strong>${fmt(z.wrong)}</strong><strong>${fmt(z.correct)}</strong>${badge(z.diff ? 'fixed' : 'manual', z.diff ? '能区分' : '看不出')}</div>`;
};
function audit() {
  $('other').innerHTML =
    topbar('教学评审', 'P1115 · 用真实的旧稿对照精讲版。即使计算无误，例子也可能让学生误判规律。') +
    `<section class="paper auditbox"><div class="row"><h2>${ic('diagram')}旧例能识别这个误解吗？</h2>${button('original', '查看旧稿', 'history', 'link')}</div>
 <label class="rulelabel">假设学生的做法是<select id="rule">${rules.map((r, k) => `<option value="${k}">${r.name}</option>`).join('')}</select></label><div id="contrast"></div>
 <div class="lab"><h3>给旧稿补一组更有用的数</h3><p>不比长度。只看它能否让上面的错误方法与正确答案产生差别。</p><form id="lab"><input name="array" aria-label="补充的样例" value="5 −2 4 −9 6" maxlength="60" required><button type="submit" class="btn primary">对照验证</button></form>
 <small>离线评审练习 · 输入 1–8 个整数，每项 −99 到 99。每种误解首次补出有效反例，演示贡献 +3。</small><div id="checkResult" role="status"></div></div></section>
 <div class="row reviewhead"><h2>旧稿评审与修改</h2><small>DSF 预审 · 意见已整理，数字已复算</small></div>
 <div class="audits">${lesson.reviews.map((r, i) => `<section class="paper assessment"><small>0${i + 1} / ${fixes[i][0]}</small><h3>${r.title}</h3><p>${esc(r.evidence)}</p><details><summary>怎样才算补到位？</summary><p>${esc(r.criterion)}</p></details><div class="patched">${ic('check')}<span>${fixes[i][1]}</span></div>${button('see', i === 0 ? '查看题面与规模' : i === 1 ? '看原样例第 4 步' : '查看推导', 'right', 'link', i)}</section>`).join('')}</div>`;
  const rule = $('rule');
  rule.onchange = () => {
    const k = +rule.value,
      a = [official, scenes[2].values, scenes[4].values][k];
    $('contrast').innerHTML =
      `<div class="arow labels"><span>样例</span><span>该做法</span><span>正确值</span><span>区分效果</span></div>${compareRow('四数热身 · 旧稿唯一示例', warm, k)}${compareRow(['洛谷原题', '全是负数', '最佳段在中间'][k], a, k)}<p class="contrastwhy">${ic('bulb')}${
        [
          '遇负就断，原样例只剩下 2、3、2、3 四个单独的正数，最多取 3。正确方法允许中间夹着 −1，能拿到 3 − 1 + 2 = 4。',
          '如果允许什么也不选，旧例的答案仍是 4，全负数列却会错答 0。题目明说非空，只选 −2 才是最好的。',
          '旧例最优段刚好在最后结束，直接输出结尾和也能过。新例中第 2 到 4 项得 6，接上最后的 −5 只剩 1。',
        ][k]
      }</p>`;
    $('lab').elements.array.value = ['5 −2 4 −9 6', '−5 −1 −9', '4 3 −8'][k];
    $('checkResult').replaceChildren();
  };
  rule.onchange();
  $('lab').onsubmit = (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    try {
      const t = addExample(db, { k: +rule.value, a: parseArray(f.elements.array.value) });
      save();
      $('checkResult').innerHTML =
        result(t) +
        `<div class="sharebar">${button('replayExample', '推演这组数', 'diagram', 'link', db.examples.length - 1)}${button('shareExample', '分享例子', 'right', 'link', db.examples.length - 1)}</div>`;
    } catch (err) {
      $('checkResult').textContent = err.message;
    }
  };
}
function result(t) {
  const z = t.now;
  const message =
    t.status === 'weak'
      ? '两种做法在这组数上碰巧一样。它能当热身，但没有检验这个误解。'
      : t.status === 'covered'
        ? '反例有效，不过这类误解在你的评审练习中已有反例，不重复计分。'
        : '有效反例，已收进本机练习集。';
  return `<div class="notice ${z.diff ? 'good' : 'warn'}">${ic(z.diff ? 'check' : 'info')}<div><b>${message} ${t.points ? '+3 分' : '不加减分'}</b><p>${rules[t.k].name}得到 ${fmt(z.wrong)}；正确选择是${range(z.l, z.r)}，和为 ${fmt(z.correct)}。${rules[t.k].why}</p></div></div>`;
}
function original() {
  const old = lesson.old;
  modal(
    '旧稿 · 样例推演',
    `<small>Scriba 早期版本 · 四数热身</small><blockquote>${esc(old.q)}</blockquote>${old.frames.map(([v, t], i) => `<p><b>第 ${i + 1} 步</b>　${esc(t)}</p>`).join('')}<div class="divider"></div><p>解题提示：${esc(old.tip)}</p><p>${esc(lesson.footer)}</p><div class="actions">${button('close', '返回评审', '', 'btn primary')}</div>`,
  );
}
function see(i) {
  if (i === 2) {
    derive();
    return;
  }
  openScene(0, 3, i === 1);
  if (!i) $('scale').open = true;
}
function log() {
  const earned = db.examples.reduce((x, y) => x + y.points, 0);
  $('other').innerHTML =
    topbar('本机记录', '这里的练习分不参与排名；草稿保存在当前浏览器，提交到 GitHub 后维护者才能看到。') +
    '<section class="paper loglink">想看公开评审、贡献分和版本变动？' +
    button('board', '查看共建榜', 'medal', 'link') +
    '</section>' +
    `<div class="totals">${[
      ['我的演示分', earned],
      ['已覆盖的误解', `${earned / 3} / 3`],
      ['本机反馈', db.notes.length],
    ]
      .map(([s, n]) => `<div class="paper account"><strong>${s}</strong><small></small><b>${n}</b></div>`)
      .join('')}</div>
 <section class="paper logbox"><div class="row"><h2>${ic('flag')}学习反馈</h2>${button('learn', '去精讲提意见', 'right', 'link')}</div>
 ${
   db.notes.length
     ? db.notes
         .map(
           (t, i) =>
             `<div class="noterow"><div class="row"><b>${categories[t.kind]}</b>${badge('manual', '本机草稿')}</div><small>P1115 · ${formatArr(t.a)} · 第 ${t.step + 1} 步</small><p>${esc(t.text)}</p><div class="sharebar">${button('replayNote', '回到这一步', 'left', 'link', i)}${button('shareNote', '分享反馈', 'right', 'link', i)}</div></div>`,
         )
         .reverse()
         .join('')
     : '<p>还没有反馈。点击精讲中的「这一步没看懂」，可记录具体卡点。</p>'
 }</section>
 <section class="paper logbox"><div class="row"><h2>${ic('layers')}补充的反例</h2>${button('audit', '去评审', 'right', 'link')}</div>
 ${
   db.examples.length
     ? db.examples
         .map(
           (t, i) =>
             `<div class="noterow"><b>${rules[t.k].name}</b><p>${formatArr(t.a)}</p>${result(t)}<div class="sharebar">${button('replayExample', '回放', 'diagram', 'link', i)}${button('shareExample', '分享例子', 'right', 'link', i)}</div></div>`,
         )
         .reverse()
         .join('')
     : '<p>还没有补充样例。到「教学评审」试试哪组数能让错误方法露出破绽。</p>'
 }</section>
 <p class="fine">练习分与反馈保存在当前浏览器，不会自动上传。前往 GitHub 后，点击提交才会公开发布。</p>`;
}
function help() {
  modal(
    '使用说明',
    `<div class="helptext"><p>本页针对 P1115 重新设计。顶部是按洛谷题意改写的任务与原题样例；「四数热身」保留旧稿的小例子。初次打开定位到最容易误解的第 4 步。用左右键切换、空格播放，或点「从头演示」。</p>
 <h3>哪些内容由 AI 完成？</h3><p>精讲由 AI 辅助编写，DeepSeek Flash 事先审阅旧稿并参与制作练习。评审意见经过编辑和数学核对。本机草稿不会提交给 AI。使用网页链接公开发帖后，GitHub Actions 会在独立运行器上用 Qwen3 4B 初审，建议来自预写的教学提示。共建榜按需读取公开 GitHub 数据。</p>
 <h3>怎样判断反例有效？</h3><p>针对选定的误解，分别用错误策略、动态规划和非空段枚举计算。两种正确算法一致且与错误方法不同，才算这组数能说明问题。能区分一个误解并不代表覆盖整道题。</p>
 <h3>如何记分？</h3><p>本机练习中，同一种误解只给首次有效反例加 3 分，不计入共建榜。公开提交的学习卡点、有效反例、教学补丁经维护者收录后，分别记 2、3、5 分。对初审有异议，请在原帖留言申请复核。</p></div><div class="actions">${button('close', '知道了', '', 'btn primary')}${button('reset', '重置本机练习', 'reset')}</div>`,
  );
}
function reset() {
  modal('重置本机练习？', '<p>仅清除本页自测、反馈、反例与演示分。不改动题库。</p>', '确认重置', () => {
    db = restore();
    save();
    quiz = 0;
    scenes.length = 5;
    dialog.close();
    openScene(0);
    navigate('learn');
  });
}
const handlers = {
  learn: () => navigate('learn'),
  quiz: () => navigate('quiz'),
  audit: () => navigate('audit'),
  log: () => navigate('log'),
  case: (j) => openScene(j),
  jump: move,
  next: () => move(step + 1),
  prev: () => move(step - 1),
  restart: () => play(true),
  play: () => play(),
  rate: () => {
    speed = { 1: 1.5, 1.5: 2, 2: 0.5, 0.5: 1 }[speed];
    act('rate').textContent = speed + '×';
    if (interval) {
      stop();
      play();
    }
  },
  board: () => {
    dialog.close();
    openBoard();
  },
  switchBoard: (i) => openBoard(communityTabs[i][0]),
  refresh: () => loadPublic(),
  fourth: () => openScene(0, 3, true),
  join,
  toFeedback: () => {
    dialog.close();
    feedback();
  },
  toAudit: () => {
    dialog.close();
    navigate('audit');
  },
  shareNote,
  shareExample,
  copyDraft,
  custom,
  derive,
  fullcode,
  copy,
  feedback,
  original,
  see,
  help,
  reset,
  close: () => dialog.close(),
  qpick: (j) => {
    quiz = j;
    showQuiz();
  },
  answer: (n) => {
    db.answers[quiz] = n;
    save();
    showQuiz();
  },
  qdemo: () => openArray(lesson.quizzes[quiz].values),
  again: () => {
    quiz = 0;
    db.answers = [null, null];
    save();
    showQuiz();
  },
  replayExample: (j) => openArray(db.examples[j].a),
  replayNote: (j) => {
    const t = db.notes[j];
    openArray(t.a);
    move(t.step);
  },
};
$('argument').innerHTML = argumentsHTML;
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (b && !b.disabled) handlers[b.dataset.act](Number(b.dataset.no));
});
$('scrub').oninput = (e) => move(+e.target.value - 1);
document.addEventListener('keydown', (e) => {
  if (
    dialog.open ||
    view !== 'learn' ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.target.closest('input,select,textarea,summary')
  )
    return;
  if (e.key === ' ' && e.target.closest('button')) return;
  const a = { ArrowLeft: 'prev', ArrowRight: 'next', ' ': 'play' }[e.key];
  if (a && !act(a).disabled) {
    e.preventDefault();
    handlers[a]();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});
navigate('learn');
restoreLink();
