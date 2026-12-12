// Единая «живая» система наполнения и физических эффектов посуды для ВСЕХ 10 уровней Chef's Challenge:
// - Сохранена 100% утверждённая параболическая траектория полёта (flyCutoutToBowl), темп и плавное ныряние за передний бортик.
// - Кураторские многослойные раскладки (VESSEL_RECIPES) для всех 10 блюд, полупогружение в горячий бульон/соус (.liquid-submerge-veil)
//   и реалистичные реакции приготовления (томление супов, шкворчание казана/жаровни, соус/сыр на пицце, запекание пирога, перемешивание салатов).

import { getCutout, getBowlCutout, getIngredientBehavior } from "./cutout-cache.js";
import { getVesselConfig } from "./vessels.js";

// Индивидуальные тематические профили финального приготовления для всех 10 блюд
export const COOKING_PROFILES = {
  1: {
    id: 1,
    style: "salad-greek-toss",
    category: "salad",
    ribbon: "Перемешиваем...",
    status: "Заправляем оливковым маслом, орегано и аккуратно перемешиваем салат...",
    durationMs: 3050,
    morphStartMs: 1120,
    morphDurationMs: 920
  },
  2: {
    id: 2,
    style: "soup-pumpkin-cream",
    category: "boil",
    ribbon: "Варим суп...",
    status: "Тыква томится в нежном бульоне, пускает пар и превращается в крем-суп...",
    durationMs: 3150,
    morphStartMs: 1220,
    morphDurationMs: 960
  },
  3: {
    id: 3,
    style: "kazan-plov-steam",
    category: "kazan",
    ribbon: "Томим плов...",
    status: "Зирвак шкворчит в казане, специи раскрываются под ароматным паром...",
    durationMs: 3150,
    morphStartMs: 1220,
    morphDurationMs: 960
  },
  4: {
    id: 4,
    style: "oven-pizza-bake",
    category: "bake",
    ribbon: "Выпекаем...",
    status: "Жар печи подрумянивает тесто, сыр плавится на камне до золотой корочки...",
    durationMs: 3150,
    morphStartMs: 1200,
    morphDurationMs: 980
  },
  5: {
    id: 5,
    style: "braise-roast-stew",
    category: "braise",
    ribbon: "Томим жаркое...",
    status: "Густая подлива булькает в жаровне, мясо и картофель томятся под паром...",
    durationMs: 3150,
    morphStartMs: 1200,
    morphDurationMs: 940
  },
  6: {
    id: 6,
    style: "salad-olivier-fold",
    category: "salad",
    ribbon: "Заправляем...",
    status: "Нежно заправляем и перемешиваем Оливье до классической текстуры...",
    durationMs: 3050,
    morphStartMs: 1140,
    morphDurationMs: 920
  },
  7: {
    id: 7,
    style: "salad-crab-fluff",
    category: "salad",
    ribbon: "Смешиваем...",
    status: "Воздушно перемешиваем нежный крабовый салат со свежей зеленью...",
    durationMs: 3050,
    morphStartMs: 1140,
    morphDurationMs: 920
  },
  8: {
    id: 8,
    style: "braise-cabbage-simmer",
    category: "braise",
    ribbon: "Тушим...",
    status: "Голубцы медленно булькают в томатно-сметанном соусе под лёгким паром...",
    durationMs: 3150,
    morphStartMs: 1220,
    morphDurationMs: 960
  },
  9: {
    id: 9,
    style: "oven-pie-bake",
    category: "bake",
    ribbon: "Выпекаем...",
    status: "Тесто поднимается в духовке, яблоки карамелизуются до румяной корочки...",
    durationMs: 3150,
    morphStartMs: 1200,
    morphDurationMs: 980
  },
  10: {
    id: 10,
    style: "soup-borscht-boil",
    category: "boil",
    ribbon: "Варим борщ...",
    status: "Рубиновый борщ насыщенно кипит, настаивается и окутывается паром...",
    durationMs: 3200,
    morphStartMs: 1260,
    morphDurationMs: 980
  }
};

export function getCookingProfile(levelId = 1) {
  return COOKING_PROFILES[levelId] || COOKING_PROFILES[1];
}

// Опорные координаты посадки внутри чаши Уровня 1 (центр траектории сохранён!)
const SALAD_SLOTS = [
  { x: 46, y: 47, z: 2, rot: -8, sizePct: 36 },
  { x: 61, y: 44, z: 1, rot: 10, sizePct: 35 },
  { x: 34, y: 45, z: 1, rot: -12, sizePct: 35 },
  { x: 56, y: 56, z: 3, rot: 9, sizePct: 34 },
  { x: 39, y: 55, z: 3, rot: -6, sizePct: 34 },
  { x: 64, y: 52, z: 2, rot: 8, sizePct: 28 },
  { x: 49, y: 38, z: 1, rot: -5, sizePct: 32 },
  { x: 53, y: 50, z: 2, rot: 7, sizePct: 32 }
];

export function getSaladSlot(index) {
  return SALAD_SLOTS[index % SALAD_SLOTS.length];
}

// Гармоничная многослойная композиция для каждого из 10 блюд:
// 1 основной элемент (.bowl-food) на каждый твёрдый продукт + распределённые спутники (.bowl-food-accent)
const VESSEL_RECIPES = {
  1: {
    tomatoes: {
      primary: { x: 38, y: 54, z: 3, rot: -10, sizePct: 31 },
      accents: [{ x: 62, y: 49, z: 2, rot: 20, sizePct: 24, flipX: true }]
    },
    cucumber: {
      primary: { x: 61, y: 55, z: 2, rot: 12, sizePct: 31 },
      accents: [{ x: 34, y: 46, z: 1, rot: -18, sizePct: 24 }]
    },
    greenPepper: {
      primary: { x: 33, y: 51, z: 1, rot: -14, sizePct: 29 },
      accents: [{ x: 56, y: 42, z: 1, rot: 18, sizePct: 22, flipX: true }]
    },
    redOnion: {
      primary: { x: 57, y: 59, z: 3, rot: 10, sizePct: 25 },
      accents: [{ x: 42, y: 42, z: 2, rot: -20, sizePct: 19, flipX: true }]
    },
    feta: {
      primary: { x: 49, y: 47, z: 4, rot: -5, sizePct: 25 },
      accents: [{ cutoutKey: "feta-cubes", sourceKey: "feta", x: 43, y: 58, z: 4, rot: 12, sizePct: 19 }]
    },
    kalamata: {
      primary: { cutoutKey: "kalamata", x: 56, y: 47, z: 4, rot: 6, sizePct: 19 },
      accents: [
        { cutoutKey: "kalamata", x: 36, y: 50, z: 4, rot: -18, sizePct: 16 },
        { cutoutKey: "kalamata", x: 49, y: 60, z: 4, rot: 24, sizePct: 15, flipX: true }
      ]
    }
  },
  2: {
    pumpkin: {
      primary: { x: 43, y: 40, z: 2, rot: -8, sizePct: 25 },
      accents: [{ x: 63, y: 37, z: 1, rot: 16, sizePct: 20, flipX: true }]
    },
    carrot: {
      primary: { x: 34, y: 37, z: 1, rot: -16, sizePct: 23 },
      accents: [{ x: 58, y: 44, z: 2, rot: 22, sizePct: 18, flipX: true }]
    },
    onion: {
      primary: { x: 64, y: 43, z: 3, rot: 10, sizePct: 22 },
      accents: [{ x: 38, y: 45, z: 2, rot: -14, sizePct: 17 }]
    },
    garlic: { primary: { x: 51, y: 45, z: 3, rot: 8, sizePct: 19 } },
    butter: { primary: { x: 50, y: 34, z: 1, rot: -6, sizePct: 19 } }
  },
  3: {
    pork: {
      primary: { x: 41, y: 53, z: 2, rot: -8, sizePct: 25 },
      accents: [{ x: 64, y: 48, z: 2, rot: 18, sizePct: 21, flipX: true }]
    },
    rice: {
      primary: { x: 52, y: 44, z: 1, rot: 4, sizePct: 26 },
      accents: [{ x: 35, y: 47, z: 1, rot: -12, sizePct: 22 }]
    },
    carrot: {
      primary: { x: 33, y: 57, z: 3, rot: -15, sizePct: 23 },
      accents: [{ x: 61, y: 58, z: 3, rot: 20, sizePct: 19, flipX: true }]
    },
    onion: { primary: { x: 66, y: 52, z: 2, rot: 10, sizePct: 21 } },
    garlicHead: { primary: { x: 49, y: 55, z: 4, rot: -4, sizePct: 22 } },
    barberry: {
      primary: { cutoutKey: "barberry", x: 58, y: 43, z: 3, rot: 8, sizePct: 18 },
      accents: [{ cutoutKey: "barberry", x: 40, y: 43, z: 3, rot: -14, sizePct: 15, flipX: true }]
    }
  },
  4: {
    mozzarella: {
      primary: { x: 36, y: 52, z: 2, rot: -10, sizePct: 23 },
      accents: [{ x: 63, y: 47, z: 2, rot: 16, sizePct: 19, flipX: true }]
    },
    goudaGrated: {
      primary: { x: 58, y: 58, z: 2, rot: 12, sizePct: 23 },
      accents: [{ x: 41, y: 42, z: 1, rot: -18, sizePct: 19 }]
    },
    champignons: {
      primary: { x: 35, y: 44, z: 3, rot: -12, sizePct: 22 },
      accents: [{ x: 66, y: 56, z: 3, rot: 22, sizePct: 19, flipX: true }]
    },
    tomato: {
      primary: { x: 57, y: 44, z: 3, rot: 9, sizePct: 22 },
      accents: [{ x: 42, y: 60, z: 3, rot: -16, sizePct: 18, flipX: true }]
    },
    basil: {
      primary: { x: 50, y: 51, z: 4, rot: -6, sizePct: 20 },
      accents: [{ x: 61, y: 51, z: 4, rot: 28, sizePct: 15, flipX: true }]
    }
  },
  5: {
    pork: {
      primary: { x: 40, y: 47, z: 2, rot: -8, sizePct: 24 },
      accents: [{ x: 62, y: 42, z: 2, rot: 16, sizePct: 19, flipX: true }]
    },
    potato: {
      primary: { x: 61, y: 49, z: 3, rot: 11, sizePct: 23 },
      accents: [{ x: 35, y: 41, z: 1, rot: -14, sizePct: 19 }]
    },
    carrot: { primary: { x: 34, y: 49, z: 2, rot: -16, sizePct: 22 } },
    onion: { primary: { x: 53, y: 39, z: 1, rot: 8, sizePct: 21 } },
    garlic: { primary: { x: 48, y: 50, z: 3, rot: -6, sizePct: 19 } },
    bayLeaf: { primary: { x: 57, y: 45, z: 4, rot: 14, sizePct: 18 } }
  },
  6: {
    potato: {
      primary: { x: 36, y: 41, z: 1, rot: -10, sizePct: 28 },
      accents: [{ x: 63, y: 44, z: 2, rot: 16, sizePct: 22, flipX: true }]
    },
    carrot: { primary: { x: 61, y: 36, z: 1, rot: 14, sizePct: 26 } },
    eggs: {
      primary: { x: 47, y: 49, z: 3, rot: -6, sizePct: 26 },
      accents: [{ x: 35, y: 50, z: 2, rot: 18, sizePct: 21, flipX: true }]
    },
    boiledSausage: {
      primary: { x: 56, y: 47, z: 3, rot: 10, sizePct: 26 },
      accents: [{ x: 44, y: 35, z: 1, rot: -16, sizePct: 22 }]
    },
    pickledCucumbers: {
      primary: { x: 38, y: 33, z: 2, rot: -12, sizePct: 26 },
      accents: [{ x: 63, y: 51, z: 3, rot: 20, sizePct: 20, flipX: true }]
    },
    greenPeas: {
      primary: { cutoutKey: "greenPeas", x: 50, y: 40, z: 4, rot: 6, sizePct: 22 },
      accents: [{ cutoutKey: "greenPeas", x: 41, y: 52, z: 4, rot: -15, sizePct: 17, flipX: true }]
    }
  },
  7: {
    crabSticks: {
      primary: { x: 37, y: 49, z: 3, rot: -11, sizePct: 28 },
      accents: [{ x: 64, y: 47, z: 2, rot: 18, sizePct: 23, flipX: true }]
    },
    boiledRice: {
      primary: { cutoutKey: "boiledRice", x: 51, y: 42, z: 1, rot: 4, sizePct: 28 },
      accents: [{ cutoutKey: "boiledRice", x: 34, y: 45, z: 1, rot: -12, sizePct: 22 }]
    },
    cannedCorn: {
      primary: { cutoutKey: "cannedCorn", x: 59, y: 51, z: 4, rot: 9, sizePct: 23 },
      accents: [{ cutoutKey: "cannedCorn", x: 41, y: 54, z: 4, rot: -16, sizePct: 19, flipX: true }]
    },
    eggs: { primary: { x: 48, y: 51, z: 3, rot: -6, sizePct: 25 } },
    freshCucumber: {
      primary: { x: 65, y: 42, z: 2, rot: 14, sizePct: 26 },
      accents: [{ x: 32, y: 52, z: 2, rot: -18, sizePct: 21 }]
    }
  },
  8: {
    whiteCabbage: {
      primary: { x: 37, y: 57, z: 2, rot: -9, sizePct: 24 },
      accents: [{ x: 64, y: 54, z: 2, rot: 14, sizePct: 21, flipX: true }]
    },
    porkMince: { primary: { x: 52, y: 54, z: 3, rot: 6, sizePct: 23 } },
    rice: { primary: { x: 44, y: 51, z: 1, rot: -10, sizePct: 22 } },
    onion: { primary: { x: 60, y: 61, z: 3, rot: 12, sizePct: 21 } },
    carrot: { primary: { x: 33, y: 61, z: 2, rot: -14, sizePct: 21 } },
    garlic: { primary: { x: 49, y: 62, z: 4, rot: 8, sizePct: 19 } },
    bayLeaf: { primary: { x: 57, y: 50, z: 4, rot: -12, sizePct: 18 } }
  },
  9: {
    apple: {
      primary: { x: 38, y: 55, z: 3, rot: -10, sizePct: 26 },
      accents: [
        { x: 62, y: 53, z: 3, rot: 18, sizePct: 23, flipX: true },
        { x: 50, y: 47, z: 2, rot: 8, sizePct: 21 }
      ]
    },
    eggs: { primary: { x: 59, y: 59, z: 2, rot: 10, sizePct: 22 } },
    butter: { primary: { x: 41, y: 60, z: 2, rot: -8, sizePct: 21 } },
    lemon: { primary: { x: 51, y: 58, z: 4, rot: 12, sizePct: 21 } }
  },
  10: {
    porkRibs: {
      primary: { x: 39, y: 41, z: 2, rot: -8, sizePct: 24 },
      accents: [{ x: 61, y: 38, z: 2, rot: 14, sizePct: 20, flipX: true }]
    },
    beetroot: {
      primary: { x: 55, y: 45, z: 3, rot: 10, sizePct: 23 },
      accents: [{ x: 35, y: 34, z: 1, rot: -16, sizePct: 19 }]
    },
    whiteCabbage: { primary: { x: 65, y: 42, z: 2, rot: 12, sizePct: 22 } },
    potato: {
      primary: { x: 43, y: 47, z: 3, rot: -10, sizePct: 22 },
      accents: [{ x: 58, y: 34, z: 1, rot: 18, sizePct: 18, flipX: true }]
    },
    carrot: { primary: { x: 32, y: 43, z: 2, rot: -16, sizePct: 21 } },
    onion: { primary: { x: 50, y: 35, z: 1, rot: 7, sizePct: 20 } },
    garlic: { primary: { x: 49, y: 44, z: 4, rot: -6, sizePct: 18 } },
    whiteBeans: { primary: { x: 60, y: 47, z: 3, rot: 14, sizePct: 19 } },
    bayLeaf: { primary: { x: 38, y: 47, z: 4, rot: -12, sizePct: 17 } }
  }
};

// Резервные органические смещения внутри slotBounds для неучтённых/отвлекающих продуктов
const ORGANIC_OFFSETS = [
  [-0.22, 0.08, 2, -9, 1.0],
  [0.28, -0.06, 2, 11, 0.96],
  [-0.42, -0.1, 1, -13, 0.92],
  [0.14, 0.24, 3, 8, 0.95],
  [-0.26, -0.32, 1, -6, 0.88],
  [0.44, 0.14, 3, 12, 0.9],
  [0.02, -0.36, 1, -7, 0.86],
  [-0.46, 0.18, 2, 10, 0.88],
  [0.26, -0.3, 2, -11, 0.86],
  [-0.08, 0.32, 4, 6, 0.92],
  [0.42, -0.14, 2, 14, 0.84],
  [-0.28, 0.34, 4, -8, 0.85],
  [0.08, 0.02, 4, 5, 0.9]
];

export function getOrganicVesselSlot(vesselConfig, index) {
  const b = vesselConfig?.slotBounds || { cx: 50, cy: 48, rx: 22, ry: 11, baseSize: 24 };
  const [ox, oy, z, rot, sizeMul] = ORGANIC_OFFSETS[index % ORGANIC_OFFSETS.length];
  const pass = Math.floor(index / ORGANIC_OFFSETS.length);
  const spreadScale = pass > 0 ? 0.72 : 1;
  return {
    x: b.cx + ox * b.rx * 1.65 * spreadScale,
    y: b.cy + oy * b.ry * 1.45 * spreadScale,
    z,
    rot: rot + (pass % 2 === 0 ? 0 : 7),
    sizePct: Math.round(b.baseSize * sizeMul * 10) / 10
  };
}

function getTargetPrimarySpec(levelId, id, vesselConfig, fallbackIndex) {
  const recipe = VESSEL_RECIPES[levelId]?.[id];
  if (recipe?.primary) return recipe.primary;
  if (levelId === 1) return getSaladSlot(fallbackIndex);
  return getOrganicVesselSlot(vesselConfig, fallbackIndex);
}

function createBowlPieceEl(spec, dataUrl, altText, className) {
  const el = document.createElement("span");
  el.className = className;
  el.style.left = `${spec.x}%`;
  el.style.top = `${spec.y}%`;
  el.style.width = `${spec.sizePct}%`;
  el.style.height = `${spec.sizePct}%`;
  el.style.zIndex = String(spec.z);
  el.style.setProperty("--rot", `${spec.rot}deg`);
  el.style.setProperty("--flip", spec.flipX ? "-1" : "1");

  const img = document.createElement("img");
  img.src = dataUrl;
  img.alt = altText;
  el.appendChild(img);
  return el;
}

function ensureInteriorLayers(vesselInteriorEl, vesselConfig, kind) {
  let depthEl = vesselInteriorEl.querySelector(".bowl-inner-depth");
  if (!depthEl) {
    depthEl = document.createElement("span");
    depthEl.className = "bowl-inner-depth";
    vesselInteriorEl.appendChild(depthEl);
  }

  let surfaceEl = vesselInteriorEl.querySelector(".vessel-surface");
  if (!surfaceEl) {
    surfaceEl = document.createElement("div");
    surfaceEl.className = `vessel-surface kind-${kind}`;
    vesselInteriorEl.appendChild(surfaceEl);
  } else {
    surfaceEl.className = `vessel-surface kind-${kind}`;
  }

  if (vesselConfig?.surfaceBox) {
    surfaceEl.style.left = `${vesselConfig.surfaceBox.left}%`;
    surfaceEl.style.top = `${vesselConfig.surfaceBox.top}%`;
    surfaceEl.style.width = `${vesselConfig.surfaceBox.width}%`;
    surfaceEl.style.height = `${vesselConfig.surfaceBox.height}%`;
  }

  const th = vesselConfig?.surfaceTheme;
  if (th) {
    surfaceEl.style.setProperty("--surf-top", th.top);
    surfaceEl.style.setProperty("--surf-mid", th.mid);
    surfaceEl.style.setProperty("--surf-edge", th.edge);
    surfaceEl.style.setProperty("--surf-hi", th.highlight || "rgba(255,255,255,0.4)");
    surfaceEl.style.setProperty("--bubble-col", th.bubbleColor || "rgba(255,235,190,0.85)");
  }

  if (kind === "soup-simmer" || kind === "roast-braise" || kind === "kazan-sizzle") {
    if (!surfaceEl.querySelector(".simmer-layer")) {
      const bubbles = [
        [24, 42, 7.5, 0.0],
        [42, 32, 5.5, 0.45],
        [64, 46, 8.5, 0.85],
        [34, 62, 6.5, 1.25],
        [56, 61, 6, 1.7],
        [74, 38, 7, 0.95],
        [49, 49, 8, 2.05]
      ];
      surfaceEl.innerHTML = `
        <span class="liquid-body"></span>
        <span class="liquid-sheen"></span>
        <span class="simmer-layer">
          ${bubbles
            .map(([bx, by, bs, del]) => `<i class="simmer-bubble" style="left:${bx}%;top:${by}%;width:${bs}px;height:${bs}px;animation-delay:${del}s"></i>`)
            .join("")}
        </span>
      `;
    }
  } else if (kind === "pizza-stone") {
    if (!surfaceEl.querySelector(".pizza-sauce-spread")) {
      surfaceEl.innerHTML = `
        <span class="pizza-sauce-spread"></span>
        <span class="pizza-cheese-melt"></span>
        <span class="pizza-baked-finish"></span>
      `;
    }
  } else if (kind === "pie-mould") {
    if (!surfaceEl.querySelector(".pie-batter-bed")) {
      surfaceEl.innerHTML = `
        <span class="pie-batter-bed"></span>
        <span class="pie-baked-glaze"></span>
      `;
    }
  } else {
    surfaceEl.innerHTML = "";
  }

  // Лёгкая полупрозрачная вуаль погружения нижних кусочков в горячий бульон/подливу (z-index: 3 поверх нижнего края)
  const needsSubmerge = kind === "soup-simmer" || kind === "roast-braise" || kind === "kazan-sizzle";
  let submergeEl = vesselInteriorEl.querySelector(".liquid-submerge-veil");
  if (needsSubmerge) {
    if (!submergeEl) {
      submergeEl = document.createElement("span");
      submergeEl.className = "liquid-submerge-veil";
      vesselInteriorEl.appendChild(submergeEl);
    }
    if (vesselConfig?.surfaceBox) {
      submergeEl.style.left = `${vesselConfig.surfaceBox.left}%`;
      submergeEl.style.top = `${vesselConfig.surfaceBox.top}%`;
      submergeEl.style.width = `${vesselConfig.surfaceBox.width}%`;
      submergeEl.style.height = `${vesselConfig.surfaceBox.height}%`;
    }
    if (th) {
      submergeEl.style.setProperty("--veil-col", th.mid);
    }
  } else if (submergeEl) {
    submergeEl.remove();
  }

  let cookedEl = vesselInteriorEl.querySelector(".vessel-cooked-dish");
  if (vesselConfig?.cookedImg) {
    if (!cookedEl) {
      cookedEl = document.createElement("div");
      cookedEl.className = "vessel-cooked-dish";
      cookedEl.innerHTML = `<img class="cooked-dish-img" src="${vesselConfig.cookedImg}" alt="" decoding="async" draggable="false"><span class="cooked-dish-sheen"></span>`;
      vesselInteriorEl.appendChild(cookedEl);
    } else {
      const imgEl = cookedEl.querySelector(".cooked-dish-img");
      if (imgEl && imgEl.getAttribute("src") !== vesselConfig.cookedImg) {
        imgEl.setAttribute("src", vesselConfig.cookedImg);
      }
    }
    // Тихая предзагрузка фото готового блюда до нажатия «Готово»
    const preload = new Image();
    preload.decoding = "async";
    preload.src = vesselConfig.cookedImg;
  } else if (cookedEl) {
    cookedEl.remove();
    cookedEl = null;
  }

  let oilSheenEl = vesselInteriorEl.querySelector(".bowl-oil-sheen");
  if (!oilSheenEl) {
    oilSheenEl = document.createElement("span");
    oilSheenEl.className = "bowl-oil-sheen";
    const glints = [
      [39, 44, 1.15],
      [48, 41, 0.9],
      [57, 45, 1.05],
      [44, 51, 1.25],
      [53, 50, 0.85],
      [60, 54, 1.1],
      [38, 55, 0.95],
      [50, 58, 1.0]
    ];
    oilSheenEl.innerHTML = glints
      .map(([lx, ty, sc]) => `<i class="oil-glint" style="left:${lx}%;top:${ty}%;transform:translate(-50%,-50%) scale(${sc})"></i>`)
      .join("");
    vesselInteriorEl.appendChild(oilSheenEl);
  }

  let herbLayerEl = vesselInteriorEl.querySelector(".bowl-herb-layer");
  if (!herbLayerEl) {
    herbLayerEl = document.createElement("span");
    herbLayerEl.className = "bowl-herb-layer";
    const herbColors = ["#496822", "#617f32", "#756a38", "#3e591c"];
    herbLayerEl.innerHTML = Array.from({ length: 28 }, (_, idx) => {
      const lx = 31 + ((idx * 17) % 39);
      const ty = 37 + ((idx * 13) % 27);
      const r = (idx * 53) % 180;
      const w = 2.4 + (idx % 3) * 0.85;
      const tone = herbColors[idx % herbColors.length];
      return `<i style="left:${lx}%;top:${ty}%;transform:rotate(${r}deg);width:${w}px;height:${(w * 0.62).toFixed(1)}px;background:${tone}"></i>`;
    }).join("");
    vesselInteriorEl.appendChild(herbLayerEl);
  }

  return { depthEl, surfaceEl, submergeEl, cookedEl, oilSheenEl, herbLayerEl };
}

function ensureAmbientSteam(vesselFxEl, kind, count, cookIntensity) {
  if (!vesselFxEl) return;
  const shouldSteam = kind === "soup-simmer" || kind === "kazan-sizzle" || kind === "roast-braise";
  let steamWrap = vesselFxEl.querySelector(".ambient-steam-layer");
  if (!shouldSteam) {
    if (steamWrap) steamWrap.remove();
    return;
  }
  if (!steamWrap) {
    steamWrap = document.createElement("div");
    steamWrap.className = "ambient-steam-layer";
    const wisps = [
      [38, 30, 0.0],
      [48, 26, 1.05],
      [59, 31, 2.1],
      [44, 24, 2.95]
    ];
    steamWrap.innerHTML = wisps
      .map(([sx, sy, del]) => `<span class="steam-wisp" style="left:${sx}%;top:${sy}%;animation-delay:${del}s"></span>`)
      .join("");
    vesselFxEl.appendChild(steamWrap);
  }
  const active = count > 0;
  steamWrap.classList.toggle("is-active", active);
  steamWrap.style.setProperty("--steam-opacity", String(clampNum(0.28 + cookIntensity * 0.55, 0.25, 0.85)));
}

function clampNum(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

let vesselRenderSeq = 0;

export function resetLivingVessel({
  vesselBtn,
  vesselBackEl,
  vesselInteriorEl,
  vesselContentsEl,
  vesselFxEl
} = {}) {
  vesselRenderSeq += 1;
  document.querySelectorAll(".fly-cutout").forEach((n) => n.remove());

  if (vesselContentsEl) {
    vesselContentsEl.innerHTML = "";
    vesselContentsEl.classList.remove("is-tossing", "is-morphing-raw", "is-morphed-out");
  }

  if (vesselFxEl) {
    vesselFxEl.querySelectorAll(".fx-cook-node, .fx-pour-stream, .fx-herb-fall, .fx-bowl-air, .fx-liquid-ripple, .fx-sizzle-ring, .fx-bowl-warm-glow").forEach((n) => n.remove());
    const steam = vesselFxEl.querySelector(".ambient-steam-layer");
    if (steam) steam.classList.remove("is-active");
  }

  if (vesselInteriorEl) {
    [...vesselInteriorEl.classList].forEach((cls) => {
      if (cls.startsWith("cook-")) vesselInteriorEl.classList.remove(cls);
    });
    vesselInteriorEl.classList.remove("is-cooking-active");

    const cookedEl = vesselInteriorEl.querySelector(".vessel-cooked-dish");
    if (cookedEl) cookedEl.classList.remove("is-visible", "is-revealing");

    const surfaceEl = vesselInteriorEl.querySelector(".vessel-surface");
    if (surfaceEl) {
      surfaceEl.classList.remove("is-filled", "is-simmering", "is-completed", "is-baked", "has-sauce", "has-cheese", "has-batter");
      surfaceEl.style.setProperty("--cook-intensity", "0.00");
    }

    const depthEl = vesselInteriorEl.querySelector(".bowl-inner-depth");
    if (depthEl) depthEl.classList.remove("is-active");

    const submergeEl = vesselInteriorEl.querySelector(".liquid-submerge-veil");
    if (submergeEl) submergeEl.classList.remove("is-active");

    const oilSheenEl = vesselInteriorEl.querySelector(".bowl-oil-sheen");
    if (oilSheenEl) oilSheenEl.classList.remove("is-active");

    const herbLayerEl = vesselInteriorEl.querySelector(".bowl-herb-layer");
    if (herbLayerEl) herbLayerEl.classList.remove("is-active");
  }

  if (vesselBackEl) {
    vesselBackEl.classList.remove("is-dressed");
  }

  if (vesselBtn) {
    [...vesselBtn.classList].forEach((cls) => {
      if (cls.startsWith("cook-")) vesselBtn.classList.remove(cls);
    });
    vesselBtn.classList.remove(
      "is-cooking",
      "is-cooking-active",
      "is-finished-glow",
      "is-tossing-bowl",
      "is-receiving",
      "is-receiving-bowl",
      "is-drop-target"
    );
  }
}

export async function renderLivingVesselContents({
  levelId = 1,
  vesselConfig = getVesselConfig(levelId),
  vesselBackEl,
  vesselInteriorEl,
  vesselContentsEl,
  vesselFxEl = null,
  selectedIds = [],
  tiles = [],
  itemImgPathFn,
  newlyLandedId = null,
  isCompleted = false,
  isCooking = false
}) {
  if (!vesselContentsEl || !vesselInteriorEl) return;

  const seq = ++vesselRenderSeq;
  const kind = vesselConfig.kind || "salad-glass";
  const { depthEl, surfaceEl, submergeEl, cookedEl, oilSheenEl, herbLayerEl } = ensureInteriorLayers(vesselInteriorEl, vesselConfig, kind);

  const count = selectedIds.length;
  const cookIntensity = clampNum(count / 8, 0, 1);
  surfaceEl.style.setProperty("--cook-intensity", cookIntensity.toFixed(2));
  surfaceEl.classList.toggle("is-simmering", count > 0 && (kind === "soup-simmer" || kind === "roast-braise" || kind === "kazan-sizzle"));
  surfaceEl.classList.toggle("is-filled", count > 0);
  surfaceEl.classList.toggle("is-completed", !!isCompleted);

  if (depthEl) {
    depthEl.classList.toggle("is-active", count > 0 && !isCompleted);
  }

  if (cookedEl && !isCooking) {
    cookedEl.classList.remove("is-revealing");
    cookedEl.classList.toggle("is-visible", !!isCompleted);
  }
  if (!isCooking) {
    vesselContentsEl.classList.remove("is-morphing-raw", "is-tossing");
    vesselContentsEl.classList.toggle("is-morphed-out", !!isCompleted);
  }

  if (submergeEl) {
    submergeEl.classList.toggle("is-active", count > 0);
  }

  if (kind === "pizza-stone") {
    const hasSauce = selectedIds.includes("tomatoSauce");
    const hasCheese = selectedIds.includes("mozzarella") || selectedIds.includes("goudaGrated") || selectedIds.includes("parmesan") || selectedIds.includes("cheddar");
    surfaceEl.classList.toggle("has-sauce", hasSauce);
    surfaceEl.classList.toggle("has-cheese", hasCheese);
    surfaceEl.classList.toggle("is-baked", !!isCompleted);
  }

  if (kind === "pie-mould") {
    const hasBatter = selectedIds.some((id) => ["wheatFlour", "eggs", "sugar", "butter", "bakingPowder"].includes(id));
    surfaceEl.classList.toggle("has-batter", count > 0 && (hasBatter || count >= 2));
    surfaceEl.classList.toggle("is-baked", !!isCompleted);
  }

  const hasDressing = selectedIds.some((id) => {
    const beh = getIngredientBehavior(id);
    return beh === "oil-drizzle" || beh === "vinegar-drizzle" || id === "mayonnaise";
  });
  const hasOregano = selectedIds.includes("oregano");

  oilSheenEl.classList.toggle("is-active", hasDressing && vesselConfig.isGlass);
  herbLayerEl.classList.toggle("is-active", hasOregano && vesselConfig.isGlass);
  if (vesselBackEl) {
    vesselBackEl.classList.toggle("is-dressed", hasDressing);
  }

  ensureAmbientSteam(vesselFxEl, kind, count, cookIntensity);

  if (count === 0 && !isCompleted) {
    vesselContentsEl.innerHTML = "";
    return;
  }

  const solidIds = selectedIds.filter((id) => getIngredientBehavior(id) === "solid");
  const levelRecipes = VESSEL_RECIPES[levelId] || {};

  const resolved = await Promise.all(
    solidIds.map(async (id, idx) => {
      const tile = tiles.find((t) => t.id === id);
      if (!tile) return null;

      const recipe = levelRecipes[id];
      const primarySpec = recipe?.primary || getTargetPrimarySpec(levelId, id, vesselConfig, idx);
      const primaryKey = primarySpec.cutoutKey || tile.imgKey;
      const primarySrc = itemImgPathFn(tile.imgKey);
      const primaryCut = await getBowlCutout(primaryKey, primarySrc);

      const accentSpecs = recipe?.accents || [];
      const accents = await Promise.all(
        accentSpecs.map(async (acc) => {
          const aKey = acc.cutoutKey || tile.imgKey;
          const aSrc = itemImgPathFn(acc.sourceKey || tile.imgKey);
          const cut = await getBowlCutout(aKey, aSrc);
          return { spec: acc, cut };
        })
      );

      return { id, tile, primarySpec, primaryCut, accents, isNew: id === newlyLandedId };
    })
  );

  if (seq !== vesselRenderSeq) return;

  vesselContentsEl.innerHTML = "";
  for (const item of resolved) {
    if (!item) continue;
    for (const acc of item.accents) {
      const accClass = `bowl-food-accent z-${acc.spec.z}${item.isNew ? " is-landing" : ""}`;
      const accEl = createBowlPieceEl(acc.spec, acc.cut.dataUrl, "", accClass);
      vesselContentsEl.appendChild(accEl);
    }
    const primaryClass = `bowl-food z-${item.primarySpec.z}${item.isNew ? " is-landing" : ""}`;
    const el = createBowlPieceEl(item.primarySpec, item.primaryCut.dataUrl, item.tile.name, primaryClass);
    el.dataset.id = item.id;
    vesselContentsEl.appendChild(el);
  }
}

export function renderLivingSaladContents(opts) {
  return renderLivingVesselContents({ levelId: 1, ...opts });
}

function quadBezier(p0, p1, p2, t) {
  const mt = 1 - t;
  return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function triggerJostleAndWeight(vesselBtn, vesselContentsEl, vesselFxEl, behavior, kind = "salad-glass", isDropOnly = false) {
  if (vesselBtn) {
    vesselBtn.classList.remove("is-receiving-bowl");
    void vesselBtn.offsetWidth;
    vesselBtn.classList.add("is-receiving-bowl");
    clearTimeout(vesselBtn._bowlTimer);
    vesselBtn._bowlTimer = setTimeout(() => vesselBtn.classList.remove("is-receiving-bowl"), 420);
  }

  if (vesselContentsEl) {
    const items = vesselContentsEl.querySelectorAll(".bowl-food");
    items.forEach((node, idx) => {
      if (node.classList.contains("is-landing")) return;
      const dx = (idx % 2 === 0 ? -1 : 1) * (2.5 + (idx % 3));
      const dy = 2 + (idx % 2) * 1.5;
      node.style.setProperty("--jx", `${dx}px`);
      node.style.setProperty("--jy", `${dy}px`);
      node.classList.remove("is-jostled");
      void node.offsetWidth;
      node.classList.add("is-jostled");
      setTimeout(() => node.classList.remove("is-jostled"), 380);
    });
  }

  if (!vesselFxEl) return;

  if (behavior === "oil-drizzle" || behavior === "vinegar-drizzle" || behavior === "broth-pour") {
    const isDark = behavior === "vinegar-drizzle";
    const isBroth = behavior === "broth-pour";
    const pour = document.createElement("div");
    pour.className = `fx-pour-stream${isDark ? " is-balsamic" : isBroth ? " is-broth" : ""}`;
    pour.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="oilStreamGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${isDark ? "rgba(92,27,18,0.25)" : isBroth ? "rgba(255,244,210,0.4)" : "rgba(255,228,112,0.35)"}"/>
          <stop offset="50%" stop-color="${isDark ? "rgba(92,27,18,0.82)" : isBroth ? "rgba(244,210,126,0.86)" : "rgba(232,190,46,0.82)"}"/>
          <stop offset="100%" stop-color="${isDark ? "rgba(92,27,18,0.18)" : isBroth ? "rgba(244,210,126,0.22)" : "rgba(232,190,46,0.2)"}"/>
        </linearGradient>
      </defs>
      <path class="pour-arc" d="M84 18 C72 28 63 50 58 84 C57 92 55 96 52 99" fill="none" stroke="url(#oilStreamGrad)" stroke-width="${isBroth ? "4.6" : "3.2"}" stroke-linecap="round"/>
      <path d="M84 19 C72 29 63 51 58 84" fill="none" stroke="rgba(255,250,218,0.72)" stroke-width="1.2" stroke-linecap="round"/>
      <ellipse cx="52" cy="98" rx="13" ry="5" fill="none" stroke="${isDark ? "rgba(92,27,18,0.4)" : "rgba(244,214,102,0.56)"}" stroke-width="1.8"/>
    </svg>`;
    vesselFxEl.appendChild(pour);
    setTimeout(() => { if (pour.isConnected) pour.remove(); }, 760);
  } else if (behavior === "herb-sprinkle" || behavior === "spice-sprinkle") {
    const isSpice = behavior === "spice-sprinkle";
    const dust = document.createElement("div");
    dust.className = isSpice ? "fx-herb-fall is-spice" : "fx-herb-fall";
    for (let i = 0; i < 12; i++) {
      const speck = document.createElement("span");
      speck.style.left = `${30 + (i * 19) % 42}%`;
      speck.style.top = `${18 + (i % 3) * 7}%`;
      speck.style.animationDelay = `${(i % 5) * 35}ms`;
      dust.appendChild(speck);
    }
    vesselFxEl.appendChild(dust);
    setTimeout(() => { if (dust.isConnected) dust.remove(); }, 760);
  } else if (kind === "soup-simmer" || kind === "roast-braise") {
    const r1 = document.createElement("span");
    r1.className = "fx-liquid-ripple";
    vesselFxEl.appendChild(r1);
    setTimeout(() => { if (r1.isConnected) r1.remove(); }, 680);
  } else if (kind === "kazan-sizzle") {
    const sizzle = document.createElement("span");
    sizzle.className = "fx-sizzle-ring";
    vesselFxEl.appendChild(sizzle);
    setTimeout(() => { if (sizzle.isConnected) sizzle.remove(); }, 580);
  } else if (!isDropOnly) {
    const dew = document.createElement("span");
    dew.className = "fx-bowl-air";
    vesselFxEl.appendChild(dew);
    setTimeout(() => { if (dew.isConnected) dew.remove(); }, 460);
  }
}

// Утверждённая физическая парабола полёта (траектория, время, easing и ныряние за бортик сохранены для всех 10 уровней!)
export function flyCutoutToBowl({
  id,
  levelId = 1,
  vesselConfig = getVesselConfig(levelId),
  imgKey,
  imgSrc,
  sourceEl,
  startPoint,
  vesselBtn,
  vesselInteriorEl,
  vesselContentsEl,
  vesselFxEl,
  slotIndex = 0,
  reduceMotion = false,
  onLand
}) {
  const behavior = getIngredientBehavior(id);
  const kind = vesselConfig?.kind || "salad-glass";

  if (reduceMotion || !vesselBtn || (!sourceEl && !startPoint)) {
    onLand?.(behavior);
    return () => {};
  }

  const vr = vesselBtn.getBoundingClientRect();
  if (!vr.width || !vr.height) {
    onLand?.(behavior);
    return () => {};
  }

  let sx;
  let sy;
  let startSize;
  if (sourceEl) {
    const sr = sourceEl.getBoundingClientRect();
    sx = sr.left + sr.width / 2;
    sy = sr.top + sr.height / 2;
    startSize = Math.min(sr.width, sr.height) * 0.88;
  } else {
    sx = startPoint.x;
    sy = startPoint.y;
    startSize = vr.width * 0.3;
  }

  const slot = getTargetPrimarySpec(levelId, id, vesselConfig, slotIndex);
  const tx = vr.left + (slot.x / 100) * vr.width;
  const ty = vr.top + (slot.y / 100) * vr.height;
  const endSize = (slot.sizePct / 100) * vr.width;

  const shortDrop = !sourceEl;
  const dist = Math.hypot(tx - sx, ty - sy);
  // Плавная физическая парабола вверх, затем погружение внутрь посуды за передний бортик
  const liftY = shortDrop ? Math.min(48, dist * 0.4 + 22) : Math.min(118, Math.max(54, dist * 0.34));
  const cx = (sx + tx) / 2;
  const cy = Math.min(sy, ty) - liftY;

  const flyPortal = document.createElement("div");
  flyPortal.className = "fly-cutout";
  flyPortal.style.left = `${sx}px`;
  flyPortal.style.top = `${sy}px`;
  flyPortal.style.width = `${startSize}px`;
  flyPortal.style.height = `${startSize}px`;

  const flyImg = document.createElement("img");
  flyImg.src = imgSrc;
  flyImg.alt = "";
  flyPortal.appendChild(flyImg);
  document.body.appendChild(flyPortal);

  getBowlCutout(imgKey, imgSrc).then((cut) => {
    if (flyImg.isConnected && cut?.dataUrl) {
      flyImg.src = cut.dataUrl;
    }
  });

  const durationMs = shortDrop ? 280 : 520;
  const startRot = sx < tx ? -10 : 10;
  const targetRot = behavior === "oil-drizzle" || behavior === "broth-pour" ? -32 : slot.rot;
  const startTime = performance.now();
  let cancelled = false;
  let rafId = 0;

  // Измеренная плоскость переднего бортика текущей посуды
  const rimPlaneY = vr.top + vr.height * (vesselConfig?.rimPlaneY ?? 0.491);

  function step(now) {
    if (cancelled) return;
    const rawT = Math.min(1, (now - startTime) / durationMs);
    const t = easeInOutCubic(rawT);

    const x = quadBezier(sx, cx, tx, t);
    const y = quadBezier(sy, cy, ty, t);
    const depthArc = 1 + Math.sin(rawT * Math.PI) * (shortDrop ? 0.14 : 0.28);
    const curSize = (startSize + (endSize - startSize) * t) * depthArc;
    const rot = startRot + (targetRot - startRot) * t;

    flyPortal.style.left = `${x}px`;
    flyPortal.style.top = `${y}px`;
    flyPortal.style.width = `${curSize}px`;
    flyPortal.style.height = `${curSize}px`;
    flyPortal.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;

    if (kind !== "pizza-stone" && rawT > 0.72 && y + curSize * 0.45 > rimPlaneY + curSize * 0.3) {
      const dip = Math.min(38, ((rawT - 0.72) / 0.28) * 32);
      flyPortal.style.clipPath = `inset(0px 0px ${dip.toFixed(1)}% 0px)`;
    } else {
      flyPortal.style.clipPath = "none";
    }

    if (rawT < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      if (flyPortal.isConnected) flyPortal.remove();
      Promise.resolve(onLand?.(behavior)).finally(() => {
        triggerJostleAndWeight(vesselBtn, vesselContentsEl, vesselFxEl, behavior, kind);
      });
    }
  }

  rafId = requestAnimationFrame(step);

  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (flyPortal.isConnected) flyPortal.remove();
  };
}

function spawnCookNode(vesselFxEl, className, html = "", lifetime = 2600, cleanupBucket = null) {
  if (!vesselFxEl) return null;
  const el = document.createElement("div");
  el.className = `fx-cook-node ${className}`;
  if (html) el.innerHTML = html;
  vesselFxEl.appendChild(el);
  if (cleanupBucket) cleanupBucket.push(el);
  setTimeout(() => {
    if (el.isConnected) el.remove();
  }, lifetime);
  return el;
}

function spawnBoilCookFx(vesselFxEl, profile, bucket) {
  const isBorscht = profile.style === "soup-borscht-boil";
  const bubbleCount = isBorscht ? 16 : 13;
  const bubbleHtml = Array.from({ length: bubbleCount }, (_, i) => {
    const left = 25 + ((i * 19) % 50);
    const top = 31 + ((i * 11) % 21);
    const size = 7 + (i % 4) * 3.5;
    const delay = (i * 135) % 1350;
    const dur = 640 + (i % 3) * 160;
    return `<i class="fx-boil-dot" style="left:${left}%;top:${top}%;width:${size}px;height:${size}px;animation-delay:${delay}ms;animation-duration:${dur}ms"></i>`;
  }).join("");

  spawnCookNode(
    vesselFxEl,
    `fx-boil-burst ${isBorscht ? "is-borscht" : "is-pumpkin"}`,
    `
      <span class="fx-liquid-churn"></span>
      <span class="fx-liquid-churn delay-2"></span>
      ${bubbleHtml}
    `,
    profile.durationMs,
    bucket
  );

  const steamWisps = Array.from({ length: isBorscht ? 9 : 7 }, (_, i) => {
    const left = 24 + ((i * 17) % 52);
    const top = 21 + (i % 3) * 6;
    const delay = (i * 180) % 900;
    const scale = (0.85 + (i % 3) * 0.24).toFixed(2);
    return `<span class="fx-steam-plume-wisp" style="left:${left}%;top:${top}%;animation-delay:${delay}ms;--sc:${scale}"></span>`;
  }).join("");

  spawnCookNode(vesselFxEl, `fx-cook-steam-plume ${isBorscht ? "is-tall" : ""}`, steamWisps, profile.durationMs + 450, bucket);

  if (isBorscht) {
    const herbs = Array.from({ length: 12 }, (_, i) => {
      const left = 30 + ((i * 23) % 40);
      const top = 28 + ((i * 17) % 18);
      return `<i style="left:${left}%;top:${top}%;animation-delay:${i * 75}ms"></i>`;
    }).join("");
    spawnCookNode(vesselFxEl, "fx-borscht-herb-flecks", herbs, profile.durationMs, bucket);
  }
}

function spawnKazanCookFx(vesselFxEl, profile, bucket) {
  const rings = `
    <span class="fx-kazan-wave"></span>
    <span class="fx-kazan-wave delay-2"></span>
    <span class="fx-kazan-heat-bed"></span>
  `;
  spawnCookNode(vesselFxEl, "fx-kazan-sizzle-burst", rings, profile.durationMs, bucket);

  const sparks = Array.from({ length: 18 }, (_, i) => {
    const left = 24 + ((i * 19) % 52);
    const top = 36 + ((i * 13) % 24);
    const dx = ((i % 2 === 0 ? 1 : -1) * (8 + (i % 5) * 4));
    const dy = -14 - (i % 4) * 7;
    const cls = i % 3 === 0 ? "is-barberry" : i % 3 === 1 ? "is-oil" : "is-cumin";
    return `<i class="fx-spark ${cls}" style="left:${left}%;top:${top}%;--sx:${dx}px;--sy:${dy}px;animation-delay:${(i * 95) % 950}ms"></i>`;
  }).join("");
  spawnCookNode(vesselFxEl, "fx-kazan-sparks", sparks, profile.durationMs, bucket);

  const steam = Array.from({ length: 8 }, (_, i) => {
    const left = 25 + ((i * 16) % 50);
    const top = 27 + (i % 3) * 6;
    return `<span class="fx-steam-plume-wisp" style="left:${left}%;top:${top}%;animation-delay:${i * 135}ms;--sc:${(0.9 + (i % 3) * 0.2).toFixed(2)}"></span>`;
  }).join("");
  spawnCookNode(vesselFxEl, "fx-cook-steam-plume is-rich", steam, profile.durationMs + 420, bucket);
}

function spawnBraiseCookFx(vesselFxEl, profile, bucket) {
  const isCabbage = profile.style === "braise-cabbage-simmer";
  const topOffset = isCabbage ? 44 : 33;
  const bubbles = Array.from({ length: 10 }, (_, i) => {
    const left = 25 + ((i * 21) % 50);
    const top = topOffset + ((i * 9) % 19);
    const size = 8 + (i % 3) * 4;
    return `<i class="fx-braise-dot" style="left:${left}%;top:${top}%;width:${size}px;height:${size}px;animation-delay:${(i * 190) % 1150}ms"></i>`;
  }).join("");

  spawnCookNode(
    vesselFxEl,
    `fx-braise-burst ${isCabbage ? "is-cabbage" : "is-roast"}`,
    `<span class="fx-braise-hearth"></span>${bubbles}`,
    profile.durationMs,
    bucket
  );

  const steam = Array.from({ length: 7 }, (_, i) => {
    const left = 26 + ((i * 18) % 48);
    const top = (isCabbage ? 33 : 24) + (i % 3) * 5;
    return `<span class="fx-steam-plume-wisp" style="left:${left}%;top:${top}%;animation-delay:${i * 175}ms;--sc:${(0.82 + (i % 3) * 0.22).toFixed(2)}"></span>`;
  }).join("");
  spawnCookNode(vesselFxEl, "fx-cook-steam-plume is-braise", steam, profile.durationMs + 400, bucket);
}

function spawnBakeCookFx(vesselFxEl, profile, bucket) {
  const isPie = profile.style === "oven-pie-bake";
  const shimmers = Array.from({ length: 6 }, (_, i) => {
    const left = 24 + i * 10;
    const top = isPie ? 34 + (i % 2) * 8 : 28 + (i % 2) * 9;
    return `<i class="fx-heat-line" style="left:${left}%;top:${top}%;animation-delay:${i * 150}ms"></i>`;
  }).join("");

  const motes = Array.from({ length: 14 }, (_, i) => {
    const left = 22 + ((i * 19) % 56);
    const top = (isPie ? 42 : 36) + ((i * 11) % 24);
    return `<i class="fx-bake-mote ${isPie ? "is-cinnamon" : "is-cheese"}" style="left:${left}%;top:${top}%;animation-delay:${(i * 115) % 1050}ms"></i>`;
  }).join("");

  spawnCookNode(
    vesselFxEl,
    `fx-oven-heat-halo ${isPie ? "is-pie" : "is-pizza"}`,
    `<span class="fx-oven-ring"></span><span class="fx-crust-brown-wave"></span>${shimmers}${motes}`,
    profile.durationMs + 250,
    bucket
  );
}

function spawnSaladCookFx(vesselFxEl, vesselContentsEl, profile, bucket) {
  if (vesselContentsEl) {
    const items = vesselContentsEl.querySelectorAll(".bowl-food, .bowl-food-accent");
    items.forEach((node, idx) => {
      const angle = (idx * 137.5) % 360;
      const rad = (angle * Math.PI) / 180;
      const mag = 9 + (idx % 3) * 5;
      const dx = Math.round(Math.cos(rad) * mag);
      const dy = Math.round(Math.sin(rad) * (mag * 0.52) - 10);
      const drot = (idx % 2 === 0 ? 1 : -1) * (12 + (idx % 4) * 5);
      node.style.setProperty("--tx", `${dx}px`);
      node.style.setProperty("--ty", `${dy}px`);
      node.style.setProperty("--trot", `${drot}deg`);
      node.style.setProperty("--tdelay", `${(idx % 4) * 65}ms`);
    });
  }

  const glints = Array.from({ length: 10 }, (_, i) => {
    const left = 25 + ((i * 18) % 50);
    const top = 26 + ((i * 14) % 32);
    return `<i class="fx-fresh-sparkle" style="left:${left}%;top:${top}%;animation-delay:${350 + i * 115}ms"></i>`;
  }).join("");

  spawnCookNode(
    vesselFxEl,
    `fx-salad-finish ${profile.style}`,
    `<span class="fx-dressing-wave"></span>${glints}`,
    profile.durationMs + 250,
    bucket
  );
}

export function playVesselCookingFinale({
  levelId = 1,
  vesselConfig = getVesselConfig(levelId),
  vesselBtn,
  vesselInteriorEl,
  vesselContentsEl,
  vesselFxEl,
  kind,
  reduceMotion = false,
  onMorphStart = null
}) {
  const profile = getCookingProfile(levelId);
  const resolvedKind = kind || vesselConfig?.kind || "salad-glass";
  const cookedEl = vesselInteriorEl ? vesselInteriorEl.querySelector(".vessel-cooked-dish") : null;
  const surfaceEl = vesselInteriorEl ? vesselInteriorEl.querySelector(".vessel-surface") : null;

  if (reduceMotion) {
    if (surfaceEl) surfaceEl.classList.add("is-completed", "is-baked");
    if (vesselContentsEl) vesselContentsEl.classList.add("is-morphed-out");
    if (cookedEl) cookedEl.classList.add("is-visible");
    if (onMorphStart) onMorphStart(profile);
    let tid = 0;
    const promise = new Promise((resolve) => {
      tid = setTimeout(() => resolve(true), 120);
    });
    return {
      profile,
      promise,
      cancel() {
        clearTimeout(tid);
      }
    };
  }

  const timers = [];
  const spawnedNodes = [];
  let finished = false;
  let resolvePromise = null;
  const styleClass = `cook-${profile.style}`;

  const cleanupClasses = () => {
    if (vesselBtn) {
      vesselBtn.classList.remove("is-cooking", "is-tossing-bowl", "is-cooking-active", "is-finished-glow", styleClass);
    }
    if (vesselInteriorEl) {
      vesselInteriorEl.classList.remove("is-cooking-active", styleClass);
    }
    if (vesselContentsEl) {
      vesselContentsEl.classList.remove("is-tossing", "is-morphing-raw");
    }
    if (cookedEl) {
      cookedEl.classList.remove("is-revealing");
    }
  };

  if (vesselBtn) {
    cleanupClasses();
    void vesselBtn.offsetWidth;
    vesselBtn.classList.add("is-cooking-active", styleClass);
    if (resolvedKind === "salad-glass") {
      vesselBtn.classList.add("is-tossing-bowl");
    } else {
      vesselBtn.classList.add("is-cooking");
    }
  }
  if (vesselInteriorEl) {
    vesselInteriorEl.classList.add("is-cooking-active", styleClass);
  }
  if (vesselContentsEl && resolvedKind === "salad-glass") {
    vesselContentsEl.classList.add("is-tossing");
  }

  // Этап 1: тематическая анимация для конкретного рецепта
  if (profile.category === "boil") {
    spawnBoilCookFx(vesselFxEl, profile, spawnedNodes);
  } else if (profile.category === "kazan") {
    spawnKazanCookFx(vesselFxEl, profile, spawnedNodes);
  } else if (profile.category === "braise") {
    spawnBraiseCookFx(vesselFxEl, profile, spawnedNodes);
  } else if (profile.category === "bake") {
    spawnBakeCookFx(vesselFxEl, profile, spawnedNodes);
  } else {
    spawnSaladCookFx(vesselFxEl, vesselContentsEl, profile, spawnedNodes);
  }

  // Этап 2: превращение в готовое фото блюда внутри посуды
  const morphEndMs = profile.morphStartMs + profile.morphDurationMs;
  timers.push(setTimeout(() => {
    if (finished) return;
    if (surfaceEl) {
      surfaceEl.classList.add("is-completed", "is-baked");
    }
    if (vesselContentsEl) {
      vesselContentsEl.classList.add("is-morphing-raw");
    }
    if (cookedEl) {
      cookedEl.classList.add("is-revealing", "is-visible");
    }
    if (vesselFxEl) {
      const glow = document.createElement("span");
      glow.className = "fx-bowl-warm-glow";
      vesselFxEl.appendChild(glow);
      spawnedNodes.push(glow);
      timers.push(setTimeout(() => { if (glow.isConnected) glow.remove(); }, 1050));
    }
    if (onMorphStart) onMorphStart(profile);
  }, profile.morphStartMs));

  // Переход из активного кипения/выпекания/перемешивания в финальное сияние перед наградой
  timers.push(setTimeout(() => {
    if (finished) return;
    if (vesselContentsEl) {
      vesselContentsEl.classList.add("is-morphed-out");
    }
    if (vesselBtn) {
      vesselBtn.classList.remove("is-cooking-active", "is-cooking", "is-tossing-bowl", styleClass);
      vesselBtn.classList.add("is-finished-glow");
    }
  }, morphEndMs));

  const promise = new Promise((resolve) => {
    resolvePromise = resolve;
    timers.push(setTimeout(() => {
      if (finished) return;
      finished = true;
      cleanupClasses();
      resolve(true);
    }, profile.durationMs));
  });

  return {
    profile,
    promise,
    cancel() {
      if (finished) return;
      finished = true;
      for (const tid of timers) clearTimeout(tid);
      for (const n of spawnedNodes) {
        if (n && n.isConnected) n.remove();
      }
      cleanupClasses();
      if (resolvePromise) resolvePromise(false);
    }
  };
}

export function playSaladTossFinale(opts) {
  return playVesselCookingFinale({ ...opts, kind: "salad-glass" });
}
