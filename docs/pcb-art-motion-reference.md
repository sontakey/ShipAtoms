# PCB Art Studio motion study

Reviewed January 1, 2027. Both references are Blender presentations of KiCad boards by [@LJL06019](https://x.com/LJL06019). The study concerns camera movement and light. The studio uses its own fabrication geometry, illustrations and user uploads. No reference image, video, texture or traced artwork ships with the editor.

| Reference | Source | H.264 stream | SHA-256 of the analyzed MP4 |
| --- | --- | --- | --- |
| First Snow in the Forbidden City | [Post](https://x.com/LJL06019/status/2138862921472254200) · [Video](https://video.twimg.com/amplify_video/2138862545545076736/vid/avc1/1080x1350/1sqnvH4-cJjWp8OS.mp4) | 1080 × 1350, 24 fps, 288 frames | `41e0009dee109e308ce6adec0d98399da8b17dc73289f8ad5562703ba1f8c48c` |
| Hall of Supreme Harmony | [Post](https://x.com/LJL06019/status/2138989442673373475) · [Video](https://video.twimg.com/amplify_video/2138989244605706241/vid/avc1/1080x1080/kXxpxg2pFBgnZFaE.mp4) | 1080 × 1080, 24 fps, 288 frames | `941d216f6724b301d78f01a37ccdfefe310e48516a4f865e9ee1e6e3898bbde6` |

## How to read the measurements

I inspected FFmpeg contact sheets sampled every 12 frames, checked adjacent frames across each cut and compared all 288 frames of each 12-second video. I aligned 113 frames per video to the opening face using OpenCV SIFT features and robust planar homographies. Each fit used at least 120 inliers. A repeatable way to sample the source is `ffmpeg -i input.mp4 -an -vf "select=not(mod(n\,12))" -fps_mode passthrough -start_number 0 frames/%02d.png`.

Frame numbers start at zero. The intervals below include their first and last frames. The target is the board point under the center of the picture, in fractions of the face-on bounding box from top left. Pitch is the angle away from perpendicular, looking from the bottom edge. Roll is the rotation in the board plane before perspective, positive counterclockwise. Scale is magnification at the target relative to the opening, corrected for foreshortening. Speed measures the image displacement of a board point crossing the frame center, in source pixels per second. The perimeter moves faster during a turn.

These are relative camera-to-board transforms. The MP4 cannot identify which object was animated, the physical focal length, the aperture or the lights in Blender. Fits assume a flat face, square pixels, a centered optical axis and negligible distortion. The projections are consistent with a moderately long perspective lens, roughly 20–23° vertical field of view through the well-conditioned portions. The nearer edge grows a little. Parallel lines converge gently. There is no wide-angle distortion or obvious focus pull. The fine tracks remain sharp across the plane, including at the oblique angles. Keep depth of field deep and avoid a blur transition.

## First Snow in the Forbidden City

The arched board fills about 69% of the frame width and 88% of its height at rest. The opening silhouette is approximately x 165–915 and y 82–1268. It sits just above a continuous charcoal surface. The top-left corner reads about RGB 42, 41, 48, falling toward 27, 32, 41 at bottom right. A narrow dark contact line underneath softens into the ground over roughly 28 px.

| Time and frames | Target (u, v) | Pitch / roll | Scale | Mean center speed |
| --- | --- | --- | --- | --- |
| 0–3 s, 0–71 | (.50, .50) to (.51, .53) | 0° to 23° / 0° to +14° | 1.00 to 0.98 | 12 px/s |
| 3–5.75 s, 72–137 | (.41, .28) to (.55, .43) | 49° to 33° / +21° to +12° | 2.59 to 2.33 | 171 px/s |
| 5.75–8.5 s, 138–203 | (.57, .66) to (.47, .82) | 56° to 37° / −23° to −15° | 2.37 to 1.90 | 140 px/s |
| 8.5–12 s, 204–287 | (.48, .54) to (.50, .50) | 46° to 0° / −25° to 0° | 0.88 to 1.00 | 13 px/s |

1. Start with the complete board and ease into a shallow turn. The right side rises on screen. A broad reflection leaves the moon and reaches the lower-right metal. The median green channel in the left half of the moon drops from 210 to 161 while the bottom contacts climb from 131 to 185. This is a change in the reflection across the piece, with very little movement of its center.
2. Cut directly into the upper scene. The arched edge and part of the moon briefly remain in view. Track down and right across the roof lines while opening the angle. The drawing moves up and left. The warm highlight crosses the moon toward the roof and railing. The dark blue mask has a soft grazing sheen that subsides as the camera straightens.
3. Cut across the axis, looking low along the reflected scene toward the connector. The target travels down and left. Detail passes up and right. A strip of bright pads emerges from the lower crop, followed by the dark thin edge and its contact shadow. The glint settles on the contacts. White flecks and thin ink stay diffuse.
4. Cut to the complete board low in frame, smaller and rolled clockwise. The center rises slightly while the face turns back toward the camera. The connector dims and the moon brightens again. No blackout, fade, separate light switch or artwork reveal.

## Hall of Supreme Harmony

The square board starts symmetrically inside approximately 66 px margins, filling 88% of both dimensions. All four chamfers are visible. The black mask is darker than the charcoal surround. The ground starts near RGB 42, 41, 48 at top left and 32, 33, 44 at bottom right. The soft lower shadow returns to the background level over about 30–40 px. There is no horizon or mirror floor.

| Time and frames | Target (u, v) | Pitch / roll | Scale | Mean center speed |
| --- | --- | --- | --- | --- |
| 0–3 s, 0–71 | (.50, .50) to (.49, .52) | 0° to 24° / 0° to +13° | 1.00 to 0.86 | 8 px/s |
| 3–5.75 s, 72–137 | (.25, .30) to (.44, .41) | 49° to 33° / +21° to +12° | 2.68 to 2.17 | 188 px/s |
| 5.75–8.5 s, 138–203 | (.43, .71) to (.50, .84) | 50° to 27° / −19° to −10° | 3.23 to 3.22 | 137 px/s |
| 8.5–12 s, 204–287 | (.51, .54) to (.50, .50) | 46° to 0° / −25° to 0° | 0.73 to 1.00 | 9 px/s |

1. Turn away slowly, pulling back more than in the portrait. The brightest gold shifts toward the right and slightly down. On the left and right gold regions, median green goes from 193 and 174 to 170 and 204 respectively. The broad white roof stays close to 208–201. Covered details remain faint in the black.
2. Cut to the upper left at a low angle. The upper border leaves the crop as the camera tracks down and right along the roof and columns. A soft gray veil on the black mask recedes while the fine gold catches a moving warm reflection. The ink stays pale and legible.
3. Cut to a tighter opposing diagonal. Follow the central ornament down and slightly right, with the drawing passing up and left. Magnification stays almost constant. Changing pitch opens up the vertical spacing. The lower border comes into view as the brightest reflection passes from left-hand traces toward the lower center. The white side bands remain matte.
4. Cut wide to the right-leaning board with air above it. Ease in to the original square crop. Left-side gold begins brighter than the right, then evens out. The mask loses its grazing reflection. The shadow stays attached.

## Timing and the loop

Both films cut on frames 72, 138 and 204. The four shots last 3.00, 2.75, 2.75 and 3.50 seconds. The opening completes about 15%, 50% and 84% of its turn at the quarter marks. The return completes 15%, 49% and 83%. A cubic smoothstep closely matches these wide shots. The average pitch rates are about 8°/s opening and 13°/s returning.

Each close pass is moving when it begins and ends. It covers about 22%, 50% and 78% at the same marks. A useful cubic is `0.65t + 0.35t²(3 − 2t)`, with endpoint speed about 65% of the mean. Peak center speeds reach about 195 and 160 px/s for Snow, 216 and 161 px/s for Hall. The opposing rolls change only at cuts. There is no whip pan or animated zoom between shots.

The last frame returns to the first pose with effectively zero speed. Across nine points on the board, fitted first-to-last displacement is under 0.1 px for Snow and under 0.6 px for Hall. Compression, subpixel sampling and highlights still change some pixels. Restart directly on the front view without inserting a hold or a dissolve. The sweep is visible in the footage, but camera, board and light motion cannot be disentangled from a single rendered view.

## Applying the study to ShipAtoms

- **Opening the editor.** A 4.8-second move starts on the existing WebP camera angle, travels toward a nearly square-on view and curves back to the same angle. It plays once. The first complete WebGL draw precedes the move. The gallery tiles use a shorter arc.
- **Cinematic preview.** The four shots use the measured 12-second timing, including all three cuts. The square and portrait paths interpolate with the board proportions. Landscape cards use a wider horizontal pass across the upper third and a return over the lower detail. The wide shots fit the actual outline, including circular and chamfered edges. The close-ups account for the difference between the board and the available viewport. Both the camera and the point it looks at move in three dimensions.
- **Light.** The camera turns relative to the studio panorama. A broad softbox and narrow strip cross the metal as the reflection angle changes. Simulated polarized light reduces glare on dielectric materials and leaves bare metal reflective. The film stays in deep focus on a pale mint ground with the existing contact shadow. All marks come from the current board design.
- **Taking control.** Touch, wheel or drag interrupts the move at its current camera and target. Pause holds a shot, the slider seeks in seconds, and Done or Escape returns to the studio angle. Hidden tabs, offscreen views and the share dialog suspend the clock. Reduced motion skips the intro and opens Cinematic paused. The visitor can then seek or press Play.
- **Sharing.** A PNG keeps the selected camera and lighting. The share sheet thumbnail, social cards and remix links retain the whole design. The editor has no animated file export. Comparison clips are separate screen captures, sampled at 24 fps for review. Measure interactive frame rate separately with the native browser clock.
