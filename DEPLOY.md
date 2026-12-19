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
