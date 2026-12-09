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

## Заметки
- Редирект-плагин подключён; доставка редиректов в middleware — отдельная задача.
- Файлы загрузок лежат в `./media` (в git не попадают).
