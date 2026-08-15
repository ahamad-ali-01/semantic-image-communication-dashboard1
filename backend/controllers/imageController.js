const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { v4: uuidv4 } = require("uuid");

const Transmission = require("../models/Transmission");
const { compressImage } = require("../utils/compression");
const { simulateChannel } = require("../utils/channelSimulation");
const { computePSNR, computeSSIM, computeBER } = require("../utils/metrics");

const ORIGINALS_DIR = path.join(__dirname, "..", "uploads", "originals");
const TRANSMITTED_DIR = path.join(__dirname, "..", "uploads", "transmitted");

// Cap dimensions for processing speed (large raster loops in pure JS)
const MAX_DIMENSION = 512;

/**
 * POST /api/images/process
 * multipart/form-data: image, channelType, snrDb, kFactor, compressionType, compressionQuality
 */
async function processImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded (field name: 'image')." });
    }

    const {
      channelType = "AWGN",
      snrDb = 15,
      kFactor = 4,
      compressionType = "jpeg",
      compressionQuality = 80,
    } = req.body;

    if (!["AWGN", "Rayleigh", "Rician"].includes(channelType)) {
      return res.status(400).json({ error: "Invalid channelType. Use AWGN, Rayleigh, or Rician." });
    }

    const snr = Number(snrDb);
    const k = Number(kFactor);
    const quality = Number(compressionQuality);

    // 1. Resize (bound processing cost) and read as raw RGB pixel buffer
    const image = sharp(req.file.buffer).resize({
      width: MAX_DIMENSION,
      height: MAX_DIMENSION,
      fit: "inside",
      withoutEnlargement: true,
    });

    const { data: rawOriginal, info } = await image
      .clone()
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const { width, height, channels } = info;

    // 2. Save a viewable copy of the (resized) original
    const id = uuidv4();
    const originalFilename = `${id}_original.png`;
    const originalPath = path.join(ORIGINALS_DIR, originalFilename);
    await sharp(rawOriginal, { raw: { width, height, channels } })
      .png()
      .toFile(originalPath);

    // 3. Apply compression to the raw pixel data (simulating source coding
    //    before transmission), then decode back to raw pixels for the channel step
    const originalPng = await sharp(rawOriginal, { raw: { width, height, channels } })
      .png()
      .toBuffer();

    const { buffer: compressedBuffer, sizeBeforeBytes, sizeAfterBytes, compressionRatio } =
      await compressImage(originalPng, compressionType, quality);

    const { data: rawAfterCompression } = await sharp(compressedBuffer)
      .raw()
      .toBuffer({ resolveWithObject: true });

    // 4. Simulate the wireless channel on the compressed raw pixel stream
    const rawReceived = simulateChannel(rawAfterCompression, channelType, snr, k);

    // 5. Save the transmitted (received) image
    const transmittedFilename = `${id}_transmitted.png`;
    const transmittedPath = path.join(TRANSMITTED_DIR, transmittedFilename);
    await sharp(rawReceived, { raw: { width, height, channels } })
      .png()
      .toFile(transmittedPath);

    // 6. Compute metrics between the ORIGINAL raw pixels and RECEIVED raw pixels
    const psnr = computePSNR(rawOriginal, rawReceived);
    const ssim = computeSSIM(rawOriginal, rawReceived, width, height, channels);
    const ber = computeBER(rawOriginal, rawReceived);

    // 7. Persist to MongoDB
    const doc = await Transmission.create({
      originalFilename: req.file.originalname,
      originalImagePath: `/uploads/originals/${originalFilename}`,
      transmittedImagePath: `/uploads/transmitted/${transmittedFilename}`,
      channelType,
      snrDb: snr,
      kFactor: k,
      compression: {
        type: compressionType,
        quality,
        sizeBeforeBytes,
        sizeAfterBytes,
        compressionRatio,
      },
      metrics: { psnr, ssim, ber },
      imageMeta: { width, height, channels },
    });

    return res.status(201).json({ success: true, result: doc });
  } catch (err) {
    console.error("[processImage] Error:", err);
    return res.status(500).json({ error: "Failed to process image.", details: err.message });
  }
}

// GET /api/images/history
async function getHistory(req, res) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const results = await Transmission.find().sort({ createdAt: -1 }).limit(limit);
    return res.json({ success: true, results });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch history.", details: err.message });
  }
}

// GET /api/images/:id
async function getById(req, res) {
  try {
    const doc = await Transmission.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found." });
    return res.json({ success: true, result: doc });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch record.", details: err.message });
  }
}

// DELETE /api/images/:id
async function deleteById(req, res) {
  try {
    const doc = await Transmission.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found." });

    // best-effort cleanup of files on disk
    const uploadsRoot = path.join(__dirname, "..");
    [doc.originalImagePath, doc.transmittedImagePath].forEach((relPath) => {
      const abs = path.join(uploadsRoot, relPath);
      fs.existsSync(abs) && fs.unlink(abs, () => {});
    });

    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: "Failed to delete record.", details: err.message });
  }
}

module.exports = { processImage, getHistory, getById, deleteById };
