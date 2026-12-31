#!/usr/bin/env bash
# Деплой сайта Ладограф на Beget: сборка на сервере и публикация в ~/ladograf/public_html
#
# Обычный запуск (после того как исходники появились в GitHub):
#   ssh mitiba@narnia.beget.com
#   bash ~/ladograf/deploy.sh
#
# Первый запуск без GitHub (исходники уже загружены в ~/ladograf/temp-build):
#   SKIP_GIT=1 bash ~/ladograf/deploy.sh
#
# Переменные:
#   SKIP_GIT=1                 — не делать git fetch/clone, собрать то, что лежит в temp-build
#   LADOGRAF_REPO_URL=...      — переопределить URL репозитория
#   LADOGRAF_REPO_BRANCH=main  — переопределить ветку
#   LADOGRAF_KEEP_BACKUPS=5    — сколько резервных копий public_html хранить
set -Eeuo pipefail

PROJECT_DIR="${LADOGRAF_PROJECT_DIR:-$HOME/ladograf}"
BUILD_DIR="$PROJECT_DIR/temp-build"
PUBLIC_HTML="$PROJECT_DIR/public_html"
BACKUP_DIR="$PROJECT_DIR/backups"
REPO_URL="${LADOGRAF_REPO_URL:-https://github.com/ladograf/website.git}"
REPO_BRANCH="${LADOGRAF_REPO_BRANCH:-main}"
SKIP_GIT="${SKIP_GIT:-0}"
KEEP_BACKUPS="${LADOGRAF_KEEP_BACKUPS:-5}"

log()  { printf '[ladograf] %s\n' "$*"; }
fail() { printf '[ladograf] ERROR: %s\n' "$*" >&2; exit 1; }

command -v node >/dev/null 2>&1 || fail "Node.js не найден в PATH"
command -v npm >/dev/null 2>&1 || fail "npm не найден в PATH"
log "Node.js $(node -v), npm $(npm -v)"

mkdir -p "$PROJECT_DIR" "$PUBLIC_HTML"

update_source() {
  if [ "$SKIP_GIT" = "1" ]; then
    log "SKIP_GIT=1: используем исходники из $BUILD_DIR"
    [ -f "$BUILD_DIR/package.json" ] || fail "В $BUILD_DIR нет package.json"
    return
  fi

  if [ -d "$BUILD_DIR/.git" ]; then
    log "Обновляем исходники из $REPO_URL ($REPO_BRANCH)"
    git -C "$BUILD_DIR" fetch origin "$REPO_BRANCH"
    git -C "$BUILD_DIR" reset --hard "origin/$REPO_BRANCH"
    git -C "$BUILD_DIR" clean -fd
  else
    log "Клонируем $REPO_URL ($REPO_BRANCH)"
    rm -rf "$BUILD_DIR"
    git clone --branch "$REPO_BRANCH" "$REPO_URL" "$BUILD_DIR"
  fi
}

build_site() {
  cd "$BUILD_DIR"
  log "Устанавливаем зависимости: npm ci"
  npm ci --no-audit --no-fund
  log "Собираем сайт: npm run build"
  npm run build
  [ -f "$BUILD_DIR/_site/index.html" ] || fail "Сборка не создала _site/index.html"
  [ -f "$BUILD_DIR/_site/search-index.json" ] || fail "Сборка не создала _site/search-index.json"
  [ -f "$BUILD_DIR/_site/sitemap.xml" ] || fail "Сборка не создала _site/sitemap.xml"
}

backup_public_html() {
  if [ -n "$(ls -A "$PUBLIC_HTML" 2>/dev/null || true)" ]; then
    local ts backup
    ts="$(date +%Y%m%d-%H%M%S)"
    backup="$BACKUP_DIR/public_html-$ts"
    mkdir -p "$backup"
    cp -a "$PUBLIC_HTML/." "$backup/"
    log "Резервная копия public_html: $backup"
    ls -1dt "$BACKUP_DIR"/public_html-* 2>/dev/null | tail -n +"$((KEEP_BACKUPS + 1))" | while IFS= read -r old; do
      rm -rf -- "$old"
    done
  fi
}

clean_public_html() {
  log "Очищаем public_html (сохраняем .well-known для ACME)"
  find "$PUBLIC_HTML" -mindepth 1 -maxdepth 1 ! -name '.well-known' -exec rm -rf -- {} +
}

publish() {
  mkdir -p "$BACKUP_DIR"
  backup_public_html
  clean_public_html
  log "Копируем _site/ в public_html/"
  cp -a "$BUILD_DIR/_site/." "$PUBLIC_HTML/"
  find "$PUBLIC_HTML" -type d -exec chmod 755 {} +
  find "$PUBLIC_HTML" -type f \( \
    -name '*.html' -o -name '*.css' -o -name '*.js' -o -name '*.json' -o \
    -name '*.webmanifest' -o -name '*.xml' -o -name '*.txt' -o -name '*.svg' -o -name '*.png' -o \
    -name '*.jpg' -o -name '*.jpeg' -o -name '*.webp' -o -name '*.ico' -o \
    -name '*.woff' -o -name '*.woff2' -o -name '.htaccess' -o -name '.nojekyll' \
    \) -exec chmod 644 -- {} +
  log "Готово. Сайт опубликован в $PUBLIC_HTML"
  log "Проверьте https://ladograf.ru"
}

update_source
build_site
publish
