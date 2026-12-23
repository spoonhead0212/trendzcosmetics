import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import Product from '../../models/productModel'; // src/models/productModel, adjust the name
import { connectDB } from '../../config/db';

const backendRoot = path.join(__dirname, '../../..');
dotenv.config({ path: path.join(backendRoot, 'config.env') });
const publicDir = path.join(backendRoot, 'public');

async function main() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

connectDB()

  // only products that still have a local path
  const products = await Product.find({ image: { $regex: '^/images/' } });

  for (const product of products) {
    // "/images/products/skin-care/awa-medicated-soap.jpg"
    const filePath = path.join(publicDir, product.image);

    if (!fs.existsSync(filePath)) {
      console.log(`MISSING: ${filePath}`);
      continue;
    }

    // "products/skin-care/awa-medicated-soap"
    const publicId = product.image
      .replace(/^\/images\//, '')
      .replace(/\.[^.]+$/, '');

    const result = await cloudinary.uploader.upload(filePath, {
      public_id: publicId,
      overwrite: true,
    });

    // updateOne skips the pre('save') hook, so the URL isn't overwritten
    await Product.updateOne(
      { _id: product._id },
      { $set: { image: result.secure_url } }
    );

    console.log(`OK: ${product.productName} -> ${result.secure_url}`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});