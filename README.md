# GlowLog

AI Skin & Habit Tracker — a wellness app (**not a medical device**).

**Wellness disclaimer:** GlowLog provides general wellness information only. It does not diagnose, treat, cure, or prevent any medical condition. Always patch-test products and consult a qualified professional for skin concerns.

## Monorepo

```
GlowLog/
├── mobile/          Expo SDK 58 + Expo Router
├── server/          Express + MongoDB + TypeScript
├── shared/          Pure quiz/tone/finish/conflict engines
├── QA_CHECKLIST.md
└── CHANGELOG.md
```

## Setup

Environment values are taken from `~/Desktop/SmartRide`:

- `JWT_ACCESS_SECRET` and `APP_ENCRYPTION_KEY` from `SmartRide/apps/api/.env`
- `S3_*`, `SMTP_*`, `WEB_ORIGIN` from `SmartRide/.env.example`
- `EXPO_PUBLIC_API_URL` from `SmartRide/apps/web/.env.local` (`NEXT_PUBLIC_API_URL`)

GlowLog uses MongoDB (`mongodb://127.0.0.1:27017/glowlog`) instead of SmartRide's Postgres URL.

Image storage defaults to Cloudinary. Set these in `server/.env` from the Cloudinary dashboard (Settings → API Keys):

```
STORAGE_PROVIDER=cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_FOLDER=glowlog
```

Leave `STORAGE_PROVIDER=local` to keep files on disk.

```bash
cd ~/Desktop/GlowLog
npm install
npm run seed --workspace=server
npm run dev:server
```

In a second terminal:

```bash
cd ~/Desktop/GlowLog/mobile
cp .env.example .env
npx expo start
```

API: `http://localhost:4000`  
Docs: `http://localhost:4000/api/docs`

On a physical phone, set `EXPO_PUBLIC_API_URL` to your computer's LAN IP.

## Verify

```bash
cd ~/Desktop/GlowLog
npm run typecheck --workspace=server
npm test --workspace=server
curl -s http://localhost:4000/api/v1/health
```

## Product data

Remedies, products, and color-matrix rows are original sample data (`sampleData: true`, `licenseSource: original-sample`).

## Release

- EAS: `mobile/eas.json`
- CI: `.github/workflows/ci.yml`
- QA: `QA_CHECKLIST.md`
- Maestro: `mobile/.maestro/scan-flow.yaml`
