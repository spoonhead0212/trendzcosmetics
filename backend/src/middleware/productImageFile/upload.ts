import multer from "multer";
import path from "path";
import fs from "fs";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // collect category name eg "skin care". and replac space with -
    const categoryFolder = req.body.category
      .toLowerCase()
      .replace(/\s+/g, "-");

    // form the path eg public/images/products/skin-care/
    const uploadPath = path.join(
      // process.cwd(),
      "public",
      "images",
      "products",
      categoryFolder
    );

    //creates that folder if it doesn't exist.
    fs.mkdirSync(uploadPath, {
      recursive: true,
    });

    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    // collext productName and and replace necessary characters
    const productName = req.body.productName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9 -]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    cb(null, `${productName}.jpg`);
  },
});

const upload = multer({
  storage,

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
    "image/jpeg",
    "image/jpg",
  ];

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