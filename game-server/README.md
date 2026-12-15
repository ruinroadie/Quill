# Quill Game Server

Ein winziger Cloudflare Worker für das Multiplayer-Spiel „Play together“ in Quill.
Er reicht nur Nachrichten zwischen bis zu 4 Spielern weiter (Lobby, Figur, Startzeit, Striche, Unterschriften) und speichert nach dem Spiel nichts.

- `worker.js` – der Server (eine „Room“-Instanz pro Spiel, Cloudflare Durable Object)
- `wrangler.toml` – Einstellungen für Cloudflare

Veröffentlichen (einmalig ein kostenloses Cloudflare-Konto nötig):

    npx wrangler deploy

Lokal testen: `npx wrangler dev`, dann Quill mit `?gs=ws://localhost:8787` öffnen.
Kurze Testrunde: zusätzlich `&gt=30` (30 Sekunden statt 5 Minuten).
