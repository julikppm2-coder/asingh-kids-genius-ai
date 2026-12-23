# Asingh Kids Genius AI

Mobile-first Hindi-English Progressive Web App (PWA) foundation for children ages 3–8.

## Run locally
Serve this folder using a local static web server or deploy it to an HTTPS host. Do not open `index.html` as a `file://` URL because ES modules and service workers need a web origin.

## Included features
- Age groups 3–5 and 6–8, Hindi/English interface toggle.
- Age-wise bilingual lesson library; each lesson has an explanation, example and three-option knowledge check.
- Lesson read-aloud using the device/browser speech synthesis when supported.
- Age-adjusted arithmetic practice (single-digit sums for ages 3–5; larger addition and subtraction for ages 6–8) and memory matching game.
- Offline keyword-based tutor fallback; this is not a cloud AI model.
- Finger/touch writing pad, tracing prompts and printable worksheets.
- PWA manifest, custom SVG icon and service-worker caching after the first successful online load.

## Current content count
- 13 short bilingual lessons for ages 3–5.
- 14 short bilingual lessons for ages 6–8.
- Additional handwriting activities are generated from `src/handwriting.js`.

## Not yet complete for public release
- No secure online AI backend, student accounts, parent dashboard, microphone-based voice input, handwriting recognition/scoring, or complete graded textbook content.
- No formal browser automation suite or real Android device installation test has been completed.
- Offline caching must be verified on an HTTPS deployment and target devices. Speech availability depends on the browser and installed voices.

Use with adult supervision. Do not collect children's personal data without appropriate parental consent and safeguards.
