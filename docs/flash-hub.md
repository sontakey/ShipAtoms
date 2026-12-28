# Maintaining the Firmware Hub

The live catalog is `data/flash-hub.json`. Only reviewed direct entries can be fetched through `/api/flash-binary?id=...`. The independently tracked `data/flash-review.json` is a work list for maintainers. Neither the browser nor the proxy imports it. Never put firmware binaries, account tokens or customer uploads in either file.

## Find releases

Run from the repository root with the project's Node dependencies installed.

```sh
npm run flash:sync -- --dry-run --gh --limit 2
npm run flash:sync -- --gh --limit 4
git diff -- data/flash-review.json
```

Use the signed-in GitHub CLI with `--gh`, or omit it for the public REST API with optional `GITHUB_TOKEN`. Authentication is for GitHub API reads only. A full search can exceed the anonymous hourly allowance. The script spaces requests, treats GitHub Search and core API limits separately, and stops using a provider after a rate limit. A failed download or provider leaves other sources running. Exit 2 indicates partial results saved, except in dry-run mode. Inspect warnings and retry after the limit resets. Exit 1 indicates a local or fatal error. An optional `--output .cache/trial.json` isolates experiments.

The sync follows community links from WaveHub's public homepage and device pages, checks current MicroPython and CircuitPython board downloads, checks WLED support files, and queries stable GitHub releases for every catalog repository plus Tasmota's installer. GitHub topic and keyword searches include round displays, PhotoPainter, P4, AMOLED, M5Stack, Cardputer, LILYGO and XIAO. The limit is 1 to 30, default 4, per search, download family or release. Search samples the 20 most recently updated matches per query. Increase the limit for more coverage.

Every newly found repository, including WaveHub links, needs a matching public, active GitHub repository and an accepted SPDX license before its releases are considered. Previously curated projects use their reviewed license. Discovery records release metadata, hashes downloaded BINs, checks sizes and published digests when available, and leaves new archives and manifests for inspection. No untrusted program runs. Review rows use exact asset URLs as keys, sort deterministically and retain earlier discoveries across partial runs. A different digest at a published URL is marked `changed`. A matching live digest drops out of the queue on the next sync. Review the queue diff before committing. A public repository license alone cannot establish the terms of every bundled component.

## Discover and review project media

Normal discovery also reads the default README of each eligible repository. To refresh media for the published projects alone, run the following commands.

```sh
npm run flash:sync -- --media-only --gh --limit 5 --dry-run
npm run flash:sync -- --media-only --gh --limit 5
git diff -- data/flash-review.json
```

The limit applies separately to media and releases. The parser handles Markdown links and images, HTML image and video sources, GitHub attachments and YouTube links. It records the README, repository license, candidate URL and kind. It never downloads arbitrary URLs from README text. The review queue can include diagrams, logos and links to discussions. Verify each candidate before use. URLs already credited as published sources drop out on the next sync. Media cannot authorize a firmware installation.

1. Open the upstream repository and confirm the app, version, board, creator and redistribution terms. Check that any WaveHub reference is part of the project's own gallery. Exclude recommendations, standalone logos, badges and other apps. For projects with no suitable visual, omit the media and cover fields. The gallery labels the selected board's official photograph.
2. Set a unique lowercase project `slug` for `/flash/apps/[project]` and write an original `about` paragraph. Preserve stable slugs when adding hardware. Automatic promotion initializes these fields from the project key and summary for a new app. Expand the guide before publishing.
3. Store optimized WebP files in `public/flash/media/`. Add one ordered `media` record per asset with a local `image`, descriptive `alt`, `credit`, HTTPS `source` and optional upstream `page`. Name emulator, companion UI and optional example views accurately. Use a static 262 by 148 `thumb` for each item in a strip. Make a 720 by 405 `cover` from the actual gallery assets and list their local paths in `coverImages` to retain attribution.
4. For YouTube, verify the video and its creator, store the eleven-character `youtube` ID, watch URL and `posterSource`, and mirror the real poster. For native `video`, confirm inline playback, use the HTTPS project video URL as the source and extract a frame for the poster. For `motion`, keep an optimized animated WebP separate from the static frame. Players only load after a click. Inspect every crop and credit in light and dark mode.
5. Test the grouped gallery and board links. Each filter matches individual targets before grouping. A project with several display controllers for one board requires an explicit choice. Changing boards resets the controller. Check the installation method, board note and purchase links together.

## Review and promote

1. Read the license at the release tag and check redistribution terms for the firmware and bundled assets. Check the creator, release history, project purpose and upstream build instructions. Keep proprietary installers external.
2. Match the printed model, revision, panel controller, storage, radio and PSRAM to the upstream target. Confirm a backup and recovery path. A chip ID cannot identify a PCB. Record any limits in the warning. Decline ambiguous matches.
3. Download the manufacturer's or project's layout and every associated release asset. Compare GitHub digests, compute SHA-256 independently, inspect the ESP extended header, bootloader, partition table, app descriptor, segment checksum and any additional images. Confirm where each byte belongs from the upstream build script or installer manifest. Check whether it requires erasure and whether settings, keys or factory data could be lost.
4. For an eligible single merged GitHub Release, write a local review JSON file. Use the fields below. The example describes a release already in the catalog and illustrates the review record. Fill in the new candidate's values and set each review flag only after its check passes.

```json
{
  "board": "waveshare-amoled-216",
  "model": "ESP32-S3-Touch-AMOLED-2.16",
  "chip": "ESP32-S3",
  "flashMB": 16,
  "project": "desk",
  "name": "Desk Buddy",
  "creator": "Waveshare-wulu",
  "category": "Desk Companions",
  "summary": "Put six small diversions on a square display. Try a round offline before setting the clock.",
  "repo": "Waveshare-wulu/desk-buddy",
  "license": "Apache-2.0",
  "version": "v1.0.1",
  "binary": "desk-buddy-v1.0.1-esp32-s3-touch-amoled-2.16-merged.bin",
  "manifest": "manifest.json",
  "sha256": "00b0c01fe0a731277d7e2cfabe14e6a771f878fb4fe7a25af659f4c4f24bd12e",
  "offset": 0,
  "warning": "Use the 2.16-inch Waveshare AMOLED panel only.",
  "reviewedLicense": true,
  "reviewedHardwareAndRevision": true,
  "reviewedFactoryLayout": true
}
```

```sh
npm run flash:promote -- --dry-run --gh .cache/review.json
npm run flash:promote -- --gh .cache/review.json
git diff -- data/flash-hub.json
```

Promotion accepts a new board mapping in the review queue, with an existing board slug and exact model and chip. Use a unique lowercase project key, one of the existing categories and original copy. For an existing project, match its metadata and version exactly. The command rechecks public license metadata, release tag, asset size and GitHub SHA-256. It downloads the release manifest and image and runs the same layout validator used by the flasher. Supported manifests are an exact board-named ESP Web Tools build with one factory part at zero, or the Desk Buddy format with an explicit board, chip, capacity, version and merged image digest. It atomically appends a passing mapping and project. Replaying that record is a no-op. Existing mappings, changed binaries, ambiguous names and unsupported layouts require individual review. Review changes in Git before publishing.

For manual curation, add boards with a verified product slug or an official photo, source and manufacturer URL. Use a dedicated entry for each hardware revision. An external entry needs a board, project, mode (`source`, `release`, `download`, `guide` or `web`) and working upstream URL. Keep it external whenever a direct layout cannot be proven. Direct entries also need upstream evidence, flash capacity in MB, and ordered parts with immutable IDs, roles, decimal offsets, byte counts, digests and approved URLs. Update the catalog verification date after checking it. Never replace an old release in place without checking every dependent target.

## Flash safety

- An image at zero can contain padding. The actual bootloader starts at 0x1000 on classic ESP32, 0x2000 on P4, or zero on S3, C3 and C6. The classic MicroPython file starts at 0x1000. An OTA app alone never belongs at zero.
- The validator expects a partition table at 0x8000. Local merged files require an app at 0x10000. Local app-only writes require a matching 64 KB aligned partition on the connected board and do not select an OTA slot. Custom files stay local. Use an unprotected development board and a trusted image.
- WLED S3 combines a bootloader and partition table from the official installer with a matching release app. Slate uses separate initial OTA data. Tasmota includes an additional app. For T-Beam the pinned Meshtastic archive is authenticated before extraction. The release's device installer and target metadata specify the factory image at zero, OTA helper at 0x260000 and LittleFS at 0x300000. Each member has its own size and SHA-256. Clean installs require explicit erase consent.
- Do not replace the SenseCAP Watcher's factory identity. Follow the linked board guide. Do not assume a successful download or simulator check establishes physical compatibility.

## Verify changes

```sh
npm run verify:integrity
npm run check
npm test
npm run build
npm run unicode
npm start -- --hostname 127.0.0.1 --port 3968
```

In a second terminal, use a disposable screenshot directory outside the repository.

```sh
export BASE=http://127.0.0.1:3968
export SCENE_SHOTS="$(mktemp -d)"
node scripts/flash-browser.mjs
node scripts/scenes.test.mjs
node scripts/verify-flash-api.mjs
```

The API test downloads every allowlisted asset, including large files, and compares lengths and SHA-256. To repeat image inspection offline, run `FLASH_ASSETS=/absolute/download/directory npm test` with all reviewed files saved by their original release filenames. The browser test simulates port cancellation and connection failure and checks issue drafts without submitting one. A physical write, recovery test and post-boot inspection require the exact board.
