// Фотореалистичные двухслойные WebP-конфигурации посуды для ВСЕХ 10 уровней Chef's Challenge.
// Каждая посуда состоит из отдельных слоёв back (задний бортик, внутренняя полость, ручки, контактная тень)
// и front (передняя стенка и кромка ободка), чтобы ингредиенты физически ложились ВНУТРЬ посуды.

export const VESSEL_CONFIGS = {
  1: {
    id: 1,
    kind: "salad-glass",
    isGlass: true,
    backImg: "../../assets/img/games/chef-challenge/vessels/level-1-back.webp",
    frontImg: "../../assets/img/games/chef-challenge/vessels/level-1-front.webp",
    cookedImg: "../../assets/img/games/chef-challenge/dishes-in-vessel/level-1-cooked.webp",
    rimPlaneY: 0.491,
    interiorClip: "ellipse(41% 27% at 50% 53%)",
    surfaceBox: { left: 14, top: 28, width: 72, height: 42 },
    slotBounds: { cx: 50, cy: 52, rx: 24, ry: 12, baseSize: 28 }
  },
  2: {
    id: 2,
    kind: "soup-simmer",
    isGlass: false,
    backImg: "../../assets/img/games/chef-challenge/vessels/level-2-back.webp",
    frontImg: "../../assets/img/games/chef-challenge/vessels/level-2-front.webp",
    cookedImg: "../../assets/img/games/chef-challenge/dishes-in-vessel/level-2-cooked.webp",
    rimPlaneY: 0.419,
    interiorClip: "ellipse(31.5% 24% at 50% 45%)",
    surfaceBox: { left: 19.5, top: 27.5, width: 61, height: 32 },
    surfaceTheme: {
      top: "rgba(255, 200, 92, 0.94)",
      mid: "rgba(229, 134, 34, 0.96)",
      edge: "rgba(154, 72, 12, 0.98)",
      highlight: "rgba(255, 240, 192, 0.58)",
      bubbleColor: "rgba(255, 218, 134, 0.88)"
    },
    slotBounds: { cx: 50, cy: 40, rx: 23, ry: 10, baseSize: 24 }
  },
  3: {
    id: 3,
    kind: "kazan-sizzle",
    isGlass: false,
    backImg: "../../assets/img/games/chef-challenge/vessels/level-3-back.webp",
    frontImg: "../../assets/img/games/chef-challenge/vessels/level-3-front.webp",
    cookedImg: "../../assets/img/games/chef-challenge/dishes-in-vessel/level-3-cooked.webp",
    rimPlaneY: 0.556,
    interiorClip: "ellipse(37.5% 30% at 50% 58%)",
    surfaceBox: { left: 14, top: 31, width: 72, height: 42 },
    surfaceTheme: {
      top: "rgba(232, 168, 62, 0.84)",
      mid: "rgba(182, 108, 28, 0.9)",
      edge: "rgba(98, 52, 12, 0.94)",
      highlight: "rgba(255, 224, 138, 0.45)",
      bubbleColor: "rgba(255, 214, 118, 0.82)"
    },
    slotBounds: { cx: 50, cy: 50.5, rx: 26, ry: 12.5, baseSize: 25 }
  },
  4: {
    id: 4,
    kind: "pizza-stone",
    isGlass: false,
    backImg: "../../assets/img/games/chef-challenge/vessels/level-4-back.webp",
    frontImg: "../../assets/img/games/chef-challenge/vessels/level-4-front.webp",
    cookedImg: "../../assets/img/games/chef-challenge/dishes-in-vessel/level-4-cooked.webp",
    rimPlaneY: 0.59,
    interiorClip: "ellipse(36% 26% at 50% 52%)",
    surfaceBox: { left: 19, top: 31, width: 62, height: 41 },
    slotBounds: { cx: 50, cy: 51.5, rx: 26, ry: 14.5, baseSize: 24 }
  },
  5: {
    id: 5,
    kind: "roast-braise",
    isGlass: false,
    backImg: "../../assets/img/games/chef-challenge/vessels/level-5-back.webp",
    frontImg: "../../assets/img/games/chef-challenge/vessels/level-5-front.webp",
    cookedImg: "../../assets/img/games/chef-challenge/dishes-in-vessel/level-5-cooked.webp",
    rimPlaneY: 0.505,
    interiorClip: "ellipse(31.5% 26% at 50% 51%)",
    surfaceBox: { left: 20, top: 29, width: 60, height: 36 },
    surfaceTheme: {
      top: "rgba(202, 108, 42, 0.86)",
      mid: "rgba(148, 62, 22, 0.92)",
      edge: "rgba(90, 32, 10, 0.95)",
      highlight: "rgba(255, 206, 138, 0.38)",
      bubbleColor: "rgba(242, 174, 108, 0.8)"
    },
    slotBounds: { cx: 50, cy: 45, rx: 22.5, ry: 10.5, baseSize: 24 }
  },
  6: {
    id: 6,
    kind: "salad-glass",
    isGlass: true,
    backImg: "../../assets/img/games/chef-challenge/vessels/level-6-back.webp",
    frontImg: "../../assets/img/games/chef-challenge/vessels/level-6-front.webp",
    cookedImg: "../../assets/img/games/chef-challenge/dishes-in-vessel/level-6-cooked.webp",
    rimPlaneY: 0.259,
    interiorClip: "polygon(16% 14%, 84% 14%, 72% 65%, 28% 65%)",
    surfaceBox: { left: 18, top: 18, width: 64, height: 42 },
    slotBounds: { cx: 50, cy: 43, rx: 23, ry: 14, baseSize: 27 }
  },
  7: {
    id: 7,
    kind: "salad-glass",
    isGlass: true,
    backImg: "../../assets/img/games/chef-challenge/vessels/level-7-back.webp",
    frontImg: "../../assets/img/games/chef-challenge/vessels/level-7-front.webp",
    cookedImg: "../../assets/img/games/chef-challenge/dishes-in-vessel/level-7-cooked.webp",
    rimPlaneY: 0.389,
    interiorClip: "ellipse(41% 29% at 50% 45%)",
    surfaceBox: { left: 14, top: 24, width: 72, height: 38 },
    slotBounds: { cx: 50, cy: 48.5, rx: 27, ry: 12, baseSize: 27 }
  },
  8: {
    id: 8,
    kind: "roast-braise",
    isGlass: false,
    backImg: "../../assets/img/games/chef-challenge/vessels/level-8-back.webp",
    frontImg: "../../assets/img/games/chef-challenge/vessels/level-8-front.webp",
    cookedImg: "../../assets/img/games/chef-challenge/dishes-in-vessel/level-8-cooked.webp",
    rimPlaneY: 0.62,
    interiorClip: "ellipse(34.5% 25% at 51% 63%)",
    surfaceBox: { left: 18.5, top: 43, width: 65, height: 34 },
    surfaceTheme: {
      top: "rgba(232, 134, 86, 0.88)",
      mid: "rgba(198, 86, 48, 0.92)",
      edge: "rgba(142, 46, 22, 0.95)",
      highlight: "rgba(255, 224, 198, 0.46)",
      bubbleColor: "rgba(255, 212, 184, 0.85)"
    },
    slotBounds: { cx: 51, cy: 57, rx: 24, ry: 11, baseSize: 23 }
  },
  9: {
    id: 9,
    kind: "pie-mould",
    isGlass: false,
    backImg: "../../assets/img/games/chef-challenge/vessels/level-9-back.webp",
    frontImg: "../../assets/img/games/chef-challenge/vessels/level-9-front.webp",
    cookedImg: "../../assets/img/games/chef-challenge/dishes-in-vessel/level-9-cooked.webp",
    rimPlaneY: 0.616,
    interiorClip: "ellipse(38.5% 21% at 50% 58%)",
    surfaceBox: { left: 14.5, top: 41.5, width: 71, height: 31.5 },
    surfaceTheme: {
      top: "rgba(252, 226, 152, 0.92)",
      mid: "rgba(232, 186, 94, 0.95)",
      edge: "rgba(184, 126, 42, 0.96)",
      highlight: "rgba(255, 248, 214, 0.48)"
    },
    slotBounds: { cx: 50, cy: 54.5, rx: 26, ry: 11.5, baseSize: 24 }
  },
  10: {
    id: 10,
    kind: "soup-simmer",
    isGlass: false,
    backImg: "../../assets/img/games/chef-challenge/vessels/level-10-back.webp",
    frontImg: "../../assets/img/games/chef-challenge/vessels/level-10-front.webp",
    cookedImg: "../../assets/img/games/chef-challenge/dishes-in-vessel/level-10-cooked.webp",
    rimPlaneY: 0.43,
    interiorClip: "ellipse(33% 28% at 50% 44%)",
    surfaceBox: { left: 18.5, top: 23.5, width: 63, height: 38 },
    surfaceTheme: {
      top: "rgba(202, 42, 60, 0.93)",
      mid: "rgba(154, 18, 36, 0.96)",
      edge: "rgba(92, 6, 18, 0.98)",
      highlight: "rgba(255, 198, 206, 0.44)",
      bubbleColor: "rgba(255, 174, 182, 0.84)"
    },
    slotBounds: { cx: 50, cy: 40, rx: 24, ry: 12, baseSize: 23 }
  }
};

export function getVesselConfig(levelId = 1) {
  return VESSEL_CONFIGS[levelId] || VESSEL_CONFIGS[1];
}

export function getVesselLayers(levelId = 1) {
  const cfg = getVesselConfig(levelId);
  return {
    config: cfg,
    interiorClass: `is-photo-cavity is-${cfg.kind}`,
    backHtml: `<img class="vessel-photo" src="${cfg.backImg}" alt="" decoding="async" draggable="false">`,
    frontHtml: `<img class="vessel-photo" src="${cfg.frontImg}" alt="" decoding="async" draggable="false">`
  };
}

export const STAR_LIT_SVG = `<svg class="star-svg is-lit" viewBox="0 0 24 24" aria-hidden="true">
  <defs>
    <linearGradient id="sgLit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff4b8"/>
      <stop offset="52%" stop-color="#f2c44d"/>
      <stop offset="100%" stop-color="#b98620"/>
    </linearGradient>
  </defs>
  <path d="M12 2.2l2.9 6 6.6.9-4.8 4.6 1.2 6.6L12 17.1l-5.9 3.2 1.2-6.6-4.8-4.6 6.6-.9z" fill="url(#sgLit)" stroke="#3d1d09" stroke-width="1.35" stroke-linejoin="round"/>
</svg>`;

export const STAR_DIM_SVG = `<svg class="star-svg" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 2.2l2.9 6 6.6.9-4.8 4.6 1.2 6.6L12 17.1l-5.9 3.2 1.2-6.6-4.8-4.6 6.6-.9z" fill="rgba(168,144,116,0.34)" stroke="#8b6b49" stroke-width="1.35" stroke-linejoin="round"/>
</svg>`;
