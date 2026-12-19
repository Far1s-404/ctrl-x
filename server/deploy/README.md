# Server-side deploy files

These are copies of the files that run on the VPS (189.105.45.79). The live
copies are the ones that matter; these are here so they are versioned.

| File here | Lives on the server at |
| --- | --- |
| `ctrlx-deploy` | `/usr/local/bin/ctrlx-deploy` |
| `ctrlx-pull-deploy` | `/usr/local/bin/ctrlx-pull-deploy` |
| `ctrlx-pull.service` | `/etc/systemd/system/ctrlx-pull.service` |
| `ctrlx-pull.timer` | `/etc/systemd/system/ctrlx-pull.timer` |
| `ctrlx-rollback` | `/usr/local/bin/ctrlx-rollback` |

Installing a changed copy, as root on the VPS:

    install -m 755 ctrlx-deploy /usr/local/bin/ctrlx-deploy
    install -m 755 ctrlx-pull-deploy /usr/local/bin/ctrlx-pull-deploy
    install -m 644 ctrlx-pull.service /etc/systemd/system/ctrlx-pull.service
    install -m 644 ctrlx-pull.timer /etc/systemd/system/ctrlx-pull.timer
    systemctl daemon-reload && systemctl restart ctrlx-pull.timer
