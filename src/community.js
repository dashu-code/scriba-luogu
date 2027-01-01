// A draft belongs to the subject the author picked, not to the last page they visited.
const repo = 'https://github.com/dashu-code/scriba-luogu';
const site = 'https://dashu-code.github.io/scriba-luogu/';
function replayLink(a, i) {
  return `${site}#a=${a.join(',')}&step=${i + 1}`;
}
function join() {
  modal(
    '参与共建',
    `<div class="helptext"><p>哪道题没讲清楚？想看哪道新题？也可以直接提网站建议。</p>
 <h3>针对具体一步</h3><p>在推演页点「这一步没看懂」，可以附上当前题号和回放。换题或取消勾选后，原来的回放不会发送。</p>
 <h3>其他问题或建议</h3><p>点「写反馈」，填你想说的题号，不限于题库里的题。不针对具体题目就留空。</p>
 <h3>怎么让维护者看到？</h3><p>保存后可复制给朋友，也可以登录 GitHub 确认公开提交。<button type="button" data-act="board" class="link">看公开记录 →</button></p></div>
 <div class="actions">${button('toFeedback', '写反馈', 'pen', 'btn primary')}<a class="btn outline" href="${repo}/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener noreferrer">贡献指南 ↗</a></div>`,
  );
}
const subjectName = (pid) =>
  pid ? [pid, byPid.get(pid)?.name].filter(Boolean).join(' ') : '网站与通用建议';
function noteLink(t) {
  return t.a ? replayLink(t.a, t.step) : site + readerHash(+t.pid.slice(1), t.step, t.example);
}
function shareNote(i) {
  const t = db.notes[i],
    title = subjectName(t.pid),
    suffix = t.step == null ? '' : ` · 第 ${t.step + 1} 步`;
  const prefix = t.pid === 'P1115' ? '[P1115]' : t.pid ? '[题库反馈]' : '[网站反馈]';
  const lines = [(t.pid ? '题目：' : '反馈对象：') + title];
  if (t.kind != null) lines.push(`类型：${categories[t.kind]}`);
  if (t.example) lines.push(`棋盘输入：${packages[1002].cases.find((c) => c.key === t.example).input}`);
  if (t.a) lines.push(`数列：${formatArr(t.a)}`);
  if (t.step != null) lines.push(`第 ${t.step + 1} 步：${noteLink(t)}`);
  const summary = t.text.replace(/\s+/g, ' ').slice(0, 44);
  lines.push('', t.pid ? '我的疑问：' : '我的建议：', '', ...t.text.split(/\r?\n/).map((s) => '    ' + s));
  previewDraft(
    `${prefix}${t.pid && t.pid !== 'P1115' ? ' ' + t.pid : ''}${suffix} · ${summary}`,
    lines.join('\n'),
    t.pid === 'P1115',
  );
}
// Previous users can still replay and share examples that they personally saved.
function shareExample(i) {
  const t = db.examples[i];
  previewDraft(
    `[P1115] 样例建议 · ${rules[t.k].name}`,
    `题目：P1115 最大子段和\n希望检验的误解：${rules[t.k].name}\n数列：${formatArr(t.a)}\n错误方法得到 ${fmt(t.now.wrong)}，正确最大和为 ${fmt(t.now.correct)}（${range(t.now.l, t.now.r)}）。\n回放：${replayLink(t.a, t.a.length - 1)}`,
    true,
  );
}
function previewDraft(title, body, auto) {
  const issue = new URL(repo + '/issues/new');
  issue.searchParams.set('title', title);
  issue.searchParams.set('body', body);
  modal(
    '预览反馈',
    `<p>草稿只保存在当前浏览器。你可以复制给朋友，或者到 GitHub 确认提交。</p>
 <label class="field draftTitle">${esc(title)}<textarea rows="7" id="draft" readonly>${esc(body)}</textarea></label>
 <div class="notice warn">${ic('info')}<span>前往 GitHub 会带上以上内容，确认提交后所有人都能看到。${auto ? '这条反馈会先由 AI 初审，再由维护者确认。' : '这条反馈由维护者查看，不会交给 AI 初审。'}</span></div>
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
