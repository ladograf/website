/* ============================================================
 * cookie-consent.js — информационное уведомление о локальном хранилище
 * Создано: 2027-01-01
 *
 * Сайт не устанавливает файлы cookie, не использует сторонние счётчики,
 * рекламные сервисы и иные внешние запросы. Уведомление носит
 * информационный характер: одна кнопка «Понятно» скрывает его и сохраняет
 * ФАКТ ПОКАЗА в localStorage 'ladograf-cookie-consent':
 * { acknowledged: true, ts: <ms>, expires: <ms> } (срок — 1 год).
 * ============================================================ */

(function () {
  "use strict";

  const STORAGE_KEY = "ladograf-cookie-consent";
  const TTL_MS = 365 * 24 * 60 * 60 * 1000; // 1 год

  const banner = document.getElementById("cookie-banner");
  if (!banner) return;

  const ackBtn = banner.querySelector("[data-cookie-ack]");

  function readNotice() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.acknowledged !== true) return null;
      if (typeof data.expires !== "number" || Date.now() > data.expires) return null;
      return data;
    } catch (error) {
      return null;
    }
  }

  function saveAcknowledged() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          acknowledged: true,
          ts: Date.now(),
          expires: Date.now() + TTL_MS,
        })
      );
    } catch (error) {
      // localStorage недоступен (приватный режим и т.п.) — уведомление
      // скрывается до конца текущей страницы, при следующем заходе покажется снова.
    }
  }

  // Баннер фиксирован внизу: сообщаем CSS высоту баннера через
  // --cookie-banner-height, чтобы содержимое страницы не перекрывалось.
  function syncBannerState() {
    document.body.classList.toggle("has-cookie-banner", !banner.hidden);
    if (banner.hidden) {
      document.documentElement.style.removeProperty("--cookie-banner-height");
    }
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(function (entries) {
      if (banner.hidden) return;
      const entry = entries[0];
      const height = entry.borderBoxSize
        ? entry.borderBoxSize[0].blockSize
        : entry.contentRect.height;
      document.documentElement.style.setProperty("--cookie-banner-height", Math.round(height) + "px");
    });
    observer.observe(banner);
  }

  function showBanner() {
    banner.hidden = false;
    syncBannerState();
  }

  function hideBanner() {
    banner.hidden = true;
    syncBannerState();
  }

  if (ackBtn) {
    ackBtn.addEventListener("click", function () {
      saveAcknowledged();
      hideBanner();
    });
  }

  if (readNotice()) {
    hideBanner();
  } else {
    showBanner();
  }
})();
