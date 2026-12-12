// Извлечение прозрачных вырезок (alpha cutout) из студийных 180×180 WebP-плиток без изменения исходных файлов.
// Двухзонное отделение студийного фона + бережное снятие теней только у контрастных овощей/маслин
// с полной сохранностью плотных светлых сыров (фета, моцарелла, козий сыр) и чистых маслин для салатницы.

const cutoutCache = new Map();
const bowlCutoutCache = new Map();
const SHADOW_STRIP_KEYS = new Set([
  "tomatoes", "cucumber", "greenPepper", "redOnion", "kalamata",
  "carrot", "pumpkin", "beetroot", "cherryTomatoes", "yellowPepper",
  "eggplant", "chiliPepper", "apple", "pear", "greenPeas", "cannedCorn",
  "pork", "porkRibs", "porkMince", "beef", "boiledSausage", "smokedSausage", "ham",
  "pickledCucumbers", "quince", "driedApricots", "raisins", "prunes", "barberry",
  "basil", "parsley", "dill", "arugula", "spinach", "rosemary", "thyme", "mint"
]);

const BROTH_POUR_IDS = new Set(["vegBroth", "meatBroth", "water", "milk", "cream", "coconutMilk", "kefir"]);
const OIL_DRIZZLE_IDS = new Set(["oliveOil", "sunflowerOil", "vegOil"]);
const VINEGAR_DRIZZLE_IDS = new Set(["balsamic", "redWineVinegar", "lemonJuice", "vinegar"]);
const SAUCE_SPREAD_IDS = new Set(["tomatoSauce", "tomatoPaste", "mayonnaise", "sourCream", "ketchup", "mustard", "honey"]);
const SPICE_SPRINKLE_IDS = new Set([
  "oregano", "salt", "blackPepper", "whitePepper", "cumin", "turmeric",
  "smokedPaprika", "cinnamon", "sugar", "vanillaSugar", "bakingPowder",
  "powderedSugar", "cocoaPowder", "cardamom", "nutmeg",
  "wheatFlour", "cornStarch", "semolina"
]);

export function getIngredientBehavior(id) {
  if (BROTH_POUR_IDS.has(id)) return "broth-pour";
  if (OIL_DRIZZLE_IDS.has(id)) return "oil-drizzle";
  if (VINEGAR_DRIZZLE_IDS.has(id)) return "vinegar-drizzle";
  if (SAUCE_SPREAD_IDS.has(id)) return "sauce-spread";
  if (id === "oregano") return "herb-sprinkle";
  if (SPICE_SPRINKLE_IDS.has(id)) return "spice-sprinkle";
  return "solid";
}

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function sampleCorner(data, w, h, x0, y0) {
  let r = 0;
  let g = 0;
  let b = 0;
  let count = 0;
  for (let dy = 0; dy < 5; dy++) {
    for (let dx = 0; dx < 5; dx++) {
      const x = Math.min(w - 1, Math.max(0, x0 + dx));
      const y = Math.min(h - 1, Math.max(0, y0 + dy));
      const i = (y * w + x) * 4;
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      count += 1;
    }
  }
  return [r / count, g / count, b / count];
}

function colorDist(r1, g1, b1, r2, g2, b2) {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr * 0.34 + dg * dg * 0.42 + db * db * 0.24) * 1.42;
}

function trimCanvasAlpha(canvas, pad = 4) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 18) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { dataUrl: canvas.toDataURL("image/png"), width: w, height: h };
  }

  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
  const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);

  const trim = document.createElement("canvas");
  const side = Math.max(sw, sh);
  trim.width = side;
  trim.height = side;
  const tctx = trim.getContext("2d");
  tctx.drawImage(canvas, sx, sy, sw, sh, Math.round((side - sw) / 2), Math.round((side - sh) / 2), sw, sh);

  return {
    dataUrl: trim.toDataURL("image/png"),
    width: side,
    height: side
  };
}

function extractCutoutCanvas(img, { stripCastShadow = false } = {}) {
  const w = img.naturalWidth || img.width || 180;
  const h = img.naturalHeight || img.height || 180;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const cTL = sampleCorner(d, w, h, 1, 1);
  const cTR = sampleCorner(d, w, h, w - 6, 1);
  const cBL = sampleCorner(d, w, h, 1, h - 6);
  const cBR = sampleCorner(d, w, h, w - 6, h - 6);

  const bgAt = (x, y) => {
    const tx = x / Math.max(1, w - 1);
    const ty = y / Math.max(1, h - 1);
    const topR = cTL[0] * (1 - tx) + cTR[0] * tx;
    const topG = cTL[1] * (1 - tx) + cTR[1] * tx;
    const topB = cTL[2] * (1 - tx) + cTR[2] * tx;
    const botR = cBL[0] * (1 - tx) + cBR[0] * tx;
    const botG = cBL[1] * (1 - tx) + cBR[1] * tx;
    const botB = cBL[2] * (1 - tx) + cBR[2] * tx;
    return [
      topR * (1 - ty) + botR * ty,
      topG * (1 - ty) + botG * ty,
      topB * (1 - ty) + botB * ty
    ];
  };

  // Проверяем, похож ли угол на тёплый студийный фон (~[242,217,180])
  const cornerWarm = (cTL[0] - cTL[2] > 28) && cTL[0] > 205;
  if (!cornerWarm) {
    return { canvas, transparentRatio: 0 };
  }

  const visited = new Uint8Array(w * h);
  const isBg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const trySeed = (x, y) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    const i = idx * 4;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const [br, bg, bb] = bgAt(x, y);
    const dist = colorDist(r, g, b, br, bg, bb);
    const warmth = r - b;
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    if (dist <= 38 && warmth >= 32 && luma >= 178) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    trySeed(x, 0);
    trySeed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    trySeed(0, y);
    trySeed(w - 1, y);
  }

  const dirs = [-1, 1, -w, w];
  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur / w) | 0;
    const ci = cur * 4;
    const cr = d[ci];
    const cg = d[ci + 1];
    const cb = d[ci + 2];

    for (let k = 0; k < 4; k++) {
      const nx = k === 0 ? cx - 1 : k === 1 ? cx + 1 : cx;
      const ny = k === 2 ? cy - 1 : k === 3 ? cy + 1 : cy;
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const nIdx = cur + dirs[k];
      if (visited[nIdx]) continue;
      visited[nIdx] = 1;

      const ni = nIdx * 4;
      const r = d[ni];
      const g = d[ni + 1];
      const b = d[ni + 2];
      const [br, bg, bb] = bgAt(nx, ny);
      const dist = colorDist(r, g, b, br, bg, bb);
      const stepDiff = colorDist(r, g, b, cr, cg, cb);
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const warmth = r - b;

      const isOuterParchment = r >= 233 && luma >= 210 && warmth >= 32 && warmth <= 78 && dist <= 58;
      const isCenterSpotlight = r >= 245 && g >= 237 && b >= 214 && luma >= 236 && warmth >= 18 && warmth <= 40 && dist <= 66;
      const isStudioShadow =
        stripCastShadow &&
        r >= 166 && g >= 134 && b >= 98 &&
        luma >= 140 && warmth >= 28 && warmth <= 84 &&
        (r - g) >= 11 && (r - g) <= 40 &&
        (g - b) >= 15 && (g - b) <= 46 &&
        dist <= 96;

      const passesColor =
        ((isOuterParchment || isCenterSpotlight) && stepDiff <= 14) ||
        (isStudioShadow && stepDiff <= 22);

      if (passesColor) {
        isBg[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    }
  }

  let transparentCount = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const i = idx * 4;
      if (isBg[idx]) {
        d[i + 3] = 0;
        transparentCount += 1;
      } else {
        let nearBg = 0;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const tx = x + ox;
            const ty = y + oy;
            if (tx >= 0 && tx < w && ty >= 0 && ty < h && isBg[ty * w + tx]) {
              nearBg += (Math.abs(ox) + Math.abs(oy) <= 1) ? 2 : 1;
            }
          }
        }
        if (nearBg > 0) {
          const [br, bg, bb] = bgAt(x, y);
          const dist = colorDist(d[i], d[i + 1], d[i + 2], br, bg, bb);
          const factor = Math.min(1, Math.max(0.28, (dist - 12) / 34));
          d[i + 3] = Math.round(255 * factor);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return {
    canvas,
    transparentRatio: transparentCount / (w * h)
  };
}

function extractCutoutFromImage(img, opts = {}) {
  const { canvas, transparentRatio } = extractCutoutCanvas(img, opts);
  if (transparentRatio === 0 && !(img.naturalWidth || img.width)) {
    return { dataUrl: img.src, width: 180, height: 180, transparentRatio: 0 };
  }
  const trimmed = trimCanvasAlpha(canvas, 4);
  return {
    dataUrl: trimmed.dataUrl,
    width: trimmed.width,
    height: trimmed.height,
    transparentRatio
  };
}

// Выделяем три целые глянцевые маслины Каламата, лежащие свободно на столе вне стеклянной мини-миски
function isolateKalamataOlives(img) {
  const { canvas } = extractCutoutCanvas(img, { stripCastShadow: true });
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const keep = new Uint8Array(w * h);
  let removedPixels = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const i = idx * 4;
      if (d[i + 3] <= 24) continue;

      const inLooseZone = x >= w * 0.54 && y >= h * 0.61 && !(x < w * 0.72 && y < h * 0.735);
      if (!inLooseZone) {
        d[i + 3] = 0;
        removedPixels += 1;
        continue;
      }

      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const isCastShadow = luma > 128 && (r - b) > 26 && (r - g) > 10 && (g - b) > 12;
      if (isCastShadow) {
        d[i + 3] = 0;
        removedPixels += 1;
      } else {
        keep[idx] = 1;
      }
    }
  }

  // Убираем одиночные пылинки (<= 1 соседа) и слегка смягчаем внешний 1px контур
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (!keep[idx]) continue;
      let neighbors = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (ox === 0 && oy === 0) continue;
          const tx = x + ox;
          const ty = y + oy;
          if (tx >= 0 && tx < w && ty >= 0 && ty < h && keep[ty * w + tx]) {
            neighbors += 1;
          }
        }
      }
      if (neighbors <= 1) {
        keep[idx] = 0;
        d[idx * 4 + 3] = 0;
        removedPixels += 1;
      }
    }
  }

  let keptCount = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (!keep[idx]) continue;
      keptCount += 1;
      const touchesTransparent =
        x === 0 || !keep[idx - 1] ||
        x === w - 1 || !keep[idx + 1] ||
        y === 0 || !keep[idx - w] ||
        y === h - 1 || !keep[idx + w];
      if (touchesTransparent) {
        d[idx * 4 + 3] = Math.round(d[idx * 4 + 3] * 0.72);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const trimmed = trimCanvasAlpha(canvas, 3);
  return {
    dataUrl: trimmed.dataUrl,
    width: trimmed.width,
    height: trimmed.height,
    transparentRatio: Math.max(0.5, 1 - keptCount / (w * h) + (removedPixels ? 0 : 0))
  };
}

async function createFetaCubesCutout(imgSrc) {
  const baseCut = await getCutout("feta", imgSrc);
  const cutImg = await loadImg(baseCut.dataUrl);
  const w = cutImg.naturalWidth || cutImg.width || baseCut.width;
  const h = cutImg.naturalHeight || cutImg.height || baseCut.height;

  const sx = Math.floor(w * 0.34);
  const sy = Math.floor(h * 0.46);
  const sw = Math.max(12, w - sx);
  const sh = Math.max(12, h - sy);

  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(cutImg, sx, sy, sw, sh, 0, 0, sw, sh);

  const trimmed = trimCanvasAlpha(canvas, 3);
  return {
    dataUrl: trimmed.dataUrl,
    width: trimmed.width,
    height: trimmed.height,
    transparentRatio: baseCut.transparentRatio
  };
}

const MINI_BOWL_SPECS = {
  barberry: {
    cx: 0.50, cy: 0.43, rx: 0.33, ry: 0.165, maxY: 0.56,
    featherY0: 0.49,
    pass: (r, g, b, luma) => r > g + 22 || (r < 72 && g < 50 && b < 50 && luma < 65)
  },
  greenPeas: {
    cx: 0.50, cy: 0.41, rx: 0.35, ry: 0.18, maxY: 0.57,
    featherY0: 0.50,
    pass: (r, g, b, luma) => (g > r + 6 && g > b + 10) || (g >= r - 2 && b < 85 && luma < 142)
  },
  boiledRice: {
    cx: 0.50, cy: 0.39, rx: 0.34, ry: 0.17, maxY: 0.54,
    featherY0: 0.47,
    pass: (r, g, b, luma) => luma > 148 && (r - b) < 38
  },
  cannedCorn: {
    cx: 0.50, cy: 0.41, rx: 0.34, ry: 0.175, maxY: 0.56,
    featherY0: 0.49,
    pass: (r, g, b) => r > b + 26 && g > b + 16
  }
};

// Изолируем только горку продукта (барбарис, горошек, отварной рис, кукуруза) без стеклянной мини-миски
function isolateMiniBowlMound(img, key) {
  const spec = MINI_BOWL_SPECS[key];
  const { canvas } = extractCutoutCanvas(img, { stripCastShadow: SHADOW_STRIP_KEYS.has(key) });
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const keep = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const i = idx * 4;
      if (d[i + 3] <= 24) continue;
      const dx = (x - w * spec.cx) / (w * spec.rx);
      const dy = (y - h * spec.cy) / (h * spec.ry);
      const inEllipse = dx * dx + dy * dy <= 1.0 && y <= h * spec.maxY;
      if (!inEllipse) {
        d[i + 3] = 0;
        continue;
      }
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (!spec.pass(r, g, b, luma)) {
        d[i + 3] = 0;
        continue;
      }
      keep[idx] = 1;
      if (y > h * spec.featherY0) {
        const frac = 1 - Math.min(1, Math.max(0, (y / h - spec.featherY0) / Math.max(0.02, spec.maxY - spec.featherY0)));
        d[i + 3] = Math.round(d[i + 3] * (0.25 + 0.75 * frac));
      }
    }
  }

  // Убираем одиночные пылинки (<= 1 соседа)
  let kept = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (!keep[idx]) continue;
      let nb = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (ox === 0 && oy === 0) continue;
          const tx = x + ox;
          const ty = y + oy;
          if (tx >= 0 && tx < w && ty >= 0 && ty < h && keep[ty * w + tx]) nb += 1;
        }
      }
      if (nb <= 1) {
        keep[idx] = 0;
        d[idx * 4 + 3] = 0;
      } else {
        kept += 1;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const trimmed = trimCanvasAlpha(canvas, 3);
  return {
    dataUrl: trimmed.dataUrl,
    width: trimmed.width,
    height: trimmed.height,
    transparentRatio: Math.max(0.4, 1 - kept / (w * h))
  };
}

export async function getCutout(imgKey, imgSrc) {
  if (cutoutCache.has(imgKey)) {
    return cutoutCache.get(imgKey);
  }
  const promise = (async () => {
    try {
      const img = await loadImg(imgSrc);
      return extractCutoutFromImage(img, { stripCastShadow: SHADOW_STRIP_KEYS.has(imgKey) });
    } catch {
      return { dataUrl: imgSrc, width: 180, height: 180, transparentRatio: 0 };
    }
  })();
  cutoutCache.set(imgKey, promise);
  return promise;
}

export async function getBowlCutout(cutoutKey, imgSrc) {
  const isSpecial = cutoutKey === "kalamata" || cutoutKey === "feta-cubes" || !!MINI_BOWL_SPECS[cutoutKey];
  if (!isSpecial) {
    return getCutout(cutoutKey, imgSrc);
  }
  if (bowlCutoutCache.has(cutoutKey)) {
    return bowlCutoutCache.get(cutoutKey);
  }
  const promise = (async () => {
    try {
      if (cutoutKey === "kalamata") {
        const img = await loadImg(imgSrc);
        return isolateKalamataOlives(img);
      }
      if (cutoutKey === "feta-cubes") {
        return await createFetaCubesCutout(imgSrc);
      }
      const img = await loadImg(imgSrc);
      return isolateMiniBowlMound(img, cutoutKey);
    } catch {
      return getCutout(cutoutKey === "feta-cubes" ? "feta" : cutoutKey, imgSrc);
    }
  })();
  bowlCutoutCache.set(cutoutKey, promise);
  return promise;
}

export function warmCutouts(tiles, itemImgPathFn) {
  for (const t of tiles) {
    const src = itemImgPathFn(t.imgKey);
    getCutout(t.imgKey, src).catch(() => {});
    if (t.imgKey === "kalamata" || MINI_BOWL_SPECS[t.imgKey]) {
      getBowlCutout(t.imgKey, src).catch(() => {});
    }
    if (t.imgKey === "feta") {
      getBowlCutout("feta-cubes", src).catch(() => {});
    }
  }
}

export function clearCutoutCache() {
  cutoutCache.clear();
  bowlCutoutCache.clear();
}
