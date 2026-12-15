# Школа в Краснодаре: каркас сайта (Next.js + Payload CMS 3)

Каркас проекта: модели данных Payload, админка на `/admin`, заглушка главной. Вёрстка страниц — отдельные задачи.
Модели — по `docs/ARCHITECTURE.md` (разделы 3, 4, 7, 8).

## Стек
Next.js 16, React 19, Payload 3.95 (Lexical), sharp, TypeScript strict.
БД выбирается по `DATABASE_URI`: `file:./dev.db` — SQLite (разработка), `postgres://…` — Postgres (продакшен).

## Запуск
```bash
cp .env.example .env     # задайте PAYLOAD_SECRET (длинная случайная строка)
npm install
npm run seed             # создаёт схему БД, админа и заглушки
npm run dev              # http://localhost:3000, админка: http://localhost:3000/admin
npm run build && npm start
```

## Seed
Все данные (предметы, курсы, учителя, FAQ, статьи, настройки) читаются из файлов `content/` (см. раздел «Админка сайта»). `npm run seed` пересоздаёт записи по этим файлам. Создаёт:
- админа `admin@example.local`; пароль из `SEED_ADMIN_PASSWORD`, а если не задан — генерируется и печатается в консоль (минимум 12 символов);
- предметы «Математика», «Русский язык»; 6 курсов (математика 5–9, ОГЭ, ЕГЭ профиль; русский 5–9, ОГЭ, ЕГЭ) как черновики с `isPlaceholder=true` (цен и длительности нет);
- 3 учителя-заглушки «[Имя Фамилия]» (черновики, `isPublished=false`);
- SiteSettings со значениями в квадратных скобках.

## Вход в админку
Откройте `/admin`, войдите как `admin@example.local` с паролем из seed. Первый вход на пустой БД без seed предложит создать первого пользователя.

## Доступ
- Leads: читает и удаляет только admin; создаются только серверным кодом (Local API).
- Публично читается только опубликованное (`_status=published`; отзывы — `status=published`; учителя ещё и `isPublished`).
- Users, Redirects, глобалы — только admin.

## Структура
`src/collections`, `src/globals`, `src/fields` (seo, slug, placeholder), `src/access`, `src/hooks` (ревалидация и авторедиректы при смене slug — заготовки), `src/app/(site)`, `src/app/(payload)`.
Типы: `npm run generate:types` → `src/payload-types.ts`.

## Заявки и уведомления
Форма отправляет заявку серверным действием (`src/app/(site)/actions.ts` → `src/lib/leads/submit.ts`): honeypot, минимальное время заполнения (3 с), rate limit по IP (5 за 10 минут, в памяти процесса: на нескольких инстансах нужен Redis), zod-валидация, запись в `leads`, затем параллельно Telegram и email. Сбой уведомления не теряет заявку: статусы пишутся в `leads.notifications` (`deliveryTelegram`, `deliveryEmail`: ok / failed / skipped + текст ошибки). Без JS форма уходит POST на `/api/lead` и перенаправляет на `/spasibo`.
Переменные: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `SMTP_HOST/PORT/USER/PASS/FROM`, `LEADS_EMAIL_TO`, `NEXT_PUBLIC_YM_ID` (см. `.env.example`). Если не заданы, отправка пропускается с записью в лог.

### Как подключить Telegram-бота
1. В Telegram откройте @BotFather, команда `/newbot`, задайте имя и username бота. BotFather пришлёт токен вида `123456:ABC...`: это `TELEGRAM_BOT_TOKEN`.
2. Откройте своего бота и нажмите Start (для группы: добавьте бота в группу и напишите любое сообщение).
3. Узнайте chat id: откройте `https://api.telegram.org/bot<ТОКЕН>/getUpdates` и найдите `"chat":{"id":...}`. Для личного чата это положительное число, для группы отрицательное (`-100...`). Это `TELEGRAM_CHAT_ID`.
4. Впишите оба значения в `.env`, перезапустите сервер, отправьте тестовую заявку.
Токен хранится только в env, в репозиторий не попадает. Telegram находится за пределами РФ: см. пункт о трансграничной передаче в политике конфиденциальности (решение юриста).

### Удаление старых заявок
`npm run leads:cleanup` удаляет заявки старше `SiteSettings.leadsRetentionDays` (по `deleteAfter`). Запускайте по cron раз в сутки.

## Как заменить отзывы-образцы
Пока реальных отзывов нет, на сайте стоят 4 карточки-образца (`content/reviews/sample-*.json`, поле `isSample: true`): имя «Имя родителя», пометка «Образец», текст в квадратных скобках. Они не попадают в разметку Review/AggregateRating.
1. Откройте админку → «Отзывы» → нужный образец.
2. Впишите имя автора, текст реального отзыва (только с согласия автора), курс или учителя, оценку и дату.
3. Снимите галочку «Это образец» и поставьте «Есть согласие автора». Сохраните: сайт пересоберётся сам.
Лишние образцы можно удалить.

## Мессенджеры и виджет связи
Ссылки задаются в «Настройках»: WhatsApp (`whatsapp`), Telegram (`telegram`, например `https://t.me/+79867346259`), MAX (`maxUrl`). У MAX нет ссылки по номеру телефона: нужна ссылка на профиль вида `https://max.ru/u/...` (Профиль, Поделиться); пока поле пустое, кнопки MAX нет. Виджет на десктопе и «Написать» в нижней панели сделаны на `<details>` и работают без JS; Esc/клик вне/возврат фокуса дает маленький inline-скрипт `PopoverScript` (атрибут `data-keep` защищает его от вырезания в статическом экспорте).

## Админка сайта

Админка для владельца: меняйте тексты, цены, фото, учителей, отзывы, вопросы, статьи и контакты без программиста. Сайт хранит весь контент файлами в папке `content/` репозитория, админка (Sveltia CMS) правит эти файлы, а GitHub сам пересобирает сайт.

**Адрес:** https://diego001-art.github.io/new/admin/

### Один раз: создать токен доступа
1. Войдите на github.com под своим аккаунтом (у него есть доступ к репозиторию `new`).
2. Settings (меню по фото справа вверху) → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
3. Название: например «Админка сайта». Срок действия: на ваше усмотрение (когда истечёт, создайте новый).
4. Repository access: Only select repositories → выберите только `new`.
5. Permissions → Repository permissions → **Contents: Read and write**. Остальное не нужно.
6. Generate token и сразу скопируйте токен (он показывается один раз). Никому его не передавайте и не вставляйте в чаты.

### Вход
Откройте адрес админки → «Sign In Using Access Token» («Войти с помощью токена») → вставьте токен. Интерфейс подстраивается под язык браузера; если он английский, смените язык в настройках админки (иконка профиля → Settings → Language).

### Как поменять текст или фото
1. Слева выберите раздел: «Настройки школы» (телефон, адрес, реквизиты, главные фото), «Главная», «Цены», «Предметы», «Курсы», «Учителя», «Отзывы», «Вопросы (FAQ)», «Статьи блога», «Расписание».
2. Выберите запись, отредактируйте поля (под каждым есть подсказка). Фото загружается в поле с картинкой: оно сохраняется в `content/media`, при публикации сайта автоматически сжимается.
3. Чтобы скрыть запись с сайта, выключите «Показывать на сайте». Новая запись: кнопка «New» / «Создать».
4. Нажмите «Save» / «Сохранить», затем «Publish» / «Опубликовать»: изменение запишется в репозиторий.

### Когда изменения появятся на сайте
Через 3–5 минут. Ход сборки виден на GitHub: репозиторий → вкладка Actions → «Deploy preview to GitHub Pages» (зелёная галочка = сайт обновлён, красный крест = ошибка, сайт остаётся прежним; пришлите ссылку на запуск разработчику).

### Заглушки в квадратных скобках
Значения вида `[Телефон]`, `[Цена]`, `[N]` — временные. Их нужно заменить настоящими данными (в «Настройках школы», «Курсах», «Учителях»). У курсов и расписания после этого выключите «Заглушка». Учителя показываются на сайте только после включения «Данные проверены, показывать на сайте».

### Для разработчика
- Контент: `content/` (`settings.json`, `home.json`, `pricing.json`, `subjects/`, `courses/`, `teachers/`, `reviews/`, `faq/`, `posts/`, `schedule/`, `media/`). Ссылки между записями делаются по имени файла (например, курс `matematika-oge` → предмет `matematika`).
- Конфиг админки: `admin/config.yml`, страница входа `admin/index.html` (Sveltia CMS 5.6.8 с unpkg, версия закреплена). `npm run export:static` копирует их в `out-static/admin/`.
- `npm run check:cms` проверяет, что поля `config.yml` совпадают с файлами `content/` (запускайте после правки схемы).
- Админка Payload (`/admin` на сервере) остаётся для полноценного деплоя; на GitHub Pages работает только Sveltia.

## Подключение домена kairoom.ru

Сайт публикуется на `https://kairoom.ru/` (по умолчанию в workflow; переменная `CUSTOM_DOMAIN` может его переопределить) (пути относительные, `<base href="/new/">` только в `404.html`). Название школы «КайрУМ», латиницей «Kairoom».

### GitHub Pages
1. В репозитории: Settings → Secrets and variables → Actions → вкладка **Variables** → New repository variable: `CUSTOM_DOMAIN` = `kairoom.ru` (без `https://` и слэша).
2. Запустите workflow «Deploy preview to GitHub Pages» (push или Run workflow). При заданной переменной `npm run export:static` кладёт `out-static/CNAME`, собирает сайт с `NEXT_PUBLIC_SITE_URL=https://<домен>` (canonical, sitemap, JSON-LD, OG), а `404.html` получает `<base href="/">`. Без переменной всё остаётся как раньше (подпуть `/new/`).
3. DNS у регистратора домена:
   - apex (`kairoom.ru`): A-записи `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`;
   - AAAA: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`;
   - `www`: CNAME на `diego001-art.github.io`.
4. Settings → Pages → Custom domain: впишите домен, дождитесь проверки DNS и включите **Enforce HTTPS** (сертификат выпускается до часа).
5. Превью закрыто от индексации (`NOINDEX=1` в `export:static`). Когда сайт готов к запуску, уберите эту строку в `scripts/export-static/index.mjs`.

### Собственный хостинг
Раздел «Деплой» ниже: задайте `NEXT_PUBLIC_SITE_URL=https://<домен>` до `next build`, направьте A/AAAA на сервер, `www` редиректом на основной домен, выпустите сертификат (Caddy/certbot). Файл `CNAME` и переменная `CUSTOM_DOMAIN` нужны только для GitHub Pages.

## Деплой

**Требования:** Node.js 22, PostgreSQL 16, от 1 ГБ RAM (сборка `next build` лучше на 2 ГБ или со swap), nginx/Caddy перед `next start` (HTTPS, редирект www на без www).

**Переменные окружения** (см. `.env.example`; `NEXT_PUBLIC_*` и `NOINDEX` читаются при сборке, после смены нужен новый `npm run build`):

| Переменная | Назначение |
|---|---|
| `DATABASE_URI` | `postgres://user:pass@host:5432/db` |
| `PAYLOAD_SECRET` | длинная случайная строка |
| `NEXT_PUBLIC_SITE_URL` | боевой домен с https, без слэша на конце. Если содержит `localhost` или задан `NOINDEX=1`, robots.txt закрывает всё, на страницах `noindex` |
| `NEXT_PUBLIC_YANDEX_VERIFICATION`, `NEXT_PUBLIC_GOOGLE_VERIFICATION` | content мета-тегов подтверждения прав |
| `NEXT_PUBLIC_YM_ID` | счётчик Метрики |
| `TELEGRAM_*`, `SMTP_*`, `LEADS_EMAIL_TO` | уведомления о заявках |
| `PORT` | порт `next start` (proxy.ts ходит на него за картой редиректов) |

**Порядок:**

```bash
npm ci
npm run migrate          # payload migrate: применяет src/migrations к Postgres
npm run build
npm start                # next start -p $PORT, под systemd или pm2
npm run seed             # один раз на пустой базе: заглушки и первый админ
```

В production `push` схемы выключен, схема меняется только миграциями. После правок коллекций или глобалов: `DATABASE_URI=postgres://... npx payload migrate:create <имя>`, миграцию из `src/migrations` коммитим и применяем на сервере `npm run migrate`. Начальная миграция `src/migrations/*_initial.ts` создана на Postgres 16 и проверена на пустой базе (`payload migrate`, 72 таблицы).

**Редиректы и канонизация:** `src/proxy.ts` отдаёт 301 для верхнего регистра и слэша на конце и применяет коллекцию «Редиректы» (кэш в памяти процесса 60 с). Проверка: `curl -I https://домен/Predmety/` должен вернуть `301` на `/predmety`.

**Проверка после выкладки:** `/sitemap.xml`, `/robots.txt` (есть `Sitemap:` с боевым доменом, нет `Disallow: /`), `curl -I` главной не содержит `X-Robots-Tag`, в HTML нет `noindex`.

**Где хранить media.** По умолчанию загрузки лежат на диске сервера в `./media` (каталог в `.gitignore`): его нужно держать на постоянном томе и включить в бэкап вместе с дампом БД (`pg_dump`). Для S3-совместимого хранилища (например, Yandex Object Storage) подключается `@payloadcms/storage-s3` (опционально, по env):

```bash
npm i @payloadcms/storage-s3@3.95.0
```

```ts
// src/payload.config.ts, в plugins:
import { s3Storage } from '@payloadcms/storage-s3'
...(process.env.S3_BUCKET
  ? [s3Storage({
      collections: { media: true },
      bucket: process.env.S3_BUCKET,
      config: {
        endpoint: 'https://storage.yandexcloud.net',
        region: 'ru-central1',
        credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
      },
    })]
  : []),
```

Без `S3_BUCKET` плагин не подключается и файлы остаются на диске. Пакет в зависимости не добавлен: подключать при переезде на S3.

## Тесты
`npm test` (vitest): схема заявки, нормализация телефона, форматтер Telegram, rate limit, UTM.

## Заметки
- Редирект-плагин подключён; доставка редиректов в middleware — отдельная задача.
- Файлы загрузок лежат в `./media` (в git не попадают).

## Превью на GitHub Pages

Папка `preview/` содержит статичную копию сайта (без JS, форм и админки, данные-заглушки). Workflow `.github/workflows/pages.yml` публикует её на GitHub Pages при каждом пуше в `main`, который меняет `preview/`. Ссылка: https://diego001-art.github.io/new/
