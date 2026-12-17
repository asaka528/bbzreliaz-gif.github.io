/**
 * Member 02 — Public Barrel Export
 */
export { EXPRESSIONS, WARDROBE_CATALOG, SHARED_SPECIAL_ITEMS, findWardrobeItem } from './catalog.js';
export { createCharacterView } from './character.js';
export { mountDressingRoom } from './dressing-room.js';
export { renderStudentIDCard } from './student-id-card.js';
export { CH01_SCENE_MANIFEST, handleCh01Hotspot } from './ch01-interactions.js';
export {
  CHAPTER_ID_DRESSING_ROOM,
  CHAPTER_ID_LIBRARY,
  CAMPUS_STAMP_ENTRANCE,
  createInitialGameState,
  computeOutfitDelta,
  settleDressingRoom,
  createPlaceholderAdapter,
  getSuspicionTier
} from './state-adapter.js';
