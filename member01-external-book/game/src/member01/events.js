/**
 * Member 01 — 与 07 公共层的事件桥
 *
 * 依据 00A_Module_Interface_v0.4.md 第 4 节与第 7 节：
 *   01 → 07 : objectClicked(objectId)、pageTurnDone(chapter)
 *   07 → 01 : enterModule(chapter)、moduleDone(chapter)、requestPageTurn(toChapter)
 *
 * 额外暴露工具栏事件（01 只发事件，不处理数据）：
 *   01 → 07 : toolbarAction(action)  action = 'sound' | 'map' | 'backpack' | 'reset-view'
 *   01 → 07 : bookOpened()
 *
 * 07 有两种接法，任选其一：
 *   A) 构造 PopUpBook 时传 handlers（推荐，类型明确）
 *   B) 监听 window 上的 CustomEvent，名为 `member01:<事件名>`，detail 为参数
 */

export const EVENTS = Object.freeze({
  objectClicked: 'objectClicked',
  pageTurnDone: 'pageTurnDone',
  enterModule: 'enterModule',
  moduleDone: 'moduleDone',
  requestPageTurn: 'requestPageTurn',
  toolbarAction: 'toolbarAction',
  bookOpened: 'bookOpened'
});

export const DOM_EVENT_PREFIX = 'member01:';

/**
 * handlers 可以只实现关心的事件；未实现时静默忽略，方便 01 独立试玩。
 * @param {Object} [handlers]
 * @returns {{emit:Function, on:Function, off:Function, has:Function}}
 */
export function createEventBridge(handlers = {}) {
  const listeners = new Map();

  function on(name, fn) {
    if (!listeners.has(name)) listeners.set(name, new Set());
    listeners.get(name).add(fn);
    return () => off(name, fn);
  }

  function off(name, fn) {
    listeners.get(name)?.delete(fn);
  }

  function has(name) {
    return typeof handlers[name] === 'function' || (listeners.get(name)?.size || 0) > 0;
  }

  /** 01 主动派发；同时广播 DOM CustomEvent，让 07 无需显式订阅也能接 */
  function emit(name, detail) {
    if (!EVENTS[name]) throw new Error('[member01] unknown event: ' + name);
    handlers[name]?.(detail);
    for (const fn of listeners.get(name) || []) fn(detail);
    window.dispatchEvent(new CustomEvent(DOM_EVENT_PREFIX + name, { detail }));
  }

  return { emit, on, off, has };
}
