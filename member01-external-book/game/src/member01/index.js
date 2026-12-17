/**
 * Member 01 — Public Barrel Export
 *
 * 07 接入只需：
 *   import { createPopUpBook, SCENE_MANIFEST, resolveHotspot } from './member01/index.js';
 *   const book = createPopUpBook(document.querySelector('#game'), { state, handlers });
 */
export { createPopUpBook } from './book.js';
export { turnPage } from './turn.js';
export { renderSpread, setActiveHotspots, updateHero, feedback } from './spread.js';
export { createEventBridge, EVENTS, DOM_EVENT_PREFIX } from './events.js';
export {
  SCENE_MANIFEST, SCENE_BY_CHAPTER, ASSET_BASE_PATH, getHotspotIds, resolveHotspot
} from './scene-manifest.js';
