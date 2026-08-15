/**
 * Simulates transmitting an image's raw pixel stream over a noisy wireless
 * channel. Each pixel intensity (0-255) is treated as an analog symbol,
 * normalized to [0,1], passed through the channel model, then re-quantized
 * back to [0,255].
 */

// Standard normal random variable via Box-Muller transform
function randGaussian() {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// Rayleigh-distributed fading amplitude, normalized so E[h^2] = 1
function randRayleighAmplitude() {
  const sigma = Math.SQRT1_2; // 1/sqrt(2) -> E[h^2] = 2*sigma^2 = 1
  const x = randGaussian() * sigma;
  const y = randGaussian() * sigma;
  return Math.sqrt(x * x + y * y);
}

// Rician-distributed fading amplitude with K-factor, normalized so E[h^2] = 1
function randRicianAmplitude(kFactor) {
  const K = Math.max(kFactor, 0);
  // total average power normalized to 1: LOS power = K/(K+1), scatter power = 1/(K+1)
  const losAmplitude = Math.sqrt(K / (K + 1));
  const scatterSigma = Math.sqrt(1 / (2 * (K + 1)));
  const x = losAmplitude + randGaussian() * scatterSigma;
  const y = randGaussian() * scatterSigma;
  return Math.sqrt(x * x + y * y);
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * @param {Buffer} rawBuffer - raw pixel bytes (0-255 per channel)
 * @param {string} channelType - 'AWGN' | 'Rayleigh' | 'Rician'
 * @param {number} snrDb - desired signal-to-noise ratio in dB
 * @param {number} kFactor - Rician K-factor (linear, e.g. 4 = 6dB), ignored otherwise
 * @returns {Buffer} received (noisy) pixel bytes, same length as input
 */
function simulateChannel(rawBuffer, channelType, snrDb, kFactor = 4) {
  const n = rawBuffer.length;
  const output = Buffer.alloc(n);

  // Estimate average signal power (normalized [0,1]) across the image once,
  // so the noise floor is consistent across all pixels.
  let sumSq = 0;
  for (let i = 0; i < n; i++) {
    const x = rawBuffer[i] / 255;
    sumSq += x * x;
  }
  const signalPower = sumSq / n || 1e-6;

  const snrLinear = Math.pow(10, snrDb / 10);
  const noiseVariance = signalPower / snrLinear;
  const noiseSigma = Math.sqrt(noiseVariance);

  for (let i = 0; i < n; i++) {
    const x = rawBuffer[i] / 255; // normalize to [0,1]
    let h = 1; // channel fading gain, 1 = no fading (pure AWGN)

    if (channelType === "Rayleigh") {
      h = randRayleighAmplitude();
    } else if (channelType === "Rician") {
      h = randRicianAmplitude(kFactor);
    }

    const noise = randGaussian() * noiseSigma;
    let y = h * x + noise;

    // Simple zero-forcing equalizer to undo the average fading gain,
    // mirroring what a real receiver would do (channel estimation assumed known).
    if (channelType !== "AWGN") {
      y = y / Math.max(h, 1e-3);
    }

    const pixel = Math.round(clamp(y, 0, 1) * 255);
    output[i] = pixel;
  }

  return output;
}

module.exports = { simulateChannel, randGaussian, randRayleighAmplitude, randRicianAmplitude };
