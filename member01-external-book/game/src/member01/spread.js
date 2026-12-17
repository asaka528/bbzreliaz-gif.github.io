/**
 * Member 01 — Spread Renderer
 *
 * 把 scene-manifest.js 登记的物件摆进书页。所有独立纸艺物件都以所在页的
 * .props01 层为父级，带底部折痕 tab、接触阴影、纸张厚度和静态旋转。
 * 翻页时 turn.js 直接对这些 DOM 做投影，因此素材天然跟随书页同步折叠/展开。
 */

import { ASSET_BASE_PATH } from './scene-manifest.js';
import { createCharacterView } from '../member02/character.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function makeProp(object, scene, onClick, chime) {
  const interactive = Boolean(object.event);
  const el = document.createElement(interactive ? 'button' : 'div');
  el.className = 'prop01' + (interactive ? ' is-hotspot01' : '') +
    (object.placeholder ? ' is-placeholder01' : '');
  el.dataset.propId = object.id;
  el.dataset.eventId = object.event || '';
  el.dataset.page = object.page;
  el.style.setProperty('--x', object.position.left);
  el.style.setProperty('--y', object.position.bottom);
  el.style.setProperty('--w', object.scale);
  el.style.setProperty('--rot', (object.rotation || 0) + 'deg');
  el.style.setProperty('--delay', (object.delay || 0) + 'ms');
  el.style.setProperty('--sway', ((object.delay || 0) % 700) / 700);
  el.style.setProperty('--fold', object.foldAngleDeg + 'deg');
  el.dataset.foldAxis = object.foldAxis;

  const body = document.createElement('span');
  body.className = 'prop-body01';
  if (object.asset) {
    const img = document.createElement('img');
    img.src = `${ASSET_BASE_PATH}/${object.asset}`;
    img.alt = '';
    img.draggable = false;
    body.append(img);
  } else {
    const shape = document.createElement('span');
    shape.className = 'shape01';
    shape.dataset.shape = object.shape || 'arch';
    body.append(shape);
  }
  const tab = document.createElement('span');
  tab.className = 'prop-tab01';
  const shadow = document.createElement('span');
  shadow.className = 'prop-shadow01';
  el.append(shadow, tab, body);

  if (interactive) {
    el.type = 'button';
    el.setAttribute('aria-label', object.tooltip || object.id);
    el.title = object.tooltip || object.id;
    el.addEventListener('click', () => {
      if (el.disabled || scene.root?.inert) return;
      feedback(el);
      chime?.([659, 784]);
      onClick(object.event, object);
    });
  }
  return el;
}

/** 点击反馈：纸片被按下再回弹，不是淡入淡出 */
export function feedback(el) {
  if (reduced.matches) return;
  el.getAnimations().filter(a => a.id === 'press01').forEach(a => a.cancel());
  const body = el.querySelector('.prop-body01') || el;
  body.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(.93) rotate(-2.5deg)' }, { transform: 'scale(1)' }],
    { id: 'press01', duration: 340, easing: 'ease-out' }
  );
}

/**
 * 渲染一个跨页。
 * @param {HTMLElement} spread  .spread01 容器
 * @param {Object} scene        SCENE_MANIFEST 的一项
 * @param {Object} state        07 给的只读快照（outfit / inventory / progress）
 * @param {Object} hooks        { onClick(objectId, object), chime(notes), root }
 * @returns {{destroy:Function, hero:Object|null, props:Map}}
 */
export function renderSpread(spread, scene, state, hooks = {}) {
  spread.replaceChildren();
  spread.dataset.chapter = scene.chapter;
  spread.dataset.scene = scene.id;

  for (const side of ['left', 'right']) {
    const paper = document.createElement('div');
    paper.className = `page01 page01--${side}`;
    paper.setAttribute('aria-hidden', 'true');
    const layer = document.createElement('div');
    layer.className = `props01 props01--${side}`;
    layer.dataset.page = side;
    spread.append(paper, layer);
  }
  const crease = document.createElement('div');
  crease.className = 'crease01';
  spread.append(crease);

  const left = spread.querySelector('.props01--left');
  const right = spread.querySelector('.props01--right');
  const props = new Map();

  for (const object of scene.objects) {
    const el = makeProp(object, { root: hooks.root }, hooks.onClick, hooks.chime);
    (object.page === 'left' ? left : right).append(el);
    props.set(object.id, { el, object });
  }

  // 统一奶龙形象：复用 02 的 createCharacterView，按 outfit 与表情叠加
  let hero = null;
  const spec = scene.hero;
  if (spec) {
    const holder = document.createElement('div');
    holder.className = 'prop01 hero01';
    holder.dataset.propId = 'nailong_standee';
    holder.dataset.page = spec.page;
    holder.style.setProperty('--x', spec.position.left);
    holder.style.setProperty('--y', spec.position.bottom);
    holder.style.setProperty('--w', spec.scale);
    holder.style.setProperty('--rot', '0deg');
    holder.style.setProperty('--delay', '380ms');
    holder.style.setProperty('--sway', '.2');
    holder.style.setProperty('--fold', '90deg');
    holder.dataset.foldAxis = 'bottom-edge';
    const body = document.createElement('span');
    body.className = 'prop-body01';
    holder.append(body, Object.assign(document.createElement('span'), { className: 'prop-tab01' }));
    (spec.page === 'left' ? left : right).append(holder);
    hero = createCharacterView(body, {
      assetBasePath: ASSET_BASE_PATH,
      expression: spec.expression || 'base',
      outfit: state?.outfit || {}
    });
    hero.update?.({ tilt: 'idle' });
  }

  return {
    hero,
    props,
    destroy() { hero?.destroy(); spread.replaceChildren(); }
  };
}

/** 只让当前可交互的物件发光（其余保持静态），由 controller 在剧情推进时调用 */
export function setActiveHotspots(spread, ids) {
  // ids 省略 = 全部启用；传 [] = 全部禁用（例如毕业仪式结束后）
  const all = !ids;
  const active = new Set(ids || []);
  for (const el of spread.querySelectorAll('.is-hotspot01')) {
    const on = all || active.has(el.dataset.propId) || active.has(el.dataset.eventId);
    el.classList.toggle('is-active01', Boolean(on));
    el.disabled = !on;
  }
}

/** 供 07 / 03 / 02 更新奶龙表情与造型，不重建书本 */
export function updateHero(controller, patch) {
  controller?.hero?.update?.(patch);
}
