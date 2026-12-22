'use strict';
// The teaching animation uses linear DP. The review side never consumes that trace as truth.
function trace(a) {
  let left = 0,
    end = a[0],
    best = end,
    l = 0,
    r = 0;
  return a.map((x, i) => {
    const prev = i ? end : null,
      extend = i ? prev + x : null;
    if (!i || extend < x) {
      left = i;
      end = x;
    } else end = extend;
    if (end > best) {
      l = left;
      r = i;
      best = end;
    }
    return { x, prev, extend, rel: i ? Math.sign(extend - x) : null, left, end, best, l, r };
  });
}
function enumerate(a) {
  const all = [],
    steps = [];
  let best = -Infinity,
    l,
    r;
  for (let j = 0; j < a.length; j++) {
    let end = -Infinity,
      extend = null,
      left;
    for (let i = 0; i <= j; i++) {
      let sum = 0;
      for (let k = i; k <= j; k++) sum += a[k];
      all.push({ i, j, sum });
      if (sum > best) {
        best = sum;
        l = i;
        r = j;
      }
      if (sum > end) {
        end = sum;
        left = i;
      }
      if (i < j && (extend === null || sum > extend)) extend = sum;
    }
    steps.push({ extend, rel: j ? Math.sign(extend - a[j]) : null, left, end, best, l, r });
  }
  return { steps, all };
}
function verify(c) {
  const dp = trace(c.values),
    ref = enumerate(c.values);
  const agree = dp.every((s, i) => Object.keys(ref.steps[i]).every((k) => s[k] === ref.steps[i][k]));
  return { ...ref, dp, agree };
}
const fmt = (n) => String(n).replace(/-/g, '−');
const op = (n) => (n < 0 ? `(${fmt(n)})` : fmt(n));
const range = (l, r) => (l === r ? `第 ${l + 1} 项` : `第 ${l + 1}–${r + 1} 项`);
