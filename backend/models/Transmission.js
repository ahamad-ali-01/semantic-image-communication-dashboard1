const mongoose = require("mongoose");

const TransmissionSchema = new mongoose.Schema(
  {
    originalFilename: { type: String, required: true },
    originalImagePath: { type: String, required: true },
    transmittedImagePath: { type: String, required: true },

    channelType: {
      type: String,
      enum: ["AWGN", "Rayleigh", "Rician"],
      required: true,
    },
    snrDb: { type: Number, required: true },
    kFactor: { type: Number, default: 4 }, // used only for Rician

    compression: {
      type: { type: String, enum: ["none", "jpeg", "webp"], default: "jpeg" },
      quality: { type: Number, default: 80 }, // 1-100
      sizeBeforeBytes: Number,
      sizeAfterBytes: Number,
      compressionRatio: Number,
    },

    metrics: {
      psnr: Number, // dB
      ssim: Number, // 0 - 1
      ber: Number, // 0 - 1
    },

    imageMeta: {
      width: Number,
      height: Number,
      channels: Number,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transmission", TransmissionSchema);
