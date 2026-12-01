# Stillgot

**Live:** https://stillgot.vercel.app

A tracker for prepaid class packs: how many classes you paid for, how many have passed,
how many are planned, how many are left — and when it's time to buy the next pack.

Design and product by Maryna Petrenko (UI/UX designer). Brutalist visual style:
black and white with warm grey, no rounded corners or shadows, black dividers.

## Features

- Sign up / log in / password reset by email
- Calendars as a horizontal "curtain" accordion — one per class pack, plus "All" once there are two or more
- New calendar: price per class, amount and number of classes are calculated from each other
- Month view that fits the screen: passed, planned and free days at a glance
- Click a day to schedule a class (optional time), several classes per day, edit time or cancel
- Profile popover: change email or password, default currency, delete account

## Stack

- Vite, React 19, TypeScript, Tailwind CSS 4, Pixelarticons, Inter
- Supabase: auth, Postgres tables `packs` and `lessons`, row-level security (each user sees only their own data)
- Hosted on Vercel

## Run locally

```bash
npm install
cp .env.example .env.local   # add your Supabase URL and publishable key
npm run dev                  # http://localhost:3100
```

Database schema: run `supabase/migrations/*.sql` in order in the Supabase SQL Editor.

## Deploy

```bash
git push
npm run deploy   # builds locally and uploads the build to Vercel (vercel deploy --prebuilt --prod)
```
