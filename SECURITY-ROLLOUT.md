# Security rollout (not deployed)

Base: 2af955226d7cf6b78f00232a3140de88e5b5d25d

## Review and test

Use Node.js 22+ on an isolated Ubuntu host. Run `npm ci`, `npm test`, and `node --check index.js`. The default test command no longer runs the original live external-account smoke test. Offline tests cover secret shape, URL validation, token format, registration limiter, atomic files, cache and HLS credential removal. No live accounts required. Before approval, use local HTTP fixtures to verify registration, user-specific manifests and HLS rejection; do not contact upstream services as part of tests.

## Intentional compatibility changes

- Rotate exposed upstream password, old signing secret and MediaFlow password. Revoke sessions and old personal tokens. Clean main/history only after separate approval; this branch does not erase historical secrets.
- Generate two different 32-byte secrets with `openssl rand -hex 32`; store as PROXY_SECRET and USER_ENCRYPTION_SECRET in a protected runtime file. Never commit them. This branch rejects legacy 16-character tokens and issues new tokens on every successful registration.
- Use a fresh private USER_DATA_DIR (0700) and re-register authorized users; retain an encrypted restricted backup of the original data for investigation only. Changing encryption secrets breaks decryption of old records. New records no longer store session cookies. Do not restore the compromised store as active data.
- Set PUBLIC_URL to the trusted HTTPS reverse-proxy URL. Default bind is loopback; for a reviewed container deployment set BIND_HOST intentionally and keep network private. Reverse-proxy access logs must redact personal URL paths and query strings. Disable shared/default account data routes, public Drive proxy and shared external proxy fallback; these features intentionally fail closed until a separate entitlement/credential design is reviewed. Old URLs may stop working. The public catalog Worker remains the browse-only option.
- The global registration limiter is a simple single-process safety cap (10/minute); use upstream rate limits and restrict access before production. It is not a distributed abuse defense. No migration or deployment executed.
- The HLS authorization guard and secret rotation reduce exposure; a complete upstream URL/redirect allowlist, signature lifetime review, per-user entitlement review and reverse-proxy policy are still required. Do not expose the branch to the internet before that review.

## Rollback

Main is unchanged. Discard branch or revert its commit on a review branch; do not re-enable exposed endpoints or restore compromised credentials. For future deployment, retain the prior reviewed build and restricted data backup; stop the new build and restore only a known safe version/configuration. User re-registration is required if keys/tokens change. No automatic migration, deployment or merge is performed.
