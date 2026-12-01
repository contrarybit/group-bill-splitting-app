export async function estimateImageBrightness(uri: string): Promise<number> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return 1;
  }

  try {
    const image = new Image();
    image.src = uri;
    await image.decode();

    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return 1;

    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let luminance = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      const red = pixels[index] ?? 0;
      const green = pixels[index + 1] ?? 0;
      const blue = pixels[index + 2] ?? 0;
      luminance += (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
    }

    return luminance / (pixels.length / 4);
  } catch {
    return 1;
  }
}
