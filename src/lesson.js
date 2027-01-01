const warm = lesson.old.frames.map(([row]) => Number(row[0].replace('−', '-')));
const official = lesson.reference.sample;
const scenes = [
  { title: '原题样例', values: official, start: 3 },
  { title: '历史回放', values: warm, start: 1, archive: true },
  { title: '全是负数', values: [-4, -2, -7, -3], start: 1 },
  { title: '两种选法打平', values: [3, -3, 4, -1, 1], start: 2 },
  { title: '最佳段在中间', values: [-2, 4, -1, 3, -5], start: 4 },
];
const guide = [
  [
    '先拿第一个数，为什么不是 0？',
    '题目要求至少选一个。刚读到 2，只有 [2] 合法。两个变量都从它开始，哪怕第一个数是负数也一样。',
  ],
  [
    '这里为什么还保留 −4？',
    '我们先问：如果一定要在第 2 项结束呢？单选 −4 不如 2 − 4 = −2。虽然都是负数，也不能拿 0 冒充这一项的结尾和。',
  ],
  [
    '什么时候该扔掉前一段？',
    '刚才的结尾和是 −2。带着它再加 3 只能得 1，不如从 3 重新开始。要扔掉的是负的累计和，而不是所有负数。',
  ],
  [
    '遇到 −1，就应该断开吗？',
    '绿色必须在第 4 项结束。单取 −1 不如取第 3–4 项，3 − 1 = 2。橙色可以提前结束，只取第 3 项就有 3。把绿色的 2 留到下一步，再接上 2 就能得到 4。',
  ],
  [
    '刚刚留下的 2 有什么用？',
    '第 3、4 项留下 3 − 1 = 2，现在再接一个 2，得到 4。若在 −1 处切断，前面最多拿到 3，后面单独的 2 也追不上。',
  ],
  [
    '现在和是 0，答案也变成 0 吗？',
    '4 − 4 = 0，表示必须在第 6 项结束时最多拿到 0。之前第 3 到 5 项已经得到过 4，题目没有要求选到最后，所以保留 4。',
  ],
  [
    '最后算出 3，为什么输出 4？',
    '接上前一段的 0 或从 3 重开都得 3。它们都不如第 3 到 5 项的 4。答案要看整趟扫描里的最高值，而非最后一次的结尾和。',
  ],
];
const argumentsHTML = `<p>把右端点固定在第 i 项。所有以它结尾的连续段只有两类：</p>
<p><b>① 只取当前数。</b>这一段只有一项，和就是 x。</p>
<p><b>② 从更早的地方开始。</b>既然连续，前一个数就一定在里面。去掉 x，剩下的必然是以第 i − 1 项结尾的一段。</p>
<p>这些旧段接下来都要加同一个 x。较小的和加上同一个数，仍然不会超过较大的和，所以只需要保留上一步最好的结尾和 cur。</p>
<div class="math">cur = max(x, cur + x)<br>best = max(best, cur)</div>
<p>每一段都有右端点。每步更新 best，就是把所有可能的右端点都考虑了一遍。</p>`;
const formatArr = (a) => a.map(fmt).join('，');
const allowed = (a) =>
  Array.isArray(a) &&
  a.length >= 1 &&
  a.length <= 8 &&
  a.every((x) => Number.isInteger(x) && Math.abs(x) <= 99);
function parseArray(raw) {
  const str = raw.trim().replace(/−/g, '-');
  if (!/^[+-]?\d+(?:(?:\s*[,，、]\s*|\s+)[+-]?\d+)*$/.test(str))
    throw Error('用逗号或空格分隔整数，不要输入长度 n。');
  const a = str.split(/[,，、\s]+/).map(Number);
  if (!allowed(a)) throw Error('演示支持 1–8 项，每项在 −99 到 99 之间。');
  return a;
}
// An intentionally inadequate method to compare, never used to drive the correct animation.
function cut(a) {
  let max = Math.max(...a),
    sum = 0;
  for (const x of a) {
    if (x < 0) {
      sum = 0;
      continue;
    }
    sum += x;
    max = Math.max(max, sum);
  }
  return max;
}
const rules = [
  { name: '遇到负数就断开', wrong: cut, why: '负数的左右两段可能合在一起更好。' },
  {
    name: '允许一项也不选',
    wrong: (a, d) => Math.max(0, d.best),
    why: '只要还有一项，就不能用空段的 0 当答案。',
  },
  { name: '输出最后的结尾和', wrong: (a, d) => d.end, why: '最优段不一定包含最后一项。' },
];
function contrast(a, k) {
  const p = verify({ values: a });
  if (!p.agree) throw Error('复算结果不一致，请先复核。');
  const d = p.steps.at(-1),
    wrong = rules[k].wrong(a, d);
  return { wrong, correct: d.best, diff: wrong !== d.best, l: d.l, r: d.r };
}
function explainStep(a, i, steps) {
  const d = steps[i];
  if (a === official) return guide[i];
  if (i === 0)
    return [
      '先取第一项',
      '至少要选一个数，所以用第一项同时初始化两个变量。即使没有第二个数，也已经有了合法答案。',
    ];
  if (a.every((x) => x < 0))
    return [
      '全是负数，也不能输出 0',
      `把之前的 ${fmt(d.prev)} 带过来，只会让 ${fmt(d.x)} 更小。重开后再与之前的纪录 ${fmt(steps[i - 1].best)} 比，就能留下最大的那个负数。`,
    ];
  if (!d.rel)
    return [
      '两种选法同样好',
      `前面的结尾和是 0，接上 ${fmt(d.x)} 与单取 ${fmt(d.x)} 的和相同。题目只要和，任选一种都对。这里保留起点较早的一段。`,
    ];
  if (i === a.length - 1 && d.best > d.end)
    return [
      '为什么不能直接输出 cur？',
      `最后一项必须选时，最高只有 ${fmt(d.end)}。但 ${range(d.l, d.r)} 已经得到 ${fmt(d.best)}。题目允许提前结束，所以要保留较大的纪录。`,
    ];
  if (d.rel < 0)
    return [
      '放弃的是负的累计和',
      `前一段合计 ${fmt(d.prev)}，带过来后只剩 ${fmt(d.extend)}。直接从 ${fmt(d.x)} 开始更大，所以把起点移到第 ${i + 1} 项。`,
    ];
  return [
    d.x < 0 ? '不要一见负数就断开' : '之前的积累值得保留',
    `如果必须以 ${fmt(d.x)} 结尾，带上之前的 ${fmt(d.prev)} 可以得到 ${fmt(d.end)}，比独自取 ${fmt(d.x)} 多 ${fmt(d.prev)}。${d.end < 0 ? '这一步结果已经为负，下一步就会重开。' : '下一步也会重新比较。'}`,
  ];
}
const categories = [
  '题意或输入输出没交代清楚',
  '例子没有体现难点',
  '推导跳步，跟不上',
  '动画与代码对不上',
  '其他学习障碍',
];
// Retain scoring and verification for previously saved exercises and legacy links only.
function evaluate(entry, history) {
  if (!Number.isInteger(entry.k) || !rules[entry.k] || !allowed(entry.a))
    throw Error('请选择误解并填写合法数列。');
  const { k, a } = entry,
    old = contrast(warm, k),
    now = contrast(a, k);
  const previously = history.some((x) => x.status === 'accepted' && x.k === k);
  const status = !now.diff ? 'weak' : previously ? 'covered' : 'accepted';
  return { k, a, old, now, status, points: status === 'accepted' ? 3 : 0 };
}
function addExample(db, entry) {
  const t = evaluate(entry, db.examples);
  if (db.examples.some((x) => x.k === t.k && String(t.a) === String(x.a)))
    throw Error('这个例子和误解已对照过，请到本机记录查看。');
  if (db.examples.length >= 60) throw Error('演示记录已满。可在帮助中重置。');
  db.examples.push(t);
  return t;
}
function normalizePid(value) {
  const input = String(value ?? '')
    .normalize('NFKC')
    .trim();
  if (!input) return '';
  const link = /^https?:\/\/(?:www\.)?luogu\.com\.cn\/problem\/([a-z0-9_]+)\/?(?:[?#].*)?$/i.exec(input);
  const id = (link?.[1] || input).toUpperCase();
  if (!/^(?:[A-Z]{1,6}_?)?\d[0-9A-Z_]{0,23}$/.test(id) && !/^AT_[A-Z0-9_]{2,28}$/.test(id))
    throw Error('请填题号或洛谷原题链接；不针对某道题可以留空。');
  return /^\d+$/.test(id) ? 'P' + id : id;
}
function addNote(db, t) {
  // Older drafts always had a P1115 array, step and category but no pid.
  const pid = normalizePid(t.pid ?? (t.a ? 'P1115' : ''));
  if (typeof t.text !== 'string' || !t.text.trim() || t.text.length > 500)
    throw Error('请写出你的问题或建议。');
  const entry = { pid, text: t.text.trim() };
  if (t.kind != null && Number.isInteger(t.kind) && categories[t.kind]) entry.kind = t.kind;
  if (t.step != null) {
    if (!pid || !Number.isInteger(t.step) || t.step < 0) throw Error('无效的回放。');
    if (pid === 'P1115') {
      if (!allowed(t.a) || t.step >= t.a.length) throw Error('无效的数列或回放步骤。');
      entry.a = t.a;
    } else {
      if (t.a || t.step >= lessonLength(pid, t.example)) throw Error('这道题没有对应步骤。');
      if (t.example != null) entry.example = t.example;
    }
    entry.step = t.step;
  }
  if (
    db.notes.some(
      (x) =>
        x.pid === pid &&
        x.kind === entry.kind &&
        x.step === entry.step &&
        x.example === entry.example &&
        String(x.a) === String(entry.a) &&
        x.text === entry.text,
    )
  )
    throw Error('相同反馈已记录，请到本机记录查看。');
  if (db.notes.length >= 60) throw Error('草稿已满。请先备份，再到帮助中重置。');
  db.notes.push(entry);
}
function restore(saved = {}) {
  const db = { examples: [], notes: [], answers: [null, null] };
  for (const x of Array.isArray(saved?.examples) ? saved.examples : []) {
    try {
      addExample(db, x);
    } catch {
      /* Skip malformed legacy exercises individually. */
    }
  }
  for (const x of Array.isArray(saved?.notes) ? saved.notes : []) {
    try {
      addNote(db, x);
    } catch {
      /* A stale record must not hide the other drafts. */
    }
  }
  if (Array.isArray(saved?.answers))
    db.answers = lesson.quizzes.map((q, i) =>
      q.options.some((o) => o.value === saved.answers[i]) ? saved.answers[i] : null,
    );
  return db;
}
