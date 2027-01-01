// The URL distinguishes the directory, a specific problem/step and P1115 custom-array replays.
const byPid = new Map(library.rows.map((r) => ['P' + r.id, r]));
// Keep the complete archive for legacy replays and feedback subjects. Only explicitly
// published lessons with a matching animation and a teaching pack enter search.
const shelf = published.map((id) => {
  const r = byPid.get('P' + id);
  if (!r || (id !== 1115 && (!packages[id] || !diagrams.has(id)))) throw Error('未就绪的课堂 P' + id);
  if (id === 1115) return r;
  const entry = { ...r, kind: '代码联动' };
  byPid.set('P' + id, entry);
  return entry;
});
const kindNames = ['互动精讲', '代码联动'].filter((k) => shelf.some((r) => r.kind === k));
const hasLevel = (l) => shelf.some((r) => r.level === l);
const levelChip = (n) =>
  `<span class="grade" style="--grade:${library.colors[n]}" title="${library.tones[n]}色 · ${library.labels[n]}"><i></i>${library.labels[n]}</span>`;
const normSearch = (s) => s.normalize('NFKC').toUpperCase().replace(/\s+/g, '');
const lookupData = shelf.map((r) => ({
  r,
  text: normSearch([`P${r.id}`, r.name, r.fullName, r.tag, r.topic, r.kind].join(' ')),
}));
let currentLesson = null,
  reader = null,
  readerTimer = 0,
  restoring = false;
let filter = { q: '', l: 0, t: '', k: '' },
  savedScroll = 0;
function lessonLength(pid, example) {
  const r = byPid.get(pid);
  if (!r) return 0;
  if (r.id === 1115) return official.length;
  if (example != null && !packages[r.id]?.cases?.some((c) => c.key === example)) return 0;
  return diagrams.get(r.id)?.build(example).frames.length ?? r.frames?.length ?? r.steps?.length ?? 0;
}
function catalogHash() {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filter)) if (v) p.set(k, v);
  return p.size ? '#find:' + p : '';
}
function setLocation(hash, replace = false) {
  if (restoring || location.hash === hash) return;
  const u = new URL(location.href);
  u.hash = hash;
  try {
    history[replace ? 'replaceState' : 'pushState'](null, '', u);
  } catch {
    /* file: viewers can restrict history updates */
  }
}
const readerHash = (id, i, example) => `#P${id}&step=${i + 1}${example ? '&case=' + example : ''}`;
function studyHash() {
  if (view === 'learn') return `#a=${data().join(',')}&step=${step + 1}`;
  if (view === 'reader') return readerHash(reader.row.id, reader.i, reader.example);
  return '';
}
function syncStudyLink() {
  setLocation(studyHash(), true);
}
const backButton = () =>
  currentLesson
    ? button('learn', `继续 P${currentLesson.id}`, 'left')
    : button('catalog', '返回题库', 'left');
function resumeLesson() {
  if (!currentLesson) return navigate('catalog');
  if (currentLesson.id === 1115) navigate('learn');
  else if (reader?.row === currentLesson) navigate('reader');
  else openLesson(currentLesson.id);
}
function navigate(route) {
  stop();
  if (view === 'catalog' && route !== 'catalog') savedScroll = window.scrollY;
  if (route === 'learn') currentLesson = byPid.get('P1115');
  if (route === 'reader') currentLesson = reader.row;
  const isProblem = route === 'learn' || route === 'reader';
  view = route;
  $('learn').hidden = route !== 'learn';
  $('catalog').hidden = route !== 'catalog';
  $('other').hidden = route === 'learn' || route === 'catalog';
  if ($('other').hidden) $('other').replaceChildren();
  for (const b of document.querySelectorAll('.mast nav button'))
    b.setAttribute(
      'aria-current',
      b.dataset.act === (isProblem || route === 'quiz' ? 'catalog' : route) ? 'page' : 'false',
    );
  const title = { catalog: '洛谷可视化', quiz: 'P1115 · 换数自测', board: '共建榜', log: '本机记录' }[
    route
  ];
  document.title = (title || `P${currentLesson.id} ${currentLesson.name}`) + ' · Scriba';
  const target =
    { catalog: catalogHash(), quiz: '#quiz', board: '#community', log: '#log' }[route] ?? studyHash();
  setLocation(target);
  if (route === 'catalog') renderCatalog();
  else if (route === 'learn') render();
  else if (route === 'quiz') showQuiz();
  else if (route === 'reader') renderReader();
  else if (route === 'board') showBoard();
  else log();
  window.scrollTo({ top: route === 'catalog' ? savedScroll : 0, behavior: 'instant' });
}
function loadHash() {
  const hash = location.hash;
  if (dialog.open) dialog.close();
  restoring = true;
  try {
    if (hash === '#community') {
      openBoard();
      return;
    }
    if (hash === '#log') {
      navigate('log');
      return;
    }
    if (hash === '#quiz') {
      currentLesson = byPid.get('P1115');
      navigate('quiz');
      return;
    }
    if (hash.startsWith('#a=')) {
      const params = new URLSearchParams(hash.slice(1));
      try {
        const a = parseArray(params.get('a')),
          n = Number(params.get('step'));
        if (!Number.isInteger(n) || n < 1 || n > a.length) throw Error();
        openArray(a);
        move(n - 1);
      } catch {
        openScene(0);
        toast('回放参数无效，已打开原题样例。');
      }
      return;
    }
    const m = /^#P(\d+)(?:&step=(\d+))?(?:&case=([a-z]+))?$/i.exec(hash);
    if (m && byPid.has('P' + m[1])) {
      const pid = 'P' + m[1],
        start = m[2] === undefined ? undefined : Number(m[2]) - 1;
      if (!published.includes(+m[1]) && start === undefined) {
        navigate('catalog');
        toast('这道题正在打磨，暂未开放学习。');
        return;
      }
      const length = lessonLength(pid, m[3]);
      if (!length || (start !== undefined && (start < 0 || start >= length))) {
        openLesson(+m[1]);
        toast('回放步骤无效，已回到这道题。');
      } else openLesson(+m[1], start, m[3]);
      return;
    }
    const f = new URLSearchParams(hash.startsWith('#find:') ? hash.slice(6) : '');
    const l = Number(f.get('l'));
    const next = {
      q: (f.get('q') || '').slice(0, 80),
      l: Number.isInteger(l) && hasLevel(l) ? l : 0,
      t: shelf.some((r) => r.topic === f.get('t')) ? f.get('t') : '',
      k: kindNames.includes(f.get('k')) ? f.get('k') : '',
    };
    if (JSON.stringify(filter) !== JSON.stringify(next)) savedScroll = 0;
    filter = next;
    navigate('catalog');
    if (hash && !hash.startsWith('#find:') && hash !== '#catalog') toast('未找到这个页面，已返回题库。');
  } finally {
    restoring = false;
  }
}
function renderCatalog() {
  if (!$('lookup')) {
    const n = shelf.length;
    const topics = [...new Set(shelf.map((r) => r.topic))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
    $('catalog').innerHTML = `<div class="libHead"><div><h1>洛谷题库 <small>${n} 道精讲</small></h1></div>
 <label class="libSearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/></svg><input type="search" id="lookup" maxlength="80" aria-label="搜题号、题名或算法" placeholder="搜题号、题名或算法" autocomplete="off" spellcheck="false"></label></div>
 <section class="paper filters" aria-label="筛选题目">
 <div class="filterline"><strong>难度</strong><div id="levels" class="chips" aria-label="按难度筛选">${library.labels.map((label, i) => (i && !hasLevel(i) ? '' : `<button data-act="level" data-no="${i}" style="--grade:${library.colors[i]}" ${i ? `title="${library.tones[i]}色 · ${label}"` : ''}>${i ? '<i></i>' : ''}${label}<small>${i ? shelf.filter((r) => r.level === i).length : n}</small></button>`)).join('')}</div>
 <details id="colorGuide"><summary>难度颜色说明</summary><div>${library.labels
   .slice(1)
   .map(
     (label, j) =>
       `<span style="--grade:${library.colors[j + 1]}"><i></i>${library.tones[j + 1]}色 · ${esc(label)}</span>`,
   )
   .join('')}</div></details></div>
 <div class="filterline"><strong>形式</strong><div class="chips" id="kinds">${['全部', ...kindNames].map((k, i) => `<button data-act="kind" data-no="${i}">${k}${i ? `<small>${shelf.filter((r) => r.kind === k).length}</small>` : ''}</button>`).join('')}</div>
 <select id="libTopic" aria-label="算法分类"><option value="">全部算法</option>${topics.map((t) => `<option>${esc(t)}</option>`).join('')}</select></div></section>
 <div class="listTop"><output id="matches" aria-live="polite"></output><button data-act="clearFilter" class="link">${ic('reset')}重置筛选</button></div>
 <section class="paper shelf"><div class="bookRow bookLabel" aria-hidden="true"><span>题号 ↑</span><span>题目</span><span>难度</span><span>算法</span><span>形式</span><span></span></div><div id="books"></div>
 <div id="emptyBooks" hidden><b>没有找到匹配的题目</b><p>这里只展示有完整教学动画的题。可以换个关键词，或推荐你想学的题目。</p>${button('clearFilter', '清除筛选', 'reset')}${button('toFeedback', '推荐题目', 'pen', 'btn primary')}</div></section>
 <button type="button" data-act="top" class="backtop link">回到顶部 ↑</button>`;
    $('lookup').oninput = () => {
      filter.q = $('lookup').value;
      applyFilters();
    };
    $('lookup').onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing && $('books').childElementCount === 1)
        $('books').firstElementChild.click();
    };
    $('libTopic').onchange = () => {
      filter.t = $('libTopic').value;
      applyFilters();
    };
  }
  $('lookup').value = filter.q;
  $('libTopic').value = filter.t;
  applyFilters();
}
function applyFilters() {
  const terms = filter.q.trim().split(/\s+/g).map(normSearch);
  const hits = lookupData.filter(
    ({ r, text }) =>
      (!filter.l || r.level === filter.l) &&
      (!filter.t || r.topic === filter.t) &&
      (!filter.k || r.kind === filter.k) &&
      terms.every((q) =>
        /^P?\d+$/.test(q) ? String(r.id).startsWith(q.replace(/^P/, '')) : text.includes(q),
      ),
  );
  for (const b of $('levels').children) b.setAttribute('aria-pressed', +b.dataset.no === filter.l);
  for (const b of $('kinds').children)
    b.setAttribute('aria-pressed', (kindNames[+b.dataset.no - 1] || '') === filter.k);
  $('books').innerHTML = hits
    .map(
      ({ r }) =>
        `<a href="#P${r.id}" class="bookRow" data-pid="P${r.id}"><span class="bookNo">P${r.id}</span><b title="${esc(r.fullName)}">${esc(r.name)}</b><span class="bookMeta">${levelChip(r.level)}<span class="bookTag">${esc(r.tag)}</span><span class="bookKind ${r.kind === '互动精讲' || r.kind === '代码联动' ? 'linked' : ''}">${r.kind}</span></span>${ic('right')}</a>`,
    )
    .join('');
  $('matches').textContent =
    `${hits.length === shelf.length ? '全部题目' : '筛选结果'} · ${hits.length} 道`;
  $('emptyBooks').hidden = !!hits.length;
  $('catalog').querySelector('[data-act=clearFilter]').hidden = !catalogHash();
  setLocation(catalogHash(), true);
}
function openLesson(id, start, example) {
  if (id === 1115) {
    openScene(0, start ?? 3);
    return;
  }
  const row = byPid.get('P' + id);
  if (!row) return;
  // Old P1002 drafts used five selected cells on a 2x2 board, not consecutive frames.
  if (id === 1002 && !example && start != null && start < 5) {
    const [i, j] = [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 2],
      [2, 2],
    ][start];
    example = 'old';
    start = diagrams.get(id).build(example).at(i, j).write;
  }
  openReader(row, start, example);
}
function openReader(row, start, example) {
  const diagram = diagrams.get(row.id),
    model = diagram?.build(example);
  reader = {
    row,
    i: start ?? model?.first ?? 0,
    diagram,
    model,
    example: model?.example?.key,
    frames: model?.frames || row.frames || row.steps,
  };
  navigate('reader');
}
function renderReader() {
  const { row: r, frames, diagram, model } = reader;
  const pack = packages[r.id];
  const controls = `<div class="readerControls"><button class="iconbtn" aria-label="上一步" data-act="bookPrev">${ic('prev')}</button><button class="play" aria-label="播放" data-act="bookPlay">${ic('play')}</button><button class="iconbtn" aria-label="下一步" data-act="bookNext">${ic('next')}</button><input type="range" id="bookScrub" aria-label="选择步骤" min="0" max="${frames.length - 1}" value="0"><output id="bookPos"></output><button data-act="bookRate" class="speed">${speed}×</button></div>`;
  let stage, side;
  if (diagram) {
    stage = stageHTML(r.id, diagram, model);
    side = codeHTML(r.id, pack, diagram, frames);
  } else if (r.frames) {
    stage = `<div id="cells" style="--cols:${r.cols.length}"></div>`;
    side = `<section class="paper traceTable"><h2>${ic('history')}逐步对照</h2><div class="traceScroll"><table><thead><tr>${['步骤', ...r.cols].map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.frames.map(([values], i) => `<tr><td>${button('bookJump', String(i + 1), '', '', i)}</td>${values.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  } else {
    stage = `<ol id="stepList">${r.steps.map((str, j) => `<li>${button('bookJump', String(j + 1), '', '', j)}<span>${esc(str)}</span></li>`).join('')}</ol>`;
    side = '';
  }
  const hint =
    !pack && r.tip
      ? `<section class="paper tipbox"><h2>${ic('bulb')}思路提示</h2><p>${esc(r.tip)}</p>${r.check ? `<details><summary>核对这组数据</summary><p>${esc(r.check)}</p></details>` : ''}</section>`
      : '';
  $('other').innerHTML =
    `<div class="crumbs">${button('catalog', '返回题库', 'left', 'link')}${publicLink('https://www.luogu.com.cn/problem/P' + r.id, '洛谷原题')}</div>
 <div class="heading bookHeading"><h1><span>P${r.id}</span> ${esc(r.name)}</h1>${levelChip(r.level)}<span class="topic">${esc(r.tag)}</span><small>${r.kind}</small></div>
 ${
   pack
     ? lessonTask(r, pack, model.example || pack.demo)
     : `<p class="archived">旧版推演 · 仅供回看之前的步骤，尚未作为正式课堂收录。</p>
 <section class="paper readerTask">${r.task ? `<p><b>题意</b>${esc(r.task)}</p>` : ''}<p><b>本次推演</b>${esc(r.q)}</p></section>`
 }
 <div class="readerGrid ${diagram ? 'diagramGrid' : ''}"><div class="paper readerStage"><div class="row pad"><h2>${ic('diagram')}${esc(diagram?.btitle || r.kind)}</h2>${model?.routes?.length ? button('riverRoutes', `看 ${model.routes.length} 条路线`, '', 'link routeEntry') : ''}${button('bookRestart', '从头演示', 'reset', 'link')}</div>${stage}
 ${controls}${diagram ? '<div class="frameInfo"><div class="bookLive" id="bookLive"></div><button type="button" id="miniLine" data-act="seeLine"></button><p id="bookNote" aria-live="polite"></p></div>' : r.steps ? '' : '<p id="bookNote" aria-live="polite"></p>'}<div class="readerBottom">${button('feedback', '这一步没看懂', 'flag', 'link')}<span>${frames.length} 步 · ${esc(r.topic)}</span></div></div>
 <aside>${side}${hint}</aside></div>${pack ? studyExtras(r, pack) : ''}`;
  if (pack) bindClassroom();
  $('bookScrub').oninput = (e) => jumpReader(+e.target.value);
  drawReader();
}
function drawReader() {
  const { row: r, frames, i, diagram } = reader,
    f = frames[i];
  if (diagram) {
    const svg = $('bookSVG');
    svg.replaceChildren();
    diagram.draw(svg, f, reader.model);
    explainFrame(f);
    const code = $('bookCode');
    [...code.children].forEach((l, j) => l.classList.toggle('lit', j === f.line - 1));
    const line = code.children[f.line - 1];
    if (line) centerCode(line);
    // Only markup built by the bundled, fixed-data graphics is rendered here.
    $('bookLive').innerHTML = f.live || '';
    $('bookLive').hidden = !f.live;
    $('bookNote').textContent = f.note || '';
    $('bookNote').hidden = !f.note;
  } else if (r.frames) {
    $('cells').innerHTML = f[0]
      .map((x, k) => {
        const prev = i ? r.frames[i - 1][0][k] : null,
          changed = prev !== null && prev !== x;
        return `<div class="varCell ${changed ? 'changed' : ''}"><span>${esc(r.cols[k])}</span><strong>${esc(x)}</strong>${changed && prev !== '—' ? `<small>上一步 ${esc(prev)}</small>` : ''}</div>`;
      })
      .join('');
    $('bookNote').textContent = f[1];
    document.querySelectorAll('.traceTable tbody tr').forEach((tr, k) => {
      tr.classList.toggle('chosen', k === i);
      tr.querySelector('button').setAttribute('aria-label', '第 ' + (k + 1) + ' 步');
    });
  } else {
    [...$('stepList').children].forEach((li, k) => {
      li.hidden = k > i;
      li.classList.toggle('chosen', k === i);
    });
  }
  $('bookScrub').value = i;
  $('bookPos').textContent = `${i + 1} / ${frames.length}`;
  act('bookPrev').disabled = i === 0;
  act('bookNext').disabled = i === frames.length - 1;
  if (i === frames.length - 1) pauseReader();
  syncStudyLink();
}
function pauseReader() {
  clearInterval(readerTimer);
  readerTimer = 0;
  const btn = act('bookPlay');
  if (btn) {
    btn.setAttribute('aria-label', '播放');
    btn.innerHTML = ic('play');
  }
}
function jumpReader(i) {
  pauseReader();
  reader.i = Math.max(0, Math.min(i, reader.frames.length - 1));
  drawReader();
}
function playReader(reset = false) {
  if (readerTimer && !reset) {
    pauseReader();
    return;
  }
  if (reset || reader.i === reader.frames.length - 1) jumpReader(0);
  act('bookPlay').setAttribute('aria-label', '暂停');
  act('bookPlay').innerHTML = ic('pause');
  readerTimer = setInterval(
    () => {
      reader.i++;
      drawReader();
    },
    (reader.diagram ? 2400 : 4000) / speed,
  );
}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('hashchange', loadHash);
