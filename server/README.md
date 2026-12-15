# Tend comments service

The comments service keeps public reads separate from the two-person write session.
It uses Node's built-in SQLite support, so the production image has no native database dependency.

## First-time setup

Generate two password hashes on the server.

```sh
node server/hash-password.mjs "first long passphrase"
node server/hash-password.mjs "second long passphrase"
```

Run `server/setup-users.sh` on the server to enter the two passwords without echoing them.
The script writes only password hashes to `server/.env`, which stays outside Git.

Start the full stack from the repository root.

```sh
docker compose up -d --build
curl http://127.0.0.1:13101/api/health
```

The web container serves the Astro build and proxies `/api` to the comments container.
The SQLite file is mounted at `server/data/comments.sqlite` and backups can be created with
`server/backup-comments.sh`.

Install `server/systemd/tend-comments-backup.service` and
`server/systemd/tend-comments-backup.timer` on the server to run the backup every day.

The production server uses `server/cloudflared.tend.yml` and
`server/systemd/tend-web.service` to route the preview and production hostnames through
the server's Cloudflare Tunnel.

## Automatic deployment

The `Deploy production` GitHub Actions workflow runs after a push to `master`. It uses the
self-hosted runner registered on `sv`, synchronizes the application files to
`/home/cyan/tend-live`, rebuilds the Compose services, and checks the comments API health
endpoint. The server keeps `server/.env`, the SQLite data directory, and the backup
directory outside the synchronized application files.
