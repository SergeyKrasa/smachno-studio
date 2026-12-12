// Локальная статистика браузера и точка подключения будущей общей статистики.
// Для статического сайта общие счётчики всех посетителей недоступны без отдельного сервера.

const PLAYER_ID_KEY = "smachnoChefChallengePlayerId_v1";
const LOCAL_STATS_KEY = "smachnoChefChallengeLocalStats_v2";

export const STATS_CONFIG = {
  endpoint: null, // Пример будущего бесплатного обработчика: Cloudflare Worker / Vercel Edge / Supabase Edge Function
  globalAvailable: false
};

function generateAnonymousId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function getAnonymousPlayerId() {
  try {
    let id = localStorage.getItem(PLAYER_ID_KEY);
    if (!id) {
      id = generateAnonymousId();
      localStorage.setItem(PLAYER_ID_KEY, id);
    }
    return id;
  } catch {
    return generateAnonymousId();
  }
}

export function readLocalStats() {
  const fallback = { starts: 0, bestScore: 0, fullCompletions: 0, lastPlayedAt: null };
  try {
    const raw = localStorage.getItem(LOCAL_STATS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      starts: Number(parsed?.starts) || 0,
      bestScore: Number(parsed?.bestScore) || 0,
      fullCompletions: Number(parsed?.fullCompletions) || 0,
      lastPlayedAt: parsed?.lastPlayedAt || null
    };
  } catch {
    return fallback;
  }
}

function writeLocalStats(stats) {
  try {
    localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(stats));
  } catch {
    // Приватный режим или ограничения хранилища — тихо пропускаем
  }
  return stats;
}

export function recordGameStart() {
  const cur = readLocalStats();
  cur.starts += 1;
  cur.lastPlayedAt = new Date().toISOString();
  writeLocalStats(cur);
  trackEvent("game_start", { starts: cur.starts });
  return cur;
}

export function recordBestScore(score) {
  const cur = readLocalStats();
  if (score > cur.bestScore) {
    cur.bestScore = score;
  }
  cur.lastPlayedAt = new Date().toISOString();
  writeLocalStats(cur);
  return cur;
}

export function recordFullCompletion(totalScore) {
  const cur = readLocalStats();
  cur.fullCompletions += 1;
  if (totalScore > cur.bestScore) {
    cur.bestScore = totalScore;
  }
  cur.lastPlayedAt = new Date().toISOString();
  writeLocalStats(cur);
  trackEvent("game_complete", { totalScore });
  return cur;
}

export function trackEvent(eventName, payload = {}) {
  if (!STATS_CONFIG.endpoint) return;
  const body = JSON.stringify({
    event: eventName,
    playerId: getAnonymousPlayerId(),
    ts: new Date().toISOString(),
    ...payload
  });
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(STATS_CONFIG.endpoint, body);
    } else {
      fetch(STATS_CONFIG.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true
      }).catch(() => {});
    }
  } catch {
    // Статистика не должна мешать игре
  }
}
