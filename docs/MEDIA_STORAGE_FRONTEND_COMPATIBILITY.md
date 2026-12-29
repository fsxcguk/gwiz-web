# Frontend media storage compatibility

## Scope

Phase 4 validates Angular 19 consumers of Django media URLs after the backend
switched to private Railway bucket objects and 3600-second signed URLs.

## Signed URL behavior

- Homepage assets and contact data use a 45-minute in-memory cache.
- The cache is intentionally shorter than the 3600-second URL expiry.
- Concurrent refreshes share one HTTP request.
- `refreshAssets()` provides a controlled one-shot refresh path.
- Asset-backed page heroes retry once after an image error, then use the
  existing fallback image.
- Signed URLs containing `X-Amz-Credential`, `X-Amz-Expires`, or
  `X-Amz-Signature` are returned unchanged. No query parameters are appended.
- Signed URLs are never stored in browser storage.
- Legacy public AWS and local `assets/` URLs remain supported.

## Audit findings

The audit covered homepage banners and assets, authentication backgrounds,
page heroes, trainer profiles, fitness classes, events, personal bookings,
tickets, contact/about media, and image/CSS bindings. The previous indefinite
`shareReplay(1)` asset cache was replaced with a bounded cache. The previous
page-hero and top-bar cache-buster logic was made presigned-URL aware.

Existing placeholders and fallback image behavior remain in place. No API
authorization, public bucket visibility, backup workflow, or UI design was
changed.

## Logo delivery

Email template data still reads `LOGO_URL`. It must be configured as a
permanent provider-independent HTTPS URL; a Railway signed URL is unsuitable
because it expires. Phase 4 did not invent a new public endpoint or hosting
location. Booking and event PDFs currently do not fetch or embed a remote logo,
so they do not persist an expiring URL. Existing bundled admin brand assets are
available for a future compatible local PDF treatment if required.

## Validation

Added automated checks cover:

- 45-minute cache expiration;
- concurrent request deduplication;
- explicit one-shot asset refresh;
- complete signed URL preservation; and
- unchanged legacy/public URL cache-busting.

The focused Phase 4 media and affected PageHero specs pass (7/7). The
production Angular build passes. Regression isolation established a normalized
pre-Phase-4 baseline of 129 failures and 36 passing specs out of 165. After the
Phase 4 fixture correction, the full current suite reports 128 failures and 43
passing specs out of 171: one affected PageHero fixture was fixed, while no new
media-related application regression was introduced. The remaining failures
are primarily missing `ActivatedRoute`/`HttpClient`/animation providers and
absent test-only assets; they are recorded in
`docs/FRONTEND_TEST_TODO.md`. `git diff --check` passes.

The Angular test suite, TypeScript check, production build, and `git diff
--check` are the required final commands. Browser-level acceptance remains to
be run against a deployed staging frontend: force an expired/403 media URL and
confirm the one-shot refresh and placeholder behavior in a long-lived session.

## Phase 4C staging acceptance

Railway read-only verification confirmed project `wholesome-vitality`,
environment `staging`, and healthy `ADMIN` and `WEB` services. ADMIN resolved
to the approved Railway media configuration: backend `railway`, bucket
`fsxcg-media-staging-xfu8ko`, endpoint `https://t3.storageapi.dev`, region
`auto`, virtual addressing, and signed URL expiry `3600`. The backend storage
configuration sets `Cache-Control: private, no-store` for media objects.

The staging WEB domain `https://web-staging-18d84cf0.up.railway.app` responded
successfully. The bundled logo was verified with a read-only HTTPS HEAD request:

`https://web-staging-18d84cf0.up.railway.app/assets/img/all-images/default-footer-logo.png`

returned HTTP 200, `image/png`, and `public, max-age=31536000, immutable`. It
is a stable static URL with no signed query parameters and no AWS dependency.

Browser-level interaction was not executed because no browser automation tool
is available in this environment. Manual staging acceptance must cover:

1. Open the staging WEB URL and inspect homepage banners, trainer images,
   class covers, event covers, login background, and personal-area background.
2. Confirm image requests containing `X-Amz-*` parameters are used unchanged;
   no client-side query parameter is appended.
3. Navigate repeatedly between media pages for more than 45 minutes, or use a
   controlled browser interception to return one 403 for an image request.
4. Confirm one API refresh occurs, the replacement image loads, and a second
   failure uses the existing placeholder without an infinite retry loop.
5. Repeat with concurrent components and verify only one asset refresh request
   is made; check responsive layouts at narrow and wide viewports.

Proposed logo values, pending hosting/domain approval:

- Staging: `https://web-staging-18d84cf0.up.railway.app/assets/img/all-images/default-footer-logo.png`
- Production candidate from the checked-in production frontend URL:
  `https://web-production-121ef.up.railway.app/assets/img/all-images/default-footer-logo.png`

The production candidate was not accessed or configured. A permanent approved
custom WEB domain should replace the generated Railway hostname before setting
production `LOGO_URL` if provider independence is required.
