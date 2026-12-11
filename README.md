# KonferenzService

Bestellung und Abrechnung von Bewirtung für Konferenzräume. Next.js 16 mit Supabase, läuft auf
torbo.tech bei Hostinger.

- [DOKUMENTATION.md](DOKUMENTATION.md) — was die App macht, Rollen, Aufbau, Datenbank, bekannte Lücken
- [FREIGABE.md](FREIGABE.md) — Patches einspielen, Freigabe markieren, Rücksprung, Sicherung
- [AGENTS.md](AGENTS.md) — Regeln für Änderungen am Code

## Schnellstart

```
npm install
npm run dev
```

Dafür braucht es eine `.env.local` mit:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

Vor jedem Push:

```
npm run build
npm run lint
```
