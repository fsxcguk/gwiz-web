# Frontend test technical debt

Status: existing technical debt confirmed during Phase 4B regression isolation.

## Angular fixture infrastructure

The full Angular suite has broad pre-existing fixture failures unrelated to
Railway media compatibility. The normalized pre-Phase-4 baseline reported 129
failures and 36 passing specs out of 165. The final Phase 4 tree reports 128
failures and 43 passing specs out of 171.

Recurring failure categories are:

- missing `ActivatedRoute` providers in component specs;
- missing `HttpClient`/HTTP testing providers for components using API services;
- missing test-only image assets; and
- missing animation providers for carousel components.

These failures should be addressed through shared Angular test setup and
fixture providers/assets rather than by weakening assertions or disabling
suites. They are outside the Phase 4 media compatibility scope.

## Ownership and follow-up

Owner: frontend test infrastructure. Follow-up: establish shared test providers
for router, HTTP, and animations; then add or restore the missing test assets.
No production behavior or dependency versions should change as part of this
cleanup.
