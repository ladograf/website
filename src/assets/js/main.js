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
