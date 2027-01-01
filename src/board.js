let activeTab = 'feed',
  publicData = null,
  loading = null,
  boardError = '';
const publicLink = (href, text) =>
  `<a href="${esc(href)}" rel="noopener noreferrer" target="_blank">${esc(text)} ↗</a>`;
const issueURL = (n) => repo + '/issues/' + n;
const communityTabs = [
  ['feed', '公开评审'],
  ['ranks', '贡献榜'],
  ['versions', '版本回看'],
];
function openBoard(tab = 'feed') {
  activeTab = tab;
  navigate('board');
}
async function loadPublic() {
  if (loading) return loading;
  boardError = '';
  async function pages(resource) {
    const result = [];
    for (let page = 1; page <= 10; page++) {
      const url = new URL('https://api.github.com/repos/dashu-code/scriba-luogu/' + resource);
      url.searchParams.set('per_page', '100');
      url.searchParams.set('page', String(page));
      if (resource === 'issues') url.searchParams.set('state', 'all');
      const response = await fetch(url, {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        redirect: 'error',
        cache: 'no-cache',
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw Error('github');
      const list = await response.json();
      if (!Array.isArray(list)) throw Error('github');
      result.push(...list);
      if (list.length < 100) return result;
    }
    throw Error('incomplete');
  }
  loading = Promise.all([pages('issues'), pages('issues/comments')])
    .then(([issues, comments]) => {
      publicData = {
        ...tally(issues, comments),
        time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      };
    })
    .catch(() => {
      boardError =
        '暂时读不到 GitHub。' + (publicData ? '仍显示上次读取的结果。' : '当前没有可显示的在线数据。');
    })
    .finally(() => {
      loading = null;
      if (view === 'board') renderBoard();
    });
  if (view === 'board') renderBoard();
  return loading;
}
function feedHTML() {
  const rows = publicData.rows;
  if (!rows.length) return '<div class="boardempty">暂无公开反馈。</div>';
  return rows
    .map((r) => {
      const item = r.item,
        v = r.vote;
      const title = esc(r.title),
        url = issueURL(r.number);
      const verdict = v
        ? `${v.model === 'none' ? '人工复核' : 'AI 初审 · ' + topicLabels[v.topic]} · ${{ adopt: '建议采纳', clarify: '建议补充', manual: '待复核' }[v.decision]}`
        : r.closed
          ? '讨论已结束'
          : r.manual
            ? '由维护者查看'
            : '等待初审';
      return `<article class="entry"><div class="row"><span class="byline">#${r.number}　${esc(r.login)}</span>${badge(item ? 'fixed' : r.closed ? 'draft' : 'manual', item ? '已收录' : r.closed ? '已关闭' : '讨论中')}</div>
  <h3><a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a></h3><div class="meta">${v ? publicLink(url + '#issuecomment-' + v.id, verdict) : item ? '维护者已确认' : esc(verdict)}${item ? publicLink(repo + '/commit/' + item.sha, '版本 ' + item.sha.slice(0, 7)) : ''}${item ? `<b>${r.points ? '+' + r.points + ' 分' : '维护者 · 不计分'}</b>` : ''}</div></article>`;
    })
    .join('');
}
function rankHTML() {
  const people = publicData.people;
  return (
    `<p class="boardcopy">${people.length} 位贡献者 · 只统计已收录的反馈和补丁。维护者不参榜。</p>` +
    (people.length
      ? people
          .map(
            (p, i) =>
              `<div class="rankline"><b>${i + 1}</b><span>${publicLink('https://github.com/' + p.login, p.login)}</span><small>收录 ${p.count} 条</small><strong>${p.points} 分</strong></div>`,
          )
          .join('')
      : `<div class="boardempty">${ic('medal')}<h3>还没有同学上榜</h3><p>正式收录的贡献会显示在这里。</p></div>`)
  );
}
function versionsHTML() {
  const prev =
    '别急着断。前一段有 3，加上 −1 还剩 2。如果下一项是 2，带着这份积累能凑到 4；如果断开，就只能从 2 重新开始。';
  return `<section class="change"><div class="row"><h3>P1115 · 第 4 步，两条色带为什么分开了？</h3>${publicLink(issueURL(2), '改进 #2')}</div>
 <div class="revision"><b>原讲解 · v1</b><p>${esc(prev)}</p></div>
 <div class="revision new"><b>修订后 · v2</b><p>${esc(guide[3][1])}</p></div>
 <div class="actions">${button('fourth', '回到第 4 步', 'diagram', 'btn primary')}<a class="btn outline" href="${site}history/v1.html#a=2,-4,3,-1,2,-4,3&step=4" target="_blank" rel="noopener noreferrer">打开旧版动画 ↗</a></div>
 <p class="fine">${publicLink(repo + '/commits/main/docs/index.html', '全部发布记录')}　${publicLink(repo + '/commit/f1c12baa7740f693745c8f167784aa6486881055', '首版源码')}</p></section>`;
}
function renderBoard() {
  const live = activeTab !== 'versions';
  const main = live
    ? publicData
      ? activeTab === 'ranks'
        ? rankHTML()
        : feedHTML()
      : ''
    : versionsHTML();
  $('other').innerHTML =
    topbar('共建课堂', '查看题目反馈、网站建议和已收录的修改。') +
    `<div class="boardgrid"><section class="paper pane">
 <div class="paneltop"><div class="seg">${communityTabs.map(([id, name], i) => `<button class="pick" data-act="switchBoard" data-no="${i}" aria-pressed="${activeTab === id}">${name}</button>`).join('')}</div>${live ? `<button data-act="refresh" class="link" ${loading ? 'disabled' : ''}>${ic('reset')}刷新</button>` : ''}</div>
 ${live ? `<div class="boardstatus" role="status">${loading ? '正在读取 GitHub 公开记录…' : boardError || (publicData ? `GitHub · ${esc(publicData.time)} 读取` : '仅在联网后读取公开记录。')} ${boardError ? publicLink(repo + '/issues', '直接去 GitHub') : ''}</div>` : ''}
 ${main}</section>
 <div class="boardrail"><section class="paper pane"><h2>${ic('user')}怎么参与</h2><p>可以反馈任何一道题，也可以提网站建议。公开发帖使用 GitHub 账号，无需另行注册。</p>
 ${button('toFeedback', '写反馈', 'pen', 'btn primary')}<div class="sharebar">${publicLink(repo + '/issues/1', '新手讨论区')}${button('log', '本机草稿', 'book', 'link')}</div></section>
 <section class="paper pane"><h2>${ic('medal')}收录后才记分</h2><div class="pointlist"><div>指出学习卡点<b>+2</b></div><div>补充有效反例<b>+3</b></div><div>提交教学补丁<b>+5</b></div></div>
 <p>目前只给有初审记录的 P1115 反馈和合入的教学补丁记分。须经维护者确认并发布，每条只计一次。其他反馈由维护者查看。</p>${publicLink(repo + '/blob/main/CONTRIBUTING.md', '评审与复核规则')}</section></div></div>`;
}
function showBoard() {
  renderBoard();
  if (location.protocol === 'https:' && activeTab !== 'versions' && !publicData && !loading && !boardError)
    loadPublic();
}
