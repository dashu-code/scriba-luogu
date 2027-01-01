const paths = {
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18m-7 0v10"/>',
  history: '<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2"/>',
  book: '<path d="M19 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0-2 2m14-2v4M8 8h7m-7 4h4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1.2.9-1.5 1.2-1.5 2M12 16v.2"/>',
  layers: '<path d="M12 3 2 8l10 5 10-5-10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  spark:
    '<path d="M10 4c1.4 6.8 2.2 7.6 9 9-6.8 1.4-7.6 2.2-9 9-1.4-6.8-2.2-7.6-9-9 6.8-1.4 7.6-2.2 9-9ZM19 2v6m-3-3h6"/>',
  diagram:
    '<rect x="3" y="4" width="7" height="6" rx="1"/><rect x="14" y="14" width="7" height="6" rx="1"/><path d="M6.5 10v7H11m6.5-3V7H13"/>',
  prev: '<path d="M5 5v14m14-14L9 12l10 7V5Z"/>',
  next: '<path d="M19 5v14M5 5l10 7-10 7V5Z"/>',
  play: '<path fill="currentColor" d="M7 4.7a.6.6 0 0 1 1-.5l11 7.3a.6.6 0 0 1 0 1L8 19.8a.6.6 0 0 1-1-.5Z"/>',
  pause: '<path stroke-width="4" d="M8 6v12m8-12v12"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 3l-4 18"/>',
  medal: '<circle cx="12" cy="9" r="6.5"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
  scan: '<path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M2 12h20"/>',
  pen: '<path d="m4 16 13-13a1.5 1.5 0 0 1 2 0l2 2a1.5 1.5 0 0 1 0 2L8 20l-5 1 1-5ZM15 5l4 4"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
  bot: '<path d="M12 3v4M10 3h4M2 12v4m20-4v4M9 13v2m6-2v2"/><rect x="5" y="7" width="14" height="13" rx="3"/>',
  judge: '<path d="M12 3v17m-5 1h10M4 6h16M6 6l-4 9h8L6 6zm12 0-4 9h8l-4-9ZM2 15q4 5 8 0m4 0q4 5 8 0"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
  bulb: '<path d="M9 17c0-4-4-4-4-8a7 7 0 0 1 14 0c0 4-4 4-4 8H9Zm1 4h4"/>',
  flag: '<path d="M5 21V4c6-5 10 4 15-1v11c-5 5-9-4-15 1"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',
};
const $ = (id) => document.getElementById(id),
  act = (name) => document.querySelector(`[data-act="${name}"]`);
const ic = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
document.querySelectorAll('[data-ic]').forEach((e) => (e.outerHTML = ic(e.dataset.ic)));
const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const avatar = (a) =>
  `<span class="avatar ${a}">${ic({ human: 'user', writer: 'spark', bot: 'bot' }[a])}</span>`;
const button = (a, label, icon = '', css = 'btn outline', no = '') =>
  `<button type="button" class="${css}" data-act="${a}" data-no="${no}">${icon ? ic(icon) : ''}${label}</button>`;
const badge = (state, text) => `<span class="badge ${state}">${text}</span>`;

let toastClock = 0;
function toast(text) {
  clearTimeout(toastClock);
  $('toast').textContent = text;
  $('toast').hidden = false;
  toastClock = setTimeout(() => ($('toast').hidden = true), 3600);
}
function playIcon() {
  const b = act('play');
  b.innerHTML = ic(interval ? 'pause' : 'play');
  b.setAttribute('aria-label', interval ? '暂停' : '播放');
}
function stop() {
  pauseReader();
  clearInterval(interval);
  interval = 0;
  playIcon();
}
const dialog = $('dialog');
function modal(title, content, confirm = '', onSubmit = null) {
  stop();
  $('toast').hidden = true;
  dialog.innerHTML = `<div class="row modalhead"><h2 id="dialogTitle">${title}</h2><button class="iconbtn" aria-label="关闭" data-act="close">${ic('close')}</button></div><form id="form"><div class="modalbody">${content}<p role="alert" id="error"></p></div>${confirm ? `<div class="modalfoot">${button('close', '取消', '', 'btn outline')}<button class="btn primary" type="submit">${confirm}</button></div>` : ''}</form>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('form').onsubmit = (e) => {
    e.preventDefault();
    if (!onSubmit) return;
    try {
      onSubmit(new FormData(e.currentTarget));
    } catch (err) {
      $('error').textContent = err.message;
    }
  };
}
