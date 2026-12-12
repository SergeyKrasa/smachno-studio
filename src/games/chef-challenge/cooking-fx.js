// Анимации полёта ингредиентов по плавной дуге, всплесков/пара по типу посуды и финального приготовления.

function quadBezier(p0, p1, p2, t) {
  const mt = 1 - t;
  return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function spawnFxNode(container, className, styleObj = {}, lifetimeMs = 620) {
  if (!container) return null;
  const el = document.createElement("span");
  el.className = className;
  for (const [k, v] of Object.entries(styleObj)) {
    el.style[k] = v;
  }
  container.appendChild(el);
  setTimeout(() => {
    if (el.isConnected) el.remove();
  }, lifetimeMs);
  return el;
}

export function triggerVesselReaction({
  vesselBtn,
  vesselFxEl,
  vesselType = "salad-bowl",
  slot = { left: 50, top: 43 },
  isSauceSplash = false,
  reduceMotion = false
}) {
  if (vesselBtn) {
    vesselBtn.classList.remove("is-receiving");
    void vesselBtn.offsetWidth;
    vesselBtn.classList.add("is-receiving");
    clearTimeout(vesselBtn._recvTimer);
    vesselBtn._recvTimer = setTimeout(() => {
      vesselBtn.classList.remove("is-receiving");
    }, 340);
  }

  if (reduceMotion || !vesselFxEl) return;

  const lx = `${slot.left}%`;
  const ly = `${slot.top}%`;

  if (vesselType === "soup-pot") {
    spawnFxNode(vesselFxEl, "fx-ripple", { left: lx, top: ly }, 640);
    spawnFxNode(vesselFxEl, "fx-ripple is-second", { left: lx, top: ly }, 720);
    spawnFxNode(vesselFxEl, "fx-steam", { left: `${slot.left - 5}%`, top: `${slot.top - 4}%` }, 820);
    spawnFxNode(vesselFxEl, "fx-steam is-delayed", { left: `${slot.left + 6}%`, top: `${slot.top - 2}%` }, 900);
  } else if (vesselType === "kazan" || vesselType === "roaster" || vesselType === "braiser") {
    spawnFxNode(vesselFxEl, "fx-steam", { left: lx, top: `${slot.top - 4}%` }, 820);
    spawnFxNode(vesselFxEl, "fx-steam is-delayed", { left: `${slot.left + 7}%`, top: `${slot.top - 2}%` }, 900);
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + 0.4;
      spawnFxNode(
        vesselFxEl,
        "fx-crumb",
        {
          left: lx,
          top: ly,
          "--dx": `${Math.cos(angle) * 26}px`,
          "--dy": `${Math.sin(angle) * 18 - 10}px`
        },
        520
      );
    }
  } else if (vesselType === "pizza-tray") {
    spawnFxNode(
      vesselFxEl,
      isSauceSplash ? "fx-sauce-bloom" : "fx-dust-ring",
      { left: isSauceSplash ? "50%" : lx, top: isSauceSplash ? "50%" : ly },
      680
    );
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + 0.25;
      spawnFxNode(
        vesselFxEl,
        "fx-sparkle",
        {
          left: lx,
          top: ly,
          "--dx": `${Math.cos(angle) * 24}px`,
          "--dy": `${Math.sin(angle) * 24}px`
        },
        560
      );
    }
  } else if (vesselType === "pie-pan") {
    spawnFxNode(vesselFxEl, "fx-batter-wave", { left: lx, top: ly }, 600);
    spawnFxNode(vesselFxEl, "fx-sparkle", { left: lx, top: ly, "--dx": "-16px", "--dy": "-18px" }, 540);
    spawnFxNode(vesselFxEl, "fx-sparkle", { left: lx, top: ly, "--dx": "18px", "--dy": "-14px" }, 540);
  } else {
    // Салатница: свежий отблеск и лёгкие брызги свежести
    spawnFxNode(vesselFxEl, "fx-fresh-ring", { left: lx, top: ly }, 560);
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      spawnFxNode(
        vesselFxEl,
        "fx-sparkle",
        {
          left: lx,
          top: ly,
          "--dx": `${Math.cos(angle) * 24}px`,
          "--dy": `${Math.sin(angle) * 18 - 8}px`
        },
        540
      );
    }
  }
}

export function flyIngredientToVessel({
  sourceEl,
  startPoint,
  vesselBtn,
  vesselInteriorEl,
  vesselFxEl,
  imgSrc,
  slot = { left: 50, top: 43, rot: 0, scale: 1 },
  shortDrop = false,
  reduceMotion = false,
  onLand
}) {
  if (reduceMotion || (!sourceEl && !startPoint) || !vesselBtn || !vesselInteriorEl) {
    onLand?.();
    return () => {};
  }

  const vr = vesselBtn.getBoundingClientRect();
  if (!vr.width || !vr.height) {
    onLand?.();
    return () => {};
  }

  let sx;
  let sy;
  let startSize;
  if (sourceEl) {
    const sr = sourceEl.getBoundingClientRect();
    sx = sr.left + sr.width / 2;
    sy = sr.top + sr.height / 2;
    startSize = Math.min(sr.width, sr.height) * 0.84;
  } else {
    sx = startPoint.x;
    sy = startPoint.y;
    startSize = Math.min(vr.width, vr.height) * 0.34;
  }

  const tx = vr.left + (slot.left / 100) * vr.width;
  const ty = vr.top + (slot.top / 100) * vr.height;
  const endSize = Math.max(36, Math.min(60, vr.width * 0.21)) * (slot.scale || 1);

  // Контрольная точка дуги Безье: высокий плавный навес сверху для «влёта» внутрь чаши/кастрюли
  const chordDist = Math.hypot(tx - sx, ty - sy);
  const arcLift = shortDrop ? Math.min(46, chordDist * 0.45 + 18) : Math.min(110, Math.max(48, chordDist * 0.36));
  const cx = (sx + tx) / 2;
  const cy = Math.min(sy, ty) - arcLift;

  const flyWrap = document.createElement("div");
  flyWrap.className = "fly-ingredient";
  flyWrap.style.width = `${startSize}px`;
  flyWrap.style.height = `${startSize}px`;
  flyWrap.style.left = `${sx}px`;
  flyWrap.style.top = `${sy}px`;

  const flyImg = document.createElement("img");
  flyImg.src = imgSrc;
  flyImg.alt = "";
  flyWrap.appendChild(flyImg);
  document.body.appendChild(flyWrap);

  const durationMs = shortDrop ? 260 : 480;
  const startRot = sx < tx ? -14 : 14;
  const endRot = slot.rot || 0;
  const startTime = performance.now();
  let cancelled = false;
  let rafId = 0;

  function step(now) {
    if (cancelled) return;
    const rawT = Math.min(1, (now - startTime) / durationMs);
    const t = easeOutCubic(rawT);

    const x = quadBezier(sx, cx, tx, t);
    const y = quadBezier(sy, cy, ty, t);

    // Небольшой «подлёт» масштаба в пике траектории, затем погружение к размеру ингредиента
    const peakBoost = 1 + Math.sin(rawT * Math.PI) * (shortDrop ? 0.12 : 0.24);
    const size = (startSize + (endSize - startSize) * t) * peakBoost;
    const rot = startRot + (endRot - startRot) * t;

    flyWrap.style.width = `${size}px`;
    flyWrap.style.height = `${size}px`;
    flyWrap.style.left = `${x}px`;
    flyWrap.style.top = `${y}px`;
    flyWrap.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;
    // На последних 18% траектории плавно ныряет внутрь за передний бортик
    flyWrap.style.opacity = rawT > 0.84 ? String(Math.max(0.2, 1 - (rawT - 0.84) * 5)) : "1";

    if (rawT < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      if (flyWrap.isConnected) flyWrap.remove();
      if (vesselFxEl && vesselFxEl.isConnected) {
        onLand?.();
      }
    }
  }

  rafId = requestAnimationFrame(step);

  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (flyWrap.isConnected) flyWrap.remove();
  };
}

export function triggerCookingFinale({
  vesselBtn,
  vesselFxEl,
  vesselType = "salad-bowl",
  reduceMotion = false
}) {
  if (!vesselBtn) return;
  vesselBtn.classList.remove("is-cooking");
  void vesselBtn.offsetWidth;
  vesselBtn.classList.add("is-cooking");

  if (reduceMotion || !vesselFxEl) return;

  spawnFxNode(vesselFxEl, "fx-finale-halo", { left: "50%", top: "48%" }, 940);

  if (vesselType === "soup-pot" || vesselType === "kazan" || vesselType === "roaster" || vesselType === "braiser") {
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        if (!vesselFxEl.isConnected) return;
        spawnFxNode(
          vesselFxEl,
          "fx-steam",
          { left: `${36 + i * 9}%`, top: "38%" },
          880
        );
      }, i * 110);
    }
  }

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    setTimeout(() => {
      if (!vesselFxEl.isConnected) return;
      spawnFxNode(
        vesselFxEl,
        "fx-sparkle is-gold",
        {
          left: "50%",
          top: "46%",
          "--dx": `${Math.cos(angle) * 62}px`,
          "--dy": `${Math.sin(angle) * 44 - 12}px`
        },
        720
      );
    }, i * 55);
  }
}
