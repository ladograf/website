# Ладограф — официальный сайт (ladograf.ru)

Исходники сайта-визитки открытой российской платформы **Ладограф (Ladograf)**.

- Сайт: https://ladograf.ru
- Домен в зоне `.рф`: https://ладограф.рф
- GitHub Organization: https://github.com/ladograf
- Открытое ядро: https://github.com/ladograf/platform-core
- Репозиторий сайта: https://github.com/ladograf/website

## Стек

- **Eleventy 3** — генератор статических сайтов
- **Nunjucks** — шаблонизатор
- **Bootstrap 5** + Bootstrap Icons — локально, без CDN
- **Lunr.js** + `lunr-languages` — полнотекстовый поиск с русским стеммером
- **AOS** — анимации появления (отключаются при `prefers-reduced-motion`)
- **GLightbox** — просмотр схем и иллюстраций
- **Inter** и **JetBrains Mono** — локальные шрифты через `@fontsource`
- **Pochaevsk** и **Triodion** — локальные акцентные шрифты для буквиц и логотипа (SIL OFL 1.1, без Google CDN)

## Быстрый старт

Требуется Node.js 20+.

```bash
npm install
npm run build       # сборка в _site/
npm start           # локальный сервер Eleventy с live reload
```

## Страницы сайта

| URL | Файл | Назначение |
|---|---|---|
| `/` | `src/pages/index.njk` | Главная: миссия, возможности, демо санитайзера, пайплайн, дорожная карта, FAQ |
| `/features/` | `src/pages/features.njk` | Подробные возможности платформы |
| `/security/` | `src/pages/security.njk` | Безопасность данных, санитайзер ПДн и честная рамка 152-ФЗ |
| `/roadmap/` | `src/pages/roadmap.njk` | Дорожная карта из трёх этапов |
| `/docs/` | `src/pages/docs.njk` | Быстрый старт и структура ядра |
| `/contacts/` | `src/pages/contacts.njk` | Официальные каналы связи и ресурсы |
| `/privacy/` | `src/pages/privacy.njk` | Политика конфиденциальности |
| `/terms/` | `src/pages/terms.njk` | Пользовательское соглашение |
| `/404.html` | `src/pages/404.njk` | Страница 404 |

## Структура проекта

```text
website/
├─ eleventy.config.js
├─ package.json
├─ .env.example
├─ .htmlvalidate.json
├─ src/
│  ├─ _data/site.json
│  ├─ _includes/
│  │  ├─ layouts/base.njk
│  │  └─ components/
│  │     ├─ header.njk
│  │     └─ footer.njk
│  ├─ assets/
│  │  ├─ css/{tokens,main,pages}.css
│  │  ├─ js/{main,search,pii-demo}.js
│  │  └─ img/
│  │     ├─ logo.svg
│  │     ├─ favicon.svg
│  │     ├─ hero-grid.svg
│  │     ├─ architecture-pipeline.svg
│  │     └─ og-cover.png
│  ├─ pages/*.njk
│  ├─ search-index.njk      → /search-index.json
│  ├─ sitemap.njk           → /sitemap.xml
│  └─ static/               → корень сайта
│     ├─ .htaccess
│     ├─ .nojekyll
│     ├─ robots.txt
│     ├─ site.webmanifest
│     ├─ favicon.ico
│     └─ apple-touch-icon.png
└─ _site/                   результат сборки (не коммитится)
```

## Особенности реализации

- **Без внешних CDN.** Bootstrap, иконки, AOS, GLightbox, Lunr и шрифты копируются из `node_modules` в `assets/vendor/`.
- **Шрифты без лишнего веса.** Копируются только используемые начертания Inter (400–800) и JetBrains Mono (400, 500) для Latin и Cyrillic, а также лицензии OFL. Акцентные Pochaevsk (основной) и Triodion (запасной) лежат в `src/assets/fonts/` вместе с `OFL.txt` и подключены через `@font-face`; Google Fonts/CDN не используются.
- **Поиск.** `search-index.json` генерируется из страниц `src/pages/*.njk`; клиент строит индекс Lunr с русским стеммером. Поиск загружается лениво при открытии модального окна.
- **Демо санитайзера.** Три сценария на главной странице, только вымышленные данные, безопасное построение DOM, поддержка клавиатуры и `aria-live`.
- **Cookie-уведомление.** Информационный баннер о локальном хранилище (без запроса согласия): факт показа хранится 365 дней в `localStorage` под ключом `ladograf-cookie-consent`; файлы cookie и сторонние счётчики не используются.
- **Навигация.** На десктопе (≥1200px) — верхнее меню с выпадающими подразделами страниц; на планшетах и мобильных — выезжающее offcanvas-меню с вложенными подразделами, активными состояниями, управлением с клавиатуры и блокировкой прокрутки.
- **SEO.** Уникальные `title`/`description`, canonical, Open Graph, Twitter Card, JSON-LD, `sitemap.xml`, `robots.txt`, `site.webmanifest`, страница 404.
- **Доступность.** Семантическая разметка, skip-link, видимый фокус, `aria-*`, поддержка `prefers-reduced-motion`, `<noscript>`-фолбэк для AOS.
- **Тон публичных материалов.** Только польза для пользователя, открытость, безопасность данных и свобода выбора провайдера. Без упоминаний комиссий, реферальных выплат и внутренней монетизации.

## Деплой

### Beget — сборка на сервере

Сайт собирается прямо на хостинге: локальная сборка для деплоя не нужна.

- Хост: `mitiba@narnia.beget.com` (SSH-ключ `~/.ssh/beget_deploy`).
- Каталог проекта на сервере: `~/ladograf/`.
- Исходники для сборки: `~/ladograf/temp-build/`.
- Публикация: `~/ladograf/public_html/`.
- Скрипт деплоя: `deploy.sh` (копируется в `~/ladograf/deploy.sh`).

После пуша репозитория в GitHub:

```bash
scp deploy.sh mitiba@narnia.beget.com:~/ladograf/deploy.sh
ssh mitiba@narnia.beget.com
bash ~/ladograf/deploy.sh
```

Скрипт обновляет исходники из GitHub, выполняет `npm ci` и `npm run build`, сохраняет резервную копию `public_html` в `~/ladograf/backups/` (по умолчанию последние 5), очищает `public_html` (сохраняя `.well-known`) и раскладывает содержимое `_site/` с правами 755/644.

Если исходники ещё не опубликованы в GitHub, их можно загрузить в `~/ladograf/temp-build/` вручную и собрать без git-обновления:

```bash
SKIP_GIT=1 bash ~/ladograf/deploy.sh
```

`.htaccess` из сборки уже содержит редиректы `http → https` и `www →` без `www`, `ErrorDocument 404 /404.html`, базовые security-заголовки и кэширование статики. Домен `ладограф.рф` рекомендуется настроить как 301-редирект на `https://ladograf.ru`.

### GitHub Pages

Сборка полностью статическая, `.nojekyll` уже включён. Для публикации можно добавить GitHub Actions workflow, собирающий `_site/` и публикующий его на Pages. Учтите: один и тот же apex-домен не может одновременно указывать и на Beget, и на GitHub Pages — выберите основной хостинг, а второй используйте как зеркало или поддомен.

## Юридические страницы

`/privacy/` и `/terms/` — базовые шаблоны для информационного сайта без форм сбора данных и аналитических трекеров. Перед коммерческой эксплуатацией рекомендуется юридическая проверка и добавление реквизитов оператора (если сайт используется от имени ИП/ООО).

## Статус

- [x] Шаг 1. Каркас Eleventy, локальные библиотеки, дизайн-токены и базовая тема
- [x] Шаг 2. Базовый макет, шапка, подвал, графика и клиентские скрипты
- [x] Шаг 3. Главная и ключевые разделы продукта
- [x] Шаг 4. Служебные страницы, SEO и конфигурация хостинга
