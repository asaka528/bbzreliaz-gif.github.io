/**
 * Member 01 — Exterior Pop-Up Book Scene Registry
 *
 * 每个跨页的独立纸艺物件都以书页为父级，登记字段与 00A_Module_Interface_v0.4.md
 * 第 7 节「场景登记」一致：ID、所在页、位置、比例、旋转、折叠轴、开合角度、
 * 延迟、点击事件。素材由 02–06 提供，01 只负责摆放。
 *
 * 坐标系（相对所在书页，而非整个跨页）：
 *   position.left  0..1  物件左边缘距书页左边的比例
 *   position.bottom 0..1 物件底边缘距书页底边的比例（纸艺物件立在页面上）
 *   scale          0..1  物件宽度相对书页宽度的比例
 *   rotation        deg   静态 z 轴旋转
 *   foldAxis       'bottom-edge' | 'spine-edge'
 *   foldAngleDeg   展开时与页面的夹角（90 = 立起）
 *   delay           ms    翻页后依次立起的延迟
 *   event           点击时通过 objectClicked(objectId) 发出的 ID；null 表示纯装饰
 *   interactive     是否当前可交互（决定金色发光提示）
 *   placeholder     true 表示该负责人的最终素材尚未交付，现用 CSS 卡纸几何占位
 *   shape           placeholder 为 true 时使用的几何体（见 member01.css 的 .shape01）
 *
 * 物件 ID 与 v0.4 第 5 节保持一致；02 的 CH01_SCENE_MANIFEST 使用 ch01_* 前缀，
 * 这里通过 alias 字段保留映射，07 可按任一命名查表。
 */

const P = 'bottom-edge';

/** 序章 · 03 交付（郑佳贝）：香港街道、教科书、路牌 */
const prologue = {
  chapter: 0,
  id: 'prologue',
  eyebrow: 'PROLOGUE · THE BEGINNING',
  title: 'A Very Questionable Idea',
  subtitle: 'Somewhere near HKU',
  story: 'One ordinary morning, Nai Long found a Marketing textbook. It understood absolutely nothing, but suddenly felt ready for university.',
  prompt: 'Pick up the book →',
  owner: '03',
  placeholder: false,
  hero: { page: 'left', position: { left: 0.36, bottom: 0.15 }, scale: 0.36, expression: 'base' },
  objects: [
    { id: 'prologue_hills', asset: 'prologue-hills.png', page: 'left', position: { left: 0.28, bottom: 0.44 }, scale: 0.56, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 0, event: null, interactive: false },
    { id: 'prologue_street', asset: 'prologue-street.png', page: 'left', position: { left: 0.05, bottom: 0.36 }, scale: 0.44, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 90, event: null, interactive: false },
    { id: 'prologue_stairs', asset: 'prologue-stairs.png', page: 'left', position: { left: 0.18, bottom: 0.27 }, scale: 0.22, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 180, event: null, interactive: false },
    { id: 'prologue_grove', asset: 'prologue-trees.png', page: 'left', position: { left: 0.01, bottom: 0.29 }, scale: 0.22, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 240, event: null, interactive: false },
    { id: 'prologue_book', asset: 'prologue-book.png', page: 'left', position: { left: 0.70, bottom: 0.16 }, scale: 0.17, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 420, event: 'prologue_book', interactive: true, tooltip: 'Pick up the Marketing textbook' },
    { id: 'prologue_sun', asset: 'prologue-sun.png', page: 'right', position: { left: 0.02, bottom: 0.53 }, scale: 0.26, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 60, event: null, interactive: false },
    { id: 'prologue_clouds', asset: 'prologue-clouds.png', page: 'right', position: { left: 0.55, bottom: 0.49 }, scale: 0.30, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 120, event: null, interactive: false },
    { id: 'prologue_gate', asset: 'prologue-gate.png', page: 'right', position: { left: 0.13, bottom: 0.37 }, scale: 0.56, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 210, event: null, interactive: false },
    { id: 'prologue_trees', asset: 'prologue-trees.png', page: 'right', position: { left: 0.60, bottom: 0.27 }, scale: 0.30, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 270, event: null, interactive: false },
    { id: 'prologue_signpost', asset: 'prologue-signpost.png', page: 'right', position: { left: 0.32, bottom: 0.16 }, scale: 0.26, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 480, event: 'prologue_signpost', interactive: true, tooltip: 'Follow the HKU sign' }
  ]
};

/** 校园入口 / 换装 · 02 交付（楼嘉伟）：红砖入口、衣架、镜子、背包 */
const campus = {
  chapter: 1,
  id: 'campus_entrance',
  eyebrow: 'CHAPTER 01 / 04 · THE DISGUISE',
  title: 'Fake It Till You Make It',
  subtitle: 'Campus Entrance · Create your student look.',
  story: 'Apparently, looking like a student is the first step to becoming one.',
  prompt: 'Enter dressing room →',
  owner: '02',
  placeholder: false,
  hero: { page: 'left', position: { left: 0.36, bottom: 0.15 }, scale: 0.36, expression: 'confused' },
  objects: [
    { id: 'ch01_hku_building', asset: 'ch01_hku_building.png', page: 'left', position: { left: 0.06, bottom: 0.33 }, scale: 0.58, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 0, event: null, interactive: false },
    { id: 'ch01_clock_tower', asset: 'ch01_clock_tower.png', page: 'left', position: { left: 0.60, bottom: 0.35 }, scale: 0.29, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 110, event: null, interactive: false },
    { id: 'ch01_campus_greenery', asset: 'ch01_campus_greenery.png', page: 'left', position: { left: 0.01, bottom: 0.27 }, scale: 0.26, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 220, event: null, interactive: false },
    { id: 'dressing_rack', alias: 'ch01_clothing_rack', asset: 'ch01_clothing_rack.png', page: 'right', position: { left: 0.05, bottom: 0.31 }, scale: 0.46, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 90, event: 'dressing_rack', interactive: true, tooltip: 'Inspect Clothing Rack · Enter Dressing Room' },
    { id: 'entrance_mirror', alias: 'ch01_mirror', asset: 'ch01_mirror.png', page: 'right', position: { left: 0.55, bottom: 0.29 }, scale: 0.38, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 170, event: 'entrance_mirror', interactive: true, tooltip: 'Check Mirror Reflection' },
    { id: 'entrance_backpack', alias: 'ch01_backpack', asset: 'prop_backpack.png', page: 'right', position: { left: 0.06, bottom: 0.14 }, scale: 0.19, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 300, event: 'entrance_backpack', interactive: true, tooltip: 'Inspect Student Backpack' },
    { id: 'ch01_desk', asset: 'ch01_desk.png', page: 'right', position: { left: 0.29, bottom: 0.14 }, scale: 0.34, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 250, event: null, interactive: false },
    { id: 'ch01_coffee', asset: 'prop_coffee.png', page: 'right', position: { left: 0.34, bottom: 0.31 }, scale: 0.12, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 360, event: null, interactive: false },
    { id: 'ch01_textbook', asset: 'prop_textbook.png', page: 'right', position: { left: 0.46, bottom: 0.30 }, scale: 0.14, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 400, event: null, interactive: false }
  ]
};

/** 图书馆 · 04 交付（徐刘锶谣）尚未到位，以下为 01 的卡纸占位，asset 补齐即替换 */
const library = {
  chapter: 2,
  id: 'library',
  eyebrow: 'CHAPTER 02 / 04 · MAIN LIBRARY',
  title: 'Don’t Fall Asleep!',
  subtitle: 'Main Library · Fifteen seconds of pure academia.',
  story: 'The library is very quiet. Nai Long is very sleepy. Collect five knowledge cards before the fifteen seconds run out.',
  prompt: 'Enter the library →',
  owner: '04',
  placeholder: true,
  hero: { page: 'left', position: { left: 0.38, bottom: 0.15 }, scale: 0.34, expression: 'sleepy' },
  objects: [
    { id: 'library_shelf_back', shape: 'shelf', page: 'left', position: { left: 0.04, bottom: 0.30 }, scale: 0.60, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 0, event: null, interactive: false, placeholder: true },
    { id: 'library_arches', shape: 'arch', page: 'left', position: { left: 0.66, bottom: 0.33 }, scale: 0.30, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 110, event: null, interactive: false, placeholder: true },
    { id: 'library_desk', asset: 'ch01_desk.png', page: 'right', position: { left: 0.28, bottom: 0.14 }, scale: 0.40, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 190, event: null, interactive: false },
    { id: 'library_lamp', shape: 'lamp', page: 'right', position: { left: 0.08, bottom: 0.30 }, scale: 0.22, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 260, event: 'library_lamp', interactive: false, tooltip: 'Library desk lamp', placeholder: true },
    { id: 'library_coffee', asset: 'prop_coffee.png', page: 'right', position: { left: 0.55, bottom: 0.26 }, scale: 0.13, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 340, event: 'library_coffee', interactive: false, tooltip: 'A suspiciously useful coffee' },
    { id: 'library_textbook', asset: 'prop_textbook.png', page: 'right', position: { left: 0.67, bottom: 0.25 }, scale: 0.20, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 400, event: 'library_textbook', interactive: true, tooltip: 'Open the 15-second library game' },
    { id: 'library_shelf_front', shape: 'shelf', page: 'right', position: { left: 0.02, bottom: 0.42 }, scale: 0.30, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 150, event: null, interactive: false, placeholder: true }
  ]
};

/** 商学院 · 05 交付（宋姿慧）尚未到位，以下为 01 的卡纸占位 */
const business = {
  chapter: 3,
  id: 'business_school',
  eyebrow: 'CHAPTER 03 / 04 · BUSINESS SCHOOL',
  title: 'Survive the Professor',
  subtitle: 'Business School · Three questions, zero student ID.',
  story: 'Prof. LI Xi has a question about marketing. Nai Long has a theory about marketing. Only one of them is correct.',
  prompt: 'Face the professor →',
  owner: '05',
  placeholder: true,
  hero: { page: 'left', position: { left: 0.36, bottom: 0.14 }, scale: 0.32, expression: 'nervous' },
  objects: [
    { id: 'bschool_steps', shape: 'stairs', page: 'left', position: { left: 0.03, bottom: 0.24 }, scale: 0.62, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 0, event: null, interactive: false, placeholder: true },
    { id: 'bschool_screen', shape: 'screen', page: 'right', position: { left: 0.52, bottom: 0.36 }, scale: 0.42, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 100, event: null, interactive: false, placeholder: true },
    { id: 'bschool_lectern', shape: 'lectern', page: 'right', position: { left: 0.10, bottom: 0.27 }, scale: 0.26, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 180, event: null, interactive: false, placeholder: true },
    { id: 'bschool_professor', shape: 'professor', page: 'right', position: { left: 0.34, bottom: 0.16 }, scale: 0.22, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 320, event: 'bschool_professor', interactive: true, tooltip: 'Answer Prof. LI Xi’s three questions' },
    { id: 'bschool_laptop', asset: 'prop_laptop.png', page: 'right', position: { left: 0.14, bottom: 0.20 }, scale: 0.14, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 400, event: null, interactive: false }
  ]
};

/** 毕业 · 06 交付（廖秋羽）尚未到位，以下为 01 的卡纸占位（钟楼复用 02 素材） */
const graduation = {
  chapter: 4,
  id: 'graduation',
  eyebrow: 'CHAPTER 04 / 04 · GRADUATION HALL',
  title: 'One Dragon. Zero Student ID.',
  subtitle: 'Graduation Hall · A completely fictional degree.',
  story: 'Against all odds, nobody asked to see a student ID. The ceremony is about to begin.',
  prompt: 'Begin the ceremony →',
  owner: '06',
  placeholder: true,
  hero: { page: 'left', position: { left: 0.38, bottom: 0.15 }, scale: 0.34, expression: 'proud' },
  objects: [
    { id: 'grad_clock_tower', asset: 'ch01_clock_tower.png', page: 'left', position: { left: 0.06, bottom: 0.31 }, scale: 0.30, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 0, event: null, interactive: false },
    { id: 'grad_hall', shape: 'arch', page: 'left', position: { left: 0.42, bottom: 0.31 }, scale: 0.48, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 110, event: null, interactive: false, placeholder: true },
    { id: 'grad_stage', shape: 'stage', page: 'right', position: { left: 0.18, bottom: 0.17 }, scale: 0.64, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 160, event: 'grad_stage', interactive: true, tooltip: 'Step onto the stage', placeholder: true },
    { id: 'grad_cap', asset: 'acc_mortarboard.png', page: 'right', position: { left: 0.08, bottom: 0.36 }, scale: 0.22, rotation: -8, foldAxis: P, foldAngleDeg: 90, delay: 260, event: 'grad_cap', interactive: true, tooltip: 'Put on the mortarboard' },
    { id: 'grad_certificate', shape: 'certificate', page: 'right', position: { left: 0.62, bottom: 0.30 }, scale: 0.24, rotation: 4, foldAxis: P, foldAngleDeg: 90, delay: 380, event: 'grad_certificate', interactive: true, tooltip: 'Receive the fictional certificate', placeholder: true }
  ]
};

/** 最终报告跨页 · 06 交付，01 只摆放左右页的纸艺框与纪念品位 */
const report = {
  chapter: 5,
  id: 'final_report',
  eyebrow: 'THE END · PERSONALITY REPORT',
  title: 'Diploma, Probably',
  subtitle: 'One Day at HKU · Final Report',
  story: 'One dragon, four landmarks, and absolutely no official paperwork.',
  prompt: 'Read it again →',
  owner: '06',
  placeholder: true,
  hero: { page: 'left', position: { left: 0.62, bottom: 0.12 }, scale: 0.30, expression: 'happy' },
  objects: [
    { id: 'report_stamps', shape: 'certificate', page: 'left', position: { left: 0.08, bottom: 0.28 }, scale: 0.40, rotation: -3, foldAxis: P, foldAngleDeg: 90, delay: 90, event: null, interactive: false, placeholder: true },
    { id: 'report_tower', asset: 'ch01_clock_tower.png', page: 'left', position: { left: 0.44, bottom: 0.42 }, scale: 0.18, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 180, event: null, interactive: false },
    { id: 'report_certificate', shape: 'certificate', page: 'right', position: { left: 0.12, bottom: 0.24 }, scale: 0.72, rotation: 0, foldAxis: P, foldAngleDeg: 90, delay: 260, event: null, interactive: false, placeholder: true }
  ]
};

export const SCENE_MANIFEST = Object.freeze([prologue, campus, library, business, graduation, report]);

export const SCENE_BY_CHAPTER = Object.freeze(
  new Map(SCENE_MANIFEST.map(scene => [scene.chapter, scene]))
);

/** 取得某章全部可点击物件 ID（含别名），供 07 建查表用 */
export function getHotspotIds(chapter) {
  const scene = SCENE_BY_CHAPTER.get(chapter);
  if (!scene) return [];
  return scene.objects.filter(object => object.event).flatMap(object =>
    object.alias ? [object.event, object.alias] : [object.event]
  );
}

/** 把 02 的 ch01_* 前缀别名解析成 v0.4 的事件 ID */
export function resolveHotspot(objectId) {
  for (const scene of SCENE_MANIFEST) {
    for (const object of scene.objects) {
      if (object.event === objectId || object.alias === objectId) {
        return { chapter: scene.chapter, objectId: object.event, object };
      }
    }
  }
  return null;
}

export const ASSET_BASE_PATH = './assets/images';
