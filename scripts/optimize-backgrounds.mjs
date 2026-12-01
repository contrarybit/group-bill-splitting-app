import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const backgroundsDirectory = path.resolve(scriptDirectory, '../assets/backgrounds');
const originalsDirectory = path.join(backgroundsDirectory, '_pending/originals');
const maxBytes = 250 * 1024;
const images = [
  {
    id: '5442598',
    source: 'joshuaworoniecki-stars-5442598.jpg',
    output: 'stars-mountains.webp',
  },
  {
    id: '10305658',
    source: 'ninalozej-church-10305658.jpg',
    output: 'church-winter.webp',
  },
  {
    id: '10424010',
    source: 'wolfgang_hasselmann-sunset-10424010_1920.jpg',
    output: 'sunset-grass.webp',
  },
  {
    id: '3373432',
    source: 'jerzygorecki-snow-3373432_1920.jpg',
    output: 'snow-mountain-house.webp',
  },
  {
    id: '7403295',
    source: 'photoeightyeight-tree-7403295_1920.jpg',
    output: 'tree-reflection.webp',
  },
];

if (new Set(images.map(({ id }) => id)).size !== images.length) {
  throw new Error('Background source IDs must be unique.');
}

await mkdir(backgroundsDirectory, { recursive: true });

for (const image of images) {
  if (!image.source.includes(image.id)) {
    throw new Error(`Source filename ${image.source} does not contain ID ${image.id}.`);
  }
  if (!/^[a-z0-9-]+\.webp$/.test(image.output)) {
    throw new Error(`Output filename must be lowercase ASCII WebP: ${image.output}`);
  }

  const sourcePath = path.join(originalsDirectory, image.source);
  const sourceMetadata = await sharp(sourcePath).metadata();
  if (!sourceMetadata.width || !sourceMetadata.height) {
    throw new Error(`Could not read pixel dimensions for ${sourcePath}.`);
  }

  let bestBuffer;
  let bestQuality;
  for (let quality = 75; quality >= 55; quality -= 5) {
    const buffer = await sharp(sourcePath)
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .blur(1.75)
      .webp({ quality })
      .toBuffer();
    bestBuffer = buffer;
    bestQuality = quality;
    if (buffer.byteLength <= maxBytes) break;
  }

  if (!bestBuffer || bestQuality === undefined) {
    throw new Error(`No WebP output was created for ${sourcePath}.`);
  }

  const outputPath = path.join(backgroundsDirectory, image.output);
  await writeFile(outputPath, bestBuffer);
  const outputMetadata = await sharp(bestBuffer).metadata();
  const sizeKiB = bestBuffer.byteLength / 1024;
  console.log(
    `${image.source}: ${sourceMetadata.width}x${sourceMetadata.height} -> ${image.output}: ` +
      `${outputMetadata.width}x${outputMetadata.height}, ${sizeKiB.toFixed(1)} KB, quality ${bestQuality}` +
      (bestBuffer.byteLength > maxBytes ? ' (over 250 KB at quality 55)' : ''),
  );
}
