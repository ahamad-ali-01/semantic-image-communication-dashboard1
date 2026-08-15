const express = require("express");
const multer = require("multer");

const {
  processImage,
  getHistory,
  getById,
  deleteById,
} = require("../controllers/imageController");

const router = express.Router();

// Keep upload in memory; controller reads it with sharp directly (no temp file needed)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed."));
    }
    cb(null, true);
  },
});

router.post("/process", upload.single("image"), processImage);
router.get("/history", getHistory);
router.get("/:id", getById);
router.delete("/:id", deleteById);

module.exports = router;
