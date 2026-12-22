// Drafts stay on the device. The issue page is only opened by its author.
const repo = 'https://github.com/dashu-code/scriba-luogu';
const site = 'https://dashu-code.github.io/scriba-luogu/';
function replayLink(a, i) {
  return `${site}#a=${a.join(',')}&step=${i + 1}`;
}
function restoreLink() {
  if (location.hash === '#community') {
    openBoard();
    return;
  }
  if (!location.hash.startsWith('#a=')) return;
  const params = new URLSearchParams(location.hash.slice(1));
  try {
    const a = parseArray(params.get('a')),
      n = Number(params.get('step'));
    if (!Number.isInteger(n) || n < 1 || n > a.length) throw Error('Invalid step');
    openArray(a);
    move(n - 1);
  } catch {
    openScene(0);
    toast('回放参数无效，已打开原题样例。');
  }
}
window.addEventListener('hashchange', restoreLink);
function join() {
  modal(
    '一起改进这道题',
    `<div class="helptext">
 <p>不必会编程。先做一道自测，再告诉我们：哪一步让你停下来想了很久？</p>
 <h3>说说没看懂的地方</h3><p>在推演页点击「这一步没看懂」。我们会带上数列、步骤和回放链接。可以复制给朋友，或到 GitHub 公开提问。</p>
 <h3>贡献一个更好的例子</h3><p>在「教学评审」选一个误解，输入一组数验证。点击「分享例子」就能带上对照结果，不用自己整理。</p>
 <h3>公开反馈会怎样处理？</h3><p>用 GitHub 账号发帖后，Qwen3 会做教学初审。改进被正式收录后再记公开分。<button type="button" class="link" data-act="board">查看共建榜 →</button></p><h3>想直接改讲解或代码？</h3><p><a target="_blank" rel="noopener noreferrer" href="${repo}/blob/main/CONTRIBUTING.md">阅读贡献指南 ↗</a>　<a target="_blank" rel="noopener noreferrer" href="${repo}/issues">查看公开反馈 ↗</a></p></div>
 <div class="actions">${button('toFeedback', '提学习反馈', 'pen', 'btn primary')}${button('toAudit', '试着补个例子', 'layers')}</div>`,
  );
}
function shareNote(i) {
  const t = db.notes[i];
  const note = t.text
    .split(/\r?\n/)
    .map((x) => `    ${x}`)
    .join('\n');
  previewDraft(
    `[P1115] ${categories[t.kind]} · 第 ${t.step + 1} 步`,
    `题目：P1115 最大子段和\n类型：${categories[t.kind]}\n数列：${formatArr(t.a)}\n第 ${t.step + 1} 步：${replayLink(t.a, t.step)}\n\n我的疑问：\n\n${note}`,
  );
}
function shareExample(i) {
  const t = db.examples[i];
  previewDraft(
    `[P1115] 样例建议 · ${rules[t.k].name}`,
    `题目：P1115 最大子段和\n希望检验的误解：${rules[t.k].name}\n数列：${formatArr(t.a)}\n错误方法得到 ${fmt(t.now.wrong)}，正确最大和为 ${fmt(t.now.correct)}（${range(t.now.l, t.now.r)}）。\n${t.now.diff ? '这组数能区分两种方法。' : '这组数不能区分两种方法，只适合热身。'}\n回放：${replayLink(t.a, t.a.length - 1)}`,
  );
}
function previewDraft(title, body) {
  const issue = new URL(repo + '/issues/new');
  issue.searchParams.set('title', title);
  issue.searchParams.set('body', body);
  modal(
    '分享给维护者',
    `<p>这份草稿只在你的浏览器里。<strong>没有 GitHub 账号</strong>也可以复制，发给邀请你的朋友。</p>
 <label class="field">${esc(title)}<textarea rows="8" id="draft" readonly>${esc(body)}</textarea></label>
 <div class="notice warn">${ic('info')}<span>检查是否含个人信息。前往 GitHub 会把这份内容带到新建页面，并可能留在浏览历史中。登录并确认提交后内容公开，GitHub Actions 会在运行器上执行 AI 初审。</span></div>
 <div class="actions">${button('copyDraft', '复制给朋友', 'book', 'btn primary')}<a class="btn outline" id="githubDraft" target="_blank" rel="noopener noreferrer" href="${esc(issue.href)}">去 GitHub 提交 ↗</a></div>`,
  );
}
async function copyDraft() {
  const field = $('draft');
  try {
    await navigator.clipboard.writeText(field.value);
    if (dialog.open && $('draft') === field) act('copyDraft').textContent = '已复制';
  } catch {
    if (!field.isConnected) return;
    field.focus();
    field.select();
    $('error').textContent = '已选中，请长按复制或按 Ctrl+C。';
  }
}
