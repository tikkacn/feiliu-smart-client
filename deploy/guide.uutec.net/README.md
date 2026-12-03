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
release after a 30-minute grace period. It reports version or digest mismatches
on its next scheduled run.

Deploy the script beside the guide site's existing
`software_sync_common.py`. The server's existing R2 environment file provides
credentials; no credentials belong in this repository.

Enable the cron entry only after the first stable release exists:

```cron
*/10 * * * * cd /www/wwwroot/guide.uutec.net && /usr/bin/flock -n /tmp/feiliu-smart-sync.lock /usr/bin/python3 scripts/update_feiliu_smart.py >> data/software-sync/feiliu-smart.log 2>&1
```
