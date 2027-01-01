function feedback(fromStep = false) {
  const current =
    fromStep && view === 'learn'
      ? { pid: 'P1115', step, a: [...data()] }
      : fromStep && view === 'reader'
        ? { pid: 'P' + reader.row.id, step: reader.i, example: reader.example }
        : null;
  const initial = current?.pid || '';
  modal(
    '写反馈',
    `<label class="field subjectField"><span>题号 <small>选填</small></span><input id="feedbackPid" name="pid" value="${initial}" placeholder="题号或洛谷原题链接" maxlength="128" autocomplete="off" spellcheck="false"></label>
 <p id="subjectHelp" aria-live="polite"></p>
 ${current ? `<label id="attachStep" class="attachStep"><input name="attach" type="checkbox" checked>附上第 ${current.step + 1} 步回放${current.a ? ` · ${esc(scenes[scene].title)}` : ''}</label>` : ''}
 <label class="field">问题或建议<textarea name="text" required maxlength="500" rows="5"></textarea></label>
 <p>先保存到本机，预览后再决定是否公开。请勿填写个人隐私。</p>`,
    '保存并预览',
    (f) => {
      const pid = normalizePid(f.get('pid'));
      const attached = current && current.pid === pid && f.has('attach');
      addNote(db, { ...(attached ? current : {}), pid, text: f.get('text') });
      save();
      dialog.close();
      navigate('log');
      shareNote(db.notes.length - 1);
    },
  );
  const field = $('feedbackPid');
  function update() {
    let pid;
    try {
      pid = normalizePid(field.value);
    } catch {
      pid = null;
    }
    $('subjectHelp').textContent =
      pid === null
        ? '请填写题号或洛谷原题链接。'
        : !pid
          ? '不针对某道题就留空，网站建议也可以直接写。'
          : byPid.has(pid)
            ? subjectName(pid)
            : pid + ' · 尚未收录，也可以提问或推荐。';
    if (current) {
      $('attachStep').hidden = pid !== initial;
      $('form').elements.attach.disabled = pid !== initial;
      if (pid !== initial) $('form').elements.attach.checked = false;
    }
  }
  field.oninput = update;
  update();
  if (current) $('form').elements.text.focus();
  else field.focus();
}
function log() {
  const notes = db.notes
    .map(
      (
        t,
        i,
      ) => `<div class="noterow"><div class="row"><b>${esc(subjectName(t.pid))}</b>${badge('manual', '本机草稿')}</div>
 ${t.step != null ? `<small>${t.a ? formatArr(t.a) + ' · ' : ''}${t.example ? esc(packages[1002].cases.find((c) => c.key === t.example).name) + ' · ' : ''}第 ${t.step + 1} 步</small>` : ''}<p>${esc(t.text)}</p>
 <div class="sharebar">${t.step != null ? button('replayNote', '回到这一步', 'left', 'link', i) : ''}${button('shareNote', '预览与分享', 'right', 'link', i)}</div></div>`,
    )
    .reverse()
    .join('');
  const archive = db.examples.length
    ? `<details class="paper logbox"><summary>以前保存的练习（${db.examples.length}）</summary>${db.examples
        .map(
          (t, i) =>
            `<div class="noterow"><b>P1115 · ${formatArr(t.a)}</b><p>最大和 ${fmt(t.now.correct)}，取${range(t.now.l, t.now.r)}。</p><div class="sharebar">${button('replayExample', '回放', 'diagram', 'link', i)}${button('shareExample', '预览与分享', 'right', 'link', i)}</div></div>`,
        )
        .reverse()
        .join('')}</details>`
    : '';
  $('other').innerHTML =
    topbar('本机记录', '草稿只保存在当前浏览器，提交到 GitHub 后才会公开。') +
    `<section class="paper logbox"><div class="row"><h2>${ic('flag')}反馈草稿 · ${db.notes.length}</h2>${button('toFeedback', '写反馈', 'pen', 'link')}</div>${notes || '<p>还没有草稿。</p>'}</section>${archive}
 <section class="paper loglink">查看公开反馈、贡献榜和版本记录${button('board', '查看共建榜', 'medal', 'link')}</section>`;
}
function help() {
  modal(
    '使用说明',
    `<div class="helptext">
 <p>在题库按题号、题名、算法搜索，也可以按难度颜色或演示形式筛选。方向键切换步骤，空格播放或暂停。</p>
 <h3>怎样对照动画和代码？</h3><p>目录只展示有教学动画的课堂。点关键步骤或亮色行号，图和代码会一起切换。过河卒可以直接点棋盘。展开输入输出看具体数据；打开完整代码可以复制 C++17 程序。P1115 还可以自定义数列。</p>
 <h3>怎样反馈？</h3><p>点「提反馈」可填写任意题号，留空即为通用反馈。仅从「这一步没看懂」进入时默认附带回放，可取消。只保存不会发给网站或模型。</p>
 <h3>谁来评审？</h3><p>普通反馈由维护者查看。只有按本站格式公开新建的 P1115 反馈会触发 AI 初审。GitHub Actions 在运行器上使用通义千问 Qwen3 4B 分类并匹配预写提示，程序另行核算数列。不同意初审可在原帖留言申请复核。最终收录和记分由维护者确认。</p></div><div class="actions">${button('close', '知道了', '', 'btn primary')}${button('reset', '重置本机记录', 'reset')}</div>`,
  );
}
function reset() {
  modal(
    '重置本机记录？',
    '<p>将清除本机草稿、自测和此前保存的练习，已经公开的反馈不受影响。</p>',
    '确认重置',
    () => {
      db = restore();
      save();
      quiz = 0;
      scenes.length = 5;
      scene = 0;
      step = 3;
      currentLesson = null;
      reader = null;
      dialog.close();
      navigate('catalog');
    },
  );
}
const handlers = {
  catalog: () => navigate('catalog'),
  level: (i) => {
    filter.l = i === filter.l ? 0 : i;
    applyFilters();
  },
  kind: (i) => {
    filter.k = kindNames[i - 1] === filter.k ? '' : kindNames[i - 1] || '';
    applyFilters();
  },
  top: () => window.scrollTo(0, 0),
  clearFilter: () => {
    filter = { q: '', l: 0, t: '', k: '' };
    renderCatalog();
    $('lookup').focus();
  },
  zoomDiagram: () => {
    const expanded = $('bookSVG').dataset.zoom === 'fit';
    $('bookSVG').dataset.zoom = expanded ? 'full' : 'fit';
    act('zoomDiagram').setAttribute('aria-pressed', String(expanded));
    act('zoomDiagram').textContent = expanded ? '还原图解' : '放大图解';
  },
  program: showProgram,
  riverRoutes: showRoutes,
  pickBook: (i) => {
    reader.pick = i;
    bookQuiz(i);
  },
  retryBook: () => {
    reader.pick = null;
    bookQuiz(null);
  },
  seeLine: () => {
    pauseReader();
    $('bookCode').scrollIntoView({ block: 'center' });
  },
  bookPrev: () => jumpReader(reader.i - 1),
  bookNext: () => jumpReader(reader.i + 1),
  bookPlay: () => playReader(),
  bookJump: jumpReader,
  bookRestart: () => playReader(true),
  bookRate: () => {
    speed = { 1: 1.5, 1.5: 2, 2: 0.5, 0.5: 1 }[speed];
    act('bookRate').textContent = speed + '×';
    if (readerTimer) {
      pauseReader();
      playReader();
    }
  },
  learn: resumeLesson,
  quiz: () => navigate('quiz'),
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
    feedback(false);
  },
  feedback: () => feedback(true),
  shareNote,
  shareExample,
  copyDraft,
  custom,
  derive,
  fullcode,
  copy,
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
    if (t.a) {
      openArray(t.a);
      move(t.step);
    } else if (t.step != null) openLesson(+t.pid.slice(1), t.step, t.example);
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
    !['reader', 'learn'].includes(view) ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.target.closest('input,select,textarea,summary')
  )
    return;
  if (e.key === ' ' && e.target.closest('button')) return;
  const a = (
    view === 'reader'
      ? { ArrowLeft: 'bookPrev', ArrowRight: 'bookNext', ' ': 'bookPlay' }
      : { ArrowLeft: 'prev', ArrowRight: 'next', ' ': 'play' }
  )[e.key];
  if (a && !act(a).disabled) {
    e.preventDefault();
    handlers[a]();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});
loadSaved();
loadHash();
