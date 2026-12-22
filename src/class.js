const key = 'scriba.teaching.p1115.2';
let db = restore(),
  memoryOnly = false,
  scene = 0,
  step = 3,
  view = 'learn',
  interval = 0,
  speed = 1,
  quiz = 0;
try {
  db = restore(JSON.parse(localStorage.getItem(key) || '{}'));
} catch {
  memoryOnly = true;
  $('local').textContent = '临时模式，不保存';
}
function save() {
  if (memoryOnly) return;
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    memoryOnly = true;
    $('local').textContent = '临时模式，不保存';
    toast('浏览器未允许保存，本次仍可使用。');
  }
}
const data = () => scenes[scene].values;
const maxStep = () => data().length - 1;
function navigate(route) {
  stop();
  if (view === 'board' && route !== 'board' && location.hash === '#community') {
    const url = new URL(location.href);
    url.hash = route === 'learn' ? new URL(replayLink(data(), step)).hash : '';
    history.replaceState(null, '', url);
  }
  view = route;
  $('learn').hidden = route !== 'learn';
  $('other').hidden = route === 'learn';
  for (const b of document.querySelectorAll('nav button'))
    b.setAttribute('aria-current', b.dataset.act === view ? 'page' : 'false');
  if (route === 'learn') render();
  else if (route === 'quiz') showQuiz();
  else if (route === 'audit') audit();
  else if (route === 'board') showBoard();
  else log();
  window.scrollTo(0, 0);
}
function openScene(j, pos = scenes[j].start, focus = false) {
  stop();
  scene = j;
  step = pos;
  if (view !== 'learn') navigate('learn');
  else render();
  if (focus) $('picks').scrollIntoView({ block: 'start' });
}
function play(fromStart = false) {
  if (interval && !fromStart) {
    stop();
    return;
  }
  stop();
  if (fromStart || step === maxStep()) {
    step = 0;
    render();
  }
  if (!maxStep()) return;
  interval = setInterval(() => {
    if (step < maxStep()) step++;
    render();
    if (step === maxStep()) stop();
  }, 4200 / speed);
  playIcon();
}
function move(i) {
  stop();
  step = Math.max(0, Math.min(maxStep(), i));
  render();
}
function openArray(a) {
  const existing = scenes.slice(0, 5).findIndex((c) => String(c.values) === String(a));
  if (existing >= 0) {
    openScene(existing, 0, true);
    return;
  }
  scenes[5] = { title: '自选数列', values: a, start: 0 };
  openScene(5, 0, true);
}
const arrayField = (value = '4 −2 5 −10 2') =>
  `<label class="field">输入数列<input name="array" maxlength="60" required autocomplete="off" value="${esc(value)}"></label><small>动画最多 8 项，每项 −99 到 99。只填数列，不填 n。这是演示限制，不是题目限制。</small>`;
function custom() {
  modal('换一组数据推演', arrayField(), '开始推演', (f) => {
    const a = parseArray(f.get('array'));
    dialog.close();
    openArray(a);
  });
}
function render() {
  const a = data(),
    n = a.length,
    i = step,
    dp = trace(a),
    d = dp[i],
    last = i === n - 1;
  const prev = dp[i - 1];
  if ($('picks').dataset.num !== String(scenes.length)) {
    $('picks').innerHTML = scenes.map((c, k) => button('case', c.title, '', 'pick', k)).join('');
    $('picks').dataset.num = scenes.length;
  }
  for (const b of $('picks').children) b.setAttribute('aria-pressed', Number(b.dataset.no) === scene);
  $('scene').textContent = `${scenes[scene].title} · 第 ${i + 1} 步`;
  const stripe = (l, r, name, count, cls) =>
    `<div class="band ${cls}" style="grid-column:${l + 1}/${r + 2}"><span>${name} ${fmt(count)}</span></div>`;
  $('stage').innerHTML = `<div class="track ${n > 5 ? 'dense' : ''}" style="--n:${n}">
 ${a.map((x, k) => `<button class="cell ${k === i ? 'current' : k >= d.left && k < i ? 'used' : ''}" data-act="jump" data-no="${k}" aria-label="第 ${k + 1} 项，数值 ${fmt(x)}" ${k === i ? 'aria-current="step"' : ''}><small>${k + 1}</small><b>${fmt(x)}</b></button>`).join('')}
 ${stripe(d.left, i, '结尾和', d.end, 'end')}${stripe(d.l, d.r, '最优和', d.best, 'best')}</div>
 <div class="legends"><span><i></i>以当前项结尾 <b>${fmt(d.end)}</b></span><span><i></i>目前最大 <b>${fmt(d.best)}</b></span></div>`;
  $('scrub').max = n;
  $('scrub').value = i + 1;
  $('scrub').style.setProperty('--fill', `${n === 1 ? 100 : (i * 100) / (n - 1)}%`);
  $('pos').innerHTML = `<b>${i + 1}</b> / ${n}`;
  act('prev').disabled = i === 0;
  act('next').disabled = last;
  act('restart').disabled = act('play').disabled = $('scrub').disabled = n === 1;
  const [head, why] = explainStep(a, i, dp);
  const line = (label, value, on) =>
    `<div class="comparison ${on ? 'kept' : ''}"><span>${label}</span><b>${value}</b>${on ? ic('check') : ''}</div>`;
  $('why').innerHTML =
    `<div class="subrow"><b>${last ? '最后一步' : `第 ${i + 1} 项 · 读入 ${fmt(d.x)}`}</b><span>${i === 0 ? '初始化' : d.rel > 0 ? '接上前段' : d.rel < 0 ? '重新开始' : '两者相等'}</span></div>
 <h2>${head}</h2><p>${why}</p><div class="calc">${i === 0 ? line('只能从第一项开始', fmt(d.x), true) : line('接上前一段', `${fmt(d.prev)} + ${op(d.x)} = ${fmt(d.extend)}`, d.rel >= 0) + line('只取当前项', fmt(d.x), d.rel <= 0)}</div>
 <div class="finalsum">${last ? '最终答案' : '目前最优'}：<b>${fmt(d.best)}</b> <span>取${range(d.l, d.r)}</span></div>`;
  const lines = lesson.cpp.trimEnd().split('\n');
  const rows = [9, 10, 11, 12, 13, 14, 15];
  $('code').innerHTML = rows
    .map((k) => {
      const active = (!i && k === 9) || (i > 0 && (k === 12 || k === 13)) || (last && k === 15);
      const value = active
        ? { 9: `${fmt(d.x)}`, 12: `${fmt(d.end)}`, 13: `${fmt(d.best)}`, 15: `${fmt(d.best)}` }[k]
        : '';
      const str = esc(lines[k].slice(4))
        .replace(/\b(long long|for|int)\b/g, '<i>$1</i>')
        .replace(/max/g, '<b>max</b>');
      return `<div class="line ${active ? 'lit' : ''}"><span>${k + 1}</span><code>${str}</code><em>${value !== '' ? '→ ' + value : ''}</em></div>`;
    })
    .join('');
  $('hint').innerHTML =
    `${ic('bulb')}<span>${!i ? '已读入第一项，让 cur 和 best 都等于它。' : `cur = ${fmt(d.end)}。拿它和旧纪录 ${fmt(prev.best)} 比，${d.end > prev.best ? '刷新为 ' + fmt(d.best) : '仍保留 ' + fmt(d.best)}。`}${last ? ' 最后输出 best。' : ''}</span>`;
  let which = a.every((x) => x < 0) ? 1 : scene === 4 ? 2 : 0;
  const r = contrast(a, which);
  $('pitfall').innerHTML =
    `<div class="row"><h3>换个做法会怎样？</h3>${button('audit', '看评审 →', '', 'link')}</div><p>如果${rules[which].name}，${r.diff ? '这组数会算错。' : '这组数恰好也能过，不能据此认定方法正确。'}</p>
 <div class="versus"><div><small>错误方法</small><b>${fmt(r.wrong)}</b></div><span>${r.diff ? '≠' : '='}</span><div><small>正确答案</small><b>${fmt(r.correct)}</b></div></div>`;
}
function derive() {
  modal(
    '为什么只有接上和重开？',
    argumentsHTML +
      `<p>例如原题第 4 项是 −1。第 3 项结尾的三个候选和是 1、−1、3。每个都减 1 后，顺序没变。只要用最大的 3 去接，再与单取 −1 比就够了。</p><div class="actions">${button('close', '回到推演', '', 'btn primary')}</div>`,
  );
}
function fullcode() {
  modal(
    '完整代码 · C++',
    `<p>按题目格式输入，先读 n，再逐个读数。高亮部分与动画当前步骤对应。</p><pre class="source">${lesson.cpp
      .trimEnd()
      .split('\n')
      .map(
        (line, k) =>
          `<span class="${(!step && k === 9) || (step && (k === 12 || k === 13)) || (step === maxStep() && k === 15) ? 'lit' : ''}">${esc(line) || ' '}</span>`,
      )
      .join(
        '',
      )}</pre><p>时间 O(n)，额外空间 O(1)。这里用 long long 保存和。</p><div class="actions">${button('copy', '复制代码', 'code', 'btn primary')}${button('close', '返回')}</div>`,
  );
}
async function copy() {
  try {
    await navigator.clipboard.writeText(lesson.cpp);
    act('copy').textContent = '已复制';
  } catch {
    const sel = window.getSelection(),
      r = document.createRange();
    r.selectNodeContents(document.querySelector('.source'));
    sel.removeAllRanges();
    sel.addRange(r);
    $('error').textContent = '请选中代码后按 Ctrl+C 复制。';
  }
}
const topbar = (title, subtitle) =>
  `<div class="intro"><div><h1>${title}</h1><p>${subtitle}</p></div>${button('learn', '回到精讲', 'left')}</div>`;
function showQuiz() {
  const q = lesson.quizzes[quiz],
    chosen = q.options.find((x) => x.value === db.answers[quiz]),
    ok = chosen?.value === q.correct;
  $('other').innerHTML =
    topbar('换数自测', '先自己选一段，再看看你的方法能不能用在另一组数上。') +
    `<div class="paper quizbox"><div class="seg">${lesson.quizzes.map((x, j) => `<button class="pick" aria-pressed="${quiz === j}" data-act="qpick" data-no="${j}">第 ${j + 1} 题${db.answers[j] === x.correct ? ' ✓' : ''}</button>`).join('')}</div>
 <h2>${q.prompt}</h2><div class="qvalues">${q.values.map((x) => `<b>${fmt(x)}</b>`).join('')}</div>
 <div class="answers">${q.options.map((o) => button('answer', fmt(o.value), '', `btn outline ${chosen === o ? (ok ? 'correct' : 'miss') : ''}`, o.value)).join('')}</div>
 ${chosen ? `<div class="notice ${ok ? 'good' : 'warn'}">${ic(ok ? 'check' : 'bulb')}<span>${esc(chosen.feedback)}</span></div><div class="actions">${button('qdemo', '逐步推演这组数', 'diagram')}${quiz === 0 ? button('qpick', '下一题', 'right', 'btn primary', 1) : button('again', '再做一次', 'reset', 'btn primary')}</div>` : '<p>选择一个答案，查看对应的思路分析。</p>'}</div>`;
}
