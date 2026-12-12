import { LEVELS, calcAttemptReward, getLevelTiles } from "./levels.js";
import { createAudioEngine } from "./audio.js";
import { readLocalStats, recordGameStart, recordBestScore, recordFullCompletion, trackEvent } from "./stats.js";
import { getVesselConfig, getVesselLayers, STAR_LIT_SVG, STAR_DIM_SVG } from "./vessels.js";
import { warmCutouts, getIngredientBehavior } from "./cutout-cache.js";
import { renderLivingVesselContents, flyCutoutToBowl, playVesselCookingFinale, getCookingProfile, resetLivingVessel } from "./living-bowl.js";

const STORAGE_KEY = "smachnoChefChallengeProgress_v2";
const POSITIONS = [
  ...Array.from({ length: 6 }, (_, i) => [1, i + 1]),
  ...Array.from({ length: 6 }, (_, i) => [2, i + 1]),
  [3, 1], [3, 2], [3, 6],
  [4, 1], [4, 2], [4, 6],
  [5, 1], [5, 2], [5, 6],
  ...Array.from({ length: 6 }, (_, i) => [6, i + 1])
];

const $ = (sel) => document.querySelector(sel);
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const itemImgPath = (imgKey) => `../../assets/img/games/chef-challenge/items/${imgKey}.webp`;
const squareLevels = new Set([7, 8, 9, 10]);

const dom = {
  srAnnounce: $("#srAnnounce"),
  levelsBar: $("#levelsBar"),
  topStars: $("#topStars"),
  topScoreValue: $("#topScoreValue"),
  soundToggle: $("#soundToggle"),
  musicToggle: $("#musicToggle"),
  settingsOpen: $("#settingsOpen"),
  levelLabel: $("#levelLabel"),
  dishTitle: $("#dishTitle"),
  dishFrame: $("#dishFrame"),
  dishImg: $("#dishImg"),
  taskCopy: $("#taskCopy"),
  vesselNote: $("#vesselNote"),
  board: $("#board"),
  vesselBtn: $("#vesselBtn"),
  vesselBack: $("#vesselBack"),
  vesselInterior: $("#vesselInterior"),
  vesselContents: $("#vesselContents"),
  vesselFx: $("#vesselFx"),
  vesselFront: $("#vesselFront"),
  pendingCue: $("#pendingCue"),
  selectedHeading: $("#selectedHeading"),
  selectedGrid: $("#selectedGrid"),
  sideStars: $("#sideStars"),
  sideRibbon: $("#sideRibbon"),
  sideBody: $("#sideBody"),
  doneBtn: $("#doneBtn"),
  menuOpenBtn: $("#menuOpenBtn"),
  statsOpenBtn: $("#statsOpenBtn"),
  completedCountValue: $("#completedCountValue"),
  totalScoreValue: $("#totalScoreValue"),
  tooltip: $("#tooltip"),
  welcomeModal: $("#welcomeModal"),
  welcomeTitle: $("#welcomeTitle"),
  welcomeLead: $("#welcomeLead"),
  continueBtn: $("#continueBtn"),
  newGameBtn: $("#newGameBtn"),
  errorModal: $("#errorModal"),
  errorRetryBtn: $("#errorRetryBtn"),
  successModal: $("#successModal"),
  successStars: $("#successStars"),
  successTitle: $("#successTitle"),
  successDishWrap: $("#successDishWrap"),
  successDishImg: $("#successDishImg"),
  successSubtext: $("#successSubtext"),
  successPoints: $("#successPoints"),
  successAttemptNote: $("#successAttemptNote"),
  nextLevelBtn: $("#nextLevelBtn"),
  finaleModal: $("#finaleModal"),
  finaleScore: $("#finaleScore"),
  finaleStars: $("#finaleStars"),
  finaleGallery: $("#finaleGallery"),
  finaleNewGameBtn: $("#finaleNewGameBtn"),
  statsModal: $("#statsModal"),
  statStarts: $("#statStarts"),
  statBestScore: $("#statBestScore"),
  statFullRuns: $("#statFullRuns"),
  statsCloseBtn: $("#statsCloseBtn"),
  settingsModal: $("#settingsModal"),
  settingsSoundToggle: $("#settingsSoundToggle"),
  settingsMusicToggle: $("#settingsMusicToggle"),
  settingsMenuBtn: $("#settingsMenuBtn"),
  settingsCloseBtn: $("#settingsCloseBtn"),
  confirmNewModal: $("#confirmNewModal"),
  confirmCancelBtn: $("#confirmCancelBtn"),
  confirmAcceptBtn: $("#confirmAcceptBtn")
};

let state = loadProgress();
let currentTiles = [];
let drag = null;
let dragGhost = null;
let lastInputWasPointer = false;
let suppressNextTileClick = false;
let isAnimatingWin = false;
let activeCookingCancel = null;
const activeFlightCancels = new Set();

const audio = createAudioEngine({
  musicOn: state.musicOn,
  soundOn: state.soundOn
});

function defaultProgress() {
  return {
    currentLevel: 1,
    selected: [],
    pending: null,
    attempts: 0,
    totalScore: 0,
    totalStars: 0,
    completedLevels: {},
    started: false,
    finishedAll: false,
    musicOn: false,
    soundOn: true,
    musicDefaultV2: true
  };
}

function loadProgress() {
  const def = defaultProgress();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return def;
    const p = JSON.parse(raw);
    const lvlId = Math.min(10, Math.max(1, Number(p?.currentLevel) || 1));
    const lvl = LEVELS.find((x) => x.id === lvlId) || LEVELS[0];
    const validIds = new Set([...lvl.required, ...lvl.distractors]);
    const completed = {};
    if (p?.completedLevels && typeof p.completedLevels === "object") {
      for (const l of LEVELS) {
        const c = p.completedLevels[String(l.id)];
        if (c && typeof c === "object") {
          completed[String(l.id)] = {
            points: Number(c.points) || 0,
            stars: Number(c.stars) || 1,
            attemptNo: Number(c.attemptNo) || 1
          };
        }
      }
    }
    return {
      currentLevel: lvlId,
      selected: Array.isArray(p?.selected) ? p.selected.filter((id) => validIds.has(id)) : [],
      pending: null,
      attempts: Math.max(0, Number(p?.attempts) || 0),
      totalScore: Math.max(0, Number(p?.totalScore) || 0),
      totalStars: Math.max(0, Number(p?.totalStars) || 0),
      completedLevels: completed,
      started: !!p?.started,
      finishedAll: !!p?.finishedAll,
      musicOn: p?.musicDefaultV2 ? !!p.musicOn : false,
      soundOn: p?.soundOn !== false,
      musicDefaultV2: true
    };
  } catch {
    return def;
  }
}

function saveProgress() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        currentLevel: state.currentLevel,
        selected: state.selected,
        attempts: state.attempts,
        totalScore: state.totalScore,
        totalStars: state.totalStars,
        completedLevels: state.completedLevels,
        started: state.started,
        finishedAll: state.finishedAll,
        musicOn: state.musicOn,
        soundOn: state.soundOn,
        musicDefaultV2: true
      })
    );
  } catch {
    // Приватный режим браузера — игра продолжает работать в памяти
  }
}

function currentLevelObj() {
  return LEVELS.find((l) => l.id === state.currentLevel) || LEVELS[0];
}

function hasSavedRun() {
  return (
    state.started ||
    Object.keys(state.completedLevels).length > 0 ||
    state.selected.length > 0 ||
    state.attempts > 0 ||
    state.totalScore > 0
  );
}

function cancelActiveFlights() {
  for (const cancel of activeFlightCancels) {
    cancel();
  }
  activeFlightCancels.clear();
}

function cancelActiveCooking() {
  if (activeCookingCancel) {
    const cancel = activeCookingCancel;
    activeCookingCancel = null;
    cancel();
  }
  isAnimatingWin = false;
  dom.doneBtn.disabled = false;
}

function clearVesselCompletely() {
  cancelActiveFlights();
  cancelActiveCooking();
  resetLivingVessel({
    vesselBtn: dom.vesselBtn,
    vesselBackEl: dom.vesselBack,
    vesselInteriorEl: dom.vesselInterior,
    vesselContentsEl: dom.vesselContents,
    vesselFxEl: dom.vesselFx
  });
}

function announce(text) {
  dom.srAnnounce.textContent = "";
  requestAnimationFrame(() => {
    dom.srAnnounce.textContent = text;
  });
}

function renderStars(el, count) {
  el.innerHTML = Array.from({ length: 3 }, (_, idx) => (idx < count ? STAR_LIT_SVG : STAR_DIM_SVG)).join("");
}

function syncAudioButtons() {
  const { musicOn, soundOn } = audio.getState();
  state.musicOn = musicOn;
  state.soundOn = soundOn;

  dom.soundToggle.setAttribute("aria-pressed", String(soundOn));
  dom.soundToggle.setAttribute("aria-label", soundOn ? "Выключить звуковые эффекты" : "Включить звуковые эффекты");
  dom.musicToggle.setAttribute("aria-pressed", String(musicOn));
  dom.musicToggle.setAttribute("aria-label", musicOn ? "Выключить фоновую музыку" : "Включить фоновую музыку");

  dom.settingsSoundToggle.setAttribute("aria-pressed", String(soundOn));
  dom.settingsSoundToggle.textContent = soundOn ? "Вкл" : "Выкл";
  dom.settingsMusicToggle.setAttribute("aria-pressed", String(musicOn));
  dom.settingsMusicToggle.textContent = musicOn ? "Вкл" : "Выкл";
}

function renderHeaderStats() {
  const level = currentLevelObj();
  const levelResult = state.completedLevels[String(level.id)];
  const currentStars = levelResult ? levelResult.stars : 0;

  dom.levelsBar.innerHTML = "";
  for (const lvl of LEVELS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "level-dot";
    btn.textContent = String(lvl.id);
    const isDone = !!state.completedLevels[String(lvl.id)];
    const isActive = lvl.id === level.id && !state.finishedAll;
    if (isActive) {
      btn.classList.add("is-active");
      btn.setAttribute("aria-current", "step");
      btn.setAttribute("aria-label", `Текущий уровень ${lvl.id}: ${lvl.title}`);
    } else if (isDone) {
      btn.classList.add("is-done");
      btn.disabled = true;
      btn.setAttribute("aria-label", `Уровень ${lvl.id} пройден (${lvl.title})`);
    } else {
      btn.classList.add("is-locked");
      btn.disabled = true;
      btn.setAttribute("aria-label", `Уровень ${lvl.id} пока закрыт`);
    }
    dom.levelsBar.appendChild(btn);
  }

  renderStars(dom.topStars, currentStars);
  dom.topScoreValue.textContent = state.totalScore.toLocaleString("ru-RU");
  dom.completedCountValue.textContent = String(Object.keys(state.completedLevels).length);
  dom.totalScoreValue.textContent = state.totalScore.toLocaleString("ru-RU");
}

function renderSidePanel() {
  const level = currentLevelObj();
  const winData = state.completedLevels[String(level.id)];

  dom.selectedHeading.textContent = level.vesselPrepositional;
  dom.selectedGrid.innerHTML = "";

  if (state.selected.length === 0) {
    const empty = document.createElement("p");
    empty.className = "selected-empty";
    empty.textContent = "Продукты ещё не добавлены.";
    dom.selectedGrid.appendChild(empty);
  } else {
    for (const id of state.selected) {
      const tileData = currentTiles.find((t) => t.id === id);
      if (!tileData) continue;
      const mini = document.createElement("span");
      mini.className = "selected-mini";
      mini.title = tileData.name;
      const img = document.createElement("img");
      img.src = itemImgPath(tileData.imgKey);
      img.alt = tileData.name;
      mini.appendChild(img);
      dom.selectedGrid.appendChild(mini);
    }
  }

  if (isAnimatingWin) {
    const cookingProfile = getCookingProfile(level.id);
    renderStars(dom.sideStars, 0);
    dom.sideRibbon.textContent = cookingProfile.ribbon;
    dom.sideBody.innerHTML = `<p class="side-status is-cooking-status">${cookingProfile.status}</p>`;
    dom.doneBtn.textContent = "Готовим...";
    dom.doneBtn.disabled = true;
    dom.doneBtn.dataset.mode = "cooking";
  } else if (winData) {
    renderStars(dom.sideStars, winData.stars);
    dom.sideRibbon.textContent = "Отлично!";
    dom.sideBody.innerHTML = `
      <div class="side-dish-preview${squareLevels.has(level.id) ? " is-square" : ""}">
        <img src="${level.dishImage}" alt="${level.dishAlt}">
      </div>
      <p class="side-status">${level.successText}</p>
      <p class="side-points">+${winData.points.toLocaleString("ru-RU")} очков</p>
    `;
    dom.doneBtn.textContent = level.id < 10 ? "Далее ▶" : "Итоги ▶";
    dom.doneBtn.disabled = false;
    dom.doneBtn.dataset.mode = "next";
  } else {
    renderStars(dom.sideStars, 0);
    dom.sideRibbon.textContent = "Ваш ход";
    const moveHint = level.vesselType === "pizza-tray"
      ? "Выберите нужные продукты и выложите на основу для пиццы."
      : `Выберите нужные продукты и отправьте в ${level.vesselAccusative}.`;
    dom.sideBody.innerHTML = `<p class="side-status">${moveHint}</p>`;
    dom.doneBtn.textContent = "Готово";
    dom.doneBtn.disabled = false;
    dom.doneBtn.dataset.mode = "check";
  }
}

async function renderVesselContents(newlyLandedId = null) {
  const level = currentLevelObj();
  const vesselConfig = getVesselConfig(level.id);
  const isCompleted = !!state.completedLevels[String(level.id)];

  await renderLivingVesselContents({
    levelId: level.id,
    vesselConfig,
    vesselBackEl: dom.vesselBack,
    vesselInteriorEl: dom.vesselInterior,
    vesselContentsEl: dom.vesselContents,
    vesselFxEl: dom.vesselFx,
    selectedIds: state.selected,
    tiles: currentTiles,
    itemImgPathFn: itemImgPath,
    newlyLandedId,
    isCompleted,
    isCooking: isAnimatingWin
  });
}

function renderTileStates() {
  const tiles = dom.board.querySelectorAll(".tile");
  for (const btn of tiles) {
    const id = btn.dataset.id;
    const isAdded = state.selected.includes(id);
    const isPending = state.pending === id && !isAdded;
    btn.classList.toggle("added", isAdded);
    btn.classList.toggle("pending", isPending);
    btn.setAttribute("aria-pressed", String(isPending || isAdded));
    btn.disabled = isAdded;
  }
  const lvl = currentLevelObj();
  dom.pendingCue.textContent = state.pending
    ? `Продукт выбран. Нажмите на ${lvl.vesselAccusative || "посуду"}, чтобы добавить его.`
    : "";
}

function renderLevel() {
  clearVesselCompletely();
  const level = currentLevelObj();
  currentTiles = getLevelTiles(level);

  dom.levelLabel.textContent = `Уровень ${level.id} из 10`;
  dom.dishTitle.textContent = level.title;
  dom.dishImg.src = level.dishImage;
  dom.dishImg.alt = level.dishAlt;
  dom.dishFrame.classList.toggle("is-square", squareLevels.has(level.id));
  dom.taskCopy.textContent = level.taskCopy;
  dom.vesselNote.textContent =
    level.vesselType === "pizza-tray"
      ? "Основа для пиццы уже на противне. Добавьте соус и начинку."
      : `Нажмите на продукт и затем на ${level.vesselAccusative || "посуду"}, либо перетащите его в центр.`;

  // Сбрасываем дополнительные слои посуды перед перерисовкой уровня
  dom.vesselInterior.querySelectorAll(".bowl-inner-depth, .vessel-surface, .liquid-submerge-veil, .vessel-cooked-dish, .bowl-oil-sheen, .bowl-herb-layer").forEach((n) => n.remove());
  dom.vesselContents.classList.remove("is-tossing", "is-morphing-raw", "is-morphed-out");

  const layers = getVesselLayers(level.id);

  dom.vesselBack.innerHTML = layers.backHtml;
  dom.vesselFront.innerHTML = layers.frontHtml;
  dom.vesselInterior.className = `vessel-interior ${layers.interiorClass}`;
  dom.vesselInterior.style.clipPath = layers.config.interiorClip;
  dom.vesselInterior.style.webkitClipPath = layers.config.interiorClip;
  dom.vesselFx.innerHTML = "";
  dom.vesselBtn.setAttribute("aria-label", `Добавить выбранный продукт в ${level.vesselAccusative}`);
  dom.vesselBtn.classList.remove(
    "is-cooking",
    "is-cooking-active",
    "is-finished-glow",
    "is-drop-target",
    "is-receiving",
    "is-receiving-bowl",
    "is-tossing-bowl"
  );

  warmCutouts(currentTiles, itemImgPath);

  dom.board.querySelectorAll(".tile").forEach((n) => n.remove());

  currentTiles.forEach((tileData, idx) => {
    const [row, col] = POSITIONS[idx];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tile";
    btn.dataset.id = tileData.id;
    btn.dataset.row = String(row);
    btn.dataset.col = String(col);
    btn.style.gridRow = String(row);
    btn.style.gridColumn = String(col);
    btn.setAttribute("aria-label", tileData.name);

    const img = document.createElement("img");
    img.src = itemImgPath(tileData.imgKey);
    img.alt = "";
    img.width = 180;
    img.height = 180;
    img.draggable = false;
    btn.appendChild(img);

    bindTileEvents(btn, tileData);
    dom.board.appendChild(btn);
  });

  renderHeaderStats();
  renderVesselContents();
  renderTileStates();
  renderSidePanel();
}

function showTooltipForElement(el, text) {
  if (!text) return;
  const r = el.getBoundingClientRect();
  dom.tooltip.textContent = text;
  dom.tooltip.classList.add("show");
  const w = dom.tooltip.offsetWidth || 120;
  const minX = w / 2 + 8;
  const maxX = window.innerWidth - w / 2 - 8;
  const cx = Math.min(Math.max(r.left + r.width / 2, minX), Math.max(minX, maxX));
  const cy = Math.max(46, r.top - 8);
  dom.tooltip.style.left = `${cx}px`;
  dom.tooltip.style.top = `${cy}px`;
}

function showTooltipAtPoint(x, y, text) {
  if (!text) return;
  dom.tooltip.textContent = text;
  dom.tooltip.classList.add("show");
  const w = dom.tooltip.offsetWidth || 120;
  const minX = w / 2 + 8;
  const maxX = window.innerWidth - w / 2 - 8;
  const cx = Math.min(Math.max(x, minX), Math.max(minX, maxX));
  const cy = Math.max(52, y - 34);
  dom.tooltip.style.left = `${cx}px`;
  dom.tooltip.style.top = `${cy}px`;
}

function hideTooltip() {
  dom.tooltip.classList.remove("show");
}

function setPending(id) {
  state.pending = id;
  renderTileStates();
}

function isPointInsideVessel(clientX, clientY) {
  const r = dom.vesselBtn.getBoundingClientRect();
  const inBox = clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
  if (inBox) return true;
  const hit = document.elementFromPoint(clientX, clientY);
  return !!(hit && (hit === dom.vesselBtn || dom.vesselBtn.contains(hit)));
}

function createGhost(imgKey, x, y) {
  removeGhost();
  const el = document.createElement("div");
  el.className = "drag-ghost";
  const img = document.createElement("img");
  img.src = itemImgPath(imgKey);
  img.alt = "";
  el.appendChild(img);
  document.body.appendChild(el);
  dragGhost = el;
  moveGhost(x, y);
}

function moveGhost(x, y) {
  if (!dragGhost) return;
  dragGhost.style.left = `${x}px`;
  dragGhost.style.top = `${y}px`;
}

function removeGhost() {
  if (dragGhost) {
    dragGhost.remove();
    dragGhost = null;
  }
  dom.vesselBtn.classList.remove("is-drop-target");
}

function addIngredient(id, sourceTileEl = null, dropPoint = null) {
  const level = currentLevelObj();
  if (!id || isAnimatingWin || state.completedLevels[String(level.id)] || state.selected.includes(id)) {
    return;
  }
  const tileData = currentTiles.find((t) => t.id === id);
  if (!tileData) return;

  audio.unlock();
  if (!state.started) {
    state.started = true;
    recordGameStart();
  }

  state.selected.push(id);
  state.pending = null;
  hideTooltip();
  saveProgress();
  renderTileStates();
  renderSidePanel();
  announce(`Добавлено: ${tileData.name}`);

  if (sourceTileEl && !reduceMotion()) {
    audio.play("launch");
  }

  const vesselConfig = getVesselConfig(level.id);
  const solidSlotIndex = Math.max(0, state.selected.filter((sid) => getIngredientBehavior(sid) === "solid").length - 1);
  let cancelFn = () => {};
  cancelFn = flyCutoutToBowl({
    id,
    levelId: level.id,
    vesselConfig,
    imgKey: tileData.imgKey,
    imgSrc: itemImgPath(tileData.imgKey),
    sourceEl: sourceTileEl,
    startPoint: dropPoint,
    vesselBtn: dom.vesselBtn,
    vesselInteriorEl: dom.vesselInterior,
    vesselContentsEl: dom.vesselContents,
    vesselFxEl: dom.vesselFx,
    slotIndex: solidSlotIndex,
    reduceMotion: reduceMotion(),
    onLand: async (behavior) => {
      activeFlightCancels.delete(cancelFn);
      audio.play("drop", { behavior, vesselType: level.vesselType });
      await renderVesselContents(id);
    }
  });
  activeFlightCancels.add(cancelFn);
}

function moveFocusByArrow(currentBtn, key) {
  const tiles = [...dom.board.querySelectorAll(".tile:not(.added)")];
  if (!tiles.length) return;
  const r = Number(currentBtn.dataset.row);
  const c = Number(currentBtn.dataset.col);
  const dr = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0;
  const dc = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;

  let stepR = r + dr;
  let stepC = c + dc;
  while (stepR >= 1 && stepR <= 6 && stepC >= 1 && stepC <= 6) {
    const match = tiles.find((t) => Number(t.dataset.row) === stepR && Number(t.dataset.col) === stepC);
    if (match) {
      match.focus();
      return;
    }
    stepR += dr;
    stepC += dc;
  }
}

function bindTileEvents(btn, tileData) {
  btn.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && !drag && !btn.classList.contains("added")) {
      showTooltipForElement(btn, tileData.name);
    }
  });

  btn.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && !drag) {
      hideTooltip();
    }
  });

  btn.addEventListener("focus", () => {
    if (!lastInputWasPointer && !drag && !btn.classList.contains("added")) {
      showTooltipForElement(btn, tileData.name);
    }
  });

  btn.addEventListener("blur", () => {
    if (!drag) hideTooltip();
  });

  btn.addEventListener("keydown", (e) => {
    lastInputWasPointer = false;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      moveFocusByArrow(btn, e.key);
      return;
    }
    if ((e.key === "Enter" || e.key === " ") && !btn.classList.contains("added")) {
      e.preventDefault();
      audio.unlock();
      if (state.pending === tileData.id) {
        setPending(null);
      } else {
        setPending(tileData.id);
        audio.play("select");
        announce(`Выбран продукт: ${tileData.name}. Нажмите Enter на посуде.`);
      }
    }
  });

  btn.addEventListener("click", () => {
    if (suppressNextTileClick) {
      suppressNextTileClick = false;
      return;
    }
    const level = currentLevelObj();
    if (isAnimatingWin || state.completedLevels[String(level.id)] || state.selected.includes(tileData.id)) return;
    audio.unlock();
    if (state.pending === tileData.id) {
      setPending(null);
    } else {
      setPending(tileData.id);
      audio.play("select");
      announce(`Выбран продукт ${tileData.name}`);
    }
  });

  btn.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const level = currentLevelObj();
    if (isAnimatingWin || state.completedLevels[String(level.id)] || state.selected.includes(tileData.id)) return;

    e.preventDefault();
    lastInputWasPointer = true;
    audio.unlock();

    if (e.pointerType !== "mouse") {
      showTooltipAtPoint(e.clientX, e.clientY, tileData.name);
    } else {
      hideTooltip();
    }

    drag = {
      id: tileData.id,
      tileData,
      btn,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      started: false
    };

    try {
      btn.setPointerCapture(e.pointerId);
    } catch {
      // Без pointer capture тоже отработаем на window
    }

    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp, { once: true });
    window.addEventListener("pointercancel", onPointerCancel, { once: true });
  });
}

function onPointerMove(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
  if (dist > 10 && !drag.started) {
    drag.started = true;
    hideTooltip();
    createGhost(drag.tileData.imgKey, e.clientX, e.clientY);
  }
  if (drag.started) {
    e.preventDefault();
    moveGhost(e.clientX, e.clientY);
    dom.vesselBtn.classList.toggle("is-drop-target", isPointInsideVessel(e.clientX, e.clientY));
  }
}

function cleanupPointerListeners() {
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerup", onPointerUp);
  window.removeEventListener("pointercancel", onPointerCancel);
}

function onPointerUp(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const d = drag;
  drag = null;
  cleanupPointerListeners();
  hideTooltip();
  suppressNextTileClick = true;
  setTimeout(() => {
    suppressNextTileClick = false;
  }, 60);

  const droppedInside = d.started && isPointInsideVessel(e.clientX, e.clientY);
  removeGhost();

  if (droppedInside) {
    addIngredient(d.id, null, { x: e.clientX, y: e.clientY });
    return;
  }

  if (!d.started) {
    if (state.pending === d.id) {
      setPending(null);
    } else {
      setPending(d.id);
      audio.play("select");
      announce(`Выбран продукт ${d.tileData.name}`);
    }
  } else {
    renderTileStates();
  }
}

function onPointerCancel(e) {
  if (!drag || (e.pointerId && e.pointerId !== drag.pointerId)) return;
  drag = null;
  cleanupPointerListeners();
  hideTooltip();
  removeGhost();
  renderTileStates();
}

async function checkAttempt() {
  const level = currentLevelObj();
  if (isAnimatingWin) return;

  if (state.completedLevels[String(level.id)]) {
    goToNextOrFinale();
    return;
  }

  cancelActiveFlights();

  audio.unlock();
  if (!state.started) {
    state.started = true;
    recordGameStart();
  }

  const req = new Set(level.required);
  const actual = new Set(state.selected);
  const isCorrect = actual.size === req.size && [...req].every((id) => actual.has(id));

  if (!isCorrect) {
    state.attempts += 1;
    state.selected = [];
    state.pending = null;
    saveProgress();
    clearVesselCompletely();
    renderTileStates();
    renderSidePanel();
    audio.play("error");
    openModal(dom.errorModal);
    return;
  }

  await renderVesselContents();
  if (isAnimatingWin || state.completedLevels[String(level.id)]) return;

  const reward = calcAttemptReward(state.attempts);
  const cookingProfile = getCookingProfile(level.id);

  isAnimatingWin = true;
  state.pending = null;
  renderTileStates();
  renderSidePanel();
  announce(cookingProfile.status);
  audio.play("cook", { levelId: level.id, style: cookingProfile.style, category: cookingProfile.category });

  const vesselConfig = getVesselConfig(level.id);
  const cookingRun = playVesselCookingFinale({
    levelId: level.id,
    vesselConfig,
    vesselBtn: dom.vesselBtn,
    vesselInteriorEl: dom.vesselInterior,
    vesselContentsEl: dom.vesselContents,
    vesselFxEl: dom.vesselFx,
    kind: vesselConfig.kind,
    reduceMotion: reduceMotion()
  });
  activeCookingCancel = cookingRun.cancel;

  cookingRun.promise.then(async (completed) => {
    if (!completed) return;
    activeCookingCancel = null;
    isAnimatingWin = false;

    state.completedLevels[String(level.id)] = {
      points: reward.points,
      stars: reward.stars,
      attemptNo: reward.attemptNo
    };
    state.totalScore += reward.points;
    state.totalStars += reward.stars;
    if (level.id === 10) {
      state.finishedAll = true;
    }
    saveProgress();
    recordBestScore(state.totalScore);
    trackEvent("level_complete", { levelId: level.id, points: reward.points, stars: reward.stars, attemptNo: reward.attemptNo });
    if (level.id === 10) {
      recordFullCompletion(state.totalScore);
    }

    renderHeaderStats();
    renderSidePanel();
    renderTileStates();
    await renderVesselContents();
    showLevelSuccessModal(level, reward);
  });
}

function showLevelSuccessModal(level, reward) {
  renderStars(dom.successStars, reward.stars);
  dom.successTitle.textContent = level.successText;
  dom.successDishWrap.classList.toggle("is-square", squareLevels.has(level.id));
  dom.successDishImg.src = level.dishImage;
  dom.successDishImg.alt = level.dishAlt;
  dom.successSubtext.textContent = level.successSubtext;
  dom.successPoints.textContent = `+${reward.points.toLocaleString("ru-RU")} очков`;
  dom.successAttemptNote.textContent = `Пройдено с ${reward.attemptNo}-й попытки`;
  dom.nextLevelBtn.textContent = level.id < 10 ? "Следующий уровень ▶" : "Открыть итоги ▶";
  audio.play(level.id === 10 ? "finale" : "win");
  openModal(dom.successModal);
}

function goToNextOrFinale() {
  closeAllModals();
  if (state.currentLevel < 10) {
    state.currentLevel += 1;
    state.selected = [];
    state.pending = null;
    state.attempts = 0;
    saveProgress();
    audio.play("transition");
    renderLevel();
  } else {
    state.finishedAll = true;
    saveProgress();
    showFinaleModal();
  }
}

function showFinaleModal() {
  dom.finaleScore.textContent = state.totalScore.toLocaleString("ru-RU");
  dom.finaleStars.textContent = `${state.totalStars} / 30`;
  dom.finaleGallery.innerHTML = "";
  for (const lvl of LEVELS) {
    const thumb = document.createElement("div");
    thumb.className = "finale-thumb";
    thumb.title = `${lvl.id}. ${lvl.title}`;
    const img = document.createElement("img");
    img.src = lvl.dishImage;
    img.alt = lvl.title;
    thumb.appendChild(img);
    dom.finaleGallery.appendChild(thumb);
  }
  openModal(dom.finaleModal);
}

function startFreshGame() {
  cancelActiveFlights();
  cancelActiveCooking();
  const keepAudio = { musicOn: state.musicOn, soundOn: state.soundOn, musicDefaultV2: true };
  state = { ...defaultProgress(), ...keepAudio, started: true };
  saveProgress();
  recordGameStart();
  closeAllModals();
  renderLevel();
}

function openWelcomeMenu() {
  const saved = hasSavedRun();
  dom.continueBtn.hidden = !saved;
  if (state.finishedAll) {
    dom.welcomeTitle.textContent = "Chef’s Challenge — пройдено!";
    dom.welcomeLead.textContent = "Вы уже прошли все 10 блюд в этой игре. Можете посмотреть итоговый результат или начать новое прохождение.";
    dom.continueBtn.textContent = "Посмотреть итоги";
  } else if (saved) {
    const lvl = currentLevelObj();
    dom.welcomeTitle.textContent = "С возвращением, шеф!";
    dom.welcomeLead.textContent = `Мы сохранили ваш прогресс: уровень ${lvl.id} («${lvl.title}»), общий счёт ${state.totalScore.toLocaleString("ru-RU")}.`;
    dom.continueBtn.textContent = "Продолжить игру";
  } else {
    dom.welcomeTitle.textContent = "Chef’s Challenge";
    dom.welcomeLead.textContent = "Проверьте кулинарную интуицию: приготовьте 10 блюд одно за другим, выбирая точные ингредиенты без подсказок и таймера.";
  }
  openModal(dom.welcomeModal);
}

function handleNewGameClick() {
  audio.unlock();
  audio.play("click");
  if (hasSavedRun()) {
    openModal(dom.confirmNewModal);
  } else {
    startFreshGame();
  }
}

function openStatsModal() {
  audio.play("click");
  const local = readLocalStats();
  dom.statStarts.textContent = String(local.starts);
  dom.statBestScore.textContent = local.bestScore.toLocaleString("ru-RU");
  dom.statFullRuns.textContent = String(local.fullCompletions);
  openModal(dom.statsModal);
}

function openModal(modalEl) {
  closeAllModals();
  modalEl.classList.add("show");
  const focusable = modalEl.querySelector("button:not([hidden]), a");
  if (focusable) focusable.focus();
}

function closeAllModals() {
  [
    dom.welcomeModal,
    dom.errorModal,
    dom.successModal,
    dom.finaleModal,
    dom.statsModal,
    dom.settingsModal,
    dom.confirmNewModal
  ].forEach((m) => m.classList.remove("show"));
}

// ── Привязка глобальных обработчиков ──
dom.vesselBtn.addEventListener("pointerdown", () => hideTooltip());
dom.vesselBtn.addEventListener("click", () => {
  if (state.pending) {
    const tileEl = dom.board.querySelector(`.tile[data-id="${state.pending}"]`);
    addIngredient(state.pending, tileEl);
  }
});
dom.vesselBtn.addEventListener("keydown", (e) => {
  lastInputWasPointer = false;
  if ((e.key === "Enter" || e.key === " ") && state.pending) {
    e.preventDefault();
    const tileEl = dom.board.querySelector(`.tile[data-id="${state.pending}"]`);
    addIngredient(state.pending, tileEl);
  }
});

dom.doneBtn.addEventListener("click", checkAttempt);
dom.errorRetryBtn.addEventListener("click", () => {
  closeAllModals();
  if (!state.selected.length && !state.completedLevels[String(currentLevelObj().id)]) {
    clearVesselCompletely();
    renderTileStates();
    renderSidePanel();
  }
});
dom.nextLevelBtn.addEventListener("click", goToNextOrFinale);

dom.menuOpenBtn.addEventListener("click", () => {
  audio.play("click");
  openWelcomeMenu();
});
dom.statsOpenBtn.addEventListener("click", openStatsModal);
dom.statsCloseBtn.addEventListener("click", () => closeAllModals());

dom.continueBtn.addEventListener("click", () => {
  audio.unlock();
  audio.play("click");
  closeAllModals();
  if (state.finishedAll) {
    showFinaleModal();
  }
});
dom.newGameBtn.addEventListener("click", handleNewGameClick);
dom.finaleNewGameBtn.addEventListener("click", () => startFreshGame());

dom.confirmCancelBtn.addEventListener("click", () => openWelcomeMenu());
dom.confirmAcceptBtn.addEventListener("click", () => startFreshGame());

const onToggleSound = () => {
  audio.unlock();
  audio.setSound(!audio.getState().soundOn);
  syncAudioButtons();
  saveProgress();
};
const onToggleMusic = () => {
  audio.unlock();
  audio.setMusic(!audio.getState().musicOn);
  syncAudioButtons();
  saveProgress();
};

dom.soundToggle.addEventListener("click", onToggleSound);
dom.musicToggle.addEventListener("click", onToggleMusic);
dom.settingsSoundToggle.addEventListener("click", onToggleSound);
dom.settingsMusicToggle.addEventListener("click", onToggleMusic);

dom.settingsOpen.addEventListener("click", () => {
  audio.play("click");
  openModal(dom.settingsModal);
});
dom.settingsCloseBtn.addEventListener("click", () => closeAllModals());
dom.settingsMenuBtn.addEventListener("click", () => openWelcomeMenu());

window.addEventListener("keydown", () => {
  lastInputWasPointer = false;
}, true);

window.addEventListener("pointerdown", () => {
  lastInputWasPointer = true;
}, true);

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeAllModals();
    hideTooltip();
  }
});

// ── Инициализация ──
syncAudioButtons();
renderLevel();

const params = new URLSearchParams(window.location.search);
const action = params.get("action");

if (action === "continue" && hasSavedRun()) {
  if (state.finishedAll) {
    showFinaleModal();
  }
} else if (action === "new") {
  if (hasSavedRun()) {
    openModal(dom.confirmNewModal);
  } else {
    startFreshGame();
  }
} else {
  openWelcomeMenu();
}
