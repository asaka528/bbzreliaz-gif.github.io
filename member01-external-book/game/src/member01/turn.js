/**
 * Member 01 — Bidirectional Fold & Page Turn
 *
 * 与 03 已验收的翻页观感保持一致（同一套 2D 矩阵投影，无真实纸张物理模拟）：
 *   禁止交互 → 纸艺结构绕底部折痕倒下 → 书页绕书脊旋转 → 新物件依次立起 → 恢复交互
 * 总时长 2150ms（规范 1.8–2.4s）。
 *
 * 关键约束（群内统一标准）：
 *   * 素材跟随书页同步折叠和展开 —— 物件与 .leaf01 共用同一组 cos/sin 投影帧。
 *   * 翻页完成后不重复播放动画 —— 入场/待机 CSS 动画在 .is-turning01 期间全部禁用；
 *     立起序列只在本函数内播一次，结束后立即 cancel，静态终态即为展开状态。
 */

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = t => Math.min(1, Math.max(0, t));
const ease = t => (1 - Math.cos(Math.PI * clamp(t))) / 2;
const DURATION = 2150;
const ELEVATION = 0.76;

function bindPage(scene, side, spread) {
  const moving = document.createElement('div');
  moving.className = 'fold-scene01 moving01';
  moving.setAttribute('aria-hidden', 'true');
  moving.inert = true;
  scene.classList.add('fold-scene01');
  scene.setAttribute('aria-hidden', 'true');
  scene.inert = true;

  // 翻转叶从书页转成 leaf：正向用右页，反向用左页
  const paper = scene.querySelector(side > 0 ? '.page01--right' : '.page01--left');
  paper.className = 'leaf01' + (side < 0 ? ' reverse01' : '');
  moving.append(paper);
  spread.append(scene, moving);

  const width = scene.clientWidth;
  const tabs = Array.from(scene.querySelectorAll('.props01 .prop01'), piece => {
    const layer = piece.parentElement; // .props01 层，占半页
    const center = layer.offsetLeft + piece.offsetLeft + piece.offsetWidth / 2;
    const bottom = layer.offsetTop + piece.offsetTop + piece.offsetHeight;
    const distance = side * (center / width - 0.5);
    const delay = parseFloat(piece.style.getPropertyValue('--delay')) || 0;
    return { piece, distance, bottom, delay };
  });
  return { moving, paper, tabs, side, width };
}

/** 页面与卡纸物件围绕同一书脊投影；raise=true 时用 delay 做依次立起 */
function animatePage({ moving, paper, tabs, side, width }, play, raise) {
  const local = t => side === 1 ? t : 1 - t;
  const positions = Array.from({ length: 61 }, (_, index) => {
    const phase = local(index / 60);
    const angle = Math.PI * ease(phase);
    return { phase, cos: Math.cos(angle), sin: side * Math.sin(angle) };
  });

  play(paper, positions.map(({ cos, sin }) => ({
    transform: `matrix(${Math.max(0, cos)},${-ELEVATION * sin},0,1,0,0)`
  })));
  play(moving, positions.map(({ phase }) => ({ zIndex: phase < 0.5 ? 3 : 2 })));

  for (const { piece, distance, delay } of tabs) {
    const shift = raise ? delay / DURATION : 0;
    const x = side * distance * width;
    play(piece, positions.map(({ phase, cos, sin }) => {
      // second（新场景）的 phase 从 1 递减到 0，延迟 = 保持较大的 phase（折叠态更久）
      const p = raise ? Math.min(1, phase + shift) : phase;
      if (distance > 0) {
        const dx = x * (cos - 1);
        const dy = -x * ELEVATION * sin;
        const tuck = 1 - ease((p - 0.48) / 0.16);
        return {
          transform: `matrix(${cos},${-ELEVATION * sin},${sin * tuck},${cos * tuck},${dx},${dy})`,
          opacity: 1 - ease((p - 0.55) / 0.075)
        };
      }
      const crease = ease((p - 0.37 + distance * 0.43) / 0.21);
      return {
        transform: `matrix(${1 - crease},0,${side * crease * 0.48},1,0,0)`,
        opacity: 1 - ease((crease - 0.82) / 0.18)
      };
    }));
  }
}

/**
 * @param {HTMLElement} root   01 的根容器（.book01）
 * @param {Function} render    同步渲染新跨页的函数，由 controller 传入
 * @param {Object} options     { reverse:boolean, duration:number }
 */
export async function turnPage(root, render, options = {}) {
  if (root.inert) return false;
  const duration = options.duration || DURATION;
  const reverse = Boolean(options.reverse);
  const spread = root.querySelector('.spread01');
  spread.style.transform = '';
  const top = spread.getBoundingClientRect().top;
  const old = spread.cloneNode(true);
  old.style.removeProperty('--view01');
  old.style.transform = '';

  render();
  if (reduced.matches) return true;

  const next = spread.cloneNode(true);
  root.inert = true;
  root.classList.add('is-turning01');
  const animations = [];
  const play = (element, frames) => {
    animations.push(element.animate(frames, {
      duration, fill: 'both', direction: reverse ? 'reverse' : 'normal'
    }));
  };
  try {
    const first = bindPage(reverse ? next : old, 1, spread);
    const second = bindPage(reverse ? old : next, -1, spread);
    const offset = top - spread.getBoundingClientRect().top;
    const displacement = [{ transform: `translateY(${offset}px)` }, { transform: 'translateY(0px)' }];
    play(spread, reverse ? displacement.reverse() : displacement);
    animatePage(first, play, false);
    animatePage(second, play, true);
    for (const label of root.querySelectorAll('.masthead01, .reading01')) {
      play(label, Array.from({ length: 61 }, (_, i) => ({
        opacity: ease(((reverse ? 1 - i / 60 : i / 60) - 0.43) / 0.4)
      })));
    }
    const clock = document.timeline.currentTime;
    for (const animation of animations) animation.startTime = clock;
    await Promise.all(animations.map(animation => animation.finished));
  } finally {
    animations.forEach(animation => animation.cancel());
    spread.querySelectorAll('.fold-scene01').forEach(scene => scene.remove());
    root.classList.remove('is-turning01');
    root.inert = false;
  }
  return true;
}
