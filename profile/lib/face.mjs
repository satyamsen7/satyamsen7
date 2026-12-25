import sharp from 'sharp';

// Samples a square photo down to a gridSize x gridSize grayscale grid (0..1 luminance),
// then buckets each cell into one of `levels` shades. The face mosaic flips shade order
// between light/dark mode (via `invert`) so it keeps reading as a face in both themes.
export async function photoToGrid(photoPath, gridSize, levels, { invert = false } = {}) {
  const { data, info } = await sharp(photoPath)
    .resize(gridSize, gridSize, { fit: 'cover' })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const grid = [];
  for (let y = 0; y < info.height; y += 1) {
    const row = [];
    for (let x = 0; x < info.width; x += 1) {
      const v = data[y * info.width + x] / 255; // 0 (dark) .. 1 (light)
      let level = Math.min(levels - 1, Math.floor((1 - v) * levels));
      if (invert) level = levels - 1 - level;
      row.push(level);
    }
    grid.push(row);
  }
  return grid;
}
