'use strict';
// Compile exactly the demo fragments with a small input fixture, not general-purpose submission code.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const diagrams = vm.runInNewContext(
  fs.readFileSync(require.resolve('../src/diagrams.js'), 'utf8') + ';diagrams;',
);
const dirs = 'int dx[]={-1,1,0,0}, dy[]={0,0,-1,1};';
const input = {
  1434: dirs + 'int h[5][5]={{20,5,14,19,24},{11,13,1,2,17},{12,25,9,6,16},{4,23,22,10,3},{18,8,21,7,15}};',
  1090: 'int a[]={2,4,5,7,9};',
  1091: 'int n=8, a[]={186,186,150,200,160,130,197,220};',
  1094: 'constexpr int L=50, n=10; int a[n+1]={0,23,41,12,8,35,19,27,5,44,16};',
  1182: 'int n=5, M=3, sum=16, a[]={4,2,4,5,1};',
  1223: 'constexpr int n=5; pair<int,int> a[n+1]={{0,0},{10,1},{5,2},{20,3},{1,4},{3,5}};',
  1605: dirs + 'int G[5][5]={{0,0,0,0,0},{0,1,0,1,0},{0,1,0,0,0},{0,0,1,1,0},{1,0,0,0,0}};',
  1177: 'int a[]={5,3,8,1,9,2};',
};
const expected = {
  1020: '6',
  1048: '12 2 3 4',
  1090: '60',
  1091: '4',
  1094: '5',
  1177: '1 2 3 5 8 9',
  1182: '6',
  1216: '30',
  1223: '4 5 2 1 3 6.60',
  1434: '7',
  1605: '3',
  2678: '4',
  2758: '3',
};
const fragments = [];
const calls = [];
for (const [id, d] of diagrams) {
  const source = d.code.join('\n');
  let body = `void solve(){\n${source}\n${id === 1048 ? 'for(auto i:chosen)cout<<" "<<i;' : ''}\n}`;
  if (id === 1605) body = source;
  if (id === 1177) body = source + '\nvoid solve(){qsort(0,5);for(int x:a)cout<<x<<" ";}';
  fragments.push(`namespace lesson${id}{\n${input[id] || ''}\n${body}\n}`);
  calls.push(`cout<<"P${id}:";lesson${id}::solve();cout<<"|";`);
  const { frames } = d.build();
  const last = frames.at(-1);
  if (id === 1048) {
    assert.deepEqual(Array.from(last.chosen).sort(), [2, 3, 4]);
    assert.equal(last.dp[5][8], 12);
    assert.equal(frames[1].line, 6);
    assert.equal(frames[3].line, 8);
  } else if (id === 1177) {
    assert.deepEqual(Array.from(last.a), [1, 2, 8, 5, 9, 3]);
    assert.equal(last.i, 1);
  } else {
    assert.equal(
      last.live.match(/<b>([\d.]+)<\/b>/)?.[1],
      expected[id].split(' ').at(-1),
      'animation ' + id,
    );
  }
  if (id === 1182)
    for (const frame of frames.filter((f) => f.mid)) {
      assert(frame.mid >= 5);
      assert(frame.gs.every((g) => g.reduce((x, y) => x + y, 0) <= frame.mid));
      assert.equal(frame.ok, frame.gs.length <= 3);
    }
  if (id === 2678)
    for (const step of frames.filter((f) => f.phase === 'verdict'))
      assert.equal(step.removed.length, step.cnt);
}
const program = `#include <algorithm>
#include <iostream>
#include <functional>
#include <queue>
#include <vector>
#include <iomanip>
#include <string>
#include <utility>
using namespace std;
${fragments.join('\n')}
int main(){${calls.join('\n')}}`;
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'scriba-demo-'));
const exe = path.join(temp, process.platform === 'win32' ? 'examples.exe' : 'examples');
try {
  execFileSync(
    process.env.CXX || 'g++',
    ['-std=c++17', '-Wall', '-Wextra', '-pedantic', '-O2', '-x', 'c++', '-', '-o', exe],
    { input: program, encoding: 'utf8' },
  );
  const out = execFileSync(exe, [], { encoding: 'utf8', timeout: 5000 });
  const result = {};
  for (const item of out.split('|').filter(Boolean)) {
    const [pid, value] = item.split(':');
    result[pid.slice(1)] = value.trim().replace(/\s+/g, ' ');
  }
  assert.deepEqual(result, expected);
} finally {
  if (fs.existsSync(exe)) fs.unlinkSync(exe);
  fs.rmdirSync(temp);
}
console.log(
  'PASS: compiled and ran 13 C++17 core fragments with their demo inputs; checked storyboard results',
);
