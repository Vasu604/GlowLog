# GlowLog manual QA checklist

Wellness tool, not medical advice.

## Lighting
- [ ] Scan in window daylight: lighting shows Good
- [ ] Scan in a dark room: warning for low luminance
- [ ] Scan under yellow bulbs: warning to avoid yellow light
- [ ] Retake after adjusting light

## Permissions
- [ ] Camera deny shows a recovery CTA
- [ ] Camera allow opens the face-oval preview
- [ ] Notification permission prompt appears when enabling reminders
- [ ] Photo consent is required before presign/upload

## Notifications
- [ ] Local SPF reminder schedules at the chosen time
- [ ] AM/PM routine reminders fire on a physical device
- [ ] Expo push token registers after login

## Low-end Android
- [ ] Home, quiz, and routine stay responsive on a 3–4 GB device
- [ ] Camera preview does not freeze the UI thread
- [ ] Timeline uses thumbnails and remains scrollable
- [ ] Offline habit/routine check-off queues and syncs later

## Privacy
- [ ] Disclaimer appears on scan, result, and share card
- [ ] Delete account removes scans and stored images
- [ ] Export returns JSON without password hashes
