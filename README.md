# Ладограф — сайт (ladograf.ru)

Исходники официального сайта платформы **Ладограф (Ladograf)**.  
Репозиторий: https://github.com/ladograf/website

## Стек

- **Eleventy 3** — генератор статических сайтов
- **Nunjucks** — шаблонизатор
- **Bootstrap 5** + Bootstrap Icons — локально, без CDN
- **Lunr.js** + `lunr-languages` — полнотекстовый поиск
- **AOS** — анимации появления
- **GLightbox** — просмотр изображений
- **Inter** и **JetBrains Mono** — локальные шрифты через `@fontsource`

## Быстрый старт

Требуется Node.js 20+.

```bash
npm install
npm run build     # сборка в _site/
npm start         # локальный сервер Eleventy с live reload
```

## Структура

```text
website/
├─ eleventy.config.js
├─ package.json
├─ src/
│  ├─ _data/site.json
│  ├─ assets/css/tokens.css
│  ├─ assets/css/main.css
│  ├─ search-index.njk
│  ├─ sitemap.njk
│  └─ static/.nojekyll
└─ README.md
```

## Статус

- [x] Шаг 1. Каркас Eleventy, локальные библиотеки, дизайн-токены и базовая тема
- [ ] Шаг 2. Базовый макет, шапка, подвал, графика и клиентские скрипты
- [ ] Шаг 3. Главная и ключевые разделы продукта
- [ ] Шаг 4. Служебные страницы, SEO и конфигурация хостинга

## Сборка и проверки

```bash
npm run build
```

После сборки в `_site/` должны находиться `search-index.json`, `sitemap.xml`, `assets/` и `.nojekyll`.
