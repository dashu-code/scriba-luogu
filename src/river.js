// A cell stores the index of its write, not a mutable snapshot: rewinding hides future values.
function riverDiagram(lessonPack) {
  const code = lessonPack.cpp.trimEnd().split('\n');
  const locate = (statement) => {
    const index = code.findIndex((line) => line.trim().startsWith(statement));
    if (index < 0) throw Error('P1002 缺少对应语句：' + statement);
    return index + 1;
  };
  function build(key = 'center') {
    const example = lessonPack.cases.find((c) => c.key === key);
    const [n, m, x, y] = example.input.split(' ').map(Number);
    const frames = [],
      cells = [];
    const at = (i, j) => cells[i * (m + 1) + j];
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const dx = Math.abs(i - x),
          dy = Math.abs(j - y);
        const horse = dx === 0 && dy === 0;
        cells.push({
          i,
          j,
          dx,
          dy,
          horse,
          blocked: horse || (dx === 1 && dy === 2) || (dx === 2 && dy === 1),
        });
      }
    const snap = (cell, phase, statement, live, note) => {
      frames.push({ cell, phase, line: locate(statement), live, note, index: frames.length });
      return frames.length - 1;
    };
    const start = at(0, 0),
      end = at(n, m);
    snap(
      null,
      'input',
      'cin >>',
      `终点 (${n},${m})　马 (${x},${y})`,
      `第一维 i 向下，第二维 j 向右。要走 ${n} 次向下、${m} 次向右，加上起点一共是 ${n + 1} 行、${m + 1} 列。`,
    );
    snap(
      null,
      'init',
      'long long dp',
      `dp[${n + 1} 行][${m + 1} 列] · 先清零`,
      `dp[i][j] 记到达 (i,j) 的路线数。程序先把数组清零。图中圆点是还没计算的位置，数字 0 才表示已确认到不了。`,
    );
    for (const c of cells) {
      const { i, j, dx, dy, horse, blocked } = c;
      const target = `dp[${i}][${j}]`;
      const above = i ? at(i - 1, j) : null,
        left = j ? at(i, j - 1) : null;
      const u = above?.value ?? 0,
        l = left?.value ?? 0;
      if (blocked) {
        const condition = horse ? 'bool blocked' : dx === 1 ? '(dx == 1' : '(dx == 2';
        c.test = snap(
          c,
          'test',
          condition,
          `(${i},${j})　dx = ${dx}，dy = ${dy}　→ 禁区`,
          horse
            ? '两个坐标差都为 0，这里就是马本身。'
            : `这格与马相差 ${dx} 行、${dy} 列，刚好是马走一个“日”字的落点。马不会跟着卒移动。`,
        );
        c.value = 0;
        c.write = snap(
          c,
          'block',
          'dp[i][j] = 0',
          `${target} = <b>0</b>　${horse ? '马所在的位置' : '马能跳到这里'}`,
          '禁区不能经过。把这格记为 0，continue 直接进入下一格，不能再执行下面的相加。',
        );
      } else if (c === start) {
        c.value = 1;
        c.write = snap(
          c,
          'start',
          'dp[0][0] = 1',
          'dp[0][0] = <b>1</b>　起点',
          '不走任何一步，已经在起点，算一种到达方式。这里若写成 0，后面所有格子都将从 0 开始相加。',
        );
      } else {
        const source = (p, dir) =>
          !p
            ? `这里是第 ${dir === '上' ? '0 行，i' : '0 列，j'} 为 0。${dir}面没有格子，条件为假，直接取 0，不读下标 −1。`
            : `从${dir}面 (${p.i},${p.j}) ${dir === '上' ? '向下' : '向右'}走一步。` +
              (p.blocked
                ? '这里的出发点在禁区，贡献 0 条。'
                : !p.value
                  ? '出发点虽然安全，却没有路到达它，贡献 0 条。'
                  : `每条到达它的路线都能接过来，共 ${p.value} 条。`);
        snap(
          c,
          'up',
          'long long up',
          `(${i},${j})　上方 ${i ? `dp[${i - 1}][${j}]` : '越界'} → up = <b>${u}</b>`,
          source(above, '上'),
        );
        snap(
          c,
          'left',
          'long long left',
          `(${i},${j})　左方 ${j ? `dp[${i}][${j - 1}]` : '越界'} → left = <b>${l}</b>`,
          source(left, '左'),
        );
        c.value = u + l;
        const why = !c.value
          ? `这里不是禁区，却没有路能到。${above?.blocked && left?.blocked ? '上方和左方都被马封住了。' : '两边能接过来的路线数都是 0。'}安全不等于可达。`
          : u && l
            ? `从上方来的 ${u} 条最后一步向下，从左方来的 ${l} 条最后一步向右。最后一步不同，两批路线不会重复。`
            : `只有${u ? '上方' : '左方'}能接来路线，${u ? '左' : '上'}方${!(u ? left : above) ? '越界' : (u ? left : above).blocked ? '被马封住' : '不可达'}，贡献 0 条。`;
        c.write = snap(c, 'sum', 'dp[i][j] = up', `${target} = ${u} + ${l} = <b>${c.value}</b>`, why);
      }
    }
    snap(
      end,
      'answer',
      'cout <<',
      `输出 dp[${n}][${m}] = <b>${end.value}</b>`,
      end.value
        ? `右下角已经收齐所有合法路线。每条路在每个经过的格子只计一次，最终有 ${end.value} 条。`
        : '看终点上方和左方，两个来源都没有可接的路线，所以无法抵达终点。',
    );
    const fork = cells.find(
      (c) => c.i && c.j && !c.blocked && at(c.i - 1, c.j).value && at(c.i, c.j - 1).value,
    );
    const isolated = cells.find((c) => !c.blocked && !c.value);
    const stops = [
      ['起点', start.write],
      ['判禁区', cells.find((c) => c.blocked)?.test],
      ['两路相加', fork?.write],
      ['安全却不可达', isolated?.write],
      ['终点', end.write],
      ['输出', frames.length - 1],
    ].filter(([, i]) => i != null);
    // Only the small teaching boards enumerate routes. The reference solution counts without enumerating.
    const routes = [];
    function walk(i, j, path) {
      const c = at(i, j);
      if (!c.value) return;
      const more = [c, ...path];
      if (!i && !j) routes.push(more);
      if (i) walk(i - 1, j, more);
      if (j) walk(i, j - 1, more);
    }
    walk(n, m, []);
    const model = {
      n,
      m,
      x,
      y,
      at,
      cells,
      frames,
      stops: stops.sort((a, b) => a[1] - b[1]),
      routes,
      example,
      first: key === 'center' ? at(2, 2).write : end.write,
      vb: '0 0 560 376',
    };
    return model;
  }
  function draw(svg, f, model, route) {
    const { cells, n, m } = model;
    const curr = route ? null : f.cell,
      readUp = !route && ['up', 'sum'].includes(f.phase),
      readLeft = !route && ['left', 'sum'].includes(f.phase);
    const px = (j) => 70 + (6 - m) * 35 + j * 70,
      py = (i) => 62 + (6 - n) * 23 + i * 46;
    const el = (tag, attrs, parent = svg, text = '') => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      if (text) node.textContent = text;
      parent.appendChild(node);
      return node;
    };
    const label = (x, y, text, parent = svg, cls = 'axis') =>
      el(
        'text',
        { x, y, class: cls, 'text-anchor': 'middle', 'dominant-baseline': 'central' },
        parent,
        String(text),
      );
    label(px(0) - 42, py(0) - 35, 'i / j');
    for (let j = 0; j <= m; j++) label(px(j), py(0) - 35, j);
    for (let i = 0; i <= n; i++) label(px(0) - 42, py(i), i);
    for (const c of cells) {
      const { i, j, blocked, horse, value, write } = c,
        x = px(j),
        y = py(i);
      const up = readUp && i === curr.i - 1 && j === curr.j,
        left = readLeft && j === curr.j - 1 && i === curr.i;
      const done = write <= f.index,
        active = c === curr,
        mark = !i && !j ? '起' : i === n && j === m ? '终' : '';
      const state = horse ? 'horse' : blocked ? 'blocked' : done ? (value ? 'done' : 'zero') : 'future';
      const valueText =
        route && !blocked ? '' : horse ? '马' : blocked ? '×' : done ? String(value) : active ? '?' : '·';
      const name = horse ? '马' : blocked ? '禁区' : done ? value + ' 条路线' : '尚未计算';
      const g = el('g', {
        class: `cell ${state} ${active ? 'current' : ''} ${up || left ? 'sourceCell' : ''}`,
        ...(route
          ? {}
          : {
              'data-cell': i + ',' + j,
              'data-jump': blocked ? c.test : write,
              tabindex: 0,
              role: 'button',
              'aria-label': `(${i},${j}) ${name}，查看计算`,
            }),
      });
      el('rect', { x: x - 28, y: y - 17, width: 56, height: 34, rx: 7 }, g);
      label(x, y, valueText, g, 'value');
      if (mark && !route) label(x - 19, y - 7, mark, g, 'edgeMark');
      if (up || left) {
        const path = up ? `M${x} ${y + 18}v10m-4 -4 4 4 4 -4` : `M${x + 28} ${y}h13m-5 -4 5 4 -5 4`;
        el('path', { d: path, class: 'from ' + (value ? '' : 'none') }, g);
      }
    }
    if (route) {
      el('polyline', { points: route.map((c) => `${px(c.j)},${py(c.i)}`).join(' '), class: 'travel' });
      for (const c of route) el('circle', { cx: px(c.j), cy: py(c.i), r: 5, class: 'travelDot' });
      label(px(0), py(0) - 11, '起', svg, 'edgeMark');
      label(px(m), py(n) + 12, '终', svg, 'edgeMark');
    }
  }
  return { id: 'P1002', btitle: '路线计数棋盘', code, build, draw };
}
