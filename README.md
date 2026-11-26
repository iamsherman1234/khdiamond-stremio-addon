# KHDiamond Stremio & Nuvio Addon

Node.js / Express personal add-on. Security review branch: read [SECURITY-ROLLOUT.md](SECURITY-ROLLOUT.md) before any deployment.

## Local verification

Node.js 22+, `npm ci`, `npm test`. Tests are offline and use synthetic inputs.

## Runtime configuration

Copy .env.example to a private .env outside version control. Use independently generated secrets and a fresh protected user data directory. Set PUBLIC_URL to the trusted HTTPS origin or reverse-proxy prefix. Keep the listener private. The shared-account routes, unauthenticated Drive proxy, and shared external proxy fallback are disabled pending a separate authorization review. Do not expose account credentials, tokens, or passwords in URLs or logs.

The previous README contained exposed credentials: rotate them and review history. See the rollout document for intentional behavior changes and rollback instructions.
