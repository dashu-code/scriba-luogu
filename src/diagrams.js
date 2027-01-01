// The 13 original code-linked SVG lessons. Each has its own builder and renderer.
const diagrams = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  function E(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    if (attrs)
      for (const k in attrs) {
        const v = attrs[k];
        if (v !== null && v !== undefined) n.setAttribute(k, v);
      }
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  /* ---------------- 1 · P1434 滑雪 ---------------- */
  const SKI_H = [
    [20, 5, 14, 19, 24],
    [11, 13, 1, 2, 17],
    [12, 25, 9, 6, 16],
    [4, 23, 22, 10, 3],
    [18, 8, 21, 7, 15],
  ];
  const SH = SKI_H.length,
    SW = SKI_H[0].length,
    SGAP = 6;
  const SCW = Math.min(78, Math.floor((430 - (Math.max(SH, SW) - 1) * SGAP) / Math.max(SH, SW)));
  const SX0 = (600 - (SW * SCW + (SW - 1) * SGAP)) / 2,
    SY0 = 54;
  const SVB = '0 0 600 ' + (SY0 + SH * SCW + (SH - 1) * SGAP + 18);
  const DX = [-1, 1, 0, 0],
    DY = [0, 0, -1, 1];

  function skiBuild() {
    const H = SH,
      W = SW;
    const f = Array.from({ length: H }, () => new Array(W).fill(0));
    const frames = [];
    const snap = (o) =>
      frames.push(
        Object.assign(
          {
            line: 8,
            phase: 'init',
            x: -1,
            y: -1,
            nb: [],
            best: -1,
            live: '',
            note: '',
          },
          o,
          { f: f.map((r) => r.slice()) },
        ),
      );

    const cells = [];
    for (let x = 0; x < H; x++) for (let y = 0; y < W; y++) cells.push({ x, y, v: SKI_H[x][y] });
    cells.sort((a, b) => a.v - b.v);

    snap({
      line: 6,
      phase: 'init',
      note: '行列下标从 0 开始。按高度从小到大处理，更低的邻居就已经算过了。',
    });
    let ans = 0;
    for (const c of cells) {
      f[c.x][c.y] = 1;
      snap({
        line: 8,
        phase: 'set',
        x: c.x,
        y: c.y,
        best: -1,
        live: `f[${c.x}][${c.y}] ← 1`,
        note: `格子高度 ${c.v}，先假设只走自己`,
      });
      for (let d = 0; d < 4; d++) {
        const nx = c.x + DX[d],
          ny = c.y + DY[d];
        if (nx < 0 || nx >= H || ny < 0 || ny >= W) continue;
        if (SKI_H[nx][ny] >= c.v) continue;
        const cand = f[nx][ny] + 1;
        const old = f[c.x][c.y];
        if (cand > f[c.x][c.y]) {
          f[c.x][c.y] = cand;
        }
        snap({
          line: 12,
          phase: 'nb',
          x: c.x,
          y: c.y,
          nb: [nx, ny],
          best: -1,
          live: `f[${c.x}][${c.y}] = max(${old}, f[${nx}][${ny}]+1 = <b>${cand}</b>) = <b>${f[c.x][c.y]}</b>`,
          note: `邻居 (${nx},${ny}) 高度 ${SKI_H[nx][ny]} < ${c.v}，可以走过去`,
        });
        if (cand > ans) ans = cand;
      }
    }
    let best = 0,
      bc = { x: 0, y: 0 };
    for (let x = 0; x < H; x++)
      for (let y = 0; y < W; y++)
        if (f[x][y] > best) {
          best = f[x][y];
          bc = { x, y };
        }
    const path = [];
    let cur = bc;
    while (cur) {
      path.push(cur);
      if (f[cur.x][cur.y] === 1) break;
      let nxt = null;
      for (let d = 0; d < 4; d++) {
        const nx = cur.x + DX[d],
          ny = cur.y + DY[d];
        if (nx < 0 || nx >= H || ny < 0 || ny >= W) continue;
        if (SKI_H[nx][ny] < SKI_H[cur.x][cur.y] && f[nx][ny] === f[cur.x][cur.y] - 1) {
          nxt = { x: nx, y: ny };
          break;
        }
      }
      cur = nxt;
    }
    // path 已经是「从高处滑到低处」的顺序

    snap({
      line: 16,
      phase: 'done',
      x: -1,
      y: -1,
      best: -1,
      path,
      live: `答案 = <b>${best}</b>　（${H * W} 格里最长的一条）`,
      note: `检查所有起点后，最大的 f 值是 ${best}。图中连线标出一条最长路线。`,
    });
    return { frames, vb: SVB, naive: skiNaiveCount(), cells: SH * SW };
  }

  function skiDraw(svg, f) {
    const CW = SCW,
      GAP = SGAP,
      X0 = SX0,
      Y0 = SY0;
    const cx = (x, y) => X0 + y * (CW + GAP) + CW / 2;
    const cy = (x, y) => Y0 + x * (CW + GAP) + CW / 2;

    // 1. 底色
    for (let x = 0; x < SH; x++)
      for (let y = 0; y < SW; y++) {
        const px = X0 + y * (CW + GAP),
          py = Y0 + x * (CW + GAP);
        const cur = f.x === x && f.y === y;
        const nb = f.nb.length && f.nb[0] === x && f.nb[1] === y;
        const done = f.f[x][y] > 0;
        let fill = '#0d141b',
          stroke = '#1b2430',
          sw = 1;
        if (done) {
          fill = '#0f1f1e';
          stroke = '#20403a';
        }
        if (nb) {
          fill = '#123029';
          stroke = '#45c2a8';
          sw = 1.6;
        }
        if (cur) {
          fill = '#241a10';
          stroke = '#f0a24a';
          sw = 1.8;
        }
        svg.appendChild(
          E('rect', { x: px, y: py, width: CW, height: CW, rx: 8, fill, stroke, 'stroke-width': sw }),
        );
      }

    // 2. 最优路径（数字带描边，压在线上也读得清）
    if (f.path && f.path.length > 1) {
      const pts = f.path.map((c) => `${cx(c.x, c.y).toFixed(1)},${cy(c.x, c.y).toFixed(1)}`).join(' ');
      svg.appendChild(
        E('polyline', {
          points: pts,
          fill: 'none',
          stroke: '#f0a24a',
          'stroke-width': 5,
          'stroke-linejoin': 'round',
          'stroke-linecap': 'round',
          'stroke-opacity': 0.95,
        }),
      );
      const a = f.path[0],
        b = f.path[f.path.length - 1];
      const ring = (c, color) =>
        E('rect', {
          x: X0 + c.y * (CW + GAP) + 3,
          y: Y0 + c.x * (CW + GAP) + 3,
          width: CW - 6,
          height: CW - 6,
          rx: 7,
          fill: 'none',
          stroke: color,
          'stroke-width': 2.5,
        });
      svg.appendChild(ring(a, '#f0a24a'));
      svg.appendChild(ring(b, '#45c2a8'));
    }

    // 3. 数字
    for (let x = 0; x < SH; x++)
      for (let y = 0; y < SW; y++) {
        const px = X0 + y * (CW + GAP),
          py = Y0 + x * (CW + GAP);
        const cur = f.x === x && f.y === y;
        const done = f.f[x][y] > 0;
        const tc = cur ? '#ffd7a3' : done ? '#8ad9c5' : '#8b98ac';
        svg.appendChild(
          E(
            'text',
            {
              x: px + CW / 2,
              y: py + CW / 2 + 4,
              'text-anchor': 'middle',
              fill: tc,
              'font-size': 22,
              stroke: '#0f1f1e',
              'stroke-width': 6,
              'paint-order': 'stroke',
              'stroke-linejoin': 'round',
            },
            String(SKI_H[x][y]),
          ),
        );
        if (done) {
          svg.appendChild(
            E(
              'text',
              {
                x: px + CW - 9,
                y: py + CW - 9,
                'text-anchor': 'end',
                fill: cur ? '#ffd7a3' : '#4f9a8a',
                'font-size': 12,
              },
              'f=' + f.f[x][y],
            ),
          );
        }
      }
    svg.appendChild(
      E(
        'text',
        { x: 300, y: 30, 'text-anchor': 'middle', class: 'ax' },
        '数字 = 该格高度　　f = 从此格出发的最长下降长度　　只能走向数字更小的相邻格',
      ),
    );
  }

  // 朴素 DFS 的调用次数 = 从所有格子出发的下降路径条数之和
  function skiNaiveCount() {
    const memo = Array.from({ length: SH }, () => new Array(SW).fill(-1));
    const ways = (x, y) => {
      if (memo[x][y] >= 0) return memo[x][y];
      let s = 1;
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d],
          ny = y + DY[d];
        if (nx < 0 || nx >= SH || ny < 0 || ny >= SW) continue;
        if (SKI_H[nx][ny] < SKI_H[x][y]) s += ways(nx, ny);
      }
      return (memo[x][y] = s);
    };
    let total = 0;
    for (let x = 0; x < SH; x++) for (let y = 0; y < SW; y++) total += ways(x, y);
    return total;
  }

  /* ---------------- 2 · P1090 合并果子 ---------------- */
  function mergeBuild() {
    const init = [2, 4, 5, 7, 9];
    let heap = init.slice().sort((a, b) => a - b);
    const frames = [];
    let ans = 0;
    const snap = (o) =>
      frames.push(
        Object.assign(
          { line: 5, phase: 'init', heap: heap.slice(), hi: [], add: -1, addIdx: -1, live: '', note: '' },
          o,
        ),
      );

    snap({ line: 2, phase: 'init', note: '每次取最小的两堆合并，把和放回堆里' });
    while (heap.length > 1) {
      const x = heap[0],
        y = heap[1];
      snap({
        line: 6,
        phase: 'pick',
        heap: heap.slice(),
        hi: [0, 1],
        live: `取出最小的两堆：<b>${x}</b> + <b>${y}</b>`,
        note: `当前 ${heap.length} 堆，合并后剩 ${heap.length - 1} 堆`,
      });
      heap = heap
        .slice(2)
        .concat([x + y])
        .sort((a, b) => a - b);
      ans += x + y;
      snap({
        line: 8,
        phase: 'merge',
        heap: heap.slice(),
        add: x + y,
        addIdx: heap.indexOf(x + y),
        live: `${x} + ${y} = ${x + y} 放回，累计代价 = <b>${ans}</b>`,
        note: `新堆 ${x + y} 插回有序位置`,
      });
    }
    snap({
      line: 10,
      phase: 'done',
      heap: heap.slice(),
      add: -1,
      addIdx: -1,
      live: `答案 = <b>${ans}</b>`,
      note: '总代价 = 每次合并代价之和',
    });
    return { frames, vb: '0 0 600 262' };
  }

  function mergeDraw(svg, f) {
    const n = f.heap.length,
      PW = 88,
      PH = 56,
      GAP = 26;
    const totalW = n * PW + (n - 1) * GAP;
    const X0 = (600 - totalW) / 2,
      Y = 88;

    f.heap.forEach((v, i) => {
      const x = X0 + i * (PW + GAP);
      const pick = f.hi.includes(i);
      const add = f.phase === 'merge' && i === f.addIdx;
      let fill = '#16202b',
        stroke = '#2e4256',
        tc = '#dbe4ef',
        sw = 1;
      if (pick) {
        fill = '#2c2011';
        stroke = '#f0a24a';
        tc = '#ffd7a3';
        sw = 2.2;
      }
      if (add) {
        fill = '#0f2721';
        stroke = '#45c2a8';
        tc = '#9fe3d5';
        sw = 2.2;
      }
      const r = E('rect', { x, y: Y, width: PW, height: PH, rx: 11, fill, stroke, 'stroke-width': sw });
      if (add) r.classList.add('pop');
      svg.appendChild(r);
      svg.appendChild(
        E(
          'text',
          { x: x + PW / 2, y: Y + PH / 2 + 7, 'text-anchor': 'middle', fill: tc, 'font-size': 21 },
          String(v),
        ),
      );
    });

    const ay = Y + PH + 26;
    svg.appendChild(
      E('line', { x1: X0, y1: ay, x2: X0 + totalW, y2: ay, stroke: '#1c2534', 'stroke-width': 1 }),
    );
    svg.appendChild(E('text', { x: X0, y: ay + 18, class: 'ax' }, '小'));
    svg.appendChild(E('text', { x: X0 + totalW, y: ay + 18, 'text-anchor': 'end', class: 'ax' }, '大'));
    svg.appendChild(
      E('text', { x: 300, y: ay + 38, 'text-anchor': 'middle', class: 'ax' }, '当前所有果子堆（始终有序）'),
    );

    if (f.phase === 'pick') {
      svg.appendChild(
        E(
          'text',
          { x: 300, y: 46, 'text-anchor': 'middle', fill: '#ffd7a3', 'font-size': 13 },
          '取最小的两堆',
        ),
      );
    } else if (f.phase === 'merge') {
      svg.appendChild(
        E(
          'text',
          { x: 300, y: 46, 'text-anchor': 'middle', fill: '#9fe3d5', 'font-size': 13 },
          '合并后插回有序位置',
        ),
      );
    } else if (f.phase === 'done') {
      svg.appendChild(
        E('text', { x: 300, y: 46, 'text-anchor': 'middle', fill: '#9fe3d5', 'font-size': 13 }, '只剩一堆'),
      );
    }
  }

  /* ---------------- 3 · P2678 跳石头 ---------------- */
  const ROCK_L = 25,
    ROCK_M = 2,
    ROCKS = [2, 11, 14, 17, 21];

  function rockBuild() {
    const frames = [];
    let lo = 1,
      hi = ROCK_L,
      ans = 0;
    const tested = {};
    let bestRemoved = [];
    const snap = (o) =>
      frames.push(
        Object.assign(
          {
            line: 5,
            phase: 'init',
            lo,
            hi,
            ans,
            mid: 0,
            last: 0,
            cur: 0,
            cnt: 0,
            removed: [],
            gap: 0,
            bad: false,
            ok: null,
            tested: Object.assign({}, tested),
            live: '',
            note: '',
          },
          o,
        ),
      );

    snap({
      line: 3,
      phase: 'init',
      live: 'd 越小越容易做到　→　可行的 d 一定是一段前缀 [1, ans]',
      note: '正因为“一旦可行，更小的都可”，才能二分；否则只能一个个试',
    });

    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      snap({ line: 5, phase: 'mid', mid, note: `试 d = ${mid}：这一档到底能不能做到？` });

      let cnt = 0,
        last = 0;
      const removed = [];
      for (let i = 0; i < ROCKS.length; i++) {
        const r = ROCKS[i];
        const gap = r - last;
        const bad = gap < mid;
        if (bad) {
          cnt++;
          removed.push(r);
        }
        snap({
          line: bad ? 8 : 9,
          phase: 'sweep',
          mid,
          last,
          cur: r,
          cnt,
          removed: removed.slice(),
          gap,
          bad,
          live: `第 ${i + 1} 块 (${r})：${r} − ${last} = <b>${gap}</b>　${
            bad ? `<span class="no">&lt; ${mid}，拆掉</span>` : `<span class="ok">≥ ${mid}，保留</span>`
          }`,
          note: bad ? '距离不够，移走当前石头，让上一块到下一块的距离更长' : '距离够，把 last 挪到这一块上',
        });
        if (!bad) last = r;
      }
      const tail = ROCK_L - last;
      if (tail < mid) {
        cnt++;
        removed.push(last);
      }

      const ok = cnt <= ROCK_M;
      tested[mid] = ok;
      snap({
        line: tail < mid ? 10 : 11,
        phase: 'verdict',
        mid,
        last,
        cnt,
        removed: removed.slice(),
        ok,
        live: `需移走 <b>${cnt}</b> 块 ${ok ? '≤' : '&gt;'} M=${ROCK_M}　→　${
          ok ? '<span class="ok">可行</span>' : '<span class="no">不可行</span>'
        }`,
        note:
          tail < mid
            ? `最后一段 ${ROCK_L}−${last}=${tail} 不够。终点不能拆，所以移走之前保留的 ${last}，再多算一块。`
            : `最后 ${ROCK_L} − ${last} = ${tail}，达到 ${mid}，不用再移石头。${ok ? '移走数量在限额内。' : '移走数量已超过限额。'}`,
      });

      if (ok) {
        ans = mid;
        bestRemoved = removed.slice();
        lo = mid + 1;
      } else hi = mid - 1;
      snap({
        line: ok ? 11 : 12,
        phase: 'move',
        mid,
        last,
        cnt,
        ok,
        removed: removed.slice(),
        live: ok ? `可行 → 答案抬到 <b>${mid}</b>，下界提到 ${lo}` : `不可行 → 上界压到 ${hi}`,
        note: lo > hi ? `搜索结束，最大的可行距离是 ${ans}。` : `下一轮只需检查 [${lo}, ${hi}]。`,
      });
    }

    snap({
      line: 14,
      phase: 'done',
      lo,
      hi,
      ans,
      mid: 0,
      removed: bestRemoved,
      live: `答案 = <b>${ans}</b>`,
      note: `移走 ${bestRemoved.join('、')} 后，最短一跳是 ${ans}。再增加 1，就需要移走更多石头。`,
    });
    return { frames, vb: '0 0 600 352' };
  }

  function rockDraw(svg, f) {
    const X0 = 76,
      X1 = 572,
      Y = 170;
    const px = (v) => X0 + (v / ROCK_L) * (X1 - X0);
    const OP = {
      init: [1, 1, 1, 1],
      mid: [1, 1, 0.45, 0.5],
      sweep: [0.25, 1, 1, 0.25],
      verdict: [0.35, 0.35, 1, 1],
      move: [1, 0.3, 0.3, 1],
      done: [1, 0, 1, 1],
    }[f.phase] || [1, 1, 1, 1];

    const mk = (o) => {
      const g = E('g', { opacity: o });
      svg.appendChild(g);
      return g;
    };
    const gI = mk(OP[0]),
      gC = mk(OP[1]),
      gR = mk(OP[2]),
      gS = mk(OP[3]);

    /* ── 1. 搜索区间 ── */
    gI.appendChild(E('text', { x: X0 - 16, y: 40, 'text-anchor': 'end', class: 'ax' }, '搜索区间'));
    if (f.lo <= f.hi) {
      gI.appendChild(
        E('rect', {
          x: px(f.lo),
          y: 25,
          width: Math.max(3, px(f.hi) - px(f.lo)),
          height: 14,
          rx: 7,
          fill: '#7c8cff',
          'fill-opacity': 0.35,
        }),
      );
      gI.appendChild(E('text', { x: px(f.lo), y: 18, 'text-anchor': 'middle', class: 'ax' }, String(f.lo)));
      gI.appendChild(E('text', { x: px(f.hi), y: 18, 'text-anchor': 'middle', class: 'ax' }, String(f.hi)));
    }

    /* ── 2. 候选 d ── */
    if (f.mid) {
      gC.appendChild(E('text', { x: X0 - 16, y: 83, 'text-anchor': 'end', class: 'ax' }, '候选 d'));
      gC.appendChild(
        E('line', {
          x1: X0,
          y1: 79,
          x2: px(f.mid),
          y2: 79,
          stroke: '#f0a24a',
          'stroke-width': 3,
          'stroke-linecap': 'round',
        }),
      );
      gC.appendChild(
        E('text', { x: px(f.mid) + 11, y: 84, fill: '#f0a24a', 'font-size': 13 }, 'd = ' + f.mid),
      );
    }

    /* ── 3. 数轴 ── */
    gR.appendChild(E('text', { x: X0 - 16, y: Y + 5, 'text-anchor': 'end', class: 'ax' }, '位置'));
    gR.appendChild(E('line', { x1: X0, y1: Y, x2: X1, y2: Y, stroke: '#243044', 'stroke-width': 1.4 }));

    if (f.last > 0) {
      gR.appendChild(
        E('line', {
          x1: px(0),
          y1: Y,
          x2: px(f.last),
          y2: Y,
          stroke: '#2f8f79',
          'stroke-width': 4.5,
          'stroke-linecap': 'round',
        }),
      );
      gR.appendChild(
        E(
          'text',
          { x: px(f.last), y: Y - 66, 'text-anchor': 'middle', fill: '#45c2a8', 'font-size': 10 },
          '停在这里',
        ),
      );
    }

    if (f.phase === 'sweep' && f.cur > f.last) {
      const col = f.bad ? '#e06b5a' : '#f0a24a';
      gR.appendChild(
        E('line', {
          x1: px(f.last),
          y1: Y,
          x2: px(f.cur),
          y2: Y,
          stroke: col,
          'stroke-width': 3,
          'stroke-dasharray': '5 4',
        }),
      );
      gR.appendChild(
        E('path', {
          d: `M${px(f.last)},${Y - 26} L${px(f.last)},${Y - 38} L${px(f.cur)},${Y - 38} L${px(f.cur)},${Y - 26}`,
          fill: 'none',
          stroke: col,
          'stroke-width': 1.2,
          'stroke-opacity': 0.85,
        }),
      );
      gR.appendChild(
        E(
          'text',
          {
            x: (px(f.last) + px(f.cur)) / 2,
            y: Y - 45,
            'text-anchor': 'middle',
            fill: col,
            'font-size': 13,
          },
          `${f.gap} ${f.bad ? '<' : '≥'} ${f.mid}  ${f.bad ? '✗' : '✓'}`,
        ),
      );
    }

    const rock = (v, state) => {
      const x = px(v);
      let fill = '#0e161d',
        stroke = '#25303f',
        tc = '#7b8899';
      if (state === 'kept') {
        fill = '#0f2721';
        stroke = '#2f8f79';
        tc = '#8fe0cd';
      }
      if (state === 'removed') {
        fill = '#2a1414';
        stroke = '#e06b5a';
        tc = '#e06b5a';
      }
      if (state === 'cur') {
        fill = '#241a10';
        stroke = '#f0a24a';
        tc = '#ffd7a3';
      }
      if (state === 'faint') {
        fill = '#0b1016';
        stroke = '#161e29';
        tc = '#4e5a6b';
      }
      gR.appendChild(
        E('circle', { cx: x, cy: Y, r: 8.5, fill, stroke, 'stroke-width': state === 'cur' ? 2.2 : 1.5 }),
      );
      if (state === 'removed') {
        gR.appendChild(
          E('line', {
            x1: x - 4.5,
            y1: Y - 4.5,
            x2: x + 4.5,
            y2: Y + 4.5,
            stroke: '#e06b5a',
            'stroke-width': 1.7,
          }),
        );
        gR.appendChild(
          E('line', {
            x1: x - 4.5,
            y1: Y + 4.5,
            x2: x + 4.5,
            y2: Y - 4.5,
            stroke: '#e06b5a',
            'stroke-width': 1.7,
          }),
        );
      }
      gR.appendChild(E('text', { x, y: Y + 26, 'text-anchor': 'middle', class: 'ax' }, String(v)));
    };

    const fixed = (v) => {
      const x = px(v);
      gR.appendChild(
        E('rect', {
          x: x - 6,
          y: Y - 6,
          width: 12,
          height: 12,
          rx: 2,
          fill: '#0f2721',
          stroke: '#2f8f79',
          'stroke-width': 1.5,
        }),
      );
      gR.appendChild(E('text', { x, y: Y + 26, 'text-anchor': 'middle', class: 'ax' }, String(v)));
    };
    fixed(0);
    fixed(ROCK_L);

    for (const r of ROCKS) {
      let st = 'idle';
      if (f.removed.includes(r)) st = 'removed';
      else if (f.phase === 'done' || r <= f.last) st = 'kept';
      else if (f.phase === 'sweep') st = 'faint';
      if (r === f.cur && f.phase === 'sweep') st = 'cur';
      rock(r, st);
    }

    /* ── 4. 可行性条 ── */
    const SY = 246,
      SW = (X1 - X0) / ROCK_L;
    gS.appendChild(E('text', { x: X0 - 16, y: SY + 19, 'text-anchor': 'end', class: 'ax' }, '可行性'));
    for (let d = 1; d <= ROCK_L; d++) {
      const x = X0 + (d - 1) * SW;
      const ok = f.tested[d];
      const isCur = d === f.mid && f.phase !== 'done';
      let fill = '#0d1219',
        stroke = '#1a2330',
        tc = '#3f4b5c';
      if (ok === true) {
        fill = '#0f2721';
        stroke = '#2a6156';
        tc = '#45c2a8';
      }
      if (ok === false) {
        fill = '#2a1414';
        stroke = '#5c2a26';
        tc = '#e06b5a';
      }
      if (isCur) stroke = '#f0a24a';
      gS.appendChild(
        E('rect', {
          x: x + 1,
          y: SY,
          width: SW - 2,
          height: 34,
          rx: 3,
          fill,
          stroke,
          'stroke-width': isCur ? 2 : 1,
        }),
      );
      if (ok !== undefined) {
        gS.appendChild(
          E(
            'text',
            { x: x + SW / 2, y: SY + 23, 'text-anchor': 'middle', fill: tc, 'font-size': 14 },
            ok ? '✓' : '✗',
          ),
        );
      }
    }
    for (const v of [1, 5, 10, 15, 20, 25]) {
      gS.appendChild(E('text', { x: px(v), y: SY + 46, 'text-anchor': 'middle', class: 'ax' }, String(v)));
    }
    svg.appendChild(
      E(
        'text',
        {
          x: 300,
          y: SY + 72,
          'text-anchor': 'middle',
          class: 'ax',
        },
        'd 越小越容易：✓ 一定连在左边，✗ 一定连在右边，分界线就是答案',
      ),
    );
  }
  function bars(svg, vals, o) {
    o = o || {};
    const n = vals.length,
      W = Math.min(56, (470 - (n - 1) * 10) / n),
      GAP = 10;
    const total = n * W + (n - 1) * GAP,
      X0 = (600 - total) / 2;
    const baseY = o.baseY || 250,
      maxV = o.maxV || Math.max.apply(null, vals.concat([1]));
    const pos = [],
      tops = [];
    vals.forEach(function (v, i) {
      const h = Math.max(12, (v / maxV) * 150),
        x = X0 + i * (W + GAP),
        y = baseY - h;
      pos.push(x + W / 2);
      tops.push(y);
      const st = (o.style && o.style(i, v)) || {};
      rct(svg, x, y, W, h, {
        fill: st.fill || '#16202b',
        stroke: st.stroke || '#2e4256',
        'stroke-width': st.sw || 1,
      });
      txc(svg, x + W / 2, y - 9, v, { fill: st.tc || '#dbe4ef', 'font-size': 13.5 });
      if (o.idx !== false) txc(svg, x + W / 2, baseY + 22, o.zeroBased ? i : i + 1, { class: 'ax' });
      if (o.sub && o.sub[i] != null)
        txc(svg, x + W / 2, baseY + 42, o.sub[i], { class: 'ax', 'font-size': 11 });
    });
    return { X0: X0, W: W, GAP: GAP, baseY: baseY, pos: pos, tops: tops, total: total };
  }
  function rct(s, x, y, w, h, o) {
    s.appendChild(
      E(
        'rect',
        Object.assign(
          { x, y, width: w, height: h, rx: 6, fill: '#16202b', stroke: '#2e4256', 'stroke-width': 1 },
          o || {},
        ),
      ),
    );
  }
  function txc(s, x, y, t, o) {
    s.appendChild(
      E(
        'text',
        Object.assign({ x, y, 'text-anchor': 'middle', fill: '#cfd8e4', 'font-size': 13 }, o || {}),
        String(t),
      ),
    );
  }

  /* ---------------- 题目、代码和绘图入口 ---------------- */
  const PROBLEMS = {
    ski: {
      id: 'P1434',
      name: '滑雪',
      color: '#ab7800',
      level: '黄 · 普及',
      title: '按高度递推',
      code: [
        'int H = 5, W = 5, f[5][5] = {}; // h 为图中的高度表',
        'struct Cell { int v, x, y; };',
        'vector<Cell> ord;',
        'for (int x = 0; x < H; x++)',
        '  for (int y = 0; y < W; y++) ord.push_back({h[x][y], x, y});',
        'sort(ord.begin(), ord.end(), [](Cell a, Cell b) { return a.v < b.v; });',
        'for (auto c : ord) {',
        '  f[c.x][c.y] = 1;',
        '  for (int d = 0; d < 4; d++) {',
        '    int nx = c.x + dx[d], ny = c.y + dy[d];',
        '    if (nx >= 0 && nx < H && ny >= 0 && ny < W && h[nx][ny] < c.v)',
        '      f[c.x][c.y] = max(f[c.x][c.y], f[nx][ny] + 1);',
        '  }',
        '}',
        'int ans = 0; for (auto c : ord) ans = max(ans, f[c.x][c.y]);',
        'cout << ans;',
      ],
      build: skiBuild,
      draw: skiDraw,
      btitle: '网格 · 高度与 f 值',
    },
    merge: {
      id: 'P1090',
      name: '合并果子',
      color: '#ab7800',
      level: '黄 · 普及',
      title: '贪心 + 小根堆',
      code: [
        'priority_queue<int, vector<int>, greater<int>> q;',
        'for (int x : a) q.push(x);',
        'long long ans = 0;',
        'while (q.size() > 1) {',
        '  int x = q.top(); q.pop();',
        '  int y = q.top(); q.pop();',
        '  ans += x + y;',
        '  q.push(x + y);',
        '}',
        'cout << ans;',
      ],
      build: mergeBuild,
      draw: mergeDraw,
      btitle: '堆 · 从小到大',
    },
    rock: {
      id: 'P2678',
      name: '跳石头',
      color: '#ab7800',
      level: '黄 · 普及',
      title: '二分答案',
      code: [
        'int L = 25, M = 2;',
        'int d[] = {0, 2, 11, 14, 17, 21, 25};',
        'int lo = 1, hi = L, ans = 0;',
        'while (lo <= hi) {',
        '  int mid = (lo + hi) / 2;',
        '  int cnt = 0, last = 0;',
        '  for (int i = 1; i <= 5; i++)',
        '    if (d[i] - last < mid) cnt++;',
        '    else last = d[i];',
        '  if (L - last < mid) cnt++;',
        '  if (cnt <= M) { ans = mid; lo = mid + 1; }',
        '  else hi = mid - 1;',
        '}',
        'cout << ans;',
      ],
      build: rockBuild,
      draw: rockDraw,
      btitle: '数轴 · 二分答案',
    },
    p1048: {
      id: 'P1048',
      name: '采药',
      color: 'darkorange',
      level: '橙 · 普及−',
      title: '0/1 背包',
      code: [
        'int T = 8, m = 5;',
        'int w[6] = {0,2,3,4,1,5}, v[6] = {0,3,4,6,2,7};',
        'int dp[6][9] = {};',
        'for (int i = 1; i <= m; i++)',
        '  for (int j = 0; j <= T; j++) {',
        '    dp[i][j] = dp[i-1][j];',
        '    if (j >= w[i])',
        '      dp[i][j] = max(dp[i][j], dp[i-1][j-w[i]] + v[i]);',
        '  }',
        'cout << dp[m][T];',
        'int t = T; vector<int> chosen;',
        'for (int i = m; i > 0; --i) {',
        '  if (dp[i][t] == dp[i-1][t]) continue;',
        '  chosen.push_back(i); t -= w[i];',
        '}',
        'reverse(chosen.begin(), chosen.end());',
      ],
      build() {
        const N = 5,
          T = 8,
          W = [0, 2, 3, 4, 1, 5],
          V = [0, 3, 4, 6, 2, 7];
        const dp = Array.from({ length: N + 1 }, () => new Array(T + 1).fill(0));
        const frames = [];
        const snap = (o) =>
          frames.push(
            Object.assign({ line: 6, i: -1, j: -1, src: [], path: [], chosen: [], live: '', note: '' }, o, {
              dp: dp.map((r) => r.slice()),
            }),
          );
        snap({
          line: 3,
          live: '第 0 行全是 0：一株都不采',
          note: '行号是可选的前几株，列号是可用分钟数。第 0 行没有药材，再多时间也换不到价值。',
        });
        for (let i = 1; i <= N; i++)
          for (let j = 0; j <= T; j++) {
            const skip = dp[i - 1][j];
            const can = j >= W[i];
            const take = can ? dp[i - 1][j - W[i]] + V[i] : -1;
            const src = [[i - 1, j]];
            if (can) src.push([i - 1, j - W[i]]);
            dp[i][j] = Math.max(skip, take);
            snap({
              line: can ? 8 : 6,
              i,
              j,
              src,
              live: can
                ? `dp[${i}][${j}] = max(不采 ${skip}, 采 ${take}) = <b>${dp[i][j]}</b>`
                : `dp[${i}][${j}] = ${skip}　容量 ${j} 装不下第 ${i} 株`,
              note: can
                ? `采它用 ${W[i]} 分钟，剩余 ${j - W[i]} 分钟看上一行：${dp[i - 1][j - W[i]]} + ${V[i]} = ${take}。${take === skip ? '两种选法一样好。' : take > skip ? '比不采多 ' + (take - skip) + '。' : '还不如不采。'}`
                : `只有 ${j} 分钟，少于所需的 ${W[i]} 分钟，只能沿用上一行同一列的值。`,
            });
          }
        let i = N,
          j = T;
        const chosen = [],
          path = [[i, j]];
        snap({
          line: 10,
          i,
          j,
          src: [],
          path: path.slice(),
          chosen: [],
          live: `答案 = <b>${dp[N][T]}</b>　现在从右下角倒着走回去`,
          note: '题目只要求最大价值。下面额外回溯一组方案，相等时优先不采当前这株。',
        });
        while (i > 0) {
          if (dp[i][j] === dp[i - 1][j]) {
            snap({
              line: 13,
              i,
              j,
              src: [[i - 1, j]],
              path: path.slice(),
              chosen: chosen.slice(),
              live: `第 ${i} 株：dp[${i}][${j}] = dp[${i - 1}][${j}]　→　<b>没采</b>`,
              note: `不采也能达到 ${dp[i][j]}，保留 ${j} 分钟，继续向上一行找。`,
            });
            i--;
          } else {
            chosen.push(i);
            snap({
              line: 14,
              i,
              j,
              src: [[i - 1, j - W[i]]],
              path: path.slice(),
              chosen: chosen.slice(),
              live: `第 ${i} 株：<b>采了它</b>，跳回 dp[${i - 1}][${j - W[i]}]`,
              note: `花掉 ${W[i]} 时间，得到 ${V[i]} 价值`,
            });
            j -= W[i];
            i--;
          }
          path.push([i, j]);
        }
        const cl = chosen.slice().sort(function (a, b) {
          return a - b;
        });
        snap({
          line: 16,
          i: 0,
          j: 0,
          src: [],
          path: path.slice(),
          chosen: chosen.slice(),
          live: `采第 <b>${cl.join('、')}</b> 株，总价值 ${dp[N][T]}`,
          note: '回溯时从后往前选，翻转后按原编号排列。用时 3 + 4 + 1 = 8 分钟。',
        });
        return { frames, vb: '0 0 600 370' };
      },
      draw(svg, f) {
        const N = 5,
          T = 8,
          X0 = 104,
          Y0 = 92,
          CW = 52,
          CH = 38;
        txc(svg, X0 - 30, Y0 - 16, 'i\\j', { class: 'ax' });
        for (let j = 0; j <= T; j++) txc(svg, X0 + j * CW + CW / 2, Y0 - 14, j, { class: 'ax' });
        for (let i = 0; i <= N; i++) {
          txc(svg, X0 - 18, Y0 + i * CH + CH / 2 + 4, i, { class: 'ax' });
          for (let j = 0; j <= T; j++) {
            const done = f.path.length > 0 || i === 0 || (f.i > 0 && (i < f.i || (i === f.i && j <= f.j)));
            const src = f.src.some(function (s) {
              return s[0] === i && s[1] === j;
            });
            const cur = f.i === i && f.j === j;
            const onPath = (f.path || []).some(function (p) {
              return p[0] === i && p[1] === j;
            });
            let fill = '#0d141b',
              stroke = '#1b2430',
              tc = '#66748a';
            if (done) {
              fill = '#0e1c1c';
              stroke = '#20403a';
              tc = '#8ad9c5';
            }
            if (src) {
              fill = '#0f2721';
              stroke = '#45c2a8';
              tc = '#bff3e4';
            }
            if (onPath) {
              stroke = '#e06b5a';
            }
            if (cur) {
              fill = '#241a10';
              stroke = '#f0a24a';
              tc = '#ffd7a3';
            }
            rct(svg, X0 + j * CW + 1.5, Y0 + i * CH + 1.5, CW - 3, CH - 3, {
              fill,
              stroke,
              'stroke-width': cur || onPath ? 2 : 1,
            });
            txc(svg, X0 + j * CW + CW / 2, Y0 + i * CH + CH / 2 + 5, done ? f.dp[i][j] : '', {
              fill: tc,
              'font-size': 13,
            });
          }
        }
        txc(svg, 330, 34, 'dp[前 i 株][时间上限 j]', { class: 'ax' });
        txc(svg, 300, 340, '绿格 = 上一行的候选　　红框 = 回溯路径　　橙格 = 当前格', { class: 'ax' });
        if (f.chosen && f.chosen.length) {
          txc(
            svg,
            520,
            34,
            '采：' +
              f.chosen
                .slice()
                .sort(function (a, b) {
                  return a - b;
                })
                .join(' '),
            { fill: '#9fe3d5', 'font-size': 12, 'text-anchor': 'end' },
          );
        }
      },
      btitle: '背包表 · 采与不采',
    },
    p2758: {
      id: 'P2758',
      name: '编辑距离',
      color: '#ab7800',
      level: '黄 · 普及',
      title: '双串 DP',
      code: [
        'string A = "horse", B = "ros"; int n = 5, m = 3, dp[6][4];',
        'for (int i = 0; i <= n; i++) dp[i][0] = i;',
        'for (int j = 0; j <= m; j++) dp[0][j] = j;',
        'for (int i = 1; i <= n; i++)',
        '  for (int j = 1; j <= m; j++) {',
        '    if (A[i-1] == B[j-1]) dp[i][j] = dp[i-1][j-1];',
        '    else dp[i][j] = min({dp[i-1][j-1], dp[i-1][j], dp[i][j-1]}) + 1;',
        '  }',
        'cout << dp[n][m];',
      ],
      build() {
        const A = 'horse',
          B = 'ros',
          n = 5,
          m = 3;
        const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
        for (let i = 0; i <= n; i++) dp[i][0] = i;
        for (let j = 0; j <= m; j++) dp[0][j] = j;
        const frames = [];
        const snap = (o) =>
          frames.push(
            Object.assign({ line: 6, i: -1, j: -1, src: [], same: false, live: '', note: '' }, o, {
              dp: dp.map((r) => r.slice()),
            }),
          );
        snap({
          line: 3,
          live: '首行：从空串插入 j 个字符。首列：从原串删去 i 个字符。',
          note: '横轴是目标串的前缀，纵轴是原串的前缀；第 0 行或列表示空串。',
        });
        for (let i = 1; i <= n; i++)
          for (let j = 1; j <= m; j++) {
            const same = A[i - 1] === B[j - 1];
            const src = [[i - 1, j - 1]];
            if (same) dp[i][j] = dp[i - 1][j - 1];
            else {
              src.push([i - 1, j], [i, j - 1]);
              dp[i][j] = Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]) + 1;
            }
            snap({
              line: same ? 6 : 7,
              i,
              j,
              src,
              same,
              live: same
                ? `"${A[i - 1]}" = "${B[j - 1]}"　→　抄左上 = <b>${dp[i][j]}</b>`
                : `"${A[i - 1]}" ≠ "${B[j - 1]}"　→　三取小 +1 = <b>${dp[i][j]}</b>`,
              note: same
                ? `末尾已匹配，直接沿用 dp[${i - 1}][${j - 1}]。`
                : `把 ${A.slice(0, i)} 变成 ${B.slice(0, j)}：最后一步若替换、删除、插入，总代价分别为 ${dp[i - 1][j - 1] + 1}、${dp[i - 1][j] + 1}、${dp[i][j - 1] + 1}，取最小。`,
            });
          }
        snap({
          line: 9,
          i: n,
          j: m,
          src: [],
          same: false,
          live: `答案 = <b>${dp[n][m]}</b>`,
          note: '两串都取完整前缀：horse → rorse → rose → ros，一次替换、两次删除。',
        });
        return { frames, vb: '0 0 600 384' };
      },
      draw(svg, f) {
        const A = 'horse',
          B = 'ros',
          n = 5,
          m = 3;
        const X0 = 168,
          Y0 = 92,
          CW = 70,
          CH = 44;
        for (let j = 0; j <= m; j++)
          txc(svg, X0 + j * CW + CW / 2, Y0 - 16, j === 0 ? '∅' : B[j - 1], {
            class: 'ax',
            'font-size': 12,
          });
        for (let i = 0; i <= n; i++) {
          txc(svg, X0 - 26, Y0 + i * CH + CH / 2 + 4, i === 0 ? '∅' : A[i - 1], {
            class: 'ax',
            'font-size': 12,
          });
          for (let j = 0; j <= m; j++) {
            const done = i === 0 || j === 0 || i < f.i || (i === f.i && j <= f.j);
            const src = f.src.some((s) => s[0] === i && s[1] === j);
            const cur = f.i === i && f.j === j;
            let fill = '#0d141b',
              stroke = '#1b2430',
              tc = '#66748a';
            if (done) {
              fill = '#0e1c1c';
              stroke = '#20403a';
              tc = '#8ad9c5';
            }
            if (src) {
              fill = '#0f2721';
              stroke = '#45c2a8';
              tc = '#bff3e4';
            }
            if (cur) {
              fill = f.same ? '#0f2721' : '#241a10';
              stroke = f.same ? '#45c2a8' : '#f0a24a';
              tc = '#ffd7a3';
            }
            rct(svg, X0 + j * CW + 2, Y0 + i * CH + 2, CW - 4, CH - 4, {
              fill,
              stroke,
              'stroke-width': cur ? 2 : 1,
            });
            txc(svg, X0 + j * CW + CW / 2, Y0 + i * CH + CH / 2 + 5, done ? f.dp[i][j] : '', {
              fill: tc,
              'font-size': 15,
            });
          }
        }
        txc(svg, 300, 40, '行 = A 的前缀　列 = B 的前缀', { class: 'ax' });
      },
      btitle: 'A → B 的代价表',
    },
    p1216: {
      id: 'P1216',
      name: '数字三角形',
      color: 'darkorange',
      level: '橙 · 普及−',
      title: '自底向上 DP',
      code: [
        'int a[5][5] = {{7},{3,8},{8,1,0},{2,7,4,4},{4,5,2,6,5}};',
        'for (int i = 3; i >= 0; i--)',
        '  for (int j = 0; j <= i; j++)',
        '    a[i][j] += max(a[i+1][j], a[i+1][j+1]);',
        'cout << a[0][0];',
      ],
      build() {
        const A = [[7], [3, 8], [8, 1, 0], [2, 7, 4, 4], [4, 5, 2, 6, 5]];
        const a = A.map((r) => r.slice());
        const frames = [];
        const snap = (o) =>
          frames.push(
            Object.assign({ line: 4, i: -1, j: -1, src: [], live: '', note: '' }, o, {
              a: a.map((r) => r.slice()),
            }),
          );
        snap({
          line: 1,
          live: '底行不再往下走，保留原数',
          note: '每个数即从该位置到底的最大路径和。上面各行还没算，先看倒数第二行。',
        });
        for (let i = 3; i >= 0; i--)
          for (let j = 0; j <= i; j++) {
            const l = a[i + 1][j],
              r = a[i + 1][j + 1],
              m = Math.max(l, r);
            const base = a[i][j];
            a[i][j] += m;
            snap({
              line: 4,
              i,
              j,
              src: [
                [i + 1, j],
                [i + 1, j + 1],
              ],
              live: `(${i},${j})：${base} + max(${l}, ${r}) = <b>${a[i][j]}</b>`,
              note: l === r ? '两条路线同样好' : m === l ? '走左下更大' : '走右下更大',
            });
          }
        snap({
          line: 5,
          i: 0,
          j: 0,
          src: [],
          live: `答案 = <b>${a[0][0]}</b>`,
          note: '从顶部出发，沿 7 → 3 → 8 → 7 → 5 达到 30。第二行的 3 比 8 小，后面却能拿到更多。',
        });
        return { frames, vb: '0 0 600 400' };
      },
      draw(svg, f) {
        const CX = 300,
          Y0 = 46,
          CH = 64,
          C = 62;
        for (let i = 0; i < 5; i++)
          for (let j = 0; j <= i; j++) {
            const x = CX + (j - i / 2) * (C + 8) - C / 2,
              y = Y0 + i * CH;
            const touched = f.i < 0 ? i === 4 : i > f.i || (i === f.i && j < f.j);
            const src = f.src.some((s) => s[0] === i && s[1] === j);
            const cur = f.i === i && f.j === j;
            let fill = '#0d141b',
              stroke = '#1b2430',
              tc = '#66748a';
            if (touched) {
              fill = '#0e1c1c';
              stroke = '#20403a';
              tc = '#8ad9c5';
            }
            if (src) {
              fill = '#0f2721';
              stroke = '#45c2a8';
              tc = '#bff3e4';
            }
            if (cur) {
              fill = '#241a10';
              stroke = '#f0a24a';
              tc = '#ffd7a3';
            }
            rct(svg, x, y, C, C, { fill, stroke, 'stroke-width': cur ? 2 : 1 });
            txc(svg, x + C / 2, y + C / 2 + 6, f.a[i][j], { fill: tc, 'font-size': 16 });
          }
        txc(svg, 300, 390, '绿 = 已经算好　橙 = 正在更新', { class: 'ax' });
      },
      btitle: '三角形 · 从下往上',
    },
    p1605: {
      id: 'P1605',
      name: '迷宫',
      color: 'darkorange',
      level: '橙 · 普及−',
      title: 'DFS + 回溯',
      code: [
        'int vis[5][5] = {}, ans = 0;',
        'void dfs(int x, int y) {',
        '  if (x == 4 && y == 4) { ans++; return; }',
        '  for (int d = 0; d < 4; d++) {',
        '    int nx = x + dx[d], ny = y + dy[d];',
        '    if (nx < 0 || nx >= 5 || ny < 0 || ny >= 5) continue;',
        '    if (G[nx][ny] || vis[nx][ny]) continue;',
        '    vis[nx][ny] = 1; dfs(nx, ny);',
        '    vis[nx][ny] = 0;',
        '  }',
        '}',
        'void solve() {',
        '  vis[0][0] = 1; dfs(0, 0);',
        '  cout << ans;',
        '}',
      ],
      build() {
        const G = [
          [0, 0, 0, 0, 0],
          [0, 1, 0, 1, 0],
          [0, 1, 0, 0, 0],
          [0, 0, 1, 1, 0],
          [1, 0, 0, 0, 0],
        ];
        const vis = Array.from({ length: 5 }, () => new Array(5).fill(false));
        const frames = [],
          rec = [];
        let ans = 0;
        const snap = (o) =>
          frames.push(
            Object.assign({ line: 5, x: -1, y: -1, live: '', note: '' }, o, {
              vis: vis.map((r) => r.slice()),
              rec: rec.slice(),
              ans,
            }),
          );
        snap({
          line: 13,
          live: '从 (0,0) 出发',
          note: '先标记起点，避免绕一圈又回到起点。G 中的 1 表示障碍。',
        });
        const dx = [-1, 1, 0, 0],
          dy = [0, 0, -1, 1];
        function dfs(x, y) {
          if (x === 4 && y === 4) {
            ans++;
            snap({
              line: 3,
              x,
              y,
              live: `到终点 → 累计 <b>${ans}</b> 条`,
              note: '这条路已经完整，记一次就返回。上一层会撤销终点标记，让其他路线也能到达。',
            });
            return;
          }
          for (let d = 0; d < 4; d++) {
            const nx = x + dx[d],
              ny = y + dy[d];
            if (nx < 0 || nx > 4 || ny < 0 || ny > 4) continue;
            if (G[nx][ny] === 1 || vis[nx][ny]) continue;
            vis[nx][ny] = true;
            rec.push([nx, ny]);
            snap({
              line: 8,
              x: nx,
              y: ny,
              live: `走进 (${nx}, ${ny})`,
              note: `从 (${x},${y}) 出发，这一格不是障碍，也没在本条路上走过。标记后再往下搜。`,
            });
            dfs(nx, ny);
            vis[nx][ny] = false;
            rec.pop();
            snap({ line: 9, x, y, live: `从 (${nx}, ${ny}) 退回来`, note: '回溯：格子恢复成未访问' });
          }
        }
        vis[0][0] = true;
        rec.push([0, 0]);
        dfs(0, 0);
        snap({
          line: 14,
          x: -1,
          y: -1,
          live: `共 <b>${ans}</b> 条路径`,
          note: '从起点向下能找到 1 条，向右能找到 2 条。不同路线可以共用同一段路。',
        });
        let out = frames;
        if (frames.length > 90) {
          const step = Math.ceil(frames.length / 90);
          out = frames.filter((_, i) => i % step === 0 || i === frames.length - 1);
        }
        return { frames: out, vb: '0 0 600 430', answer: ans };
      },
      draw(svg, f) {
        const G = [
          [0, 0, 0, 0, 0],
          [0, 1, 0, 1, 0],
          [0, 1, 0, 0, 0],
          [0, 0, 1, 1, 0],
          [1, 0, 0, 0, 0],
        ];
        const X0 = 128,
          Y0 = 44,
          C = 66,
          GAP = 6;
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < 5; j++) {
            const x = X0 + j * (C + GAP),
              y = Y0 + i * (C + GAP);
            const wall = G[i][j] === 1;
            const seen = f.vis[i][j];
            const cur = f.x === i && f.y === j;
            let fill = '#0d141b',
              stroke = '#1b2430';
            if (wall) {
              fill = '#1a1010';
              stroke = '#3a2020';
            } else if (seen) {
              fill = '#0f2721';
              stroke = '#2f8f79';
            }
            if (i === 0 && j === 0) {
              fill = '#123029';
              stroke = '#45c2a8';
            }
            if (i === 4 && j === 4) {
              fill = '#241a10';
              stroke = '#976938';
            }
            if (cur) {
              stroke = '#f0a24a';
            }
            rct(svg, x, y, C, C, { fill, stroke, 'stroke-width': cur ? 2.4 : 1 });
            if (i === 0 && j === 0)
              txc(svg, x + C / 2, y + C / 2 + 5, '起', { fill: '#8fe0cd', 'font-size': 15 });
            else if (i === 4 && j === 4)
              txc(svg, x + C / 2, y + C / 2 + 5, '终', { fill: '#ffd7a3', 'font-size': 15 });
            else if (wall) txc(svg, x + C / 2, y + C / 2 + 5, '✕', { fill: '#ed9999', 'font-size': 15 });
          }
        for (let k = 0; k < 5; k++) {
          txc(svg, X0 + k * (C + GAP) + C / 2, Y0 - 12, k, { class: 'ax' });
          txc(svg, X0 - 18, Y0 + k * (C + GAP) + C / 2 + 4, k, { class: 'ax' });
        }
        if (f.rec.length > 1) {
          const pts = f.rec
            .map(([i, j]) => `${X0 + j * (C + GAP) + C / 2},${Y0 + i * (C + GAP) + C / 2 - 14}`)
            .join(' ');
          svg.appendChild(
            E('polyline', {
              points: pts,
              fill: 'none',
              stroke: '#7de0c1',
              'stroke-width': 3,
              'stroke-linejoin': 'round',
            }),
          );
          for (const [i, j] of f.rec)
            svg.appendChild(
              E('circle', {
                cx: X0 + j * (C + GAP) + C / 2,
                cy: Y0 + i * (C + GAP) + C / 2 - 14,
                r: 4,
                fill: '#7de0c1',
              }),
            );
        }
        txc(svg, 300, 412, `绿线 = 当前路线　橙框 = 当前位置　已找到 ${f.ans} 条`, { class: 'ax' });
      },
      btitle: '5×5 迷宫 · 深搜与回溯',
    },
    p1094: {
      id: 'P1094',
      name: '纪念品分组',
      color: 'darkorange',
      level: '橙 · 普及−',
      title: '排序 + 双指针',
      code: [
        'sort(a, a + n);',
        'int l = 0, r = n - 1, ans = 0;',
        'while (l <= r) {',
        '  if (l == r) { ans++; break; }',
        '  if (a[l] + a[r] <= w) { ans++; l++; r--; }',
        '  else { ans++; r--; }',
        '}',
        'cout << ans;',
      ],
      build() {
        const A = [46, 82, 24, 16, 70, 38, 54, 10, 95].sort((x, y) => x - y),
          L = 100;
        const frames = [];
        let l = 0,
          r = A.length - 1,
          ans = 0;
        const snap = (o) =>
          frames.push(Object.assign({ line: 3, A, l, r, ans, pair: [], live: '', note: '' }, o));
        snap({ line: 1, live: '先排序', note: '之后每一步都从两端取' });
        while (l <= r) {
          if (l === r) {
            ans++;
            snap({
              line: 4,
              l,
              r,
              live: `只剩 ${A[l]} → 单独一组`,
              note: '左右指向同一件，不能和自己配对。',
            });
            break;
          }
          const sum = A[l] + A[r];
          if (sum <= L) {
            ans++;
            l++;
            r--;
            snap({
              line: 5,
              l: l - 1,
              r: r + 1,
              ans,
              pair: [l - 1, r + 1],
              live: `${A[l - 1]} + ${A[r + 1]} = ${sum} ≤ ${L} → 凑一组`,
              note: `两端一起移向中间，已经分出 ${ans} 组，剩 ${r - l + 1} 件。`,
            });
          } else {
            ans++;
            r--;
            snap({
              line: 6,
              l,
              r: r + 1,
              ans,
              live: `${A[l]} + ${A[r + 1]} = ${sum} > ${L} → 贵的单走`,
              note: `最便宜的也配不上，${A[r + 1]} 必须独占一组。只移动右指针，${A[l]} 留到下一轮。`,
            });
          }
        }
        snap({
          line: 8,
          l: 0,
          r: -1,
          ans,
          pair: [],
          live: `答案 = <b>${ans}</b> 组`,
          note: '9 件最多两件一组，至少要 5 组。刚才用一件单放、四对合放达到了下界。',
        });
        return { frames, vb: '0 0 600 330' };
      },
      draw(svg, f) {
        const A = f.A;
        const g = bars(svg, A, {
          maxV: 100,
          zeroBased: true,
          sub: A.map(function () {
            return '';
          }),
          style: function (i) {
            const used = i < f.l || i > f.r;
            if (f.pair.indexOf(i) >= 0) return { fill: '#0f2721', stroke: '#45c2a8', tc: '#9fe3d5', sw: 2 };
            if (i === f.l) return { fill: '#2c2011', stroke: '#f0a24a', tc: '#ffd7a3', sw: 2.2 };
            if (i === f.r) return { fill: '#151a2c', stroke: '#7c8cff', tc: '#c3caff', sw: 2.2 };
            if (used) return { fill: '#0d1219', stroke: '#1a2330', tc: '#4a5566' };
            return {};
          },
        });
        if (f.l <= f.r) {
          txc(svg, g.pos[f.l], 300, 'l', { fill: '#f0a24a', 'font-size': 12 });
          txc(svg, g.pos[f.r], 300, 'r', { fill: '#7c8cff', 'font-size': 12 });
        }
        txc(svg, 300, 318, '黄 = 最便宜　紫 = 最贵　绿 = 本组配对　灰 = 已分组', { class: 'ax' });
      },
      btitle: '首尾双指针配对',
    },
    p1182: {
      id: 'P1182',
      name: '数列分段',
      color: '#ab7800',
      level: '黄 · 普及',
      title: '二分答案',
      code: [
        'long long lo = *max_element(a, a + n), hi = sum, ans = sum;',
        'while (lo <= hi) {',
        '  long long mid = lo + (hi - lo) / 2;',
        '  int cnt = 1; long long cur = 0;',
        '  for (int i = 0; i < n; i++) {',
        '    if (cur + a[i] <= mid) cur += a[i];',
        '    else { cnt++; cur = a[i]; }',
        '  }',
        '  if (cnt <= M) { ans = mid; hi = mid - 1; }',
        '  else lo = mid + 1;',
        '}',
        'cout << ans;',
      ],
      build() {
        const A = [4, 2, 4, 5, 1],
          M = 3;
        const frames = [];
        let lo = Math.max(...A),
          hi = A.reduce(function (a, b) {
            return a + b;
          }, 0),
          ans = hi;
        const cut = (x) => {
          const gs = [[A[0]]];
          let cur = A[0];
          for (let i = 1; i < A.length; i++) {
            if (cur + A[i] <= x) {
              cur += A[i];
              gs[gs.length - 1].push(A[i]);
            } else {
              cur = A[i];
              gs.push([A[i]]);
            }
          }
          return gs;
        };
        const snap = (o) =>
          frames.push(Object.assign({ line: 5, mid: 0, gs: [], ok: false, live: '', note: '' }, o));
        snap({
          line: 1,
          live: '在 [5, 16] 里二分每段和的上限',
          note: '单个数 5 不能拆开，所以上限至少是 5。所有数的和 16 一定够。',
        });
        while (lo <= hi) {
          const mid = Math.floor((lo + hi) / 2);
          const gs = cut(mid);
          const ok = gs.length <= M;
          snap({
            line: 5,
            mid,
            gs,
            ok,
            live: `mid = ${mid}：要切 <b>${gs.length}</b> 段 ${ok ? '≤' : '>'} M=${M} → ${ok ? '<span class="ok">可行</span>' : '<span class="no">太小</span>'}`,
            note:
              gs.length < M
                ? '现在少于三段。把一段再切开，只会让段和变小，所以能恰好切成三段。'
                : '每段尽量多装，超过上限才换到下一段。',
          });
          if (ok) {
            ans = mid;
            hi = mid - 1;
          } else lo = mid + 1;
          snap({
            line: ok ? 9 : 10,
            mid,
            gs,
            ok,
            live: ok ? `试试更小的上限 → hi = ${hi}` : `上限太小 → lo = ${lo}`,
            note: lo > hi ? `搜索结束，最小可行上限是 ${ans}。` : `下一次在 [${lo}, ${hi}] 中寻找。`,
          });
        }
        snap({
          line: 12,
          mid: ans,
          gs: cut(ans),
          ok: true,
          live: `答案 = <b>${ans}</b>`,
          note: '上限 5 时三段最多装 15，装不下总和 16；上限 6 恰好能切成三段。',
        });
        return { frames, vb: '0 0 600 320' };
      },
      draw(svg, f) {
        const A = [4, 2, 4, 5, 1];
        let gi = 0,
          idxInGroup = 0,
          best = 0;
        const color = ['#0f2721', '#2c2011', '#151a2c', '#1d2b3a'];
        const gs = f.gs.length ? f.gs : [[4, 2, 4, 5, 1]];
        const map = [];
        gs.forEach(function (g, k) {
          g.forEach(function () {
            map.push(k);
          });
        });
        const g = bars(svg, A, {
          maxV: 5,
          style: function (i) {
            const k = map[i] || 0;
            return { fill: color[k % 4], stroke: '#2f8f79', tc: '#cfe8e2' };
          },
        });
        gs.forEach(function (g, k) {
          const s = g.reduce(function (a, b) {
            return a + b;
          }, 0);
          if (s > best) best = s;
        });
        txc(svg, 300, 40, f.mid ? `上限 = ${f.mid}　切成 ${gs.length} 段` : '一段一段看', {
          fill: '#c2cddc',
          'font-size': 14,
        });
        let acc = 0;
        gs.forEach(function (gg, k) {
          acc += gg.length;
          if (k < gs.length - 1) {
            const x = (g.pos[acc - 1] + g.pos[acc]) / 2;
            svg.appendChild(
              E('line', {
                x1: x,
                y1: 96,
                x2: x,
                y2: 272,
                stroke: '#45c2a8',
                'stroke-width': 2,
                'stroke-dasharray': '4 4',
                'stroke-opacity': 0.85,
              }),
            );
          }
        });
        txc(svg, 300, 300, '虚线 = 切点　同一块颜色 = 同一段', { class: 'ax' });
      },
      btitle: '分段 · 每段同色',
    },
    p1020: {
      id: 'P1020',
      name: '导弹拦截',
      color: '#008340',
      level: '绿 · 普及+/提高−',
      title: '最长不上升子序列',
      code: [
        'int a[8] = {389, 207, 155, 300, 299, 170, 158, 65}, f[8] = {};',
        'for (int i = 0; i < 8; i++) {',
        '  f[i] = 1;',
        '  for (int j = 0; j < i; j++)',
        '    if (a[j] >= a[i]) f[i] = max(f[i], f[j] + 1);',
        '}',
        'int ans1 = *max_element(f, f + 8);',
        'vector<int> tails;  // 每套系统最后一枚的高度，严格上升',
        'for (int v : a) {',
        '  auto it = lower_bound(tails.begin(), tails.end(), v);',
        '  if (it == tails.end()) tails.push_back(v);  // 没有能接的系统，新开一套',
        '  else *it = v;  // 接在末尾最低的能接系统后面',
        '}',
        'int ans2 = (int)tails.size();',
        "cout << ans1 << ' ' << ans2;",
      ],
      build() {
        const A = [389, 207, 155, 300, 299, 170, 158, 65];
        const NOTES1 = [
          '第 1 枚高度 389，前面没有导弹，只能自己起始，f[0] = 1。',
          '第 1 枚 389 ≥ 207，可以接；f[0] + 1 = 2，所以 f[1] = 2。',
          '389 与 207 都 ≥ 155；接在第 2 枚后得 f[1] + 1 = 3 最大，所以 f[2] = 3。',
          '第 1 枚 389 ≥ 300，得 f[0] + 1 = 2；207、155 都小于 300，接不上，所以 f[3] = 2。',
          '389 与 300 都 ≥ 299；接在第 4 枚后得 f[3] + 1 = 3 最大，所以 f[4] = 3。',
          '389、207、300、299 都 ≥ 170；接在第 5 枚后得 f[4] + 1 = 4 最大，所以 f[5] = 4。',
          '389、207、300、299、170 都 ≥ 158；接在第 6 枚后得 f[5] + 1 = 5 最大，所以 f[6] = 5。',
          '前面 7 枚的高度都 ≥ 65，都能接；接在第 7 枚后得 f[6] + 1 = 6 最大，所以 f[7] = 6。',
        ];
        const f = new Array(A.length).fill(0);
        const frames = [];
        const snap = (o) =>
          frames.push(
            Object.assign({ line: 3, part: 1, i: -1, src: [], live: '', note: '' }, o, { f: f.slice() }),
          );
        snap({
          line: 1,
          part: 1,
          live: 'f[i] 是以第 i+1 枚结尾时，一套系统最多能拦截的枚数。',
          note: '输入 8 枚导弹的高度：389、207、155、300、299、170、158、65。第一问求最长不上升子序列，f 目前全为 0。',
        });
        for (let i = 0; i < A.length; i++) {
          f[i] = 1;
          let bestJ = -1;
          for (let j = 0; j < i; j++) {
            if (A[j] >= A[i] && f[j] + 1 > f[i]) {
              f[i] = f[j] + 1;
              bestJ = j;
            }
          }
          snap({
            line: bestJ >= 0 ? 5 : 3,
            part: 1,
            i,
            src: bestJ >= 0 ? [bestJ] : [],
            live: `f[${i}] = <b>${f[i]}</b>　（高度 ${A[i]}，${bestJ >= 0 ? '接在第 ' + (bestJ + 1) + ' 枚后面' : '从当前这一枚开始'}）`,
            note: NOTES1[i],
          });
        }
        snap({
          line: 7,
          part: 1,
          i: -1,
          src: [],
          live: `第一问答案 = <b>${Math.max.apply(null, f)}</b>`,
          note: '所有 f 中最大的是 f[7] = 6，沿最优前驱得到 389 → 300 → 299 → 170 → 158 → 65，所以第一问答案为 6。',
        });

        const tails = [];
        const sys = [];
        const snap2 = (o) =>
          frames.push(
            Object.assign(
              {
                line: 8,
                part: 2,
                i: -1,
                src: [],
                cur: -1,
                chosen: -1,
                madeNew: false,
                oldTail: null,
                cands: [],
                pair: null,
                proof: '',
                live: '',
                note: '',
              },
              o,
              { tails: tails.slice(), sys: sys.map((s) => s.slice()), f: f.slice() },
            ),
          );
        snap2({
          line: 8,
          live: '第二问：最少要几套系统？每套系统的末尾高度用 lower_bound 维护。',
          note: '每套只需记住上次的高度。用 lower_bound 找第一个不低于 v 的末尾：它能接住这一枚，也给更高的导弹留了机会。找不到才新开一套。',
        });
        for (let k = 0; k < A.length; k++) {
          const v = A[k];
          const oldTails = tails.slice();
          const cands = [];
          for (let t = 0; t < oldTails.length; t++) if (oldTails[t] >= v) cands.push(t);
          let idx = 0;
          while (idx < tails.length && tails[idx] < v) idx++;
          const madeNew = idx === tails.length;
          const oldTail = madeNew ? null : tails[idx];
          if (madeNew) {
            sys.push([]);
            tails.push(v);
          } else {
            tails[idx] = v;
          }
          sys[idx].push(k);
          const chosen = idx;
          let live, note;
          if (madeNew) {
            live = `第 ${k + 1} 枚高度 ${v}：lower_bound 没找到末尾 ≥ ${v} 的系统 → 新开系统 ${chosen + 1}`;
            note = `${oldTails.length ? `已有系统的末尾 ${oldTails.join('、')} 都低于 ${v}，拦不住更高的这一枚。` : '第一枚导弹到来，还没有启用任何系统。'}新开第 ${chosen + 1} 套，记下高度 ${v}。`;
          } else if (cands.length > 1) {
            live = `第 ${k + 1} 枚高度 ${v}：系统 ${cands.map((c) => c + 1).join('、')} 的末尾都 ≥ ${v}，选末尾最低的系统 ${chosen + 1}（${oldTail}）`;
            note = `两套都能接。让末尾为 ${oldTail} 的系统来接，另一套仍能接住比 ${oldTail} 高的导弹。`;
          } else {
            live = `第 ${k + 1} 枚高度 ${v}：lower_bound 找到第一个末尾 ≥ ${v} 的系统 ${chosen + 1}（末尾 ${oldTail}）`;
            note = `系统 ${chosen + 1} 的末尾从 ${oldTail} 改为 ${v}。之后它只能再接不高于 ${v} 的导弹。`;
          }
          snap2({
            line: madeNew ? 11 : 12,
            i: k,
            cur: k,
            chosen,
            madeNew,
            oldTail,
            cands,
            live,
            note,
          });
        }
        const PAIR = [1, 3];
        snap2({
          line: 14,
          pair: PAIR,
          proof: 'lower',
          live: '严格上升的一对：207 → 300，不能分到同一套 → 至少需要 <b>2</b> 套',
          note: '207 → 300 是严格上升的一对：第 2 枚 207 在第 4 枚 300 之前，且 207 < 300。一套系统内部必须不上升（前一枚 ≥ 后一枚），所以这两枚不能在同一套里，系统数至少为 2。',
        });
        snap2({
          line: 15,
          pair: PAIR,
          proof: 'answer',
          live: '第二问答案 = <b>2</b> 套系统：严格上升对 207→300 给出下界，实际两组给出上界',
          note: '下界：207 → 300 严格上升，至少 2 套。上界：系统 1 为 389 → 207 → 155 → 65，系统 2 为 300 → 299 → 170 → 158，两组各自不上升并覆盖全部 8 枚，所以 2 套足够。下界 = 上界 = 2。',
        });
        return { frames, vb: '0 0 600 330' };
      },
      draw(svg, f) {
        const A = [389, 207, 155, 300, 299, 170, 158, 65];
        if (f.part !== 2) {
          bars(svg, A, {
            maxV: 389,
            sub: f.f.map(function (v) {
              return v ? 'f=' + v : '';
            }),
            style: function (i) {
              if (i === f.i) return { fill: '#241a10', stroke: '#f0a24a', tc: '#ffd7a3', sw: 2.2 };
              if (f.src.indexOf(i) >= 0)
                return { fill: '#0f2721', stroke: '#45c2a8', tc: '#9fe3d5', sw: 2 };
              if (f.f[i] > 0) return { fill: '#0e1c1c', stroke: '#20403a', tc: '#8ad9c5' };
              return {};
            },
          });
          txc(svg, 300, 36, '高度', { class: 'ax' });
          return;
        }

        const sys = f.sys || [];
        const tails = f.tails || [];
        const pair = f.pair || null;
        const proof = f.proof || '';
        const CW = 260,
          CH = 146,
          GAPX = 20,
          X0 = (600 - (2 * CW + GAPX)) / 2,
          CY = 112;
        const SYS_STYLE = [
          { fill: '#0f2721', stroke: '#2f8f79', tc: '#9fe3d5' },
          { fill: '#151a2c', stroke: '#7c8cff', tc: '#c3caff' },
        ];
        const CUR_STYLE = { fill: '#241a10', stroke: '#f0a24a', tc: '#ffd7a3', sw: 2 };
        const PAIR_STYLE = { fill: '#3a1414', stroke: '#ff7b7b', tc: '#ffd0d0', sw: 2 };

        if (proof === 'answer') {
          txc(svg, 300, 32, '第二问答案：2 套系统', {
            fill: '#ffd7a3',
            'font-size': 15,
            'font-weight': 700,
          });
        } else if (proof === 'lower') {
          txc(svg, 300, 32, '第二问：为什么至少需要 2 套？', {
            fill: '#ffd0d0',
            'font-size': 15,
            'font-weight': 700,
          });
        } else {
          txc(svg, 300, 32, '第二问：最少几套系统？末尾高度用 lower_bound 维护', {
            fill: '#c2cddc',
            'font-size': 14,
          });
        }

        if (!proof) {
          txc(svg, 300, 58, 'tails：每套系统最后一枚的高度（严格上升）', {
            fill: '#9fb3c8',
            'font-size': 12,
          });
          if (!tails.length) {
            rct(svg, 220, 66, 160, 32, { fill: '#111923', stroke: '#2e4256', 'stroke-dasharray': '4 4' });
            txc(svg, 300, 87, 'tails 为空', { fill: '#7f93a8', 'font-size': 12.5 });
          } else {
            const tw = 124,
              tg = 16,
              total = tails.length * tw + (tails.length - 1) * tg,
              tx0 = (600 - total) / 2;
            tails.forEach(function (t, k) {
              const x = tx0 + k * (tw + tg);
              const isChosen = f.cur >= 0 && k === f.chosen;
              const isCand = (f.cands || []).indexOf(k) >= 0;
              let st = { fill: '#151d2a', stroke: '#2e4256' };
              if (isCand) st = { fill: '#0f2721', stroke: '#2f8f79' };
              if (isChosen) st = { fill: '#241a10', stroke: '#f0a24a', sw: 2 };
              rct(svg, x, 66, tw, 32, st);
              txc(svg, x + tw / 2, 87, '系统 ' + (k + 1) + '　末尾 ' + t, {
                fill: isChosen ? '#ffd7a3' : '#cfd8e4',
                'font-size': 12.5,
              });
            });
          }
        } else {
          txc(
            svg,
            300,
            58,
            proof === 'answer'
              ? '下界：严格上升的一对　上界：两套实际分组'
              : '严格上升的一对（前面的更小）',
            { fill: '#c2cddc', 'font-size': 12.5 },
          );
          if (pair) {
            const x1 = 180,
              x2 = 342,
              pw = 78;
            rct(svg, x1, 66, pw, 32, PAIR_STYLE);
            txc(svg, x1 + pw / 2, 87, A[pair[0]], { fill: '#ffd0d0', 'font-size': 14, 'font-weight': 700 });
            rct(svg, x2, 66, pw, 32, PAIR_STYLE);
            txc(svg, x2 + pw / 2, 87, A[pair[1]], { fill: '#ffd0d0', 'font-size': 14, 'font-weight': 700 });
            svg.appendChild(
              E('line', { x1: 266, y1: 82, x2: 326, y2: 82, stroke: '#ff9f9f', 'stroke-width': 2 }),
            );
            svg.appendChild(E('path', { d: 'M 326 76 L 336 82 L 326 88 Z', fill: '#ff9f9f' }));
          }
        }

        for (let s = 0; s < 2; s++) {
          const x = X0 + s * (CW + GAPX);
          if (s >= sys.length) {
            rct(svg, x, CY, CW, CH, {
              fill: '#0f141c',
              stroke: '#2e4256',
              'stroke-width': 1.2,
              'stroke-dasharray': '6 6',
            });
            txc(svg, x + CW / 2, CY + CH / 2, '空位 · 还没有第 ' + (s + 1) + ' 套', {
              fill: '#64788f',
              'font-size': 13,
            });
            continue;
          }
          const st = SYS_STYLE[s % SYS_STYLE.length];
          const chosenSys = !proof && f.cur >= 0 && f.chosen === s;
          rct(svg, x, CY, CW, CH, {
            fill: '#101923',
            stroke: chosenSys ? '#f0a24a' : st.stroke,
            'stroke-width': chosenSys ? 2.2 : 1.4,
          });
          txc(svg, x + 14, CY + 24, '系统 ' + (s + 1), {
            'text-anchor': 'start',
            fill: st.tc,
            'font-size': 13.5,
            'font-weight': 700,
          });
          txc(svg, x + CW - 14, CY + 24, '末尾 ' + tails[s], {
            'text-anchor': 'end',
            fill: chosenSys ? '#ffd7a3' : '#cfd8e4',
            'font-size': 12.5,
          });
          const list = sys[s];
          const chipW = Math.min(48, (CW - 44 - (list.length - 1) * 8) / list.length);
          const totalW = list.length * chipW + (list.length - 1) * 8;
          const cx0 = x + (CW - totalW) / 2;
          list.forEach(function (idx, j) {
            const cx = cx0 + j * (chipW + 8);
            let cst = { fill: st.fill, stroke: st.stroke, tc: st.tc };
            if (proof && pair && pair.indexOf(idx) >= 0) cst = PAIR_STYLE;
            else if (!proof && f.cur >= 0 && idx === f.cur) cst = CUR_STYLE;
            rct(svg, cx, CY + 42, chipW, 52, cst);
            txc(svg, cx + chipW / 2, CY + 58, '#' + (idx + 1), { fill: '#9fb3c8', 'font-size': 10.5 });
            txc(svg, cx + chipW / 2, CY + 80, A[idx], {
              fill: cst.tc,
              'font-size': 14.5,
              'font-weight': 700,
            });
          });
          if (list.length) {
            const seq = list
              .map(function (idx) {
                return A[idx];
              })
              .join(' → ');
            txc(svg, x + CW / 2, CY + 124, seq, { fill: '#8fa3b8', 'font-size': 11.5 });
          }
        }

        let cap1 = '',
          cap2 = '';
        if (proof === 'answer') {
          cap1 = '下界 2：严格上升对 207 → 300 不能同组';
          cap2 = '上界 2：两套实际分组覆盖全部 8 枚　⇒ 答案 2';
        } else if (proof === 'lower') {
          cap1 = '第 2 枚 207 在 300（第 4 枚）之前，且 207 < 300';
          cap2 = '同一套要求不上升，所以这一对必须分属两套 ⇒ 至少 2 套';
        } else if (f.cur >= 0) {
          const v = A[f.cur];
          if (f.madeNew) {
            cap1 = '第 ' + (f.cur + 1) + ' 枚 = ' + v + '：没有末尾 ≥ ' + v + ' 的系统';
            cap2 = '→ 新开系统 ' + (f.chosen + 1) + '，末尾高度记为 ' + v;
          } else if (f.cands && f.cands.length > 1) {
            const names = f.cands
              .map(function (c) {
                return '系统 ' + (c + 1);
              })
              .join('、');
            cap1 = '第 ' + (f.cur + 1) + ' 枚 = ' + v + '：' + names + ' 的末尾都 ≥ ' + v + '，都能接';
            cap2 = '选末尾最低的系统 ' + (f.chosen + 1) + '（' + f.oldTail + ' → ' + v + '）';
          } else {
            cap1 =
              '第 ' +
              (f.cur + 1) +
              ' 枚 = ' +
              v +
              '：lower_bound 找到第一个末尾 ≥ ' +
              v +
              ' 的系统 ' +
              (f.chosen + 1);
            cap2 = '它是能接且末尾最低的一套（末尾 ' + f.oldTail + ' → ' + v + '）';
          }
        } else {
          cap1 = '按输入顺序处理每枚导弹，用 lower_bound 找第一个末尾 ≥ 当前高度的系统';
          cap2 = '这个系统就是能接且末尾最低的一套；找不到就新开一套';
        }
        txc(svg, 300, 286, cap1, { fill: '#c2cddc', 'font-size': 12.5 });
        txc(svg, 300, 308, cap2, { fill: '#9fb3c8', 'font-size': 12 });
      },
      btitle: '单套上限与最少系统数',
    },
    p1223: {
      id: 'P1223',
      name: '排队接水',
      color: 'darkorange',
      level: '橙 · 普及−',
      title: '排序 + 等待时间',
      code: [
        'sort(a + 1, a + n + 1);  // 每项是（用时，原编号）',
        'long long sum = 0, t = 0;',
        'for (int i = 1; i <= n; i++) {',
        '  cout << a[i].second << " ";',
        '  sum += t;   // 不计自己的接水时间',
        '  t += a[i].first;',
        '}',
        'cout << "\\n" << fixed << setprecision(2) << 1.0 * sum / n;',
      ],
      build() {
        const A = [10, 5, 20, 1, 3];
        const S = A.slice().sort(function (a, b) {
          return a - b;
        });
        const frames = [];
        let t = 0,
          sum = 0;
        const snap = (o) =>
          frames.push(Object.assign({ line: 4, i: -1, t: t, sum: sum, live: '', note: '' }, o));
        snap({
          line: 1,
          live: '接水顺序：4 号、5 号、2 号、1 号、3 号',
          note: '按用时排序，同时保留原编号。',
        });
        for (let i = 0; i < S.length; i++) {
          sum += t;
          snap({
            line: 5,
            i: i,
            t: t,
            sum: sum,
            live: `第 ${i + 1} 位是 ${A.indexOf(S[i]) + 1} 号（${S[i]} 秒）等了 <b>${t}</b> 秒，累计 ${sum}`,
            note: `先把前面 ${i} 人占用的 ${t} 秒计入等待，再加自己的 ${S[i]} 秒。${i + 1 < S.length ? '下一位要等 ' + (t + S[i]) + ' 秒。' : '已经没有下一位了。'}`,
          });
          t += S[i];
        }
        snap({
          line: 8,
          i: -1,
          t: t,
          sum: sum,
          live: `总等待 ${sum} 秒，平均 <b>${(sum / S.length).toFixed(2)}</b> 秒`,
          note: '0 + 1 + 4 + 9 + 19 = 33。除以 5 人得到 6.60 秒，注意输出保留两位小数。',
        });
        return { frames, vb: '0 0 600 320' };
      },
      draw(svg, f) {
        const S = [1, 3, 5, 10, 20];
        bars(svg, S, {
          maxV: 20,
          baseY: 235,
          idx: false,
          sub: ['4 号', '5 号', '2 号', '1 号', '3 号'],
          style: function (i) {
            if (i === f.i) return { fill: '#241a10', stroke: '#f0a24a', tc: '#ffd7a3', sw: 2.2 };
            if (i < f.i) return { fill: '#0f2721', stroke: '#2f8f79', tc: '#9fe3d5' };
            return {};
          },
        });
        txc(svg, 300, 36, '按接水时间从小到大', { class: 'ax' });
        txc(svg, 300, 300, `水龙头已经跑了 ${f.t} 秒　累计等待 ${f.sum} 秒`, {
          fill: '#c2cddc',
          'font-size': 13,
        });
      },
      btitle: '排序后的接水顺序',
    },
    p1091: {
      id: 'P1091',
      name: '合唱队形',
      color: 'darkorange',
      level: '橙 · 普及−',
      title: '双向 LIS',
      code: [
        'vector<int> L(n, 1), R(n, 1);',
        'for (int i = 0; i < n; i++)',
        '  for (int j = 0; j < i; j++)',
        '    if (a[j] < a[i]) L[i] = max(L[i], L[j] + 1);',
        'for (int i = n-1; i >= 0; i--)',
        '  for (int j = n-1; j > i; j--)',
        '    if (a[j] < a[i]) R[i] = max(R[i], R[j] + 1);',
        'int keep = 0;',
        'for (int i = 0; i < n; i++)',
        '  keep = max(keep, L[i] + R[i] - 1);',
        'cout << n - keep;',
      ],
      build() {
        const A = [186, 186, 150, 200, 160, 130, 197, 220],
          n = A.length;
        const explain = (i, step, scores) => {
          const choices = A.map((v, j) => j).filter((j) => (j - i) * step > 0 && A[j] < A[i]);
          const j = choices.find((j) => scores[j] + 1 === scores[i]);
          return j === undefined
            ? `第 ${i + 1} 人（${A[i]}）${step === -1 ? '左' : '右'}边没有更矮的同学，只数自己，长度为 1。`
            : `在${step === -1 ? '左' : '右'}边更矮的人中，选第 ${j + 1} 人（${A[j]}），他的最优长度为 ${scores[j]}。加上当前的 ${A[i]} 就是 ${scores[i]}。`;
        };
        const L = new Array(n).fill(1),
          R = new Array(n).fill(1);
        const frames = [];
        const snap = (o) =>
          frames.push(
            Object.assign({ line: 3, i: -1, pass: 'L', live: '', note: '' }, o, {
              L: L.slice(),
              R: R.slice(),
            }),
          );
        snap({
          line: 1,
          pass: 'L',
          live: '第一遍：从左往右算「以 i 结尾的上升子序列」',
          note: '先给每人记 1，因为只选自己也能成队。相等的人不能接到同一上坡。',
        });
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < i; j++) if (A[j] < A[i] && L[j] + 1 > L[i]) L[i] = L[j] + 1;
          snap({
            line: i === 0 ? 1 : 4,
            i: i,
            pass: 'L',
            live: `L[${i}] = <b>${L[i]}</b>`,
            note: explain(i, -1, L),
          });
        }
        snap({
          line: 5,
          pass: 'R',
          live: '第二遍：从右往左算「以 i 开头的下降子序列」',
          note: '从最右边往回看：当前人右侧有哪些更矮的人，可以作为下一个？',
        });
        for (let i = n - 1; i >= 0; i--) {
          for (let j = n - 1; j > i; j--) if (A[j] < A[i] && R[j] + 1 > R[i]) R[i] = R[j] + 1;
          snap({
            line: i === n - 1 ? 5 : 7,
            i: i,
            pass: 'R',
            live: `R[${i}] = <b>${R[i]}</b>`,
            note: explain(i, 1, R),
          });
        }
        let best = 0,
          bi = 0;
        for (let i = 0; i < n; i++)
          if (L[i] + R[i] - 1 > best) {
            best = L[i] + R[i] - 1;
            bi = i;
          }
        snap({
          line: 11,
          i: bi,
          pass: 'S',
          live: `最高点选第 ${bi + 1} 人 → 留下 ${best} 人 → 出列 <b>${n - best}</b> 人`,
          note: `两边都计入峰顶，所以能留 ${L[bi]} + ${R[bi]} − 1 = ${best} 人，例如 186、200、160、130。`,
        });
        return { frames, vb: '0 0 600 340', answer: best };
      },
      draw(svg, f) {
        const A = [186, 186, 150, 200, 160, 130, 197, 220];
        const g = bars(svg, A, {
          maxV: 220,
          sub: A.map(function (v, i) {
            return f.pass === 'L' ? 'L=' + f.L[i] : f.pass === 'R' ? 'R=' + f.R[i] : f.L[i] + f.R[i] - 1;
          }),
          style: function (i) {
            if (f.pass === 'S' && i === f.i)
              return { fill: '#241a10', stroke: '#f0a24a', tc: '#ffd7a3', sw: 2.4 };
            if (i === f.i) return { fill: '#241a10', stroke: '#f0a24a', tc: '#ffd7a3', sw: 2 };
            if (i < f.i && f.pass === 'L') return { fill: '#0e1c1c', stroke: '#20403a', tc: '#8ad9c5' };
            if (i > f.i && f.pass === 'R') return { fill: '#0e1c1c', stroke: '#20403a', tc: '#8ad9c5' };
            return {};
          },
        });
        txc(
          svg,
          300,
          36,
          f.pass === 'L' ? '正在算 L（左边上升）' : f.pass === 'R' ? '正在算 R（右边下降）' : '找最高点',
          { fill: '#c2cddc', 'font-size': 13 },
        );
        txc(
          svg,
          300,
          310,
          f.pass === 'S'
            ? '下方数字：L + R − 1 = 以该点为最高点能留下的人数'
            : '每人单独成队时长度为 1。第 1 人的数组下标为 0。',
          { class: 'ax' },
        );
      },
      btitle: '双向 LIS',
    },
    p1177: {
      id: 'P1177',
      name: '快速排序',
      color: 'darkorange',
      level: '橙 · 普及−',
      title: '分治 · 划分',
      code: [
        'void qsort(int l, int r) {',
        '  if (l >= r) return;',
        '  int p = a[r], i = l;',
        '  for (int j=l; j<r; ++j) { if (a[j]>=p) continue;',
        '    swap(a[i], a[j]); ++i; }',
        '  swap(a[i], a[r]);   // 基准归位',
        '  qsort(l, i - 1);  qsort(i + 1, r);',
        '  return;  // 两侧都已排好',
        '}',
      ],
      build() {
        const a = [5, 3, 8, 1, 9, 2];
        const n = a.length;
        const frames = [];
        let done = [];
        const mark = (idx) => {
          if (done.indexOf(idx) < 0) done = done.concat(idx).sort((x, y) => x - y);
        };
        const snap = (o) =>
          frames.push(
            Object.assign({ line: 4, j: -1, i: -1, p: -1, l: 0, r: n - 1, live: '', note: '' }, o, {
              a: a.slice(),
              done: done.slice(),
            }),
          );

        function sort(l, r) {
          if (l >= r) {
            const empty = l > r;
            if (!empty) mark(l);
            snap({
              line: 2,
              l,
              r,
              i: -1,
              j: -1,
              p: -1,
              live: empty ? `区间 [${l}, ${r}] 为空，直接返回` : `区间 [${l}, ${l}] 只剩 ${a[l]}，直接返回`,
              note: empty
                ? `l = ${l} > r = ${r}，空区间直接返回，不会访问任何数组元素`
                : `l = r = ${l}，单元素天然有序，a[${l}] = ${a[l]} 直接归位`,
            });
            return;
          }

          const p = a[r];
          let i = l;
          snap({
            line: 3,
            l,
            r,
            p,
            i,
            j: l,
            live: `取最后一个 ${p} 当基准`,
            note: `当前范围是下标 [${l}, ${r}]，末尾 a[${r}] = ${p} 当基准；i = ${l} 指向小值区第一个空位，紫色区还没扫描`,
          });

          for (let j = l; j < r; j++) {
            if (a[j] < p) {
              const small = a[j],
                old = a[i];
              a[i] = a[j];
              a[j] = old;
              snap({
                line: 5,
                l,
                r,
                p,
                i: i + 1,
                j,
                live: `${small} < ${p} → 换到前面，i = ${i + 1}`,
                note: `${
                  j === i
                    ? `a[${j}] = ${small} 小于基准，与自身交换（位置不变）`
                    : `a[${j}] = ${small} 小于基准，与 a[${i}] 交换`
                }；左侧小值区扩大，i 来到 ${i + 1}`,
              });
              i++;
            } else {
              snap({
                line: 4,
                l,
                r,
                p,
                i,
                j,
                live: `${a[j]} ≥ ${p} → 留在右边`,
                note: `扫描 a[${j}] = ${a[j]}：不小于基准 ${p}，留在右边；${
                  j + 1 < r ? '紫色区是还没扫描的元素' : '区间内只剩最右的基准'
                }`,
              });
            }
          }

          const old = a[i];
          a[i] = a[r];
          a[r] = old;
          mark(i);
          snap({
            line: 6,
            l,
            r,
            p,
            i,
            j: r,
            live: `基准 ${p} 归位到第 ${i + 1} 位`,
            note: `交换 a[${i}] 与 a[${r}]：${p} 左边全小于它，右边全不小于它，下标 ${i} 最终确定`,
          });
          snap({
            line: 7,
            l,
            r,
            p,
            i,
            j: -1,
            live: '左边全 < 基准，右边全 ≥ 基准，两半各自递归',
            note: `按代码顺序递归 qsort(${l}, ${i - 1})，再 qsort(${i + 1}, ${r})`,
          });

          sort(l, i - 1);
          sort(i + 1, r);
        }

        sort(0, n - 1);
        snap({
          line: 8,
          l: 0,
          r: n - 1,
          i: -1,
          j: -1,
          p: -1,
          live: `排序完成：${a.join(' ')}`,
          note: '所有递归调用都已返回，6 个元素全部归位；空区间和单元素区间都没有再划分',
        });
        return { frames, vb: '0 0 600 344' };
      },
      draw(svg, f) {
        const n = f.a.length,
          W = Math.min(56, (470 - (n - 1) * 10) / n),
          GAP = 10,
          total = n * W + (n - 1) * GAP,
          X0 = (600 - total) / 2;
        const done = f.done || [];

        if (f.line >= 2 && f.line <= 7 && f.l <= f.r) {
          svg.appendChild(
            E('rect', {
              x: X0 + f.l * (W + GAP) - 5,
              y: 72,
              width: (f.r - f.l) * (W + GAP) + W + 10,
              height: 234,
              rx: 10,
              fill: 'none',
              stroke: '#7c8cff',
              'stroke-width': 1.3,
              'stroke-dasharray': '5 5',
              opacity: 0.65,
            }),
          );
        }

        const statusOf = (i) => {
          const isDone = done.indexOf(i) >= 0;
          const placedPivot = (f.line === 6 || f.line === 7) && i === f.i;
          if (f.line === 8) return isDone ? '已归位' : '待排序';
          if (placedPivot) return '基准';
          if (isDone) return '已归位';
          if (f.line === 2) return '待排序';
          if (i >= f.l && i <= f.r) {
            if (f.line === 3) {
              if (i === f.r) return '基准';
              if (i === f.j) return '起点';
              return '未扫描';
            }
            if (f.line === 4) {
              if (i === f.j) return '比较中';
              if (i === f.r) return '基准';
              if (i > f.j) return '未扫描';
              if (i < f.i) return '小于基准';
              return '留在右边';
            }
            if (f.line === 5) {
              if (i === f.j) return '刚交换';
              if (i === f.r) return '基准';
              if (i > f.j) return '未扫描';
              if (i < f.i) return '小于基准';
              return '留在右边';
            }
            if (f.line === 6) {
              if (i < f.i) return '小于基准';
              return '留在右边';
            }
            if (f.line === 7) return '待递归';
          }
          return '待排序';
        };

        const styleOf = (st) => {
          if (st === '已归位') return { fill: '#0f2721', stroke: '#2f8f79', tc: '#9fe3d5' };
          if (st === '基准')
            return f.line === 6 || f.line === 7
              ? { fill: '#241a10', stroke: '#f0a24a', tc: '#ffd7a3', sw: 2.4 }
              : { fill: '#221a12', stroke: '#c98a4a', tc: '#ffd7a3', sw: 1.8 };
          if (st === '起点' || st === '比较中' || st === '刚交换')
            return { fill: '#241a10', stroke: '#f0a24a', tc: '#ffd7a3', sw: 2.2 };
          if (st === '小于基准') return { fill: '#0e1c1c', stroke: '#20403a', tc: '#8ad9c5' };
          if (st === '未扫描') return { fill: '#151a2c', stroke: '#7c8cff', tc: '#c3caff' };
          if (st === '留在右边') return {};
          return { fill: '#111923', stroke: '#263547', tc: '#8794a8' };
        };

        const st = f.a.map(function (_, i) {
          return statusOf(i);
        });
        bars(svg, f.a, {
          maxV: 9,
          baseY: 250,
          zeroBased: true,
          sub: st,
          style: function (i) {
            return styleOf(st[i]);
          },
        });

        let head;
        if (f.line === 8) head = `排序完成：${f.a.join(' ')}`;
        else if (f.line === 2) {
          head =
            f.l > f.r
              ? `区间 [${f.l}, ${f.r}] 为空 → 直接返回`
              : `区间 [${f.l}, ${f.l}] 只剩 1 个元素 → 直接返回`;
        } else {
          const rng = `当前范围 [${f.l}, ${f.r}]`;
          if (f.line === 3) head = `${rng}　取末尾 ${f.p} 当基准`;
          else if (f.line === 4) head = `${rng}　比较 a[${f.j}] = ${f.a[f.j]} 与基准 ${f.p}`;
          else if (f.line === 5) head = `${rng}　${f.a[f.i - 1]} < ${f.p} → 交换到前面，i = ${f.i}`;
          else if (f.line === 6) head = `${rng}　基准 ${f.p} 归位到下标 ${f.i}`;
          else head = `${rng}　基准 ${f.p} 已归位，两半准备递归`;
        }
        txc(svg, 300, 36, head, { fill: '#c2cddc', 'font-size': 12.5 });
        txc(svg, 300, 326, '虚线框 = 当前范围　橙 = 基准 / 当前　绿 = 已归位　紫 = 未扫描　青 = 小于基准', {
          class: 'ax',
          'font-size': 11,
        });
      },
      btitle: '递归划分 · 全部归位',
    },
  };
  return new Map(Object.values(PROBLEMS).map((p) => [Number(p.id.slice(1)), p]));
})();
