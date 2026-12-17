/**
 * Member 02 — Shared Paper-Doll Character Component
 * Renders the unified Nai Long cardstock standee with any expression and
 * layered clothing / accessory / student essential overlays.
 * Reusable across Prologue (03), Dressing Room (02), Library (04),
 * Business School (05), and Graduation (06).
 */

import { EXPRESSIONS, findWardrobeItem } from './catalog.js';

function getExpressionFile(expressionId) {
  const found = EXPRESSIONS.find((e) => e.id === expressionId);
  return found ? found.file : 'nailong_base.png';
}

// Expressions whose raised arms/tilted heads shift eye/crown slightly vs neutral base
const HEAD_OFFSET_BY_EXPRESSION = Object.freeze({
  happy: { x: 0, y: 1.8, rot: 0 },
  confused: { x: -1.4, y: 0.4, rot: -3 },
  drowsy: { x: 0, y: 0.6, rot: -2 },
  asleep: { x: -0.6, y: 1.0, rot: -4 }
});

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

    // Standee micro-tilt animation (paper hinge feel, never cross-fade)
    standeeEl.dataset.tilt = currentState.tilt;
    standeeEl.dataset.expression = currentState.expression;

    setImgSrc(bodyImg, getExpressionFile(currentState.expression));

    const clothingItem = findWardrobeItem('clothing', currentState.outfit.clothing);
    const accessoryItem = findWardrobeItem('accessory', currentState.outfit.accessory);
    const essentialItem = findWardrobeItem('essential', currentState.outfit.essential);

    setImgSrc(clothingImg, clothingItem?.file || null);
    setImgSrc(accessoryImg, accessoryItem?.file || null);

    // Subtle head offset if expression tilts/shifts head
    const headOffset = HEAD_OFFSET_BY_EXPRESSION[currentState.expression] || { x: 0, y: 0, rot: 0 };
    accessoryImg.style.transform = `translate(${headOffset.x}%, ${headOffset.y}%) rotate(${headOffset.rot}deg)`;

    if (essentialItem?.zOrder === 'back') {
      setImgSrc(backEssentialImg, essentialItem.file);
      setImgSrc(frontEssentialImg, null);
    } else {
      setImgSrc(backEssentialImg, null);
      setImgSrc(frontEssentialImg, essentialItem?.file || null);
    }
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
