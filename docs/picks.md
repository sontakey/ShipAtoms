# Monthly picks

Copy the previous data/picks/YYYY-MM.json into the new month. Choose five to eight different live catalog projects for the lessons they teach, independent of weekly scores. Set month, keep the ShipAtoms byline and write one original lesson per project. Verify each public project URL returns 200 without redirecting. Match the catalog category and slug.

Use the project card media first, then the project image registry, following the repository source checks in scripts/top-weekly.mjs. Verify the local WebP and its original imageSource. If neither qualifies, review an image in the original repository and store the local WebP under public/projects with the pinned source in the edition. December uses the official Reachy Mini components diagram this way.

Switch the import in lib/picks.ts and update the summary in lib/index.ts. Review /picks and the first three selections on /top at phone and desktop widths in both themes. Run the full release checks. Keep previous JSON files for reference.
