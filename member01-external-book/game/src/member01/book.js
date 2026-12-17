/**
 * Member 01 — PopUpBook Controller
 *
 * 交付：封面与开书动画、统一书本几何、五个外部跨页（+ 报告跨页）、折叠翻页、
 * 镜头推进与拉远、Reset View、统一标题/工具栏/翻页进度。
 * 不提交任何数据；只发 objectClicked / pageTurnDone，响应 07 的三个事件。
 */

import { SCENE_MANIFEST, SCENE_BY_CHAPTER, ASSET_BASE_PATH } from './scene-manifest.js';
import { createEventBridge } from './events.js';
import { createChrome } from './toolbar.js';
import { renderSpread, setActiveHotspots, updateHero } from './spread.js';
import { turnPage } from './turn.js';
import { chime } from './audio.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function coverMarkup() {
  return `<div class="cover-face01">
    <div class="cover-frame01"></div>
    <small class="cover-kicker01">AN INTERACTIVE CAMPUS ADVENTURE</small>
    <h2>DON'T GET<br>CAUGHT!</h2>
    <p class="cover-sub01">One Day at HKU</p>
    <div class="cover-art01">
      <img class="cover-building01" src="${ASSET_BASE_PATH}/ch01_hku_building.png" alt="">
      <img class="cover-tower01" src="${ASSET_BASE_PATH}/ch01_clock_tower.png" alt="">
      <img class="cover-dragon01" src="${ASSET_BASE_PATH}/nailong_base.png" alt="">
      <img class="cover-bag01" src="${ASSET_BASE_PATH}/prop_backpack.png" alt="">
    </div>
    <p class="cover-tag01">One Dragon. Zero Student ID. One Day to Graduate.</p>
    <button type="button" class="open-button01">Open the Book</button>
  </div>`;
}

/**
 * @param {HTMLElement} container 挂载容器
 * @param {Object} options { state, handlers, startChapter, scenes, activeHotspotsFor }
 */
export function createPopUpBook(container, options = {}) {
  // 组员可用 options.scenes 传入自己的占位跨页，先验证折叠翻页再换最终素材；
  // 不传时用 01 登记的 SCENE_MANIFEST。场景结构与 scene-manifest.js 一致即可。
  const manifest = options.scenes || SCENE_MANIFEST;
  const byChapter = options.scenes
    ? new Map(manifest.map(scene => [scene.chapter, scene]))
    : SCENE_BY_CHAPTER;
  const root = document.createElement('div');
  root.className = 'book01 is-closed01';
  root.style.setProperty('--yaw01', '0deg');
  root.style.setProperty('--pitch01', '0deg');
  root.innerHTML = `<div class="stage01">
      <div class="volume01">
        <div class="block01" aria-hidden="true"></div>
        <div class="spread01"></div>
        <div class="spine01" aria-hidden="true"></div>
        <div class="ribbon01" aria-hidden="true"></div>
        <div class="cover01">${coverMarkup()}</div>
      </div>
    </div>`;
  container.append(root);

  const bridge = createEventBridge(options.handlers || {});
  const chrome = createChrome(root, { bridge, chime });
  const volume = root.querySelector('.volume01');
  const spread = root.querySelector('.spread01');
  const cover = root.querySelector('.cover01');

  let state = options.state || { outfit: {}, inventory: [], progress: {} };
  let chapter = options.startChapter ?? 0;
  let current = null;
  let opened = false;
  let yaw = 0;
  let pitch = 0;
  const disposers = [];

  function activeIdsFor(scene) {
    // 07 可通过 activeHotspotsFor 精确控制「当前可交互物件」的发光提示
    if (typeof options.activeHotspotsFor === 'function') {
      return options.activeHotspotsFor(scene, chapter, state);
    }
    return scene.objects.filter(o => o.interactive).map(o => o.event);
  }

  function renderCurrent() {
    const scene = byChapter.get(chapter);
    current?.destroy();
    current = renderSpread(spread, scene, state, {
      root,
      chime,
      onClick: (objectId, object) => bridge.emit('objectClicked', objectId)
    });
    chrome.setScene(scene, chapter, manifest.length);
    setActiveHotspots(spread, activeIdsFor(scene));
  }

  /** 一次性立起纸艺结构；cancel 后回到 CSS 静态终态，绝不重复播放 */
  function raiseProps() {
    if (reduced.matches) return Promise.resolve();
    const animations = [];
    for (const el of spread.querySelectorAll('.prop01')) {
      const delay = parseFloat(el.style.getPropertyValue('--delay')) || 0;
      animations.push(el.animate(
        [{ transform: 'rotateX(-86deg) scaleY(.62)', opacity: 0 },
         { transform: 'none', opacity: 1 }],
        { duration: 620, delay, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards' }
      ));
    }
    return Promise.all(animations.map(a => a.finished))
      .then(() => animations.forEach(a => a.cancel()));
  }

  /** 封面展开 + 书本打开（约 2 秒）+ 纸艺结构立起 */
  async function open() {
    if (opened) return;
    opened = true;
    root.classList.add('is-opening01');
    if (!reduced.matches) {
      const animations = [
        cover.animate(
          [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-112deg)' }],
          { duration: 1900, easing: 'cubic-bezier(.33,.02,.24,1)', fill: 'forwards' }
        ),
        volume.animate(
          [{ transform: 'rotateX(5deg) scale(.87)' }, { transform: 'rotateX(5deg) scale(1)' }],
          { duration: 1900, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'backwards' }
        )
      ];
      animations[1].startTime = animations[0].startTime = document.timeline.currentTime;
      await Promise.all(animations.map(a => a.finished));
      animations[1].cancel();
    }
    cover.remove();
    root.classList.remove('is-closed01', 'is-opening01');
    root.classList.add('is-open01');
    await raiseProps();
    chrome.setTurnEnabled(true);
    bridge.emit('bookOpened');
  }

  cover.querySelector('.open-button01').addEventListener('click', open);

  /** 翻到指定章节；转场期间禁用点击，结束后发 pageTurnDone */
  async function go(toChapter, opts = {}) {
    if (!byChapter.has(toChapter) || root.inert) return false;
    const reverse = opts.reverse ?? toChapter < chapter;
    const useTurn = opts.turn !== false && !reduced.matches;
    if (useTurn) {
      const ok = await turnPage(root, () => { chapter = toChapter; renderCurrent(); }, { reverse });
      if (!ok) return false;
    } else {
      chapter = toChapter;
      renderCurrent();
      await raiseProps();
    }
    bridge.emit('pageTurnDone', chapter);
    return true;
  }

  /** 07 → 01 的统一入口 */
  function handle(name, payload) {
    switch (name) {
      case 'enterModule':
        chrome.setModuleView(true);
        chrome.setTurnEnabled(false);
        break;
      case 'moduleDone':
        chrome.setModuleView(false);
        chrome.setTurnEnabled(true);
        break;
      case 'requestPageTurn':
        return go(Number(payload));
      case 'setState':
        state = payload || state;
        if (current?.hero) current.hero.update?.({ outfit: state.outfit || {} });
        return true;
      case 'setActiveHotspots':
        setActiveHotspots(spread, payload);
        return true;
      case 'setMapOpen':
        chrome.setMapOpen(Boolean(payload));
        return true;
      case 'resetView':
        resetView();
        return true;
      default:
        return false;
    }
  }

  function resetView() {
    yaw = pitch = 0;
    root.style.setProperty('--yaw01', '0deg');
    root.style.setProperty('--pitch01', '0deg');
    volume.classList.remove('is-rotating01');
  }

  root.addEventListener('member01:reset-camera', resetView);

  // 07 也可以完全通过 DOM 事件接入，无需持有 controller 引用
  const inbound = ['enterModule', 'moduleDone', 'requestPageTurn', 'setState',
    'setActiveHotspots', 'setMapOpen'];
  for (const name of inbound) {
    const listener = event => handle(name, event.detail);
    window.addEventListener('member07:' + name, listener);
    disposers.push(() => window.removeEventListener('member07:' + name, listener));
  }

  // 固定正面略俯视镜头：只允许小角度查看，不改变构图
  spread.addEventListener('pointerdown', event => {
    if (event.target.closest('button') || !event.isPrimary || event.button !== 0) return;
    const { clientX, clientY, pointerId } = event;
    const initialYaw = yaw;
    const initialPitch = pitch;
    let moved = false;
    volume.classList.add('is-rotating01');
    const move = e => {
      if (!e.buttons) return;
      if (!moved && Math.hypot(e.clientX - clientX, e.clientY - clientY) < 5) return;
      if (!moved) spread.setPointerCapture(pointerId);
      moved = true;
      yaw = Math.max(-10, Math.min(10, initialYaw + (e.clientX - clientX) * 0.08));
      pitch = Math.max(-5, Math.min(5, initialPitch + (clientY - e.clientY) * 0.06));
      root.style.setProperty('--yaw01', yaw + 'deg');
      root.style.setProperty('--pitch01', pitch + 'deg');
    };
    const stop = () => {
      spread.removeEventListener('pointermove', move);
      volume.classList.remove('is-rotating01');
    };
    spread.addEventListener('pointermove', move);
    spread.addEventListener('pointerup', stop, { once: true });
    spread.addEventListener('pointercancel', stop, { once: true });
  });

  renderCurrent();
  chrome.setTurnEnabled(false);

  return {
    root,
    bridge,
    chrome,
    open,
    handle,
    go,
    get scene() { return byChapter.get(chapter); },
    get chapter() { return chapter; },
    get state() { return state; },
    setState(snapshot) { handle('setState', snapshot); },
    setActiveHotspots(ids) { handle('setActiveHotspots', ids); },
    updateHero(patch) { updateHero(current, patch); },
    setStory(text) { chrome.setStory(text); },
    setPrompt(text) { chrome.setPrompt(text); },
    onPrompt(fn) { chrome.onPrompt(fn); },
    setMapOpen(open) { chrome.setMapOpen(open); },
    openBackpack(inventory) { chrome.openBackpack(inventory || state.inventory || []); },
    resetView,
    destroy() {
      disposers.forEach(fn => fn());
      current?.destroy();
      root.remove();
    }
  };
}
