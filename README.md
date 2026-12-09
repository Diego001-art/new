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
`npm run seed` идемпотентен. Создаёт:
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

## Тесты
`npm test` (vitest): схема заявки, нормализация телефона, форматтер Telegram, rate limit, UTM.

## Заметки
- Редирект-плагин подключён; доставка редиректов в middleware — отдельная задача.
- Файлы загрузок лежат в `./media` (в git не попадают).
