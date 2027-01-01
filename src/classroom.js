// Milestones use 1-based frame numbers, like shared URLs. A program marker names a
// corresponding statement, not a guessed line offset in a different implementation.
const chapters = {
  1020: [
    ['能否接 300', 5],
    ['一套最多', 10],
    ['最少几套', 11],
    ['为什么是两套', 20],
  ],
  1048: [
    ['第一次能采', 4],
    ['能否重复采', 31],
    ['最优价值', 47],
    ['回溯选法', 49],
  ],
  1090: [
    ['取最小两堆', 2],
    ['新堆入队', 3],
    ['重新选两堆', 4],
  ],
  1091: [
    ['遇到相等', 3],
    ['从右往左', 10],
    ['峰顶 200', 15],
  ],
  1094: [
    ['95 单放', 2],
    ['10 配 82', 3],
    ['最后一对', 6],
  ],
  1177: [
    ['交换小值', 5],
    ['首次归位', 7],
    ['递归右侧', 10],
    ['空区间', 16],
  ],
  1182: [
    ['上限 10', 2],
    ['5 不够', 6],
    ['6 可行', 8],
  ],
  1216: [
    ['从底往上', 2],
    ['比较两条路', 9],
    ['回到顶点', 11],
  ],
  1223: [
    ['第一人', 2],
    ['第三人等多久', 4],
    ['最后一人', 6],
  ],
  1434: [
    ['从最低处算', 2],
    ['借用邻格', 4],
    ['检查 25', 63],
  ],
  1605: [
    ['第一条路', 10],
    ['撤销标记', 11],
    ['第二条路', 33],
    ['第三条路', 46],
  ],
  2678: [
    ['最后一跳', 8],
    ['尝试 4', 26],
    ['尝试 5', 34],
  ],
  2758: [
    ['替换 h', 2],
    ['保留 o', 6],
    ['删除 r', 9],
    ['删除 e', 16],
  ],
};
const programMarkers = {
  1020: {
    1: 'while (cin >> x)',
    8: 'tails.clear()',
    11: 'if (it == tails.end()) tails.push_back(v)',
    12: 'else *it = v;',
    14: 'int ans2',
    15: 'cout << ans1',
  },
  1048: { 3: 'static int dp', 6: 'dp[i][j] = dp', 8: 'dp[i][j] = max', 10: 'cout << dp' },
  1090: { 2: 'q.push(x);', 6: 'int y = q.top()', 8: 'q.push(x + y)', 10: 'cout << ans' },
  1091: {
    1: 'vector<int> L',
    4: 'if (a[j] < a[i]) L',
    5: 'for (int i = n - 1',
    7: 'if (a[j] < a[i]) R',
    11: 'cout << n - keep',
  },
  1094: { 1: 'sort(a.begin()', 4: 'if (l == r)', 5: 'if (a[l] + a[r]', 6: '} else {', 8: 'cout << ans' },
  1182: {
    1: 'long long hi',
    5: 'for (int i = 0; i < n; ++i) {',
    9: 'hi = mid - 1',
    10: 'lo = mid + 1',
    12: 'cout << ans',
  },
  1216: { 1: 'cin >> a[i][j]', 4: 'a[i][j] += max', 5: 'cout << a[0][0]' },
  1223: { 1: 'sort(a.begin()', 5: 'sum += t;', 8: 'cout << fixed' },
  1434: {
    6: 'sort(cells.begin()',
    8: 'vector<vector<int>> f',
    12: 'f[cur.r][cur.c] = max',
    16: 'cout << ans',
  },
  1605: {
    3: '++ans;',
    8: 'dfs(nx, ny)',
    9: 'vis[nx][ny] = false',
    13: 'vis[sx][sy] = true',
    14: 'cout << ans',
  },
  2678: {
    3: 'long long lo',
    5: 'long long mid',
    8: '++cnt;',
    9: 'last = d[i]',
    10: 'if (L - last',
    11: 'if (cnt <= M)',
    12: 'hi = mid - 1',
    14: 'cout << ans',
  },
  2758: { 3: 'prev[j] = j', 6: 'cur[j] = prev', 7: 'cur[j] = min', 9: 'cout << prev' },
};
function mappedLine(id, line) {
  if (id === 1002) return line;
  const marker = programMarkers[id]?.[line];
  if (!marker) return null;
  const lines = packages[id].cpp.trimEnd().split('\n');
  const index = lines.findLastIndex((l) => l.trim().startsWith(marker));
  if (index < 0) throw Error(`P${id} 找不到程序语句 ${marker}`);
  return index + 1;
}
function lessonTask(r, pack, example) {
  const select = pack.cases
    ? `<label class="chooseBoard">换棋盘<select id="riverCase">${pack.cases
        .filter((c) => c.key !== 'old' || example.key === 'old')
        .map(
          (c) =>
            `<option ${c.key === example.key ? 'selected' : ''} value="${esc(c.key)}">${esc(c.name)} · ${esc(c.input)}</option>`,
        )
        .join('')}</select></label>`
    : '';
  return `<section class="paper readerTask classroomTask"><p><b>题意</b>${esc(pack.task)}</p>
  <div class="tryLine">${select}<p><b>${select ? '坐标' : '想一想'}</b>${select ? `终点 (${reader.model.n},${reader.model.m})，马 (${reader.model.x},${reader.model.y})。行向下，列向右。` : esc(r.q)}</p></div>
  <details id="problemIO"><summary>输入输出、数据范围与演示用例</summary>
    <div class="ioGrid"><div><p><b>输入</b>${esc(pack.input)}</p><p><b>输出</b>${esc(pack.output)}</p><p><b>范围</b>${esc(pack.limits)}</p></div>
    <div class="demoIO"><div>演示输入<pre>${esc(example.input)}</pre></div><div>演示输出<pre>${esc(example.output)}</pre></div></div></div>
  </details></section>`;
}
function stageHTML(id, diagram, model) {
  const river = id === 1002;
  const marks = model.stops || [
    ...chapters[id].map(([label, n]) => [label, n - 1]),
    ['结果', model.frames.length - 1],
  ];
  const jumps = marks.map(([label, i]) => button('bookJump', esc(label), '', 'milestone', i)).join('');
  return `<div class="milestones" aria-label="关键步骤">${jumps}</div>
    <div class="svgWrap ${river ? 'river' : ''}"><svg id="bookSVG" data-zoom="fit" viewBox="${model.vb}" role="${river ? 'group' : 'img'}" aria-label="${esc(diagram.btitle)}"></svg></div>
    ${river ? '<div class="riverKey"><span>· 未算</span><span>× 禁区</span><span>0 不可达</span><span>→ 来源</span><span>▣ 当前</span><b>点格子看计算</b></div>' : ''}
    <button type="button" class="link zoomDiagram" data-act="zoomDiagram" aria-pressed="false">放大图解</button>`;
}
function codeHTML(id, pack, diagram, frames) {
  const used = new Set(frames.map((f) => f.line));
  const lines = diagram.code
    .map(
      (l, k) =>
        `<span ${used.has(k + 1) ? `data-line="${k + 1}" role="button" tabindex="0" title="跳到这行对应的演示，再点查看下一次"` : ''}><i>${k + 1}</i><code>${esc(l) || ' '}</code></span>`,
    )
    .join('');
  return `<section class="paper linkedCode"><h2>${ic('code')}${id === 1002 ? 'C++17 程序' : '动画代码'}<small id="activeNo"></small>${button('program', '完整代码', '', 'link')}</h2><pre id="bookCode" aria-label="动画对应代码">${lines}</pre>
    <div class="codeGuide"><strong>点亮色行号可跳到对应步骤</strong><p>${esc(pack.bridge)}</p></div></section>`;
}
function studyExtras(r, pack) {
  const { quiz } = pack;
  const explain = pack.reason
    .map(
      ([q, a], i) =>
        `<details ${i === 0 ? 'open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`,
    )
    .join('');
  return `<div class="readerGrid lowerGrid"><section class="paper tipbox lessonWhy"><h2>${ic('bulb')}思路推导</h2>${explain}<p class="cost">${esc(pack.complexity)}</p></section>
    <section class="paper lessonQuiz"><h2>${ic('pen')}试一试</h2><p>${esc(quiz.question)}</p>
    ${quiz.answers.map(([text], i) => button('pickBook', `<b>${'ABC'[i]}</b>${esc(text)}`, '', 'bookOption', i)).join('')}
    <div id="bookAnswer" role="status" hidden></div>${button('retryBook', '重试', 'reset', 'link')}</section></div>`;
}
function bookQuiz(pick) {
  pauseReader();
  const quiz = packages[reader.row.id].quiz;
  const output = $('bookAnswer'),
    ok = pick === quiz.correct;
  document.querySelectorAll('.bookOption').forEach((e, i) => {
    e.setAttribute('aria-pressed', String(i === pick));
    e.classList.toggle('rightChoice', ok && i === pick);
  });
  act('retryBook').hidden = output.hidden = pick == null;
  output.classList.toggle('correct', ok);
  output.textContent = pick == null ? '' : (ok ? '答对了。' : '再想想。') + quiz.answers[pick][1];
}
function showProgram() {
  const id = reader.row.id,
    pack = packages[id],
    active = mappedLine(id, reader.frames[reader.i].line);
  const caption = active
    ? `第 ${active} 行对应当前演示。`
    : '这一步只在教学演示中展开，完整程序不逐行对应。';
  modal(
    `P${id} · 完整代码 C++17`,
    `<p>${esc(caption)}${esc(pack.bridge)}</p><pre class="source programSource">${pack.cpp
      .trimEnd()
      .split('\n')
      .map((l, i) => `<span class="${i + 1 === active ? 'lit' : ''}">${esc(l) || ' '}</span>`)
      .join(
        '',
      )}</pre><p>${esc(pack.complexity)}</p><div class="actions">${button('copy', '复制代码', 'code', 'btn primary')}${button('close', '返回动画')}</div>`,
  );
  const highlighted = dialog.querySelector('.source .lit');
  if (highlighted)
    highlighted.parentNode.scrollTop = highlighted.offsetTop - highlighted.parentNode.clientHeight / 2;
}
function positionInfo() {
  const info = document.querySelector('.frameInfo');
  if (!info) return;
  const wide = window.matchMedia('(min-width:921px)').matches;
  if (wide && info.parentElement.matches('.readerStage'))
    document.querySelector('.diagramGrid aside').prepend(info);
  if (!wide && info.parentElement.matches('aside'))
    document.querySelector('.diagramGrid .readerBottom').before(info);
}
function bindClassroom() {
  positionInfo();
  const interact = (e) => {
    const item = e.target.closest('[data-line],[data-cell]');
    if (!item || (e.type === 'keydown' && !['Enter', ' '].includes(e.key))) return;
    e.preventDefault();
    e.stopPropagation();
    if (item.dataset.cell) {
      jumpReader(+item.dataset.jump);
      if (e.type === 'keydown')
        document.querySelector(`[data-cell="${item.dataset.cell}"]`)?.focus({ preventScroll: true });
    } else {
      const hit = (f) => f.line === +item.dataset.line;
      const next = reader.frames.findIndex((f, i) => i > reader.i && hit(f));
      jumpReader(next < 0 ? reader.frames.findIndex(hit) : next);
    }
  };
  for (const e of [$('bookSVG'), $('bookCode')]) {
    e.onclick = interact;
    e.onkeydown = interact;
  }
  if ($('riverCase'))
    $('riverCase').onchange = (e) => {
      const y = window.scrollY;
      openReader(reader.row, undefined, e.target.value);
      window.scrollTo(0, y);
      $('riverCase').focus({ preventScroll: true });
    };
  bookQuiz(reader.pick);
}
function explainFrame(f) {
  $('activeNo').textContent = `第 ${f.line} 行`;
  $('miniLine').textContent = `L${f.line}  ${reader.diagram.code[f.line - 1].trim()}`;
  for (const b of document.querySelectorAll('.milestone'))
    b.setAttribute('aria-pressed', String(+b.dataset.no === reader.i));
}
function centerCode(line) {
  const code = $('bookCode');
  code.scrollTop = line.offsetTop - (code.clientHeight - line.offsetHeight) / 2;
  code.scrollLeft = 0;
}
window.addEventListener('resize', () => {
  positionInfo();
  const line = document.querySelector('#bookCode .lit');
  if (line) centerCode(line);
});
function showRoutes() {
  const { diagram, model } = reader,
    { n, m, routes, at } = model;
  const u = at(n - 1, m).value,
    l = at(n, m - 1).value;
  modal(
    '最后一步从哪里来？',
    `<p>终点上方有 ${u} 条路线，左方有 ${l} 条。按最后一步分组，就能不重不漏地数出 ${u + l} 条。</p>
    <div class="river routeMap"><svg id="routeBoard" role="img" viewBox="${model.vb}"></svg></div>
    <div class="row pathNav"><button type="button" class="iconbtn" id="prevRoute" aria-label="上一条路线">${ic('left')}</button>
    <strong id="routeCount" aria-live="polite"></strong><button type="button" class="iconbtn" id="nextRoute" aria-label="下一条路线">${ic('right')}</button></div>
    <p id="lastMove"></p><div class="actions">${button('close', '回到棋盘', '', 'btn primary')}</div>`,
  );
  let i = 0;
  function paint() {
    const svg = $('routeBoard');
    svg.replaceChildren();
    diagram.draw(svg, model.frames.at(-1), model, routes[i]);
    const via = routes[i].at(-2),
      from = via.i < n ? '上' : '左';
    $('routeCount').textContent = `第 ${i + 1} / ${routes.length} 条 · 来自${from}方`;
    $('lastMove').textContent =
      `先到 (${via.i},${via.j})，最后向${via.i < n ? '下' : '右'}走一步到 (${n},${m})。`;
    svg.setAttribute('aria-label', routes[i].map((c) => `(${c.i},${c.j})`).join(' → '));
    $('prevRoute').disabled = i === 0;
    $('nextRoute').disabled = i === routes.length - 1;
  }
  $('prevRoute').onclick = () => {
    i--;
    paint();
  };
  $('nextRoute').onclick = () => {
    i++;
    paint();
  };
  paint();
}
