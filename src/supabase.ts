import { createClient } from '@supabase/supabase-js'

// Один клієнт на весь застосунок. Значення — з .env.local (поза git), шаблон — .env.example.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  throw new Error('Немає VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY у .env.local')
}

export const supabase = createClient(url, key)
