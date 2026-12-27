# Weekly build logs

1. Review the trends page and catalog stars each week. Pick a popular project with a project page, a linked device and a documented test with a measurable result. Rotate devices and favor unanswered questions. Follow the documented getting-started workflow to a meaningful end result. A single unit-test suite alone is insufficient. Record any lighter path, substitutions and limits. Record why you picked it in private notes.
2. Read the project instructions and commands first. Check available disk space. Use read-only system inventory if necessary. Never probe ports, open a serial connection, flash, pair or use personal devices. With no explicitly approved test hardware, choose a host-only test, firmware compilation without upload, or simulation. Skip scripts that auto-discover hardware.
3. Create a fresh private directory outside this checkout. Use a shallow clone, local dependency cache and isolated virtual environment where applicable. Keep credentials out of commands. Run every step through a timer like the one below, from that private directory. Capture OS, architecture, compiler, package manager and timer versions, clone, exact revision, dependencies, build, test and all retries. Read the raw outputs before continuing. Stop if setup would require a purchase or a global install.
4. Check a real output against a stated expectation. Keep warnings, failures, attempted changes and reruns. A fix needs the same failing check to pass after the change. If nothing failed, say so. Distinguish command duration from total wall time including inspection and pauses. Report physical timing only for observed physical work.
5. Prepend one record in `lib/build-logs.ts`. Use the catalog project and product slugs, unique URL slug, UTC date, pinned source path and exact command. Each step records label, UTC start to milliseconds, seconds and exit code. Include the error and unsuccessful attempts in `issues` and a verified correction in `fix`. Use the optional community list for third-party reports. Include the reporter, issue title and original GitHub issue URL. When the tested repository differs from the project, set repository to its HTTPS URL. The registry feeds both detail pages, the filter index, sitemap and text catalogs.
6. Manually inspect the diff and rendered output. Remove home paths, personal device details, hostnames, serials, account names, email addresses, secrets and internal links. Keep raw output and screenshots private. Never commit a private checkout, cache or evidence directory.
7. Integrate current main. Run `npm ci`, `npm run verify:integrity`, `npm run check`, `npm test`, `npm run build` and `npm run unicode`. Start the production build locally and run `BASE=http://127.0.0.1:3000 node scripts/scenes.test.mjs`. Inspect desktop and phone layouts, combined filters, reload, Back and empty-state reset. Check project and product links, an unrelated project, the detail canonical, both LLM exports and the sitemap.
8. Independently verify every timing, exit code, revision, observed result and claimed fix against the raw logs. Recompute measurements from the saved output. Publish only after all checks pass. Merge through the existing release workflow and verify the production revision and live routes before syncing.
9. After production verification, sync the project wiki with the canonical link, date, scope, result, timing and revision. Verify the saved link.

## Private timer

Save as `record.py` in the empty evidence directory. Keep that directory as the working directory, for example `python3 record.py git -C source rev-parse HEAD`. Use a separate invocation for each command.

```python
import datetime, json, pathlib, subprocess, sys

path = pathlib.Path("steps.json")
rows = json.loads(path.read_text()) if path.exists() else []
def now():
    return datetime.datetime.now(datetime.timezone.utc)

start = now()
with open(f"{len(rows):02}.log", "x") as output:
    code = subprocess.call(sys.argv[1:], stdout=output, stderr=subprocess.STDOUT)
end = now()
first = datetime.datetime.fromisoformat(rows[0]["start"]) if rows else start
rows.append(dict(command=sys.argv[1:], start=start.isoformat(), end=end.isoformat(),
                 seconds=(end-start).total_seconds(), exit=code, total=(end-first).total_seconds()))
path.write_text(json.dumps(rows, indent=2))
sys.exit(code)
```
