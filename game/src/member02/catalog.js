/**
 * Member 02 — Shared Nai Long Character, Expression & Wardrobe Catalog
 * Strictly conforms to 00_READ_FIRST.md & Member 02 brief.
 */

export const EXPRESSIONS = Object.freeze([
  { id: 'base', label: 'Neutral', file: 'nailong_base.png' },
  { id: 'happy', label: 'Happy & Excited', file: 'nailong_happy.png' },
  { id: 'proud', label: 'Overconfident & Proud', file: 'nailong_proud.png' },
  { id: 'confused', label: 'Confused', file: 'nailong_confused.png' },
  { id: 'nervous', label: 'Nervous', file: 'nailong_nervous.png' },
  { id: 'sleepy', label: 'Sleepy', file: 'nailong_sleepy.png' },
  { id: 'drowsy', label: 'Almost Asleep', file: 'nailong_drowsy.png' },
  { id: 'asleep', label: 'Completely Asleep', file: 'nailong_asleep.png' },
  { id: 'surprised', label: 'Surprised & Embarrassed', file: 'nailong_surprised.png' }
]);

export const WARDROBE_CATALOG = Object.freeze({
  clothing: [
    {
      id: 'hoodie',
      name: 'University Hoodie',
      category: 'clothing',
      file: 'outfit_hoodie.png',
      happyFile: 'outfit_hoodie_happy.png',
      iconFile: 'prop_hoodie.png',
      zOrder: 'torso',
      statDelta: { suspicion: -5 },
      badgeText: 'Suspicion -5',
      description: 'Academic navy fleece with a crest. Effortlessly reads "sleep-deprived sophomore".',
      reactionExpression: 'happy',
      mirrorComment: 'Instant campus camouflage. Nobody questions someone in an oversized navy hoodie.'
    },
    {
      id: 'shirt',
      name: 'Casual Shirt',
      category: 'clothing',
      file: 'outfit_shirt.png',
      happyFile: 'outfit_shirt_happy.png',
      iconFile: 'prop_shirt.png',
      zOrder: 'torso',
      statDelta: {},
      badgeText: 'Cosmetic Only',
      description: 'Crisp ivory button-down with sandstone cuffs and a tucked pen. Clean, approachable, delightfully ordinary.',
      reactionExpression: 'base',
      mirrorComment: 'Neat and tidy! You almost look ready for an 8:30 AM tutorial.'
    },
    {
      id: 'suit',
      name: 'Business Suit',
      category: 'clothing',
      file: 'outfit_suit.png',
      happyFile: 'outfit_suit_happy.png',
      iconFile: 'prop_suit.png',
      zOrder: 'torso',
      statDelta: { delulu: 15 },
      badgeText: 'Delulu +15',
      description: 'Sharp academic navy blazer and brick-red tie. Maximum Business School main-character energy.',
      reactionExpression: 'proud',
      mirrorComment: 'Wait... do you own a startup, or did you just read Chapter 1 of Marketing?'
    }
  ],
  accessory: [
    {
      id: 'glasses',
      name: 'Round Glasses',
      category: 'accessory',
      file: 'acc_glasses.png',
      iconFile: 'prop_glasses.png',
      zOrder: 'head',
      statDelta: { academic: 10 },
      badgeText: 'Academic +10',
      description: 'Antique-gold round frames. Instantly adds +40% scholarly credibility.',
      reactionExpression: 'confused',
      mirrorComment: 'Everything looks sharper—and somehow your posture feels more intellectual.'
    },
    {
      id: 'headphones',
      name: 'Headphones',
      category: 'accessory',
      file: 'acc_headphones.png',
      iconFile: 'prop_headphones.png',
      zOrder: 'head',
      statDelta: { social: -5 },
      badgeText: 'Social -5',
      description: 'Muted navy over-ear armor. Signals "do not ask me about the reading".',
      reactionExpression: 'base',
      mirrorComment: 'Lo-fi beats on, awkward hallway conversations off.'
    },
    {
      id: 'cap',
      name: 'Baseball Cap',
      category: 'accessory',
      file: 'acc_cap.png',
      iconFile: 'prop_cap.png',
      zOrder: 'head',
      statDelta: {},
      badgeText: 'Cosmetic Only',
      description: 'Heritage brick cap that keeps low-profile dinosaur foreheads incognito.',
      reactionExpression: 'happy',
      mirrorComment: 'Pull the brim slightly lower and walk briskly. Classic.'
    }
  ],
  essential: [
    {
      id: 'backpack',
      name: 'Backpack',
      category: 'essential',
      file: 'item_backpack.png',
      iconFile: 'prop_backpack.png',
      zOrder: 'back',
      statDelta: {},
      badgeText: 'Cosmetic Only',
      description: 'Canvas paper backpack roomy enough for snacks and questionable disguises.',
      reactionExpression: 'happy',
      mirrorComment: 'Shoulder straps secure! Now your hands are free for dramatic gestures.'
    },
    {
      id: 'textbook',
      name: 'Marketing Textbook',
      category: 'essential',
      file: 'item_textbook.png',
      iconFile: 'prop_textbook.png',
      zOrder: 'front',
      statDelta: { academic: 10 },
      badgeText: 'Academic +10',
      description: 'The sacred brick-red tome that started this entire one-day HKU adventure.',
      reactionExpression: 'confused',
      mirrorComment: 'Holding it visibly at chest level radiates "I definitely belong in this lecture."'
    },
    {
      id: 'coffee',
      name: 'Coffee',
      category: 'essential',
      file: 'item_coffee.png',
      iconFile: 'prop_coffee.png',
      zOrder: 'front',
      statDelta: { energy: 15 },
      extraEffects: { libraryBonusCoffee: 1 },
      badgeText: 'Energy +15 · +1 Library Coffee',
      description: 'Warm takeaway cup. Boosts Energy now and grants +1 extra coffee in the Library!',
      reactionExpression: 'happy',
      mirrorComment: 'Caffeinated and upright. That 15-second Library sprint won’t know what hit it.'
    },
    {
      id: 'laptop',
      name: 'Laptop',
      category: 'essential',
      file: 'item_laptop.png',
      iconFile: 'prop_laptop.png',
      zOrder: 'front',
      statDelta: {},
      badgeText: 'Cosmetic Only',
      description: 'Folded cardstock laptop—ready to open 47 tabs and nod thoughtfully.',
      reactionExpression: 'proud',
      mirrorComment: 'Nothing says university student quite like carrying an open laptop everywhere.'
    }
  ]
});

// Shared assets delivered by Member 02 for Member 06 (Graduation) and Member 04 (Library)
export const SHARED_SPECIAL_ITEMS = Object.freeze({
  grad_gown: {
    id: 'grad_gown',
    name: 'Graduation Gown',
    category: 'clothing',
    file: 'outfit_grad_gown.png',
    happyFile: 'outfit_grad_gown_happy.png',
    zOrder: 'torso',
    description: 'Deep academic navy & heritage brick stole graduation gown (for Chapter 04).'
  },
  mortarboard: {
    id: 'mortarboard',
    name: 'Graduation Mortarboard',
    category: 'accessory',
    file: 'acc_mortarboard.png',
    zOrder: 'head',
    description: 'Flat cardstock mortarboard with antique gold tassel (for Chapter 04).'
  }
});

export function findWardrobeItem(category, id) {
  if (!id) return null;
  if (SHARED_SPECIAL_ITEMS[id]) return SHARED_SPECIAL_ITEMS[id];
  const list = WARDROBE_CATALOG[category] || [];
  return list.find((item) => item.id === id) || null;
}
