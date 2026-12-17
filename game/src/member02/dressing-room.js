/**
 * Member 02 — Chapter 01 Dressing Room Module ("Fake It Till You Make It")
 * Left side: Real-time layered Nai Long paper-doll preview + mirror reaction bubble.
 * Right side: Player name input + 3 categories (Clothing, Accessory, Essential), 1 choice per category.
 * Confirm -> Applies one-time stat settlement -> Displays Fictional HKU Student ID Card -> Opens Map.
 */

import { WARDROBE_CATALOG, findWardrobeItem } from './catalog.js';
import { createCharacterView } from './character.js';
import {
  CHAPTER_ID_DRESSING_ROOM,
  clampStat,
  cloneState,
  computeOutfitDelta,
  createPlaceholderAdapter,
  getSuspicionTier,
  settleDressingRoom
} from './state-adapter.js';
import { renderStudentIDCard } from './student-id-card.js';

const CATEGORY_TABS = [
  { id: 'clothing', label: 'Clothing', hint: 'Choose 1 outfit' },
  { id: 'accessory', label: 'Accessories', hint: 'Choose 1 accessory' },
  { id: 'essential', label: 'Student Gear', hint: 'Choose 1 essential' }
];

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function mountDressingRoom(container, options = {}) {
  const adapter = options.adapter || createPlaceholderAdapter();
  const assetBasePath = (options.assetBasePath || './assets/images').replace(/\/$/, '');

  // Read initial state from provided state or adapter
  const baseState = options.state ? cloneState(options.state) : adapter.getState();
  if (typeof adapter.saveChapterSnapshot === 'function') {
    adapter.saveChapterSnapshot();
  }

  let draftName = baseState.playerName || 'Nai Long';
  let draftOutfit = {
    clothing: baseState.outfit?.clothing || null,
    accessory: baseState.outfit?.accessory || null,
    essential: baseState.outfit?.essential || null
  };
  let activeTab = 'clothing';
  let previewExpression = 'confused';
  let previewQuote = '"Apparently, looking like a student is the first step to becoming one."';
  let activeSubView = null; // Student ID card view controller when confirmed

  const alreadySettled = (baseState.progress?.completedChapters || []).includes(CHAPTER_ID_DRESSING_ROOM);

  function getProjectedStats() {
    const baseStats = baseState.stats;
    if (alreadySettled) {
      return { projected: { ...baseStats }, delta: { suspicion: 0, academic: 0, social: 0, energy: 0, delulu: 0 } };
    }
    const delta = computeOutfitDelta(draftOutfit);
    const projected = {};
    for (const key of Object.keys(baseStats)) {
      projected[key] = clampStat((baseStats[key] ?? 0) + (delta[key] || 0));
    }
    return { projected, delta };
  }

  function renderStatPill(key, label, value, deltaVal) {
    const diff = !alreadySettled && deltaVal ? deltaVal : 0;
    const diffBadge = diff !== 0
      ? `<span class="nl-stat-delta ${diff > 0 ? 'is-pos' : 'is-neg'}">${diff > 0 ? `+${diff}` : diff}</span>`
      : '';
    const extraStyle = key === 'suspicion'
      ? `style="color:${getSuspicionTier(value).color}"`
      : '';
    return `
      <div class="nl-stat-chip">
        <span class="nl-stat-name">${label}</span>
        <strong class="nl-stat-val" ${extraStyle}>${value}</strong>
        ${diffBadge}
      </div>
    `;
  }

  function renderWardrobeUI() {
    activeSubView?.destroy?.();
    activeSubView = null;

    const { projected, delta } = getProjectedStats();
    const items = WARDROBE_CATALOG[activeTab] || [];
    const selectedId = draftOutfit[activeTab];

    const clothingItem = findWardrobeItem('clothing', draftOutfit.clothing);
    const accessoryItem = findWardrobeItem('accessory', draftOutfit.accessory);
    const essentialItem = findWardrobeItem('essential', draftOutfit.essential);

    container.innerHTML = `
      <section class="nl-dressing-shell" aria-label="Chapter 01 Dressing Room">
        <header class="nl-dressing-header">
          <div class="nl-header-titles">
            <span class="nl-eyebrow">CHAPTER 01 / 04 · THE DISGUISE</span>
            <h1 class="nl-title">Fake It Till You Make It</h1>
            <p class="nl-subtitle">Campus Entrance · Create your student look.</p>
          </div>
          ${typeof options.onBackToBook === 'function'
            ? '<button type="button" class="nl-btn nl-btn-ghost" data-action="back-book">← Back to Book</button>'
            : ''}
        </header>

        <div class="nl-dressing-grid">
          <!-- LEFT: Live Layered Paper-Doll Preview -->
          <div class="nl-preview-pane">
            <div class="nl-preview-card">
              <div class="nl-preview-badge-row">
                <span class="nl-plate-tag">PLATE 01 · MIRROR CHECK</span>
                ${alreadySettled
                  ? '<span class="nl-settled-pill">Completed · Cosmetic Re-fit</span>'
                  : '<span class="nl-pending-pill">Stats Applied Once on Confirm</span>'}
              </div>

              <div class="nl-preview-stage-wrap">
                <div class="nl-preview-character-mount"></div>
              </div>

              <blockquote class="nl-quote-box">${escapeHtml(previewQuote)}</blockquote>

              <div class="nl-equipped-bar">
                <span><strong>Outfit:</strong> ${escapeHtml(clothingItem?.name || 'None')}</span>
                <span><strong>Accessory:</strong> ${escapeHtml(accessoryItem?.name || 'None')}</span>
                <span><strong>Gear:</strong> ${escapeHtml(essentialItem?.name || 'None')}</span>
              </div>
            </div>

            <div class="nl-stats-strip" aria-label="Projected Student Stats">
              ${renderStatPill('suspicion', 'SUSPICION', projected.suspicion, delta.suspicion)}
              ${renderStatPill('academic', 'ACADEMIC', projected.academic, delta.academic)}
              ${renderStatPill('social', 'SOCIAL', projected.social, delta.social)}
              ${renderStatPill('energy', 'ENERGY', projected.energy, delta.energy)}
              ${renderStatPill('delulu', 'DELULU', projected.delulu, delta.delulu)}
            </div>
          </div>

          <!-- RIGHT: Paper-Cutout Name + Category Picker -->
          <div class="nl-controls-pane">
            <div class="nl-name-box">
              <label for="nl-player-name-input" class="nl-field-label">
                STUDENT CARD NAME
              </label>
              <input
                id="nl-player-name-input"
                class="nl-text-input"
                type="text"
                maxlength="22"
                placeholder="Nai Long"
                value="${escapeHtml(draftName)}"
              />
            </div>

            <div class="nl-tabs" role="tablist" aria-label="Disguise Categories">
              ${CATEGORY_TABS.map((tab) => {
                const chosen = findWardrobeItem(tab.id, draftOutfit[tab.id]);
                const activeCls = tab.id === activeTab ? 'is-active' : '';
                return `
                  <button
                    type="button"
                    role="tab"
                    aria-selected="${tab.id === activeTab}"
                    class="nl-tab-btn ${activeCls}"
                    data-tab="${tab.id}"
                  >
                    <span class="nl-tab-title">${tab.label}</span>
                    <span class="nl-tab-sub">${escapeHtml(chosen ? chosen.name : tab.hint)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="nl-items-grid" role="tabpanel">
              ${items.map((item) => {
                const isSelected = selectedId === item.id;
                return `
                  <button
                    type="button"
                    class="nl-item-card ${isSelected ? 'is-selected' : ''}"
                    data-item-id="${item.id}"
                    aria-pressed="${isSelected}"
                  >
                    <div class="nl-item-thumb">
                      <img src="${assetBasePath}/${item.iconFile}" alt="${escapeHtml(item.name)}" draggable="false" />
                    </div>
                    <div class="nl-item-meta">
                      <div class="nl-item-top">
                        <strong class="nl-item-name">${escapeHtml(item.name)}</strong>
                        <span class="nl-item-badge ${Object.keys(item.statDelta || {}).length ? 'has-stat' : ''}">
                          ${escapeHtml(item.badgeText)}
                        </span>
                      </div>
                      <p class="nl-item-desc">${escapeHtml(item.description)}</p>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="nl-confirm-row">
              <button type="button" class="nl-btn nl-btn-secondary" data-action="clear-slot">
                Remove ${CATEGORY_TABS.find((t) => t.id === activeTab)?.label}
              </button>
              <button type="button" class="nl-btn nl-btn-primary" data-action="confirm-look">
                Ready for University →
              </button>
            </div>
          </div>
        </div>
      </section>
    `;

    // Mount live Character view
    const charMount = container.querySelector('.nl-preview-character-mount');
    const charView = createCharacterView(charMount, {
      expression: previewExpression,
      outfit: draftOutfit,
      assetBasePath,
      alt: `${draftName} live disguise preview`
    });
    activeSubView = charView;

    // Bind player name input
    const nameInput = container.querySelector('#nl-player-name-input');
    nameInput?.addEventListener('input', (e) => {
      draftName = e.target.value;
    });

    // Bind category tabs
    container.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        renderWardrobeUI();
      });
    });

    // Bind item cards (toggle single choice per category)
    container.querySelectorAll('[data-item-id]').forEach((card) => {
      card.addEventListener('click', () => {
        const clickedId = card.dataset.itemId;
        const alreadyChosen = draftOutfit[activeTab] === clickedId;
        draftOutfit[activeTab] = alreadyChosen ? null : clickedId;

        if (!alreadyChosen) {
          const item = findWardrobeItem(activeTab, clickedId);
          previewExpression = item?.reactionExpression || 'happy';
          previewQuote = `"${item?.mirrorComment || 'Looking sharper already!'}"`;
        } else {
          previewExpression = 'base';
          previewQuote = '"Hmm, maybe try a different layer before heading inside."';
        }
        renderWardrobeUI();
        // Trigger subtle paper tilt feedback after re-render
        activeSubView?.pulseTilt?.('right');
      });
    });

    // Clear current slot
    container.querySelector('[data-action="clear-slot"]')?.addEventListener('click', () => {
      draftOutfit[activeTab] = null;
      previewExpression = 'base';
      previewQuote = '"Back to basics. Pure unadorned dinosaur energy."';
      renderWardrobeUI();
    });

    // Back to exterior pop-up book
    container.querySelector('[data-action="back-book"]')?.addEventListener('click', () => {
      options.onBackToBook?.(adapter.getState());
    });

    // Confirm look -> Settle state ONCE -> Render Fictional Student ID Card
    container.querySelector('[data-action="confirm-look"]')?.addEventListener('click', () => {
      const latestBefore = options.getState ? options.getState() : adapter.getState();
      const result = settleDressingRoom(latestBefore, {
        playerName: draftName,
        outfit: draftOutfit
      });

      if (typeof options.onCommitState === 'function') {
        options.onCommitState(result.state, result);
      } else {
        adapter.setState(result.state);
      }

      activeSubView?.destroy?.();
      activeSubView = renderStudentIDCard(container, {
        state: result.state,
        appliedDelta: result.appliedDelta,
        alreadySettled: result.alreadySettled,
        assetBasePath,
        onEditLook: () => {
          // Allow re-entering Dressing Room (stats already settled, so re-entry won't double-award!)
          mountDressingRoom(container, {
            ...options,
            state: result.state
          });
        },
        onContinueToMap: (finalState) => {
          if (typeof options.onComplete === 'function') {
            options.onComplete(finalState);
          } else if (typeof options.onOpenMap === 'function') {
            options.onOpenMap(finalState);
          } else {
            adapter.openMap?.(finalState);
          }
        }
      });
    });
  }

  renderWardrobeUI();

  return {
    getDraftOutfit: () => ({ ...draftOutfit }),
    destroy() {
      activeSubView?.destroy?.();
      container.innerHTML = '';
    }
  };
}
