# Stillgot

Трекер оплачених пакетів занять і підписок: скільки занять оплачено, де використано,
скільки лишилось, коли купувати наступний пакет.

Vite + React + TypeScript + Tailwind 4, дані й вхід — Supabase.

## Локально

```bash
npm install
npm run dev        # http://localhost:3100
```

Ключі Supabase — у `.env.local` (поза git), шаблон — `.env.example`.

## Де живе

| Що | Де |
|---|---|
| Сайт | https://stillgot.vercel.app (Vercel, обліковий запис petrenkomarryna-del) |
| Код | https://github.com/marichrap-hue/stillgot (приватний) |
| База і вхід | Supabase, проєкт `zwpcsbnzleygcobvobvq` |

Supabase → Authentication → URL Configuration: Site URL = `https://stillgot.vercel.app`,
Redirect URLs = `http://localhost:3100`.

## Оновити сайт

Vercel не зв'язаний з репозиторієм (інший обліковий запис GitHub), тож пуш сам не викладає:

```bash
git push
npm run deploy
```

`npm run deploy` збирає сайт локально і відправляє готову збірку (`vercel deploy --prebuilt`).
`vercel build` інколи лишає стару збірку в `.vercel/output`, тому скрипт кладе туди свіжий `dist`.
Потрібен `.vercel/output/config.json` — з'являється після першого `vercel build`.
Коміти — з особистою поштою (`git config user.email`), інакше Vercel Hobby блокує деплой.

Ключі для збірки (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) уже вписані у Vercel
(Production).

## Схема бази

`supabase/migrations/*.sql` — запускаються вручну в Supabase → SQL Editor, по порядку.
