/**
 * Member 02 — Chapter 01 Exterior Pop-Up Book Asset Manifest & Hotspot Handlers
 * Provided to Member 01 (PopUpBook assembly) and Member 07 (Event/State wiring).
 */

import { findWardrobeItem } from './catalog.js';

export const CH01_SCENE_MANIFEST = Object.freeze({
  chapterId: 1,
  eyebrow: 'CHAPTER 01 / 04 · THE DISGUISE',
  title: 'Fake It Till You Make It',
  subtitle: 'Campus Entrance · Create your student look.',
  storyText: 'Apparently, looking like a student is the first step to becoming one.',
  conceptImage: 'ch01_campus_entrance_concept.png',
  objects: [
    {
      id: 'ch01_hku_building',
      asset: 'ch01_hku_building.png',
      page: 'left',
      position: { x: 0.34, y: 0.44, z: -0.18 },
      scale: 1.0,
      foldAxis: 'bottom-edge',
      foldAngleDeg: 90,
      interactive: false
    },
    {
      id: 'ch01_clock_tower',
      asset: 'ch01_clock_tower.png',
      page: 'left',
      position: { x: 0.62, y: 0.40, z: -0.26 },
      scale: 0.95,
      foldAxis: 'bottom-edge',
      foldAngleDeg: 90,
      interactive: false
    },
    {
      id: 'ch01_campus_greenery_left',
      asset: 'ch01_campus_greenery.png',
      page: 'left',
      position: { x: 0.14, y: 0.56, z: -0.10 },
      scale: 0.65,
      foldAxis: 'bottom-edge',
      foldAngleDeg: 90,
      interactive: false
    },
    {
      id: 'ch01_nailong_standee',
      asset: 'nailong_confused.png',
      page: 'left',
      position: { x: 0.48, y: 0.66, z: 0.08 },
      scale: 0.32, // 25-35% of main building height per 00_READ_FIRST.md
      foldAxis: 'bottom-edge',
      foldAngleDeg: 90,
      interactive: false
    },
    {
      id: 'ch01_clothing_rack',
      asset: 'ch01_clothing_rack.png',
      page: 'right',
      position: { x: 0.34, y: 0.44, z: -0.16 },
      scale: 0.85,
      foldAxis: 'bottom-edge',
      foldAngleDeg: 90,
      interactive: true,
      highlightGoldOutline: true,
      event: 'OPEN_DRESSING_ROOM',
      tooltip: 'Inspect Clothing Rack · Enter Dressing Room'
    },
    {
      id: 'ch01_mirror',
      asset: 'ch01_mirror.png',
      page: 'right',
      position: { x: 0.72, y: 0.46, z: -0.12 },
      scale: 0.78,
      foldAxis: 'bottom-edge',
      foldAngleDeg: 90,
      interactive: true,
      highlightGoldOutline: true,
      event: 'SHOW_MIRROR_REACTION',
      tooltip: 'Check Mirror Reflection'
    },
    {
      id: 'ch01_desk',
      asset: 'ch01_desk.png',
      page: 'right',
      position: { x: 0.52, y: 0.64, z: 0.05 },
      scale: 0.72,
      foldAxis: 'bottom-edge',
      foldAngleDeg: 90,
      interactive: false
    },
    {
      id: 'ch01_backpack',
      asset: 'prop_backpack.png',
      page: 'right',
      position: { x: 0.24, y: 0.68, z: 0.10 },
      scale: 0.34,
      foldAxis: 'bottom-edge',
      foldAngleDeg: 90,
      interactive: true,
      highlightGoldOutline: true,
      event: 'SHOW_BACKPACK_INFO',
      tooltip: 'Inspect Student Backpack'
    },
    {
      id: 'ch01_coffee',
      asset: 'prop_coffee.png',
      page: 'right',
      position: { x: 0.44, y: 0.56, z: 0.08 },
      scale: 0.22,
      foldAxis: 'bottom-edge',
      foldAngleDeg: 90,
      interactive: false
    },
    {
      id: 'ch01_textbook',
      asset: 'prop_textbook.png',
      page: 'right',
      position: { x: 0.56, y: 0.55, z: 0.08 },
      scale: 0.26,
      foldAxis: 'bottom-edge',
      foldAngleDeg: 90,
      interactive: false
    }
  ]
});

/**
 * Resolves clicks on Chapter 01 exterior pop-up book objects.
 * Member 01's PopUpBook can call `handleCh01Hotspot(objectId, gameState, handlers)`
 * on raycast/click.
 */
export function handleCh01Hotspot(objectId, gameState, handlers = {}) {
  const outfit = gameState?.outfit || {};
  const clothing = findWardrobeItem('clothing', outfit.clothing);
  const accessory = findWardrobeItem('accessory', outfit.accessory);
  const essential = findWardrobeItem('essential', outfit.essential);

  switch (objectId) {
    case 'ch01_mirror': {
      let expression = 'confused';
      let line = 'You peer into the cardstock mirror. Still 100% yellow dinosaur... maybe try the clothing rack first!';
      if (clothing || accessory || essential) {
        expression = clothing?.reactionExpression || accessory?.reactionExpression || 'happy';
        const parts = [clothing?.name, accessory?.name, essential?.name].filter(Boolean).join(' + ');
        line = `Mirror check (${parts}): ${clothing?.mirrorComment || accessory?.mirrorComment || essential?.mirrorComment}`;
      }
      handlers.onDialogue?.({
        speaker: gameState?.playerName || 'Nai Long',
        expression,
        text: line
      });
      return { type: 'dialogue', expression, text: line };
    }

    case 'ch01_backpack': {
      const text = 'Student Prep Pack: Pick 1 Clothing, 1 Accessory, and 1 Essential at the rack! Tip: University Hoodie lowers Suspicion (-5), Round Glasses or Marketing Textbook boost Academic (+10), and Coffee gives +15 Energy plus an extra Coffee in the Library.';
      handlers.onDialogue?.({
        speaker: 'Backpack Note',
        expression: 'happy',
        text
      });
      return { type: 'dialogue', expression: 'happy', text };
    }

    case 'ch01_clothing_rack': {
      handlers.onOpenDressingRoom?.(gameState);
      return { type: 'open_task', target: 'DressingRoom' };
    }

    default:
      return null;
  }
}
