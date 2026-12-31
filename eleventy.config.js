import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));

export default function (eleventyConfig) {
  // Собственные ассеты и статические файлы. Копируем только существующие
  // каталоги, чтобы сборка не падала на ранних этапах наполнения проекта.
  const ownCopies = [
    ["src/assets/css", "assets/css"],
    ["src/assets/js", "assets/js"],
    ["src/assets/img", "assets/img"],
    ["src/assets/fonts", "assets/fonts"],
    ["src/static", "."],
  ];

  for (const [from, to] of ownCopies) {
    if (fs.existsSync(path.join(ROOT, from))) {
      eleventyConfig.addPassthroughCopy({ [from]: to });
    }
  }

  // Локальные библиотеки: сайт не зависит от внешних CDN.
  eleventyConfig.addPassthroughCopy({
    "node_modules/bootstrap/dist/css/bootstrap.min.css":
      "assets/vendor/bootstrap/bootstrap.min.css",
    "node_modules/bootstrap/dist/js/bootstrap.bundle.min.js":
      "assets/vendor/bootstrap/bootstrap.bundle.min.js",
    "node_modules/bootstrap-icons/font/bootstrap-icons.min.css":
      "assets/vendor/bootstrap-icons/bootstrap-icons.min.css",
    "node_modules/bootstrap-icons/font/fonts":
      "assets/vendor/bootstrap-icons/fonts",
    "node_modules/aos/dist/aos.css": "assets/vendor/aos/aos.css",
    "node_modules/aos/dist/aos.js": "assets/vendor/aos/aos.js",
    "node_modules/glightbox/dist/css/glightbox.min.css":
      "assets/vendor/glightbox/glightbox.min.css",
    "node_modules/glightbox/dist/js/glightbox.min.js":
      "assets/vendor/glightbox/glightbox.min.js",
    "node_modules/lunr/lunr.min.js": "assets/vendor/lunr/lunr.min.js",
    "node_modules/lunr-languages/lunr.stemmer.support.js":
      "assets/vendor/lunr/lunr.stemmer.support.js",
    "node_modules/lunr-languages/lunr.ru.js": "assets/vendor/lunr/lunr.ru.js",
  });

  // Шрифты: копируем только реально используемые начертания (woff2, latin +
  // cyrillic), а не весь пакет @fontsource с италиками и всеми языками.
  const fontCopies = {};
  for (const weight of [400, 500, 600, 700, 800]) {
    for (const subset of ["latin", "cyrillic"]) {
      const file = `inter-${subset}-${weight}-normal.woff2`;
      fontCopies[`node_modules/@fontsource/inter/files/${file}`] =
        `assets/vendor/fonts/inter/${file}`;
    }
  }
  for (const weight of [400, 500]) {
    for (const subset of ["latin", "cyrillic"]) {
      const file = `jetbrains-mono-${subset}-${weight}-normal.woff2`;
      fontCopies[`node_modules/@fontsource/jetbrains-mono/files/${file}`] =
        `assets/vendor/fonts/jetbrains-mono/${file}`;
    }
  }
  fontCopies["node_modules/@fontsource/inter/LICENSE"] =
    "assets/vendor/fonts/inter/LICENSE";
  fontCopies["node_modules/@fontsource/jetbrains-mono/LICENSE"] =
    "assets/vendor/fonts/jetbrains-mono/LICENSE";
  eleventyConfig.addPassthroughCopy(fontCopies);

  // Очистка HTML-тегов для поискового индекса.
  eleventyConfig.addFilter("striptags", (value) => {
    if (!value) return "";
    return String(value)
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  });

  // Выделяем акцентным шрифтом первое слово «Ладограф» в описании подвала.
  eleventyConfig.addFilter("brandLead", (value) => {
    const text = String(value ?? "");
    return text.replace(
      /^Ладограф(?:\s*\(Ladograf\))?/,
      (match) => `<span class="lg-footer-brand">${match}</span>`
    );
  });

  // ISO-дата (YYYY-MM-DD) для sitemap.xml.
  eleventyConfig.addFilter("dateToIso", (value) => {
    if (!value) return "";
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toISOString().slice(0, 10);
  });

  // Страницы для полнотекстового поиска и карты сайта.
  eleventyConfig.addCollection("searchablePages", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/pages/*.njk")
      .filter(
        (item) =>
          !item.data.excludeFromSearch &&
          item.url &&
          item.url !== "/404.html"
      )
      .sort((a, b) => {
        if (a.url === "/") return -1;
        if (b.url === "/") return 1;
        return String(a.url).localeCompare(String(b.url), "ru");
      });
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    templateFormats: ["njk", "html", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
