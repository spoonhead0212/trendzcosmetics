import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/jpg"];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG and JPEG images are allowed"));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export default upload;