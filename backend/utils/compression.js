const sharp = require("sharp");

/**
 * Compresses an image buffer using the requested codec/quality.
 * type: 'none' | 'jpeg' | 'webp'
 * quality: 1-100 (ignored when type === 'none')
 *
 * Returns { buffer, sizeBeforeBytes, sizeAfterBytes, compressionRatio }
 */
async function compressImage(inputBuffer, type = "jpeg", quality = 80) {
  const sizeBeforeBytes = inputBuffer.length;
  let outputBuffer;

  if (type === "none") {
    outputBuffer = inputBuffer;
  } else if (type === "webp") {
    outputBuffer = await sharp(inputBuffer).webp({ quality }).toBuffer();
  } else {
    // default: jpeg
    outputBuffer = await sharp(inputBuffer)
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();
  }

  const sizeAfterBytes = outputBuffer.length;
  const compressionRatio = sizeBeforeBytes / sizeAfterBytes;

  return { buffer: outputBuffer, sizeBeforeBytes, sizeAfterBytes, compressionRatio };
}

module.exports = { compressImage };
