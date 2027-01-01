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

    // Шапка: лёгкая тень при прокрутке страницы.
    var siteHeader = document.querySelector("[data-site-header]");
    if (siteHeader) {
      var updateHeaderState = function () {
        siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
      };
      updateHeaderState();
      window.addEventListener("scroll", updateHeaderState, { passive: true });
    }

    // Десктопное меню: выпадающие подменю по клику, клавиатуре и наведению.
    var desktopNav = document.querySelector(".lg-main-nav");
    if (desktopNav) {
      document.documentElement.classList.add("has-js");

      var navItems = Array.prototype.slice.call(
        desktopNav.querySelectorAll(".lg-main-nav__item.has-submenu")
      );
      var hoverPointer =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      var closeDesktopItem = function (item) {
        item.classList.remove("is-open");
        var toggle = item.querySelector(".lg-main-nav__toggle");
        if (toggle) {
          toggle.setAttribute("aria-expanded", "false");
        }
      };

      var closeAllDesktopItems = function (except) {
        navItems.forEach(function (item) {
          if (item !== except) {
            closeDesktopItem(item);
          }
        });
      };

      var openDesktopItem = function (item) {
        closeAllDesktopItems(item);
        item.classList.add("is-open");
        var toggle = item.querySelector(".lg-main-nav__toggle");
        if (toggle) {
          toggle.setAttribute("aria-expanded", "true");
        }
      };

      var focusDesktopLink = function (link) {
        if (!link) return;
        window.requestAnimationFrame(function () {
          link.focus();
        });
      };

      navItems.forEach(function (item) {
        var toggle = item.querySelector(".lg-main-nav__toggle");
        var link = item.querySelector(".lg-main-nav__link");
        var menu = item.querySelector(".lg-main-nav__submenu");
        var openTimer = null;
        var closeTimer = null;

        var cancelOpenTimer = function () {
          if (openTimer) {
            window.clearTimeout(openTimer);
            openTimer = null;
          }
        };

        var queueOpen = function () {
          if (closeTimer) {
            window.clearTimeout(closeTimer);
            closeTimer = null;
          }
          if (openTimer || item.classList.contains("is-open")) return;
          openTimer = window.setTimeout(function () {
            openTimer = null;
            openDesktopItem(item);
          }, 60);
        };

        var queueClose = function () {
          cancelOpenTimer();
          if (closeTimer) return;
          closeTimer = window.setTimeout(function () {
            closeTimer = null;
            if (!item.matches(":hover") && !item.contains(document.activeElement)) {
              closeDesktopItem(item);
            }
          }, 180);
        };

        if (toggle) {
          toggle.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();
            if (item.classList.contains("is-open")) {
              closeDesktopItem(item);
            } else {
              openDesktopItem(item);
            }
          });
        }

        if (hoverPointer) {
          item.addEventListener("mouseenter", queueOpen);
          item.addEventListener("mouseleave", queueClose);
        }

        item.addEventListener("focusin", function (event) {
          if (event.target.closest(".lg-main-nav__submenu")) {
            cancelOpenTimer();
            openDesktopItem(item);
          }
        });

        item.addEventListener("focusout", function () {
          window.setTimeout(function () {
            if (!item.contains(document.activeElement)) {
              closeDesktopItem(item);
            }
          }, 0);
        });

        if (menu) {
          menu.addEventListener("click", function (event) {
            if (event.target.closest("a")) {
              closeAllDesktopItems(null);
            }
          });

          menu.addEventListener("keydown", function (event) {
            var links = Array.prototype.slice.call(menu.querySelectorAll("a"));
            if (!links.length) return;
            var index = links.indexOf(document.activeElement);

            if (event.key === "ArrowDown") {
              event.preventDefault();
              links[(index + 1) % links.length].focus();
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              links[(index - 1 + links.length) % links.length].focus();
            } else if (event.key === "Home") {
              event.preventDefault();
              links[0].focus();
            } else if (event.key === "End") {
              event.preventDefault();
              links[links.length - 1].focus();
            } else if (event.key === "Escape" || event.key === "ArrowLeft") {
              event.preventDefault();
              closeDesktopItem(item);
              if (toggle) toggle.focus();
            }
          });
        }

        if (toggle && menu) {
          toggle.addEventListener("keydown", function (event) {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            openDesktopItem(item);
            var links = Array.prototype.slice.call(menu.querySelectorAll("a"));
            if (!links.length) return;
            focusDesktopLink(links[event.key === "ArrowDown" ? 0 : links.length - 1]);
          });
        }

        if (link && menu) {
          link.addEventListener("keydown", function (event) {
            if (event.key !== "ArrowDown") return;
            event.preventDefault();
            openDesktopItem(item);
            focusDesktopLink(menu.querySelector("a"));
          });
        }
      });

      document.addEventListener("click", function (event) {
        if (!desktopNav.contains(event.target)) {
          closeAllDesktopItems(null);
        }
      });

      document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;
        var openItem = desktopNav.querySelector(".lg-main-nav__item.is-open");
        if (!openItem) return;
        closeDesktopItem(openItem);
        var openToggle = openItem.querySelector(".lg-main-nav__toggle");
        if (openToggle) openToggle.focus();
      });

      var desktopQuery =
        typeof window.matchMedia === "function"
          ? window.matchMedia("(min-width: 1200px)")
          : null;
      if (desktopQuery) {
        var handleDesktopQuery = function (event) {
          if (!event.matches) {
            closeAllDesktopItems(null);
          }
        };
        if (typeof desktopQuery.addEventListener === "function") {
          desktopQuery.addEventListener("change", handleDesktopQuery);
        } else if (typeof desktopQuery.addListener === "function") {
          desktopQuery.addListener(handleDesktopQuery);
        }
      }
    }

    // Мобильное/планшетное выезжающее меню (Bootstrap Offcanvas).
    var mobileNav = document.getElementById("mobileNav");
    if (mobileNav) {
      mobileNav.querySelectorAll("[data-drawer-toggle]").forEach(function (button) {
        button.addEventListener("click", function () {
          var panelId = button.getAttribute("aria-controls");
          var panel = panelId ? document.getElementById(panelId) : null;
          if (!panel) return;
          var expanded = button.getAttribute("aria-expanded") === "true";
          button.setAttribute("aria-expanded", expanded ? "false" : "true");
          panel.hidden = expanded;
        });
      });

      var activeDrawerItem = mobileNav.querySelector(".lg-mobile-nav__item.is-active");
      if (activeDrawerItem) {
        var activeDrawerToggle = activeDrawerItem.querySelector("[data-drawer-toggle]");
        var activeDrawerPanel = activeDrawerToggle
          ? document.getElementById(activeDrawerToggle.getAttribute("aria-controls"))
          : null;
        if (activeDrawerToggle && activeDrawerPanel) {
          activeDrawerToggle.setAttribute("aria-expanded", "true");
          activeDrawerPanel.hidden = false;
        }
      }

      var mobileOpenButtons = document.querySelectorAll(
        '[data-bs-toggle="offcanvas"][data-bs-target="#mobileNav"]'
      );
      var syncMobileToggleState = function (expanded) {
        mobileOpenButtons.forEach(function (button) {
          button.setAttribute("aria-expanded", expanded ? "true" : "false");
        });
      };
      mobileNav.addEventListener("show.bs.offcanvas", function () {
        syncMobileToggleState(true);
      });
      mobileNav.addEventListener("hidden.bs.offcanvas", function () {
        syncMobileToggleState(false);
      });

      // Ссылки в меню: закрываем панель. Для якорей на этой же странице
      // сначала дожидаемся снятия блокировки прокрутки, затем плавно скроллим.
      mobileNav.querySelectorAll("[data-drawer-close]").forEach(function (link) {
        link.addEventListener("click", function (event) {
          if (!window.bootstrap || !window.bootstrap.Offcanvas) return;
          var instance = window.bootstrap.Offcanvas.getInstance(mobileNav);
          if (!instance) return;

          var url = null;
          try {
            url = new URL(link.href, window.location.href);
          } catch (error) {
            url = null;
          }

          var isSamePageHash =
            url &&
            url.origin === window.location.origin &&
            url.pathname === window.location.pathname &&
            url.hash &&
            url.hash.length > 1;

          if (!isSamePageHash) {
            instance.hide();
            return;
          }

          event.preventDefault();
          var targetHash = url.hash;

          mobileNav.addEventListener(
            "hidden.bs.offcanvas",
            function () {
              var target = document.getElementById(targetHash.slice(1));
              if (!target) {
                window.location.hash = targetHash;
                return;
              }
              if (window.history && typeof window.history.pushState === "function") {
                window.history.pushState(null, "", targetHash);
              } else {
                window.location.hash = targetHash;
              }
              var reducedMotion =
                typeof window.matchMedia === "function" &&
                window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              target.scrollIntoView({
                behavior: reducedMotion ? "auto" : "smooth",
                block: "start",
              });
            },
            { once: true }
          );
          instance.hide();
        });
      });

      // Поиск из выезжающего меню: сначала закрываем меню, затем открываем модальное окно.
      var drawerSearchButton = mobileNav.querySelector("[data-drawer-search]");
      if (drawerSearchButton) {
        drawerSearchButton.addEventListener("click", function () {
          var openSearch = function () {
            var trigger = document.querySelector(".lg-navbar [data-open-search]");
            if (trigger) trigger.click();
          };

          if (window.bootstrap && window.bootstrap.Offcanvas) {
            var instance = window.bootstrap.Offcanvas.getOrCreateInstance(mobileNav);
            mobileNav.addEventListener("hidden.bs.offcanvas", openSearch, { once: true });
            instance.hide();
          } else {
            openSearch();
          }
        });
      }
    }
  });
})();
