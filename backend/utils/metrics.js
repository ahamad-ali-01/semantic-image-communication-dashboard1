/**
 * Image quality / channel performance metrics.
 * All functions expect two equal-length raw pixel Buffers (0-255 values).
 */

function computePSNR(original, received) {
  const n = original.length;
  let mse = 0;
  for (let i = 0; i < n; i++) {
    const diff = original[i] - received[i];
    mse += diff * diff;
  }
  mse /= n;

  if (mse === 0) return 100; // identical images -> cap PSNR
  const MAX_I = 255;
  return 10 * Math.log10((MAX_I * MAX_I) / mse);
}

/**
 * SSIM computed with an 8x8 sliding-window average (a lightweight
 * approximation of the standard windowed SSIM, sufficient for dashboard
 * visualization). Operates on luminance derived from raw RGB(A) buffers.
 */
function toGrayscale(buffer, width, height, channels) {
  const gray = new Float64Array(width * height);
  for (let p = 0; p < width * height; p++) {
    const idx = p * channels;
    if (channels >= 3) {
      gray[p] = 0.299 * buffer[idx] + 0.587 * buffer[idx + 1] + 0.114 * buffer[idx + 2];
    } else {
      gray[p] = buffer[idx];
    }
  }
  return gray;
}

function computeSSIM(original, received, width, height, channels) {
  const grayA = toGrayscale(original, width, height, channels);
  const grayB = toGrayscale(received, width, height, channels);

  const C1 = (0.01 * 255) ** 2;
  const C2 = (0.03 * 255) ** 2;
  const win = 8;

  let ssimSum = 0;
  let windowCount = 0;

  for (let by = 0; by < height; by += win) {
    for (let bx = 0; bx < width; bx += win) {
      const wH = Math.min(win, height - by);
      const wW = Math.min(win, width - bx);
      const count = wH * wW;
      if (count === 0) continue;

      let sumA = 0,
        sumB = 0;
      for (let y = 0; y < wH; y++) {
        for (let x = 0; x < wW; x++) {
          const idx = (by + y) * width + (bx + x);
          sumA += grayA[idx];
          sumB += grayB[idx];
        }
      }
      const meanA = sumA / count;
      const meanB = sumB / count;

      let varA = 0,
        varB = 0,
        covAB = 0;
      for (let y = 0; y < wH; y++) {
        for (let x = 0; x < wW; x++) {
          const idx = (by + y) * width + (bx + x);
          const dA = grayA[idx] - meanA;
          const dB = grayB[idx] - meanB;
          varA += dA * dA;
          varB += dB * dB;
          covAB += dA * dB;
        }
      }
      varA /= count;
      varB /= count;
      covAB /= count;

      const numerator = (2 * meanA * meanB + C1) * (2 * covAB + C2);
      const denominator = (meanA * meanA + meanB * meanB + C1) * (varA + varB + C2);
      const windowSSIM = numerator / denominator;

      ssimSum += windowSSIM;
      windowCount += 1;
    }
  }

  return windowCount > 0 ? ssimSum / windowCount : 1;
}

/**
 * Bit Error Rate: treats each pixel byte (0-255) as 8 transmitted bits,
 * compares original vs received bitstreams.
 */
function computeBER(original, received) {
  const n = original.length;
  let errorBits = 0;
  const totalBits = n * 8;

  for (let i = 0; i < n; i++) {
    let xorVal = original[i] ^ received[i];
    while (xorVal) {
      errorBits += xorVal & 1;
      xorVal >>= 1;
    }
  }

  return errorBits / totalBits;
}

module.exports = { computePSNR, computeSSIM, computeBER };
