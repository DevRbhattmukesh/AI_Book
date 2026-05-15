# Lessons Learned

## TypeScript / Build
- Next.js 14.2.x does NOT support `next.config.ts` — use `.mjs` instead
- `@typescript-eslint/no-unused-vars` requires the TS eslint plugin; use plain `no-unused-vars` with `eslint-config-next`
- Supabase Database generic types cause `never` inference when table types don't perfectly match; use explicit type assertions for query results until real types are generated from a running instance
- Self-referencing types (e.g., `BookStatus = Database[...]['status']` used inside `Database`) cause circular reference errors; define the type separately before use
- Supabase `@supabase/ssr` cookie handlers need explicit types for `cookiesToSet` parameter — import `CookieOptions` from `@supabase/ssr`
