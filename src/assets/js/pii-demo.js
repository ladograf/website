(function () {
  "use strict";

  var RAW_NOTE = "Режим просмотра исходного файла (до обработки санитайзером). Демонстрационные данные вымышлены.";

  var SCENARIOS = {
    contract: {
      fileName: "Договор_поставки_2027.docx",
      statsMasked: "Замаскировано сущностей: 4 · В облако уходит только обезличенный текст",
      segments: [
        { text: "Заказчик: " },
        { raw: "ООО «Вектор-Юг»", masked: "[[PII_ORG_001]]" },
        { text: " (ИНН " },
        { raw: "7700000000", masked: "[[PII_INN_001]]" },
        { text: "), директор " },
        { raw: "Иванов Иван Иванович", masked: "[[PII_PERSON_001]]" },
        { text: ", тел. " },
        { raw: "+7 (999) 123-45-67", masked: "[[PII_PHONE_001]]" },
        { text: ", просит подготовить акт сверки за IV квартал." }
      ]
    },
    hr: {
      fileName: "Приказ_о_командировке.docx",
      statsMasked: "Замаскировано сущностей: 4 · Исходные данные остаются локально на ПК",
      segments: [
        { text: "Направить " },
        { raw: "Петрова Анна Сергеевна", masked: "[[PII_PERSON_001]]" },
        { text: " (СНИЛС " },
        { raw: "123-456-789 00", masked: "[[PII_SNILS_001]]" },
        { text: ", паспорт " },
        { raw: "45 08 123456", masked: "[[PII_PASSPORT_001]]" },
        { text: ", email " },
        { raw: "petrova@example.com", masked: "[[PII_EMAIL_001]]" },
        { text: ") в г. Ростов-на-Дону." }
      ]
    },
    edu: {
      fileName: "Рабочая_программа_МДК.docx",
      statsMasked: "Замаскировано сущностей: 2 · Проверка структуры и ГОСТ без утечки ПДн",
      segments: [
        { text: "Разработчик: преподаватель " },
        { raw: "Сидоров П.А.", masked: "[[PII_PERSON_001]]" },
        { text: ", конт. тел. " },
        { raw: "+7 (999) 765-43-21", masked: "[[PII_PHONE_001]]" },
        { text: ". Проверить оформление таблиц и полей по ГОСТ Р 7.0.97-2025." }
      ]
    }
  };

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  }

  function initDemo(root) {
    var contentEl = root.querySelector("[data-pii-content]");
    var fileNameEl = root.querySelector("[data-pii-filename]");
    var statsEl = root.querySelector("[data-pii-stats]");
    var scenarioButtons = Array.prototype.slice.call(
      root.querySelectorAll("[data-pii-scenario]")
    );
    var toggle =
      root.querySelector("#piiMaskToggle") || document.getElementById("piiMaskToggle");

    if (!contentEl) {
      return;
    }

    var firstScenario =
      scenarioButtons.length > 0
        ? scenarioButtons[0].getAttribute("data-pii-scenario")
        : "contract";
    var currentScenario = SCENARIOS[firstScenario] ? firstScenario : "contract";
    var isMasked = toggle ? Boolean(toggle.checked) : true;

    function render() {
      var scenario = SCENARIOS[currentScenario] || SCENARIOS.contract;

      if (fileNameEl) {
        fileNameEl.textContent = scenario.fileName;
      }

      var fragment = document.createDocumentFragment();

      scenario.segments.forEach(function (segment) {
        if (typeof segment.text === "string") {
          fragment.appendChild(document.createTextNode(segment.text));
          return;
        }

        var span = document.createElement("span");
        span.className = isMasked ? "lg-pii-token" : "lg-pii-raw";
        span.textContent = isMasked ? segment.masked : segment.raw;
        fragment.appendChild(span);
      });

      contentEl.replaceChildren(fragment);

      if (statsEl) {
        statsEl.textContent = isMasked ? scenario.statsMasked : RAW_NOTE;
      }

      root.setAttribute("data-pii-state", isMasked ? "masked" : "raw");
    }

    scenarioButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var value = button.getAttribute("data-pii-scenario");
        if (!value || !SCENARIOS[value]) {
          return;
        }

        currentScenario = value;
        scenarioButtons.forEach(function (item) {
          var active = item === button;
          item.classList.toggle("active", active);
          item.setAttribute("aria-pressed", active ? "true" : "false");
        });
        render();
      });
    });

    if (scenarioButtons.length > 0) {
      scenarioButtons.forEach(function (button) {
        var active = button.getAttribute("data-pii-scenario") === currentScenario;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    if (toggle) {
      toggle.addEventListener("change", function () {
        isMasked = Boolean(toggle.checked);
        render();
      });
    }

    render();
  }

  ready(function () {
    document.querySelectorAll("[data-pii-demo]").forEach(initDemo);
  });
})();
