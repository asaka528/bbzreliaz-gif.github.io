/**
 * Member 01 — 独立试玩入口（模拟 07 公共层，仅用于验收与联调）
 *
 * 真实运行时由 07 提供公共层；本文件把 objectClicked / pageTurnDone /
 * enterModule / moduleDone / requestPageTurn 的链路完整跑一遍，并接入
 * 02 的换装模块与 03 的序章剧情，用来检查视觉精细度、交互流畅度和前后章节衔接。
 */

import { createPopUpBook } from './book.js';
import { SCENE_MANIFEST, SCENE_BY_CHAPTER, resolveHotspot } from './scene-manifest.js';
import { chime, toggleSound, isSoundOn } from './audio.js';
import {
  createInitialGameState, mountDressingRoom, handleCh01Hotspot
} from '../member02/index.js';

const host = document.querySelector('#app');
const moduleLayer = document.querySelector('#module-layer');
const mapLayer = document.querySelector('#map-layer');
const logList = document.querySelector('#event-log');
const logToggle = document.querySelector('#log-toggle');
const logPanel = document.querySelector('#dev-log');

const TOTAL = SCENE_MANIFEST.length;
const PROLOGUE_LINES = [
  'Marketing... That sounds important.',
  'How hard can university life possibly be?',
  'Today, I am going to become an HKU student.'
];
const GRAD_STEPS = ['grad_cap', 'grad_stage', 'grad_certificate'];
const GRAD_TEXT = [
  'The mortarboard lands slightly sideways. Nobody notices.',
  'Nai Long steps onto the cardstock stage. The paper creaks approvingly.',
  'A completely fictional certificate is handed over. No student ID was ever checked.'
];
const LANDMARKS = [
  { chapter: 1, name: 'Campus Entrance', note: 'The disguise' },
  { chapter: 2, name: 'Main Library', note: '15-second card hunt' },
  { chapter: 3, name: 'Business School', note: 'Three questions' },
  { chapter: 4, name: 'Graduation Hall', note: 'The (fictional) degree' }
];

let gameState = createInitialGameState();
const adapter = {
  getState: () => structuredClone(gameState),
  setState(next) { gameState = structuredClone(next); book?.setState(gameState); }
};

let book;
let activeModule = null;
let paused = false;
let prologueLine = -1;
let typed = 0;
let typeTimer;
let gradStep = 0;

/* ---------------- 事件日志（检查衔接用） ---------------- */
function log(kind, text) {
  const li = document.createElement('li');
  li.innerHTML = `<b></b><span></span>`;
  li.querySelector('b').textContent = kind;
  li.querySelector('span').textContent = text;
  logList.prepend(li);
  while (logList.children.length > 24) logList.lastChild.remove();
  const badge = document.querySelector('#log-count');
  badge.textContent = String(Number(badge.textContent || 0) + 1);
}
logToggle.onclick = () => logPanel.classList.toggle('is-open01');

/* ---------------- 模拟 07 的结算（01 不写状态，这里只为跑通链路） ---------------- */
function complete(result) {
  const state = adapter.getState();
  const chapter = result.chapter;
  if (!state.progress.completedChapters.includes(chapter)) {
    state.progress.completedChapters.push(chapter);
  }
  state.progress.currentChapter = Math.min(chapter + 1, TOTAL - 1);
  if (!state.progress.unlockedChapters.includes(chapter + 1)) {
    state.progress.unlockedChapters.push(chapter + 1);
  }
  for (const id of result.stampsAdd || []) {
    if (!state.progress.campusStamps.includes(id)) state.progress.campusStamps.push(id);
  }
  for (const id of result.inventoryAdd || []) {
    if (!state.inventory.includes(id)) state.inventory.push(id);
  }
  // 可疑指数只封顶 100，中途章节不做暴露判定（v0.4 第 6 节；已修复提前暴露身份）
  for (const [key, delta] of Object.entries(result.statsDelta || {})) {
    state.stats[key] = Math.max(0, Math.min(100, (state.stats[key] || 0) + delta));
  }
  adapter.setState(state);
  log('complete', `chapter ${chapter} · ${result.outcome} · suspicion ${state.stats.suspicion} (capped, no early exposure)`);
}

function unlocked(chapter) {
  return adapter.getState().progress.unlockedChapters.includes(chapter);
}

/* ---------------- 序章（03 的剧情，01 只摆放物件与发光提示） ---------------- */
function typeWriter() {
  clearTimeout(typeTimer);
  if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const text = PROLOGUE_LINES[prologueLine];
  if (typed >= text.length) return;
  book.setStory(text.slice(0, ++typed));
  if (typed < text.length) typeTimer = setTimeout(typeWriter, 33);
}

function showPrologueLine(index) {
  prologueLine = index;
  typed = 0;
  const text = PROLOGUE_LINES[prologueLine];
  book.setStory('');
  book.updateHero({
    expression: ['confused', 'happy', 'proud'][index],
    tilt: ['left', 'bounce', 'idle'][index]
  });
  chime([[392, 523, 659], [494, 587], [523, 659, 784]][index]);
  book.setPrompt(index < 2 ? 'Next →' : 'Follow the HKU sign →');
  if (index === 2) book.setActiveHotspots(['prologue_signpost']);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typed = text.length;
    book.setStory(text);
  } else typeWriter();
}

function prologueAdvance() {
  if (paused) return;
  clearTimeout(typeTimer);
  if (prologueLine >= 0 && typed < PROLOGUE_LINES[prologueLine].length) {
    typed = PROLOGUE_LINES[prologueLine].length;
    book.setStory(PROLOGUE_LINES[prologueLine]);
    return;
  }
  if (prologueLine === 2) {
    complete({ chapter: 0, outcome: 'success' });
    book.handle('requestPageTurn', 1);
    return;
  }
  showPrologueLine(prologueLine + 1);
}

/* ---------------- 模块层：02 换装 / 04·05 占位 ---------------- */
function openModule(title, body, onDone, contentBuilder) {
  book.handle('enterModule', Number(book.chapter));
  moduleLayer.hidden = false;
  moduleLayer.replaceChildren();
  const panel = document.createElement('div');
  panel.className = 'module-panel01';
  panel.innerHTML = `<div class="module-head01"><small>INSIDE THE SCENE</small>
      <h2></h2><p></p><button type="button" class="module-back01">← Back to book</button></div>
      <div class="module-body01"></div>`;
  panel.querySelector('h2').textContent = title;
  panel.querySelector('p').textContent = body;
  panel.querySelector('.module-back01').onclick = () => closeModule(false);
  moduleLayer.append(panel);
  activeModule = { onDone, panel };
  contentBuilder?.(panel.querySelector('.module-body01'));
  log('enterModule', `chapter ${book.chapter} · ${title}`);
}

function closeModule(finished) {
  if (!activeModule) return;
  const { onDone } = activeModule;
  activeModule = null;
  moduleLayer.hidden = true;
  moduleLayer.replaceChildren();
  book.handle('moduleDone', Number(book.chapter));
  log('moduleDone', `chapter ${book.chapter}`);
  if (finished) onDone?.();
}

function mountDressing() {
  openModule(
    'Fake It Till You Make It',
    'Member 02 · Real dressing room module. Camera pushes in, book edges hide; the paper-craft language stays the same.',
    () => {
      complete({
        chapter: 1, outcome: 'success',
        stampsAdd: ['campus_entrance'], inventoryAdd: []
      });
      book.setPrompt('Open the campus map →');
      log('ready', 'Library unlocked · open the map to continue');
      chime([523, 659, 784, 1047]);
    },
    body => {
      const room = document.createElement('div');
      body.append(room);
      const controller = mountDressingRoom(room, {
        adapter,
        assetBasePath: './assets/images',
        onCommitState: next => adapter.setState(next),
        onBackToBook: () => closeModule(false),
        onComplete: () => closeModule(true)
      });
      activeModule.controller = controller;
    }
  );
}

function mountPlaceholder(chapter) {
  const scene = SCENE_BY_CHAPTER.get(chapter);
  openModule(
    scene.title,
    `Member ${String(chapter + 2).padStart(2, '0')} · Placeholder module. Swap in the real game and keep the same enterModule / moduleDone contract.`,
    () => {
      complete({
        chapter,
        outcome: 'success',
        stampsAdd: chapter === 2 ? ['library_survivor'] : [],
        inventoryAdd: chapter === 2 ? ['marketing_textbook'] : [],
        statsDelta: { academic: 10, suspicion: -5 }
      });
      const next = Math.min(chapter + 1, TOTAL - 1);
      book.setPrompt(unlocked(next) ? 'Open the campus map →' : 'Turn the page →');
      log('ready', `chapter ${next} unlocked`);
    },
    body => {
      body.innerHTML = `<div class="module-placeholder01">
        <span class="placeholder-mark01">✦</span>
        <p>Tap the interactive paper object to enter; complete the module to zoom back out to this spread.</p>
        <button type="button" class="module-finish01">Complete module</button>
      </div>`;
      body.querySelector('.module-finish01').onclick = () => closeModule(true);
    }
  );
}

/* ---------------- 地图占位（06 制作，01 只提供 Map 按钮与背景变暗） ---------------- */
function landmarkStatus(chapter) {
  const state = adapter.getState();
  if (state.progress.completedChapters.includes(chapter)) return 'Completed';
  if (state.progress.unlockedChapters.includes(chapter)) return 'Available';
  return 'Locked';
}

function openMap() {
  paused = true;
  clearTimeout(typeTimer);
  book.setMapOpen(true);
  mapLayer.hidden = false;
  const state = adapter.getState();
  const stamps = state.progress.campusStamps.length;
  mapLayer.innerHTML = `<div class="map-sheet01">
    <button type="button" class="map-close01" aria-label="Close map">×</button>
    <small>THE HKU PAPER CAMPUS</small>
    <h2>The HKU Paper Campus</h2>
    <p class="map-sub01">ONE DAY. FOUR CHAPTERS.</p>
    <div class="map-grid01"></div>
    <p class="map-foot01">${stamps} OF 4 CAMPUS STAMPS · CHOOSE YOUR NEXT LANDMARK</p>
    <p class="map-note01">Map visual is Member 06’s deliverable · this is the 01 placeholder for hand-off checking</p>
  </div>`;
  const grid = mapLayer.querySelector('.map-grid01');
  for (const item of LANDMARKS) {
    const status = landmarkStatus(item.chapter);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'map-card01 is-' + status.toLowerCase() + '01';
    card.innerHTML = `<small></small><strong></strong><em></em>`;
    card.querySelector('small').textContent = status === 'Locked' ? '🔒 LOCKED' : status.toUpperCase();
    card.querySelector('strong').textContent = item.name;
    card.querySelector('em').textContent = item.note;
    card.disabled = status === 'Locked';
    card.onclick = () => {
      log('mapChapterSelected', `chapter ${item.chapter}`);
      closeMap();
      book.handle('requestPageTurn', item.chapter);
    };
    grid.append(card);
  }
  mapLayer.querySelector('.map-close01').onclick = closeMap;
  log('mapOpened', 'background book darkened + blurred');
}

function closeMap() {
  mapLayer.hidden = true;
  mapLayer.replaceChildren();
  book.setMapOpen(false);
  paused = false;
  if (prologueLine >= 0 && typed < (PROLOGUE_LINES[prologueLine] || '').length) typeWriter();
  log('mapClosed', 'camera restored');
}

/* ---------------- 事件分发（模拟 07） ---------------- */
function hotspotsFor(scene, chapter) {
  if (chapter === 0) return ['prologue_book'];
  if (chapter === 4) return [GRAD_STEPS[gradStep]];
  return scene.objects.filter(o => o.interactive).map(o => o.event);
}

function onObjectClicked(objectId) {
  log('objectClicked', objectId);
  const chapter = Number(book.chapter);
  switch (objectId) {
    case 'prologue_book':
      if (prologueLine === -1) {
        book.updateHero({ expression: 'confused', tilt: 'left' });
        showPrologueLine(0);
      }
      return;
    case 'prologue_signpost':
      prologueAdvance();
      return;
    case 'dressing_rack':
    case 'entrance_mirror':
    case 'entrance_backpack': {
      const hit = resolveHotspot(objectId);
      const alias = hit?.object?.alias || objectId;
      handleCh01Hotspot(alias, adapter.getState(), {
        onOpenDressingRoom: mountDressing,
        onDialogue({ expression, text }) {
          book.updateHero({ expression });
          book.setStory(text);
          chime([587, 784]);
        }
      });
      return;
    }
    case 'library_textbook':
    case 'bschool_professor':
      mountPlaceholder(chapter);
      return;
    case 'grad_cap':
    case 'grad_stage':
    case 'grad_certificate': {
      if (objectId !== GRAD_STEPS[gradStep]) return;
      book.setStory(GRAD_TEXT[gradStep]);
      book.updateHero({ expression: ['proud', 'happy', 'proud'][gradStep], tilt: 'bounce' });
      chime([523, 659, 784]);
      gradStep++;
      if (gradStep < GRAD_STEPS.length) {
        book.setActiveHotspots([GRAD_STEPS[gradStep]]);
        book.setPrompt(['', 'Step onto the stage →', 'Take the certificate →'][gradStep]);
      } else {
        complete({ chapter: 4, outcome: 'success', stampsAdd: ['graduation_hall'] });
        book.setActiveHotspots([]);
        book.setPrompt('Turn to the final report →');
        log('ready', 'graduation complete · report spread unlocked');
      }
      return;
    }
    default:
      log('ignored', objectId + ' (no handler in this preview)');
  }
}

function onPrompt() {
  const chapter = Number(book.chapter);
  if (chapter === 0) return prologueAdvance();
  // 章节结算后提示语会变成「Open the campus map →」，此时提示按钮应打开地图而非重进模块
  if (chapter >= 1 && chapter <= 3 &&
      adapter.getState().progress.completedChapters.includes(chapter)) return openMap();
  if (chapter === 1) return mountDressing();
  if (chapter === 2 || chapter === 3) return mountPlaceholder(chapter);
  if (chapter === 4) {
    const id = GRAD_STEPS[gradStep];
    return id ? onObjectClicked(id) : book.handle('requestPageTurn', 5);
  }
  if (chapter === 5) return restart();
}

function onToolbarAction(action) {
  log('toolbarAction', action);
  switch (action) {
    case 'sound':
      book.chrome.setSound(toggleSound());
      break;
    case 'map':
      openMap();
      break;
    case 'backpack':
      book.openBackpack(adapter.getState().inventory);
      break;
    case 'turn-next': {
      const next = Math.min(Number(book.chapter) + 1, TOTAL - 1);
      if (!unlocked(next)) { log('blocked', `chapter ${next} is still locked`); break; }
      book.handle('requestPageTurn', next);
      break;
    }
    case 'turn-prev': {
      const prev = Number(book.chapter) - 1;
      if (prev < 0) break;
      book.handle('requestPageTurn', prev);
      break;
    }
  }
}

function onPageTurnDone(chapter) {
  book.chrome.setTurnEnabled(true);
  gradStep = 0;
  if (chapter === 0) book.setActiveHotspots(['prologue_book']);
  log('pageTurnDone', `chapter ${chapter} · interaction restored · no animation replay`);
}

function restart() {
  clearTimeout(typeTimer);
  gameState = createInitialGameState();
  prologueLine = -1;
  typed = 0;
  gradStep = 0;
  book?.destroy();
  book = createPopUpBook(host, {
    state: gameState,
    activeHotspotsFor: hotspotsFor,
    handlers: {
      objectClicked: onObjectClicked,
      pageTurnDone: onPageTurnDone,
      toolbarAction: onToolbarAction,
      bookOpened: () => log('bookOpened', 'cover opened · paper structure raised')
    }
  });
  book.onPrompt(onPrompt);
  log('resetAll', 'back to the cover');
}

document.addEventListener('visibilitychange', () => {
  if (!book) return;
  paused = document.hidden;
  if (paused) clearTimeout(typeTimer);
  else if (prologueLine >= 0 && typed < (PROLOGUE_LINES[prologueLine] || '').length) typeWriter();
});

restart();
