/**
 * Member 02 — Shared Paper-Doll Character Component
 * Renders the unified Nai Long cardstock standee with pixel-fitted expression-matched
 * clothing, aligned head accessories, and pose-aware held essentials.
 * Reusable across Prologue (03), Dressing Room (02), Library (04),
 * Business School (05), and Graduation (06).
 */

import { EXPRESSIONS, findWardrobeItem } from './catalog.js';

function getExpressionId(expressionId) {
  const found = EXPRESSIONS.find((e) => e.id === expressionId);
  return found ? found.id : 'base';
}

function getExpressionFile(expressionId) {
  const found = EXPRESSIONS.find((e) => e.id === expressionId);
  return found ? found.file : 'nailong_base.png';
}

function getClothingFile(clothingItem, expressionId) {
  if (!clothingItem?.file) return null;
  const expr = getExpressionId(expressionId);
  return clothingItem.file.replace(/\.png$/, `_${expr}.png`);
}

// Pixel-measured head/eye offsets relative to nailong_base.png (midpoint 472.5, 216)
const HEAD_OFFSET_BY_EXPRESSION = Object.freeze({
  base: { x: 0, y: 0, rot: 0 },
  happy: { x: -0.55, y: -0.65, rot: 0 },
  proud: { x: 1.75, y: 0.95, rot: 0 },
  confused: { x: 1.15, y: 0.45, rot: -5.5 },
  nervous: { x: 0.25, y: -0.1, rot: 0 },
  sleepy: { x: 0.05, y: 1.1, rot: 0 },
  drowsy: { x: -1.0, y: 1.5, rot: -3.0 },
  asleep: { x: -1.5, y: 1.75, rot: -5.5 },
  surprised: { x: 0.4, y: -0.1, rot: 0 }
});

// Grounded companion props (coffee, textbook, laptop) stand beside Nai Long's feet on the same baseline across all 9 expressions.

/**
 * Mounts an interactive layered Nai Long paper standee into `container`.
 * Returns a controller with `update({ expression, outfit, tilt, shadow })` and `destroy()`.
 */
export function createCharacterView(container, options = {}) {
  const assetBasePath = (options.assetBasePath || './assets/images').replace(/\/$/, '');
  let currentState = {
    expression: options.expression || 'base',
    outfit: {
      clothing: options.outfit?.clothing || null,
      accessory: options.outfit?.accessory || null,
      essential: options.outfit?.essential || null
    },
    tilt: options.tilt || 'idle', // 'idle' | 'left' | 'right' | 'bounce'
    showShadow: options.showShadow !== false,
    alt: options.alt || 'Nai Long paper standee'
  };

  const root = document.createElement('div');
  root.className = 'nl-character-stage';
  root.setAttribute('role', 'img');
  root.setAttribute('aria-label', currentState.alt);

  const shadowEl = document.createElement('div');
  shadowEl.className = 'nl-character-shadow';

  const standeeEl = document.createElement('div');
  standeeEl.className = 'nl-character-standee';

  function makeLayer(layerClass) {
    const img = document.createElement('img');
    img.className = `nl-layer ${layerClass}`;
    img.draggable = false;
    img.alt = '';
    return img;
  }

  const backEssentialImg = makeLayer('nl-layer-back');
  const bodyImg = makeLayer('nl-layer-body');
  const clothingImg = makeLayer('nl-layer-clothing');
  const accessoryImg = makeLayer('nl-layer-accessory');
  const frontEssentialImg = makeLayer('nl-layer-front');

  standeeEl.append(
    backEssentialImg,
    bodyImg,
    clothingImg,
    accessoryImg,
    frontEssentialImg
  );
  root.append(shadowEl, standeeEl);
  container.innerHTML = '';
  container.appendChild(root);

  function setImgSrc(imgEl, filename) {
    if (!filename) {
      imgEl.removeAttribute('src');
      imgEl.hidden = true;
      return;
    }
    const targetSrc = `${assetBasePath}/${filename}`;
    if (imgEl.getAttribute('src') !== targetSrc) {
      imgEl.src = targetSrc;
    }
    imgEl.hidden = false;
  }

  function applyRender() {
    shadowEl.hidden = !currentState.showShadow;

    standeeEl.dataset.tilt = currentState.tilt;
    standeeEl.dataset.expression = currentState.expression;

    setImgSrc(bodyImg, getExpressionFile(currentState.expression));

    const clothingItem = findWardrobeItem('clothing', currentState.outfit.clothing);
    const accessoryItem = findWardrobeItem('accessory', currentState.outfit.accessory);
    const essentialItem = findWardrobeItem('essential', currentState.outfit.essential);

    setImgSrc(clothingImg, getClothingFile(clothingItem, currentState.expression));
    setImgSrc(accessoryImg, accessoryItem?.file || null);

    const headOffset = HEAD_OFFSET_BY_EXPRESSION[currentState.expression] || { x: 0, y: 0, rot: 0 };
    accessoryImg.style.transformOrigin = '47% 21%';
    accessoryImg.style.transform = `translate(${headOffset.x}%, ${headOffset.y}%) rotate(${headOffset.rot}deg)`;

    if (essentialItem?.zOrder === 'back') {
      setImgSrc(backEssentialImg, essentialItem.file);
      setImgSrc(frontEssentialImg, null);
    } else {
      setImgSrc(backEssentialImg, null);
      setImgSrc(frontEssentialImg, essentialItem?.file || null);
    }
    frontEssentialImg.style.transform = '';
  }

  applyRender();

  return {
    element: root,
    update(patch = {}) {
      currentState = {
        ...currentState,
        ...patch,
        outfit: patch.outfit
          ? { ...currentState.outfit, ...patch.outfit }
          : currentState.outfit
      };
      applyRender();
    },
    pulseTilt(direction = 'right') {
      standeeEl.dataset.tilt = direction;
      window.setTimeout(() => {
        if (standeeEl.isConnected) {
          standeeEl.dataset.tilt = 'idle';
        }
      }, 420);
    },
    destroy() {
      root.remove();
    }
  };
}
