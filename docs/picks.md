# Monthly picks

Copy the previous data/picks/YYYY-MM.json into the new month. Choose five to eight different live catalog projects for the lessons they teach, independent of weekly scores. Set month, keep the ShipAtoms byline and write one original lesson per project. Verify each public project URL returns 200 without redirecting. Match the catalog category and slug.

Use the project card media first, then the project image registry, following the repository source checks in scripts/top-weekly.mjs. Verify the local WebP and its original imageSource. If neither qualifies, review an image in the original repository and store the local WebP under public/projects with the pinned source in the edition. December uses the official Reachy Mini components diagram this way.

Keep all previous JSON files and their credited images unchanged. In lib/picks.ts, keep the outgoing edition imported and prepend it to the array in previousEditions, newest first, once only. December 2026 is already staged. Import the new JSON and assign it to picks when ready to publish. Only months strictly earlier than picks.month get a static route, navigation link and sitemap entry. Update the summary in lib/index.ts.

Check that /picks links to the previous /picks/YYYY-MM edition and that the archive links back. Review /picks and the first three selections on /top at phone and desktop widths in both themes. Run the full release checks.
