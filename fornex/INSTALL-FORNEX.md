# Инструкция по установке нового сайта Smachno Studio на Fornex

Архив для развёртывания: `smachno-studio/fornex/smachnostudio-fornex-deploy.zip`  
Содержимое архива подготовлено сразу под корень домена `https://smachnostudio.com/` (без вложенной папки `docs/`).

---

## 1. Порядок установки на Fornex

1. **Сделайте полную резервную копию (обязательно до удаления файлов):**
   - Сохраните текущий каталог домена (`public_html` или `smachnostudio.com`) и дамп базы данных WordPress.
2. **Уберите старый WordPress из корня сайта (перенесите в резервную папку вне web-root):**
   - В каталоге домена не должно оставаться `index.php` и PHP-файлов WordPress — иначе Apache по настройкам `DirectoryIndex` может продолжить отдавать WordPress или конфликтовать со статическим `index.html`.
   - Файлы/папки старого WordPress для переноса в бэкап и удаления из web-root:
     - каталоги `wp-admin/`, `wp-content/`, `wp-includes/`
     - файлы `index.php`, `wp-config.php`, `wp-login.php`, `wp-activate.php`, `wp-blog-header.php`, `wp-comments-post.php`, `wp-cron.php`, `wp-links-opml.php`, `wp-load.php`, `wp-mail.php`, `wp-settings.php`, `wp-signup.php`, `wp-trackback.php`, `xmlrpc.php`, `license.txt`, `readme.html`
     - старый WordPress `.htaccess`
   - *Примечание:* если в корне ранее загружались тестовые папки `nauka-vkusa/`, `o-studii/`, `recepty/`, `assets/`, `robots.txt`, `sitemap.xml` со старой сборки (`sergeykrasa.github.io`), их тоже лучше очистить перед распаковкой нового архива (или заменить целиком при распаковке).
3. **Загрузите и распакуйте `smachnostudio-fornex-deploy.zip` прямо в корень домена:**
   - В файловом менеджере Fornex (или по SSH: `unzip -o smachnostudio-fornex-deploy.zip -d /путь/к/корню/домена`) распакуйте архив в корень сайта с перезаписью файлов.
   - Удалите загруженный файл `smachnostudio-fornex-deploy.zip` из корня после распаковки, чтобы архив не был доступен по HTTPS.
4. **Проверьте наличие скрытого файла `.htaccess` в корне:**
   - В файловом менеджере включите отображение скрытых файлов (dotfiles) и убедитесь, что `.htaccess` и `index.html` лежат **непосредственно в корне** домена, а не внутри подпапки.
5. **Проверьте работу сайта и 301-редиректов после установки (`curl -I`):**
   - Главная (`200 OK`, без цикла редиректов):
     ```bash
     curl -I "https://smachnostudio.com/"
     ```
   - Старый кириллический URL с эмодзи (`301` → `/recepty/zakuska-iz-seledki/`):
     ```bash
     curl -I "https://smachnostudio.com/%d0%b7%d0%b0%d0%b1%d1%8b%d1%82%d1%8b%d0%b9-%d1%80%d0%b5%d1%86%d0%b5%d0%bf%d1%82-%d0%b8%d0%b7-%d1%81%d0%b5%d0%bb%d0%b5%d0%b4%d0%ba%d0%b8-%f0%9f%a4%a9-%d0%bf%d0%be%d1%82%d1%80%d1%8f%d1%81%d0%b0%d1%8e/"
     ```
   - Старая категория с GET-параметром (`301` → `/recepty/?cat=main`):
     ```bash
     curl -I "https://smachnostudio.com/category/%d0%bc%d1%8f%d1%81%d0%bd%d1%8b%d0%b5-%d0%b1%d0%bb%d1%8e%d0%b4%d0%b0/"
     ```
   - Несуществующий URL (`404` со страницей `/404.html`):
     ```bash
     curl -I "https://smachnostudio.com/proverka-404-nesushchestvuet/"
     ```

---

## 2. Перечень файлов и папок, которые устанавливаются / заменяются

Непосредственно в корень домена из `smachnostudio-fornex-deploy.zip` будут записаны:

### Файлы в корне
- `.htaccess` — правила 301-редиректов (включая кириллицу и эмодзи), принудительный HTTPS с учётом прокси `X-Forwarded-Proto`, `www` → apex, `410` для `/feed/`, `ErrorDocument 404 /404.html`, заголовки кеширования
- `index.html` — главная страница (включая обновлённый промо-блок Chef’s Challenge)
- `404.html` — страница ошибки 404 с корневыми путями `/assets/...`
- `robots.txt` — директива `Sitemap: https://smachnostudio.com/sitemap.xml`
- `sitemap.xml` — карта сайта на 16 канонических URL `https://smachnostudio.com/...`

### Каталоги в корне
- `assets/` — стили (`css/`), скрипты (`js/`), шрифты (`fonts/`), изображения блюд, статей, логотипы и ассеты промо-блока (`img/`)
- `games/` — игра `games/chef-challenge/` (HTML, JS, CSS, аудио, фоны, посуда, ингредиенты, готовые блюда)
- `recepty/` — каталог рецептов (`index.html`) и 9 страниц рецептов
- `nauka-vkusa/` — раздел «Наука вкуса» (`index.html`) и 2 статьи
- `o-studii/` — страница «О студии» (`index.html`)
