/**
 * Member 02 — Fictional HKU Student ID Card View
 * Displays the confirmed disguise, dressed Nai Long portrait, stats,
 * Campus Entrance stamp, and explicit parody disclaimer.
 */

import { findWardrobeItem } from './catalog.js';
import { createCharacterView } from './character.js';
import { getSuspicionTier } from './state-adapter.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function generateFictionalIdNumber(playerName) {
  let hash = 7025;
  for (let i = 0; i < playerName.length; i += 1) {
    hash = (hash * 31 + playerName.charCodeAt(i)) % 90000;
  }
  return `HKU-FAKE-${String(10000 + hash).slice(0, 5)}`;
}

export function renderStudentIDCard(container, {
  state,
  appliedDelta,
  alreadySettled = false,
  assetBasePath = './assets/images',
  onContinueToMap,
  onEditLook
}) {
  const clothingItem = findWardrobeItem('clothing', state.outfit?.clothing);
  const accessoryItem = findWardrobeItem('accessory', state.outfit?.accessory);
  const essentialItem = findWardrobeItem('essential', state.outfit?.essential);
  const suspicionInfo = getSuspicionTier(state.stats.suspicion);
  const idNumber = generateFictionalIdNumber(state.playerName);

  const deltaTags = [];
  if (appliedDelta && !alreadySettled) {
    for (const [k, v] of Object.entries(appliedDelta)) {
      if (!v) continue;
      const label = k.charAt(0).toUpperCase() + k.slice(1);
      deltaTags.push(`${label} ${v > 0 ? `+${v}` : v}`);
    }
    if (state.outfit?.essential === 'coffee') {
      deltaTags.push('+1 Library Coffee');
    }
  }

  container.innerHTML = `
    <div class="nl-id-wrapper">
      <div class="nl-id-banner">
        <span class="nl-eyebrow">CHAPTER 01 COMPLETE · DISGUISE VERIFIED</span>
        <h2 class="nl-id-headline">Ready for University!</h2>
        <p class="nl-id-sub">
          ${alreadySettled
            ? 'Look updated (existing Chapter 01 stats & stamp preserved).'
            : deltaTags.length
              ? `Outfit bonuses applied: <strong>${escapeHtml(deltaTags.join(' · '))}</strong>`
              : 'Cosmetic disguise locked in. Campus Entrance Stamp earned!'}
        </p>
      </div>

      <article class="nl-student-card" aria-label="Fictional HKU Student ID Card">
        <div class="nl-card-header">
          <div>
            <div class="nl-card-uni">PARODY UNIVERSITY PASS</div>
            <div class="nl-card-title">One Day at HKU · Student ID</div>
          </div>
          <div class="nl-card-serial">${escapeHtml(idNumber)}</div>
        </div>

        <div class="nl-card-body">
          <div class="nl-card-portrait-frame">
            <div class="nl-card-portrait-mount"></div>
            <div class="nl-stamp-seal" aria-label="Campus Entrance Stamp">
              <span>CAMPUS</span>
              <strong>ENTRANCE</strong>
              <span>STAMP #01</span>
            </div>
          </div>

          <div class="nl-card-details">
            <div class="nl-card-field">
              <span class="nl-field-label">STUDENT NAME</span>
              <div class="nl-field-value nl-field-name">${escapeHtml(state.playerName)}</div>
            </div>

            <div class="nl-card-field">
              <span class="nl-field-label">DECLARED MAJOR</span>
              <div class="nl-field-value">Undercover Marketing (1-Day Pass)</div>
            </div>

            <div class="nl-card-field">
              <span class="nl-field-label">APPROVED DISGUISE</span>
              <ul class="nl-outfit-summary">
                <li><strong>Clothing:</strong> ${escapeHtml(clothingItem?.name || 'None (Raw Dinosaur)')}</li>
                <li><strong>Accessory:</strong> ${escapeHtml(accessoryItem?.name || 'None')}</li>
                <li><strong>Essential:</strong> ${escapeHtml(essentialItem?.name || 'None')}</li>
              </ul>
            </div>

            <div class="nl-card-stats-grid">
              <div class="nl-mini-stat">
                <span>SUSPICION</span>
                <strong style="color:${suspicionInfo.color}">${state.stats.suspicion}</strong>
              </div>
              <div class="nl-mini-stat">
                <span>ACADEMIC</span>
                <strong>${state.stats.academic}</strong>
              </div>
              <div class="nl-mini-stat">
                <span>SOCIAL</span>
                <strong>${state.stats.social}</strong>
              </div>
              <div class="nl-mini-stat">
                <span>ENERGY</span>
                <strong>${state.stats.energy}</strong>
              </div>
              <div class="nl-mini-stat">
                <span>DELULU</span>
                <strong>${state.stats.delulu}</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="nl-card-footer">
          <span class="nl-parody-note">
            FICTIONAL ENTERTAINMENT PROP · NOT AN OFFICIAL HKU STUDENT CARD
          </span>
          <span class="nl-unlocked-pill">Library Unlocked (Ch. 02)</span>
        </div>
      </article>

      <div class="nl-id-actions">
        ${typeof onEditLook === 'function'
          ? '<button type="button" class="nl-btn nl-btn-secondary" data-action="edit-look">Adjust Disguise</button>'
          : ''}
        <button type="button" class="nl-btn nl-btn-primary" data-action="continue-map">
          Ready for University · Open Map →
        </button>
      </div>
    </div>
  `;

  const portraitMount = container.querySelector('.nl-card-portrait-mount');
  const charView = createCharacterView(portraitMount, {
    expression: state.outfit?.clothing === 'suit' ? 'proud' : 'happy',
    outfit: state.outfit,
    assetBasePath,
    showShadow: false,
    alt: `${state.playerName} Student ID portrait`
  });

  const mapBtn = container.querySelector('[data-action="continue-map"]');
  mapBtn?.addEventListener('click', () => {
    if (typeof onContinueToMap === 'function') {
      onContinueToMap(state);
    }
  });

  const editBtn = container.querySelector('[data-action="edit-look"]');
  editBtn?.addEventListener('click', () => {
    if (typeof onEditLook === 'function') {
      onEditLook(state);
    }
  });

  return {
    destroy() {
      charView.destroy();
    }
  };
}
