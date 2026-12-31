(function () {
  "use strict";

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  }

  ready(function () {
    // Тема: светлая / тёмная с сохранением выбора и автоопределением при первом визите.
    var THEME_KEY = "ladograf-theme";
    var root = document.documentElement;
    var themeToggles = document.querySelectorAll("[data-theme-toggle]");
    var darkSchemeQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;

    function getStoredTheme() {
      try {
        var value = window.localStorage.getItem(THEME_KEY);
        return value === "dark" || value === "light" ? value : null;
      } catch (error) {
        return null;
      }
    }

    function getPreferredTheme() {
      var stored = getStoredTheme();
      if (stored) {
        return stored;
      }
      return darkSchemeQuery && darkSchemeQuery.matches ? "dark" : "light";
    }

    function updateThemeToggle(theme) {
      themeToggles.forEach(function (button) {
        button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
        button.setAttribute(
          "title",
          theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"
        );
        button.querySelectorAll("[data-theme-icon]").forEach(function (icon) {
          var targetTheme = icon.getAttribute("data-theme-icon");
          var visible =
            (theme === "dark" && targetTheme === "light") ||
            (theme === "light" && targetTheme === "dark");
          icon.classList.toggle("d-none", !visible);
        });
      });
    }

    function applyTheme(theme, persist) {
      root.setAttribute("data-theme", theme);
      root.setAttribute("data-bs-theme", theme);
      updateThemeToggle(theme);

      if (persist) {
        try {
          window.localStorage.setItem(THEME_KEY, theme);
        } catch (error) {
          // Локальное хранилище может быть недоступно в приватном режиме.
        }
      }

      var themeColorMeta = document.querySelector('meta[name="theme-color"]');
      if (themeColorMeta) {
        themeColorMeta.setAttribute("content", theme === "dark" ? "#0b1120" : "#1d4ed8");
      }
    }

    applyTheme(getPreferredTheme(), false);

    themeToggles.forEach(function (button) {
      button.addEventListener("click", function () {
        var current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
        applyTheme(current === "dark" ? "light" : "dark", true);
      });
    });

    if (darkSchemeQuery) {
      var handleSchemeChange = function (event) {
        if (!getStoredTheme()) {
          applyTheme(event.matches ? "dark" : "light", false);
        }
      };
      if (typeof darkSchemeQuery.addEventListener === "function") {
        darkSchemeQuery.addEventListener("change", handleSchemeChange);
      } else if (typeof darkSchemeQuery.addListener === "function") {
        darkSchemeQuery.addListener(handleSchemeChange);
      }
    }

    var prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // AOS: анимации появления только при отсутствии reduced-motion.
    if (window.AOS) {
      window.AOS.init({
        duration: 600,
        easing: "ease-out",
        once: true,
        offset: 40,
        disable: prefersReducedMotion
      });
    }

    // GLightbox: просмотр схем и иллюстраций в лайтбоксе.
    if (window.GLightbox) {
      window.GLightbox({
        selector: ".glightbox",
        touchNavigation: true,
        loop: false,
        closeButton: true
      });
    }

    // Актуальный год в подвале.
    document.querySelectorAll("[data-current-year]").forEach(function (node) {
      node.textContent = String(new Date().getFullYear());
    });

    // На мобильных закрываем меню после перехода по ссылке.
    var navCollapse = document.getElementById("primaryNav");
    if (navCollapse && window.bootstrap && window.bootstrap.Collapse) {
      var collapseInstance = window.bootstrap.Collapse.getOrCreateInstance(navCollapse, {
        toggle: false
      });
      navCollapse.querySelectorAll("a[href]").forEach(function (link) {
        link.addEventListener("click", function () {
          if (navCollapse.classList.contains("show")) {
            collapseInstance.hide();
          }
        });
      });
    }
  });
})();
