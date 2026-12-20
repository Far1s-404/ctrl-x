# Deploying ctrl-x.tech

Push to `main`. That is the whole process. Nothing to run, nothing to copy.

**How a push gets live**

1. The server checks GitHub once a minute: a systemd timer (`ctrlx-pull.timer`)
   runs `/usr/local/bin/ctrlx-pull-deploy`, which compares `origin/main` with the
   commit it already has. Nothing connects in from GitHub, so a push never
   depends on SSH reachability.
2. When `main` moved, it runs `/usr/local/bin/ctrlx-deploy`: `git reset --hard
   origin/main` in `/srv/ctrlx/repo`, `node build.mjs`, a new directory in
   `/srv/ctrlx/releases/`, then that build is copied over `/var/www/ctrl-x.tech`
   and Caddy is reloaded. A minute, usually less.
3. `.github/workflows/publish-check.yml` then waits for `https://ctrl-x.tech/deploy.json`
   to report the pushed commit. Green means the live site really is serving it.
   Red means the server did not publish within ten minutes.

**Where things live**

- Live files (generated, never edit these): `/var/www/ctrl-x.tech`
- Source of truth: this repository. `src/` plus `build.mjs`.
- Server checkout: `/srv/ctrlx/repo`
- Kept builds, newest first: `/srv/ctrlx/releases/` (the last 5)
- What is live right now: `https://ctrl-x.tech/deploy.json`
- Deploy log on the server: `/var/lib/ctrlx-pull/deploy.log`

**Rolling back**

Over SSH to the server as root:

    ctrlx-rollback list                  # what is kept, newest first
    ctrlx-rollback 20261219T212125Z-f352a0f

That copies that build back over the web root and reloads Caddy. The next push
deploys `main` again, so fix forward by pushing once the code is right.

**If a deploy fails**

- The site stays on the last good build; nothing half-published.
- A commit whose build fails is not retried every minute. Push a fix and the new
  commit deploys. Read what broke in `/var/lib/ctrlx-pull/deploy.log`.
- If `deploy.json` never catches up, check on the server:
  `systemctl status ctrlx-pull.timer` and `journalctl -u ctrlx-pull -n 20`.

**The Arabic language control (server config, not in this repo)**

The nav control on the English pages points at `/arabic/` (or
`/arabic/contact/`). The variant is decided on the server from the country
Cloudflare passes to the origin as `CF-IPCountry`, so nothing is guessed in the
browser and no stored choice can pin it:

    @arabic path_regexp arabic ^/arabic(?:/(.*))?$
    @arabicEg {
        path_regexp arabic ^/arabic(?:/(.*))?$
        header CF-IPCountry EG
    }
    @arabicQ {
        path_regexp arabic ^/arabic(?:/(.*))?$
        expression {http.request.uri.query} != ""
    }
    @arabicEgQ {
        path_regexp arabic ^/arabic(?:/(.*))?$
        header CF-IPCountry EG
        expression {http.request.uri.query} != ""
    }
    header @arabic Cache-Control "no-store"
    redir @arabicEgQ /ar-eg/{re.arabic.1}?{http.request.uri.query} 302
    redir @arabicQ /ar/{re.arabic.1}?{http.request.uri.query} 302
    redir @arabicEg /ar-eg/{re.arabic.1} 302
    redir @arabic /ar/{re.arabic.1} 302

The same site block also sets the cache policy: HTML revalidates on every visit
(`Cache-Control: no-cache`), so a phone never keeps a page whose links point at
the wrong place, while everything under `/assets/`, the films page's own files
and the icons and OG images get `public, max-age=86400`.

Both blocks live in `/etc/caddy/Caddyfile` inside the `ctrl-x.tech` site block:
the Arabic rules after the `tls` line, the cache rules just before
`handle_errors`. They are not deployed from here, so a rebuilt server has to get
them by hand: add the blocks, then `caddy validate --config /etc/caddy/Caddyfile
--adapter caddyfile` and `systemctl reload caddy`.

Only `/arabic/*` is resolved this way. `/`, `/ar/` and `/ar-eg/` always serve
what their URL says, and the footer links to each variant stay plain links.
