for size in 1440 390; do
 magick montage verification/{directory-hub,directory,snapshots,heat,pinout,fab,chart,compare,glossary,guide,project,additive}-$size.png -background '#212121' -tile 3x -geometry '420x360+4+4' .cache/review-$size.jpg
 magick montage verification/{heat,pinout,fab,chart,compare}-$size-detail.png verification/signup-$size.png -background '#151515' -tile 3x -geometry '380x520+3+3' .cache/details-$size.jpg
done
magick montage verification/mode-*.png public/opengraph-image.png -tile 2x -geometry 410x310+3+3 -background '#222' .cache/modes.jpg
