const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const requireAuth = require("../middleware/requireAuth");
const requireSeller = require("../middleware/requireSeller"); 
const dir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(dir, { recursive: true });

const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + EXT[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => cb(null, !!EXT[file.mimetype]),
});

router.post("/", requireAuth, requireSeller, (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) return res.status(400).json({ message: "Ảnh quá lớn (tối đa 5MB) hoặc tải lên bị lỗi." });
    if (!req.file) return res.status(400).json({ message: "Chỉ nhận ảnh JPG, PNG hoặc WebP." });
    res.status(201).json({ url: `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}` });
  });
});

module.exports = router;