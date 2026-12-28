# Real demos from X

Run from the ShipAtoms root after installing dependencies. Review each post and confirm that the named account published the demo. The importer validates normalized records offline and only contacts the X image CDN for missing or changed posters. It cannot verify authorship on its own.

1. Request tweet fields `attachments,author_id,created_at,public_metrics`, expansions `attachments.media_keys,author_id`, user fields `name,username,profile_image_url` and media fields `media_key,type,preview_image_url,duration_ms,width,height`. Match the user by author ID and the video by media key. Skip photos and animated GIFs.
2. Prepare one JSON object or an array using [the existing records](../data/x-demos.json) as examples. Keep post IDs as strings. Copy the exact display name, username without @, avatar, timestamp, image URL, dimensions and media type. Round duration to seconds. Use the observed like and impression counts and UTC capture date. Skip incomplete records. The importer derives id, poster, url and creatorUrl and rejects conflicting values.
3. Write a short title and a one-sentence explanation of the technique. Check actual routes for categories, platforms and projects. Use body for the CAD directory. Use project or discovery slugs, or the lowercase owner--repo anchor for an AI collection card. Leave unsupported associations empty. Keep featured false for routine additions.
4. Run `node scripts/add-x-demo.mjs path/to/verified.json`. The last record per post ID wins. Commit the JSON and local JPEGs together after reviewing the diff, running `npm test` and checking /demos and matching pages in both themes. Never cache video files.

The homepage shows the first six featured entries in file order. Category strips preview three matches. Use the full directory for search and sorting. Views reflect the recorded snapshot. The original post remains accessible if the X widget is blocked.
