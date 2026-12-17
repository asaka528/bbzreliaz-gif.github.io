/**
 * Member 02 — Replaceable State & Navigation Interface
 * Matches the exact canonical JSON state schema in 00_READ_FIRST.md Section 5.
 * When Member 07 provides the shared global store/router, pass a custom adapter
 * implementing { getState, setState, openMap, onIdentityExposed }.
 */

import { findWardrobeItem } from './catalog.js';

export const CHAPTER_ID_DRESSING_ROOM = 1;
export const CHAPTER_ID_LIBRARY = 2;
export const CAMPUS_STAMP_ENTRANCE = 'campus_entrance';

export function createInitialGameState() {
  return {
    playerName: 'Nai Long',
    outfit: {
      clothing: null,
      accessory: null,
      essential: null
    },
    stats: {
      suspicion: 10,
      academic: 20,
      social: 20,
      energy: 70,
      delulu: 30
    },
    progress: {
      currentChapter: 0,
      unlockedChapters: [0, 1],
      completedChapters: [],
      campusStamps: []
    },
    inventory: [],
    library: {
      cardsCollected: 0,
      sleepEpisodes: 0,
      coffeeUsed: 0,
      completed: false
    },
    businessSchool: {
      answers: [],
      categories: [],
      feedback: [],
      completed: false
    },
    ending: {
      personality: null,
      graduated: false,
      identityExposed: false,
      survivalGPA: null,
      fictionalDegree: null,
      graduationComment: null
    }
  };
}

export function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

export function clampStat(val) {
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function getSuspicionTier(suspicion) {
  if (suspicion >= 60) return { tier: 'warning', label: 'WARNING', color: '#BC5847' };
  if (suspicion >= 30) return { tier: 'suspicious', label: 'SUSPICIOUS', color: '#D6A94F' };
  return { tier: 'safe', label: 'SAFE', color: '#74886A' };
}

/**
 * Computes stat delta for a given outfit selection without mutating state.
 */
export function computeOutfitDelta(outfit) {
  const delta = { suspicion: 0, academic: 0, social: 0, energy: 0, delulu: 0 };
  const slots = [
    ['clothing', outfit?.clothing],
    ['accessory', outfit?.accessory],
    ['essential', outfit?.essential]
  ];
  for (const [category, id] of slots) {
    const item = findWardrobeItem(category, id);
    if (!item || !item.statDelta) continue;
    for (const [key, amount] of Object.entries(item.statDelta)) {
      delta[key] = (delta[key] || 0) + amount;
    }
  }
  return delta;
}

/**
 * One-time Chapter 01 settlement per 00_READ_FIRST.md rules:
 * - Applies outfit stat modifiers ONCE (when Chapter 1 is not yet in completedChapters).
 * - Clamps all stats to [0, 100].
 * - Grants campus_entrance stamp, completes Chapter 1, unlocks Chapter 2 (Library).
 * - Updates inventory (incl. library coffee bonus flag if Coffee essential selected).
 * - Safe on re-entry: updates playerName & outfit appearance without re-awarding stats/stamps.
 */
export function settleDressingRoom(currentState, { playerName, outfit }) {
  const next = cloneState(currentState || createInitialGameState());
  const cleanName = String(playerName || '').trim() || 'Nai Long';
  const alreadySettled = next.progress.completedChapters.includes(CHAPTER_ID_DRESSING_ROOM);

  next.playerName = cleanName;
  next.outfit = {
    clothing: outfit?.clothing || null,
    accessory: outfit?.accessory || null,
    essential: outfit?.essential || null
  };

  let appliedDelta = { suspicion: 0, academic: 0, social: 0, energy: 0, delulu: 0 };

  if (!alreadySettled) {
    appliedDelta = computeOutfitDelta(next.outfit);
    for (const [key, amount] of Object.entries(appliedDelta)) {
      next.stats[key] = clampStat((next.stats[key] ?? 0) + amount);
    }

    if (!next.progress.completedChapters.includes(CHAPTER_ID_DRESSING_ROOM)) {
      next.progress.completedChapters.push(CHAPTER_ID_DRESSING_ROOM);
    }
    if (!next.progress.unlockedChapters.includes(CHAPTER_ID_LIBRARY)) {
      next.progress.unlockedChapters.push(CHAPTER_ID_LIBRARY);
    }
    if (!next.progress.campusStamps.includes(CAMPUS_STAMP_ENTRANCE)) {
      next.progress.campusStamps.push(CAMPUS_STAMP_ENTRANCE);
    }
    next.progress.currentChapter = CHAPTER_ID_DRESSING_ROOM;

    // Update inventory with chosen gear (avoid duplicates)
    const inv = new Set(next.inventory || []);
    for (const id of [next.outfit.clothing, next.outfit.accessory, next.outfit.essential]) {
      if (id) inv.add(id);
    }
    if (next.outfit.essential === 'coffee') {
      inv.add('library_bonus_coffee');
    }
    next.inventory = Array.from(inv);
  }

  // v0.4: only graduation decides exposure. Repair early flags in old saves.
  next.stats.suspicion = clampStat(next.stats.suspicion);
  if (!next.ending.graduated && !next.progress.completedChapters.includes(4)) {
    next.ending.identityExposed = false;
  }

  return {
    state: next,
    alreadySettled,
    appliedDelta
  };
}

/**
 * Default localStorage-backed placeholder adapter for standalone testing
 * when Member 07's global state store is not yet mounted.
 */
export function createPlaceholderAdapter(storageKey = 'hku_nailong_member02_state_v1') {
  let memoryState = createInitialGameState();
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) memoryState = JSON.parse(raw);
  } catch {
    // ignore storage access issues
  }
  let chapterSnapshot = cloneState(memoryState);

  return {
    getState() {
      return cloneState(memoryState);
    },
    setState(nextState) {
      memoryState = cloneState(nextState);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(memoryState));
      } catch {
        // ignore
      }
      return cloneState(memoryState);
    },
    saveChapterSnapshot() {
      chapterSnapshot = cloneState(memoryState);
    },
    retryChapter() {
      return this.setState(chapterSnapshot);
    },
    resetAll() {
      const fresh = createInitialGameState();
      chapterSnapshot = cloneState(fresh);
      return this.setState(fresh);
    },
    openMap(state) {
      return { action: 'OPEN_MAP', unlockedChapters: state.progress.unlockedChapters };
    },
    onIdentityExposed(state) {
      return { action: 'IDENTITY_EXPOSED', suspicion: state.stats.suspicion };
    }
  };
}
