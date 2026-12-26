# One Point Service OS — Standalone Dashboard

Yeh folder sirf **One Point Admin / Service OS Dashboard** aur uske required backend API server ke liye alag banaya gaya hai, taaki yeh main website (`Last Update Revised`, port `4173`) se bilkul independent run ho sake.

## Quick Start (Windows)

1. Double-click **`Dashboard Kholein.bat`** — yeh port **`4174`** par server start karke browser me `http://localhost:4174/dashboard/` open kar dega.
2. Ya terminal me run karein:
   ```bash
   npm start
   ```
   Phir browser me kholein: `http://localhost:4174/dashboard/`

## Ports & Configuration

- Default Port: **`4174`** (`.env` aur `backend/config.js` me configured hai, taaki main website `4173` ke saath conflict na ho).
- Database: `backend/data/opds-payments.sqlite` (standalone copy).

## Dashboard UI Modify / Rebuild Karne ke Liye

Agar aap `dashboard/source` (React + Vite + TypeScript) me changes karke UI rebuild karna chahte hain:

```bash
npm run dashboard:install
npm run dashboard:build
```
Build output automatic `dashboard/web/` me generate hota hai.
