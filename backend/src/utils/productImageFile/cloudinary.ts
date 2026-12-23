import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

function configureCloudinary() {
  const cloud_name = process.env.CLOUDINARY_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;

  if (!cloud_name || !api_key || !api_secret) {
    throw new Error(
      "Missing Cloudinary env vars: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are required"
    );
  }

  cloudinary.config({
    cloud_name,
    api_key,
    api_secret,
  });
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function uploadProductImage(
  buffer: Buffer,
  category: string,
  productName: string
): Promise<UploadApiResponse> {
  configureCloudinary();

  const folder = `products/${slugify(category)}`;
  const publicId = slugify(productName);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        overwrite: true,
        resource_type: "image",
        format: "jpg",
      },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload failed"));
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}