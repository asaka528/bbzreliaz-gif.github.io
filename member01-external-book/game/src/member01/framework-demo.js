/**
 * Member 01 — 两个占位跨页的共享框架演示（发给全组的最小验证页）
 *
 * 目的：组员拿到后不用等 02–06 的最终素材，就能检查
 *   1. 统一书本几何、封面开书、纸艺立起
 *   2. 两个跨页之间的双向折叠翻页（物件随页面同步折叠/展开，不重播动画）
 *   3. 07 的五个事件：objectClicked / pageTurnDone / enterModule /
 *      moduleDone / requestPageTurn，以及镜头推进与拉远
 *
 * 这里全部是 CSS 卡纸占位（shape），不含任何剧情、小游戏或地图。
 * 换成自己的场景时，把 PLACEHOLDER_SCENES 替换成自己的登记表即可，
 * 字段含义见 scene-manifest.js 顶部注释。
 */

import { createPopUpBook } from './book.js';

const P = 'bottom-edge';

/** 两个占位跨页：结构与 SCENE_MANIFEST 的一项完全一致 */
export const PLACEHOLDER_SCENES = Object.freeze([
  {
    chapter: 0,
    id: 'placeholder-a',
    eyebrow: 'SPREAD A / 02 · PLACEHOLDER',
    title: 'Fold Me Once',
    subtitle: 'Spread A · Cardstock only, no final assets yet.',
    story: 'Every object below is a CSS cardstock placeholder registered in the scene table. Tap the glowing one, or use the framework panel to turn the page.',
    prompt: 'Turn to spread B →',
    owner: '01',
    placeholder: true,
    objects: [
      { id: 'a_arch', shape: 'arch', page: 'left', position: { left: 0.10, bottom: 0.30 }, scale: 0.44, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 0, event: null, interactive: false, placeholder: true },
      { id: 'a_shelf', shape: 'shelf', page: 'left', position: { left: 0.56, bottom: 0.34 }, scale: 0.34, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 140, event: null, interactive: false, placeholder: true },
      { id: 'a_stairs', shape: 'stairs', page: 'right', position: { left: 0.04, bottom: 0.24 }, scale: 0.52, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 90, event: null, interactive: false, placeholder: true },
      { id: 'a_lamp', shape: 'lamp', page: 'right', position: { left: 0.62, bottom: 0.30 }, scale: 0.22, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 240, event: null, interactive: false, placeholder: true },
      { id: 'a_hotspot', shape: 'certificate', page: 'right', position: { left: 0.30, bottom: 0.16 }, scale: 0.26, rotation: -4, foldAxis: P, foldAngleDeg: 90, delay: 380, event: 'placeholder_a_hotspot', interactive: true, tooltip: 'Placeholder hotspot · emits objectClicked', placeholder: true }
    ]
  },
  {
    chapter: 1,
    id: 'placeholder-b',
    eyebrow: 'SPREAD B / 02 · PLACEHOLDER',
    title: 'Fold Me Twice',
    subtitle: 'Spread B · Same book, same geometry, different objects.',
    story: 'The fold is bidirectional. Turn back and check that no entry animation replays after pageTurnDone.',
    prompt: 'Turn back to spread A →',
    owner: '01',
    placeholder: true,
    objects: [
      { id: 'b_screen', shape: 'screen', page: 'left', position: { left: 0.48, bottom: 0.34 }, scale: 0.44, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 0, event: null, interactive: false, placeholder: true },
      { id: 'b_lectern', shape: 'lectern', page: 'left', position: { left: 0.10, bottom: 0.26 }, scale: 0.26, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 130, event: null, interactive: false, placeholder: true },
      { id: 'b_professor', shape: 'professor', page: 'right', position: { left: 0.60, bottom: 0.20 }, scale: 0.24, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 200, event: null, interactive: false, placeholder: true },
      { id: 'b_stage', shape: 'stage', page: 'right', position: { left: 0.14, bottom: 0.16 }, scale: 0.56, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 90, event: null, interactive: false, placeholder: true },
      { id: 'b_hotspot', shape: 'certificate', page: 'left', position: { left: 0.16, bottom: 0.14 }, scale: 0.24, rotation: 3, foldAxis: P, foldAngleDeg: 90, delay: 330, event: 'placeholder_b_hotspot', interactive: true, tooltip: 'Placeholder hotspot · emits objectClicked', placeholder: true }
    ]
  }
]);

const app = document.querySelector('#app');
const panel = document.querySelector('#demo-panel');
const toggle = document.querySelector('#demo-toggle');
const logList = document.querySelector('#demo-log');
const status = document.querySelector('#demo-status');

/** 面板本身不参与游戏，只记录 01 ↔ 07 的事件 */
function log(kind, text) {
  const li = document.createElement('li');
  li.innerHTML = '<b></b><span></span>';
  li.querySelector('b').textContent = kind;
  li.querySelector('span').textContent = text;
  logList.prepend(li);
  while (logList.children.length > 18) logList.lastChild.remove();
  const count = document.querySelector('#demo-count');
  count.textContent = String(Number(count.textContent || 0) + 1);
}

toggle.onclick = () => {
  const open = panel.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
};

/** 07 收到 objectClicked 后的路由：这里直接请 01 翻到另一跨页 */
function route(objectId, book) {
  log('route(07)', `${objectId} → requestPageTurn(${book.chapter === 0 ? 1 : 0})`);
  book.handle('requestPageTurn', book.chapter === 0 ? 1 : 0);
}

const book = createPopUpBook(app, {
  scenes: PLACEHOLDER_SCENES,
  state: { outfit: {}, inventory: [], progress: {} },
  handlers: {
    objectClicked: id => { log('objectClicked', id); route(id, book); },
    pageTurnDone: chapter => {
      log('pageTurnDone', `spread ${chapter} · interaction restored`);
      status.textContent = 'Spread ' + (chapter === 0 ? 'A' : 'B') + ' · idle';
      syncButtons();
    },
    toolbarAction: action => log('toolbarAction', action),
    bookOpened: () => { log('bookOpened', 'cover + cardstock raised'); status.textContent = 'Spread A · idle'; }
  }
});

// 开书动画约 1.9s + 纸艺立起约 1s，状态栏在点击当下就响应，不等 bookOpened
document.querySelector('.open-button01').addEventListener('click', () => {
  status.textContent = 'Opening cover… cardstock raising';
  log('open', 'Open the Book clicked');
});

const nextButton = document.querySelector('[data-act="next"]');
const enterButton = document.querySelector('[data-act="enter"]');
const doneButton = document.querySelector('[data-act="done"]');

function syncButtons() {
  nextButton.textContent = book.chapter === 0 ? 'requestPageTurn(1) →' : 'requestPageTurn(0) ←';
}

nextButton.onclick = () => {
  const to = book.chapter === 0 ? 1 : 0;
  log('requestPageTurn', String(to));
  status.textContent = 'Turning… 2150ms · interaction disabled';
  book.handle('requestPageTurn', to);
};

enterButton.onclick = () => {
  log('enterModule', String(book.chapter));
  status.textContent = 'Camera pushed in · book edges hidden';
  book.handle('enterModule', book.chapter);
};

doneButton.onclick = () => {
  log('moduleDone', String(book.chapter));
  status.textContent = 'Camera pulled back · Spread ' + (book.chapter === 0 ? 'A' : 'B');
  book.handle('moduleDone', book.chapter);
};

// 07 也可完全用 DOM 事件接入，这里打印出来方便核对前缀
window.addEventListener('member01:pageTurnDone', event => {
  log('DOM event', `member01:pageTurnDone(${event.detail})`);
});

syncButtons();
