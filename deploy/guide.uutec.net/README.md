# guide.uutec.net distribution sync

`update_feiliu_smart.py` mirrors the latest stable GitHub release to the
existing Cloudflare R2 bucket and publishes three backup-client records in the
guide site's SQLite database:

- Windows x64 (`.exe`)
- macOS Intel (`.dmg`)
- macOS Apple Silicon (`.dmg`)

The script checks all three release assets against GitHub's digests and the
release's platform manifest when present. Each installer is stored under
`feiliu-smart/releases/v{version}/{sha256}/{filename}`. The script reads back
and verifies the objects before updating the guide database and
`feiliu-smart/latest.json`, which the desktop client's manual update button
reads. An interrupted sync leaves the last complete manifest available and
reuses verified objects on retry.

The upstream sync workflow checks the public manifest against the published
release after a 90-minute grace period. It reports version or digest mismatches
on its next scheduled run.

Deploy the script beside the guide site's existing
`software_sync_common.py`. The server's existing R2 environment file provides
credentials; no credentials belong in this repository.

Keep the guide's existing hourly cron entry. The script locks concurrent runs
and writes all three platform links in one SQLite transaction:

```cron
13 * * * * /usr/bin/python3 /www/wwwroot/guide.uutec.net/scripts/update_feiliu_smart.py >> /www/wwwroot/guide.uutec.net/data/software-sync/update_feiliu_smart.log 2>&1
```
