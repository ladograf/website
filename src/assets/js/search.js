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
    var modal = document.getElementById("searchModal");
    var form = document.getElementById("searchModalForm");
    var input = document.getElementById("searchModalInput");
    var resultsContainer = document.getElementById("searchModalResults");
    var info = document.getElementById("searchModalResultsInfo");

    if (!modal || !form || !input || !resultsContainer || !info) {
      return;
    }

    var docs = [];
    var docsById = new Map();
    var index = null;
    var indexPromise = null;
    var debounceTimer = null;

    function setInfo(message) {
      info.textContent = message;
    }

    function clearResults() {
      resultsContainer.replaceChildren();
    }

    function normalizeQuery(raw) {
      return String(raw || "")
        .toLowerCase()
        .replace(/[^a-zа-яё0-9\s-]+/gi, " ")
        .split(/\s+/)
        .map(function (part) {
          return part.replace(/^-+|-+$/g, "");
        })
        .filter(Boolean)
        .join(" ");
    }

    function docsToIndexEntries() {
      return docs.map(function (doc) {
        var id = String(doc.id || doc.url || "");
        return {
          id: id,
          title: String(doc.title || ""),
          description: String(doc.description || ""),
          content: String(doc.content || ""),
          keywords: Array.isArray(doc.keywords)
            ? doc.keywords.join(" ")
            : String(doc.keywords || "")
        };
      });
    }

    function buildIndex() {
      if (typeof window.lunr !== "function") {
        throw new Error("Библиотека поиска не загружена");
      }

      var hasRussian = typeof window.lunr.ru === "function";

      return window.lunr(function () {
        var lunrIndex = this;
        if (hasRussian) {
          lunrIndex.use(window.lunr.ru);
        }
        lunrIndex.ref("id");
        lunrIndex.field("title", { boost: 10 });
        lunrIndex.field("description", { boost: 5 });
        lunrIndex.field("content");
        lunrIndex.field("keywords", { boost: 4 });

        docsToIndexEntries().forEach(function (entry) {
          lunrIndex.add(entry);
        });
      });
    }

    function ensureIndex() {
      if (indexPromise) {
        return indexPromise;
      }

      setInfo("Загружаем поисковый индекс…");
      indexPromise = fetch("/search-index.json", { cache: "no-cache" })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("HTTP " + response.status);
          }
          return response.json();
        })
        .then(function (data) {
          docs = Array.isArray(data.documents) ? data.documents : [];
          docsById = new Map();
          docs.forEach(function (doc) {
            docsById.set(String(doc.id || doc.url || ""), doc);
          });
          index = docs.length ? buildIndex() : null;
          return { count: docs.length };
        })
        .catch(function () {
          indexPromise = null;
          index = null;
          throw new Error("Не удалось загрузить поисковый индекс");
        });

      return indexPromise;
    }

    function fallbackSearch(query) {
      var needle = query.toLowerCase();
      return docs
        .filter(function (doc) {
          var haystack = [
            doc.title,
            doc.description,
            doc.content,
            Array.isArray(doc.keywords) ? doc.keywords.join(" ") : doc.keywords
          ]
            .join(" ")
            .toLowerCase();
          return haystack.indexOf(needle) !== -1;
        })
        .map(function (doc) {
          return { ref: String(doc.id || doc.url || "") };
        });
    }

    function safeInternalUrl(url) {
      if (typeof url === "string" && url.charAt(0) === "/" && url.charAt(1) !== "/") {
        return url;
      }
      return "#";
    }

    function renderResults(matches, query) {
      clearResults();

      if (!matches.length) {
        setInfo("По запросу «" + query + "» ничего не найдено. Попробуйте другое слово или сократите запрос.");
        return;
      }

      var list = document.createElement("div");
      list.className = "lg-search-results";

      matches.slice(0, 8).forEach(function (match) {
        var doc = docsById.get(String(match.ref));
        if (!doc) {
          return;
        }

        var link = document.createElement("a");
        link.className = "lg-search-result";
        link.href = safeInternalUrl(doc.url);

        var title = document.createElement("span");
        title.className = "lg-search-result-title";
        title.textContent = doc.title || doc.url || "Страница";
        link.appendChild(title);

        if (doc.description) {
          var description = document.createElement("span");
          description.className = "lg-search-result-description";
          description.textContent = doc.description;
          link.appendChild(description);
        }

        var path = document.createElement("span");
        path.className = "lg-search-result-path";
        path.textContent = String(doc.url || "");
        link.appendChild(path);

        list.appendChild(link);
      });

      resultsContainer.appendChild(list);
      setInfo("Найдено страниц: " + matches.length + ". Показаны первые " + Math.min(matches.length, 8) + ".");
    }

    function performSearch(rawQuery) {
      var query = normalizeQuery(rawQuery);

      if (!query) {
        clearResults();
        setInfo("Введите запрос — поиск работает по материалам сайта.");
        return;
      }

      ensureIndex()
        .then(function (result) {
          if (!result.count || !index) {
            clearResults();
            setInfo("Поисковый индекс пока пуст: страницы сайта ещё не добавлены.");
            return;
          }

          var matches;
          try {
            matches = index.search(query);
          } catch (error) {
            matches = fallbackSearch(query);
          }

          renderResults(matches, query);
        })
        .catch(function () {
          clearResults();
          setInfo("Не удалось загрузить поисковый индекс. Попробуйте обновить страницу позже.");
        });
    }

    document.querySelectorAll("[data-open-search]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        if (window.bootstrap && window.bootstrap.Modal) {
          window.bootstrap.Modal.getOrCreateInstance(modal).show();
        } else {
          modal.classList.add("show");
          modal.style.display = "block";
          modal.removeAttribute("aria-hidden");
          input.focus();
        }
      });
    });

    modal.addEventListener("shown.bs.modal", function () {
      input.focus();
      input.select();
      ensureIndex().catch(function () {
        // Сообщение об ошибке покажем при вводе запроса.
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      performSearch(input.value);
    });

    input.addEventListener("input", function () {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(function () {
        performSearch(input.value);
      }, 180);
    });
  });
})();
