# Changelog

All notable changes to GlowLog are documented in this file.

## [1.1.1] — Cloudinary storage

### Added
- `STORAGE_PROVIDER=cloudinary` with `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `CLOUDINARY_FOLDER`.
- Private Cloudinary uploads and short-lived signed read URLs.

## [1.1.0] — Layouts 7–15 complete

### Added
- Consent, concern selector, tone matcher, habit log, progress compare, ingredient scanner, trigger journal, share card, and settings screens matching the product mock.
- Ingredient table, breakout logs, user shelf items, and `/ingredients/analyze`, `/breakouts`, `/shelf` APIs.
- 14-day habit insights and 30-day breakout pattern copy (never causal).

### Changed
- Quiz now continues to concerns; scan continues to tone then result.
- Home, routine, shelf, and result cards follow the dark 8px grid mock.

## [1.0.1] — Env from SmartRide

### Changed
- Server `.env` now uses `JWT_ACCESS_SECRET` and `APP_ENCRYPTION_KEY` from `Desktop/SmartRide/apps/api/.env`.
- S3/SMTP placeholders and `WEB_ORIGIN` match `Desktop/SmartRide/.env.example`.
- Mobile `EXPO_PUBLIC_API_URL` matches SmartRide `NEXT_PUBLIC_API_URL` (`http://localhost:4000`).

## [1.0.0] — Phases 1–8

### Added
- Server foundation, JWT auth with refresh rotation, and consent audit logging.
- Full data model: Consent, QuizResult, SkinScan, ToneProfile, Concern, Remedy, Product, ColorMatrixEntry, Routine, RoutineLog, HabitLog, PushToken.
- Seed data for remedies, original sample products (INR), and a 90-row color matrix flagged as sample data.
- Quiz, undertone, finish, lighting, and ingredient-conflict engines with unit tests.
- Signed short-lived upload/read URLs, EXIF-stripping image pipeline, and rule-based `SkinAnalysisProvider` with vendor adapters.
- REST APIs for consent, quiz, scans, tone, remedies, products, routines, habits, insights, share card, export, and account deletion.
- Expo SDK 58 mobile app with dark GlowLog UI: Home, Quiz, Scan, Result, Shelf, Routine, Progress, Share, Settings.
- Design system components matching the product mock.
- EAS config, CI, Maestro smoke flow, and manual QA checklist.

## [0.1.0] — Phase 1: Server foundation and auth

### Added
- Monorepo, Express API, auth, Swagger, Jest, Docker files.
