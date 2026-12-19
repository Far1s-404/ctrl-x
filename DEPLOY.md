# Deploying ctrl-x.tech

Push to `main`. That is the whole process. Nothing to run, nothing to copy.

**What happens on a push**

1. `.github/workflows/deploy.yml` runs on GitHub's side.
2. It opens one SSH connection to the server as the `ctrlxdeploy` user.
3. That key can only run `/usr/local/bin/ctrlx-deploy`, which pulls `main` into
   `/srv/ctrlx/repo`, runs `node build.mjs`, copies `dist/` to
   `/var/www/ctrl-x.tech`, and reloads Caddy.

**Where things live**

- Live files (generated, never edit these): `/var/www/ctrl-x.tech`
- Source of truth: this repository. `src/` plus `build.mjs`.
- Server checkout: `/srv/ctrlx/repo`
- Kept builds, newest first: `/srv/ctrlx/releases/` (the last 5)

**Rolling back**

Over SSH to the server as root:

    ctrlx-rollback list                  # what is kept, newest first
    ctrlx-rollback 20261219T201203Z-9bc5024

That copies that build back over the web root and reloads Caddy. The next push
deploys `main` again, so fix forward by pushing once the code is right.

**If a deploy fails**

Open the Actions tab and read the log. The usual failure is the SSH connection
timing out on the way to the server; the workflow retries six times before it
gives up. Re-run the job from the Actions tab, or push again.
