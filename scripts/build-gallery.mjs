#!/usr/bin/env node
/**
 * Generates `src/content/gallery.ts` — the picture list behind `/gallery`.
 *
 * The page exists because a wall of text sells nothing: every image the site publishes is on one
 * page, grouped by what it shows. Keeping the list here rather than by hand means the pixel sizes
 * come from the files themselves (via `sips`), so no card reserves the wrong box and nothing shifts
 * as it loads.
 *
 * Run: node scripts/build-gallery.mjs
 */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';

const PUBLIC = resolve('public');
const OUT = resolve('src/content/gallery.ts');

const sizeCache = new Map();
function size(path) {
  if (sizeCache.has(path)) return sizeCache.get(path);
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', resolve(PUBLIC, path)], { encoding: 'utf8' });
  const width = Number(out.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const height = Number(out.match(/pixelHeight:\s*(\d+)/)?.[1]);
  if (!width || !height) throw new Error(`cannot read the size of public/${path}`);
  const value = { src: `/${path}`, width, height };
  sizeCache.set(path, value);
  return value;
}

/** Ten families of four illustrative pairs, the same set the home page cycles through. */
const FAMILIES = [
  ['architecture', 'Architecture & interiors', '建筑与室内'],
  ['portrait', 'Portraits', '人像'],
  ['product', 'Products & materials', '商品与材质'],
  ['nature', 'Nature', '自然与风景'],
  ['creative', 'Creative', '创意与插画'],
  ['game-anime', 'Game · anime', '游戏 · 动漫'],
  ['game-cyber', 'Game · cyberpunk', '游戏 · 赛博朋克'],
  ['game-fantasy', 'Game · fantasy', '游戏 · 奇幻'],
  ['game-modern', 'Game · modern', '游戏 · 现代'],
  ['game-sci-fi', 'Game · sci-fi', '游戏 · 科幻'],
];

const pair = (before, after, en, zh, href, extra) => ({ before, extra, after, caption: { en, zh }, href });

const GROUPS = [
  {
    id: 'runs',
    title: { en: 'Runs we recorded', zh: '实测案例' },
    note: {
      en: 'One run each, kept on the site as it came back. The settings and the wall clock are on the evidence page; these are the pictures.',
      zh: '每一张都是我们实际跑出来、原样留在站上的那一次。参数和耗时在证据页，这里只看图。',
    },
    items: [
      pair('examples/tryon-person.jpg', 'examples/tryon-after.jpg', 'Person + garment → result, 58 s', '人像 + 服装 → 结果，58 秒', '/virtual-try-on', 'examples/tryon-garment.jpg'),
      pair('examples/interior-room.jpg', 'examples/interior-after.jpg', 'Empty room → furnished concept', '空房 → 陈设方案', '/interior-design'),
      pair('examples/interior-room.jpg', 'examples/interior-ref-after.jpg', 'Second reference drives the palette', '第二张参考决定配色', '/interior-design', 'examples/interior-style-ref.jpg'),
      pair('examples/makeup-ref-source.jpg', 'examples/makeup-ref-after.jpg', 'Second reference drives the makeup', '第二张参考决定妆容', '/virtual-makeup', 'examples/makeup-after.jpg'),
      pair('examples/portrait-source.jpg', 'examples/retouch-after.jpg', 'Portrait at the natural retouch level', '自然级人像修复', '/portrait-retouch'),
      pair('examples/cutout-teapot.jpg', 'examples/cutout-teapot-after.jpg', 'Background removed, pixel size kept', '抠图，像素尺寸不变', '/remove-background'),
      pair('examples/erase-spoon.jpg', 'examples/erase-spoon-after.jpg', 'Object erased, table rebuilt', '擦掉物体，桌面重建', '/erase-object'),
      pair('examples/vectorize-badge.png', 'examples/vectorize-badge-after.png', 'Bitmap badge → vector reference', '位图徽章 → 矢量参考', '/image-to-svg'),
    ],
  },
  {
    id: 'copies',
    title: { en: 'The same picture at two sizes', zh: '同一张图的两个尺寸' },
    note: {
      en: 'A low-resolution copy and the full-size version of one photograph — what enlargement has to recover, before any style pass is involved.',
      zh: '同一张照片的低分辨率副本与成品：在介入任何风格化之前，放大要恢复的就是这些。',
    },
    items: [
      pair('examples/case-portrait-low.jpg', 'examples/case-portrait.jpg', 'Portrait', '人像', '/image-upscaler'),
      pair('examples/case-product-low.jpg', 'examples/case-product.jpg', 'Product', '商品', '/image-upscaler'),
      pair('examples/case-architecture-low.jpg', 'examples/case-architecture.jpg', 'Architecture', '建筑', '/image-upscaler'),
    ],
  },
  {
    id: 'styles',
    title: { en: 'Styles, scenes and games', zh: '风格、场景与游戏' },
    note: {
      en: 'Illustrative pairs, not benchmarks: they show what the pass is meant to change and what it is meant to leave alone. A caption, not a measurement.',
      zh: '演示对，不是基准：用来看这一遍该改什么、该留什么。它们是说明，不是实测数据。',
    },
    items: FAMILIES.flatMap(([slug, en, zh]) =>
      [1, 2, 3, 4].map(index =>
        pair(
          `examples/generated/${slug}-${index}-before.jpg`,
          `examples/generated/${slug}-${index}-after.jpg`,
          `${en} · example ${index}`,
          `${zh} · 示例 ${index}`,
          '/image-quality-enhancer',
        ),
      ),
    ),
  },
  {
    id: 'library',
    title: { en: 'Full-width comparisons', zh: '宽幅对照' },
    note: {
      en: 'Wide strips: the whole frame at once, so the geometry across a large area can be judged in one look.',
      zh: '整幅对比条：一次看完整画面，判断大范围几何有没有被挪动。',
    },
    items: [
      { after: 'examples/library/02-portrait/compare.jpg', caption: { en: 'Portrait', zh: '人像' }, href: '/image-upscaler' },
      { after: 'examples/library/04-interior/compare.jpg', caption: { en: 'Interior', zh: '室内' }, href: '/interior-design' },
      { after: 'examples/library/05-object/compare.jpg', caption: { en: 'Objects', zh: '物件' }, href: '/remove-background' },
      { after: 'examples/library/07-food-teapot/compare.jpg', caption: { en: 'Food and tableware', zh: '食物与器物' }, href: '/image-upscaler' },
      { after: 'examples/library/08-product-detail/compare.jpg', caption: { en: 'Product detail', zh: '商品细节' }, href: '/image-upscaler' },
      { after: 'examples/library/09-architecture-city/compare.jpg', caption: { en: 'Architecture and city', zh: '建筑与城市' }, href: '/image-upscaler' },
    ],
  },
  {
    id: 'together',
    title: { en: 'Two people in one frame', zh: '两个人的同一张照片' },
    note: {
      en: 'The duo-portrait workflow: you, a character reference and one pose. Fan-made, unaffiliated with the game.',
      zh: '合影流程：本人 + 角色参考 + 一个姿势。同人性质，与游戏方无隶属关系。',
    },
    items: [
      { after: 'examples/together/promo-hug.webp', caption: { en: 'Hug', zh: '拥抱' }, href: '/game-character-together' },
      { after: 'examples/together/promo-hug-34.jpg', caption: { en: 'Hug, 3:4 crop', zh: '拥抱，3:4 裁切' }, href: '/game-character-together' },
      { after: 'examples/together/promo-side.webp', caption: { en: 'Side by side', zh: '并肩' }, href: '/game-character-together' },
      { after: 'examples/together/promo-back.webp', caption: { en: 'Back to back', zh: '背靠背' }, href: '/game-character-together' },
      { after: 'examples/together/handshake-guest.webp', caption: { en: 'Handshake', zh: '握手' }, href: '/game-character-together' },
      { after: 'examples/together/handshake-neon.webp', caption: { en: 'Handshake, neon light', zh: '握手，霓虹光' }, href: '/game-character-together' },
      { after: 'examples/together/duo-neutral-side-by-side.webp', caption: { en: 'Side by side, neutral light', zh: '并肩，中性光' }, href: '/game-character-together' },
      { after: 'examples/together/duo-neutral-hug.webp', caption: { en: 'Hug, neutral light', zh: '拥抱，中性光' }, href: '/game-character-together' },
      { after: 'examples/together/duo-neutral-back-to-back.webp', caption: { en: 'Back to back, neutral light', zh: '背靠背，中性光' }, href: '/game-character-together' },
      { after: 'examples/together/duo-neutral-handshake.webp', caption: { en: 'Handshake, neutral light', zh: '握手，中性光' }, href: '/game-character-together' },
    ],
  },
  {
    id: 'cards',
    title: { en: 'Campaign compositions', zh: '推广用合成图' },
    note: {
      en: 'The three-up hero of the GTA VI page: a source frame, a character reference and the result in one image.',
      zh: 'GTA VI 那页的三连主图：原始画面、角色参考、结果，合成在一张里。',
    },
    items: [
      { after: 'marketing/gta6-20261123/compare-en-1600x900.png', caption: { en: 'GTA VI duo, fan-made', zh: 'GTA VI 合影，同人' }, href: '/gta6-character-photo' },
      { after: 'marketing/duo-neutral-20261123/compare-en-1600x900.png', caption: { en: 'Duo, neutral light', zh: '合影，中性光' }, href: '/game-character-together' },
    ],
  },
];

const resolveItem = (item) => {
  const after = size(item.after);
  const before = item.before ? size(item.before) : null;
  const extra = item.extra ? size(item.extra) : null;
  return {
    after: after.src,
    width: after.width,
    height: after.height,
    ...(before ? { before: before.src, beforeWidth: before.width, beforeHeight: before.height } : {}),
    ...(extra ? { extra: extra.src, extraWidth: extra.width, extraHeight: extra.height } : {}),
    caption: item.caption,
    ...(item.href ? { href: item.href } : {}),
  };
};

const resolved = GROUPS.map((group) => ({
  id: group.id,
  title: group.title,
  note: group.note,
  items: group.items.map(resolveItem),
}));

const tiles = resolved.reduce((n, group) => n + group.items.length, 0);
const images = resolved.reduce(
  (total, group) => total + group.items.reduce((n, item) => n + 1 + (item.before ? 1 : 0) + (item.extra ? 1 : 0), 0),
  0,
);

const types = `export type GalleryLocale = 'en' | 'zh';
export type GalleryCaption = { en: string; zh: string };
export type GalleryItem = {
  after: string;
  /** The delivered picture's size: the numbers come from the file on disk. */
  width: number;
  height: number;
  /** One input of the same run, when the case has two. */
  before?: string;
  beforeWidth?: number;
  beforeHeight?: number;
  /** A second reference, where the workflow takes one. */
  extra?: string;
  extraWidth?: number;
  extraHeight?: number;
  caption: GalleryCaption;
  href?: string;
};
export type GalleryGroup = {
  id: string;
  title: GalleryCaption;
  note?: GalleryCaption;
  items: GalleryItem[];
};`;

writeFileSync(
  OUT,
  `/* Generated by \`node scripts/build-gallery.mjs\` — edit the script, not this file. */\n\n${types}\n\nexport const GALLERY_GROUPS: GalleryGroup[] = ${JSON.stringify(resolved, null, 2)};\n\nexport const GALLERY_TILES = ${tiles};\nexport const GALLERY_IMAGES = ${images};\n`,
);
console.log(`gallery: ${resolved.length} groups, ${tiles} tiles, ${images} images -> src/content/gallery.ts`);
