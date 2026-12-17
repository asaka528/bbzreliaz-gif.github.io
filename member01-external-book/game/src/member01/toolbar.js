/**
 * Member 01 — 统一界面：左上标题、右上工具栏、左下故事文字、右下翻页/进度
 * 工具栏只负责界面与发事件；Sound / Map / Backpack 的数据与状态由 07 负责。
 */

const LABELS = {
  marketing_textbook: 'Marketing Textbook',
  library_bonus_coffee: 'Bonus Coffee',
  library_survivor: 'Library Survivor Stamp',
  campus_entrance: 'Campus Entrance Stamp'
};

function pretty(id) {
  return LABELS[id] || String(id).replace(/[_-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export function createChrome(root, { bridge, chime }) {
  const masthead = document.createElement('header');
  masthead.className = 'masthead01';
  masthead.innerHTML = `<div class="edition01"><span aria-hidden="true"></span>One Day at HKU</div>
    <small class="eyebrow01"></small><h1 class="title01"></h1><em class="subtitle01"></em>`;

  const tools = document.createElement('div');
  tools.className = 'tools01';
  tools.innerHTML = `
    <button type="button" data-tool="reset-view" title="Reset the camera only">↺ Reset view</button>
    <button type="button" data-tool="sound" aria-pressed="false">♪ Sound off</button>
    <button type="button" data-tool="map">▦ Map</button>
    <button type="button" data-tool="backpack">◒ Backpack</button>`;

  const reading = document.createElement('footer');
  reading.className = 'reading01';
  reading.innerHTML = `<div class="storyline01"><small>Nai Long’s story</small><p aria-live="polite"></p></div>
    <div class="pager01">
      <button type="button" class="prompt01"></button>
      <div class="progress01"><span class="dots01"></span><small class="counter01"></small></div>
      <div class="corners01">
        <button type="button" data-turn="prev" aria-label="Previous page">←</button>
        <button type="button" data-turn="next" aria-label="Turn page">↷</button>
      </div>
    </div>`;

  const backpack = document.createElement('dialog');
  backpack.className = 'backpack01';
  backpack.innerHTML = `<button type="button" class="close01" aria-label="Close">×</button>
    <h2>Student Backpack</h2><p class="backpack-sub01">Read-only · from the shared state</p>
    <ul class="backpack-list01"></ul>`;
  backpack.querySelector('.close01').onclick = () => backpack.close();

  root.prepend(masthead, tools, reading, backpack);

  const eyebrow = masthead.querySelector('.eyebrow01');
  const title = masthead.querySelector('.title01');
  const subtitle = masthead.querySelector('.subtitle01');
  const story = reading.querySelector('.storyline01 p');
  const prompt = reading.querySelector('.prompt01');
  const dots = reading.querySelector('.dots01');
  const counter = reading.querySelector('.counter01');
  const soundButton = tools.querySelector('[data-tool="sound"]');

  tools.addEventListener('click', event => {
    const button = event.target.closest('[data-tool]');
    if (!button) return;
    const action = button.dataset.tool;
    if (action === 'reset-view') {
      // Reset View 只重置镜头，绝不改章节、状态或进度
      root.dispatchEvent(new CustomEvent('member01:reset-camera'));
      chime?.([392, 523]);
      return;
    }
    bridge.emit('toolbarAction', action);
  });

  reading.addEventListener('click', event => {
    const turn = event.target.closest('[data-turn]');
    if (turn) bridge.emit('toolbarAction', turn.dataset.turn === 'prev' ? 'turn-prev' : 'turn-next');
  });

  return {
    setScene(scene, chapter, total) {
      eyebrow.textContent = scene.eyebrow;
      title.textContent = scene.title;
      subtitle.textContent = scene.subtitle;
      story.textContent = scene.story;
      prompt.textContent = scene.prompt;
      counter.textContent = String(chapter + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
      dots.replaceChildren(...Array.from({ length: total }, (_, i) => {
        const dot = document.createElement('i');
        dot.className = i === chapter ? 'is-current01' : '';
        return dot;
      }));
    },
    setStory(text) { story.textContent = text; },
    setPrompt(text) { prompt.textContent = text; },
    onPrompt(fn) { prompt.addEventListener('click', fn); },
    setSound(on) {
      soundButton.textContent = on ? '♫ Sound on' : '♪ Sound off';
      soundButton.setAttribute('aria-pressed', String(on));
    },
    setMapOpen(open) { root.classList.toggle('is-map-open01', open); },
    setModuleView(on) { root.classList.toggle('is-module01', on); },
    setTurnEnabled(enabled) {
      root.querySelectorAll('[data-turn]').forEach(b => { b.disabled = !enabled; });
    },
    openBackpack(inventory = []) {
      const list = backpack.querySelector('.backpack-list01');
      list.replaceChildren(...(inventory.length ? inventory.map(id => {
        const li = document.createElement('li');
        li.textContent = pretty(id);
        return li;
      }) : [Object.assign(document.createElement('li'), {
        className: 'empty01', textContent: 'Empty for now — go earn a stamp.'
      })]));
      if (!backpack.open) backpack.showModal();
    },
    closeBackpack() { if (backpack.open) backpack.close(); }
  };
}
