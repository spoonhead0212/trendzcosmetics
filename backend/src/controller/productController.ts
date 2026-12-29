import Product, { IProduct } from "../models/productModel"
import { catchAsync } from "../error/catchAsync"
import { Request, Response, NextFunction } from "express";
import AppError from '../error/appError';
import { deleteOne, getAll, getNewArrival, getOne, searchItems, updateOne } from "./handlerFactory"
import { filterObj, getPublicId } from "../helperFunc/func";
import { uploadProductImage } from "../utils/productImageFile/cloudinary";
import { IUser } from "../models/userModel";
import { v2 as cloudinary } from "cloudinary";

export const getAllProducts = getAll(Product)
export const getASingleProduct = getOne(Product, {path: 'reviews'})
export const searchProducts = searchItems(Product)
export const getNewProducts = getNewArrival(Product)

export const updateProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const updates = filterObj(
      req.body,
      "productName",
      "category",
      "price",
      "stock"
    ) as Record<string, unknown>;

    let oldImageUrl: string | undefined;

    // Only upload when a new image was sent
    if (req.file) {
      const existing = await Product.findById(req.params.id);
      if (!existing) {
        return next(new AppError("No product found with that ID", 404));
      }

      oldImageUrl = existing.image;

      // Fall back to the current values if name/category weren't sent
      const productName = (updates.productName as string) ?? existing.productName;
      const category = (updates.category as string) ?? existing.category;

      const uploaded = await uploadProductImage(
        req.file.buffer,
        category,
        productName
      );

      updates.image = uploaded.secure_url;
    }

    const doc = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!doc) {
      return next(new AppError("No product found with that ID", 404));
    }

    // Clean up the old image, only if it's a different file now
    if (oldImageUrl && oldImageUrl.includes("res.cloudinary.com")) {
      const oldId = getPublicId(oldImageUrl);
      const newId = getPublicId(doc.image);

      if (oldId && oldId !== newId) {
        cloudinary.uploader.destroy(oldId).catch((err) =>
          console.error("Failed to delete old image:", err.message)
        );
      }
    }

    res.status(200).json({ status: "success", data: { doc } });
  }
);

export const getProductsByCategory = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const category = req.params.category as string

    const products = await Product.find({ category: category.toLowerCase() as IProduct['category']});

    if (!products || products.length === 0) {
      return next(
        new AppError(`No products found in the '${category}' category`, 404)
      );
    }

    res.status(200).json({
      status: 'success',
      results: products.length,
      data: {
        products,
      },
    });
  }
)

export const addProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {

    if (!req.user) {
      return next(new AppError('You are not logged in. Please log in first.', 401));
    }
    
    // FILTER THE USELESS CATEGORIES
    const filteredInputs = filterObj(req.body, "productName", "category", "price", "stock");
    // const filteredInputs = filterObj(req.body, "productName", "category", "price");

    // EXTRACT NAME AND CATEGORIES
    const { productName, category } = filteredInputs;

    // CHECK THE USER
    const user: IUser = req.user
    if (user.role !== 'admin') {
      return next(new AppError("You are not allowed to perform this action", 403));
    }

    // CHECK IF THE IMAGE FILE IS PRESENT
    if (!req.file) {
      return next(new AppError("Product image is required", 400));
    }

    // CHECK THE TYPE IF ITS NOT STRING THROW AN ERROR
    if (typeof productName !== "string" || typeof category !== "string") {
      return next(new AppError("productName and category are required", 400));
    }

    // THROW AN ERROR CAUSE THEY ARE NOT PRESENT
    if (!productName || !category) {
      return next(new AppError("productName and category are required", 400));
    }

    // ADD CATEGORY AND PRODUCT NAME TO MAKE UP THE IMAGE FILE NAME
    const uploaded = await uploadProductImage(
      req.file.buffer,
      category,
      productName
    );

    // CREATE PRODUCT
    const doc = await Product.create({
      ...filteredInputs,
      image: uploaded.secure_url,
    });

    // RETURN DATA
    res.status(201).json({ status: "success", data: { doc } });
  }
)

export const deleteProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const doc = await Product.findByIdAndDelete(req.params.id);

    if (!doc) {
      return next(new AppError("No product found with that ID", 404));
    }

    // Delete the image only after the DB delete succeeded
    if (doc.image?.includes("res.cloudinary.com")) {
      const publicId = getPublicId(doc.image);

      if (publicId) {
        cloudinary.uploader.destroy(publicId).catch((err) =>
          console.error("Failed to delete image:", err.message)
        );
      }
    }

    res.status(204).json({ status: "success", data: null });
  }
);

export const compareProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const products = req.query.productName as string;

    if (!products) {
      return next(new AppError('Cant find product', 404));
    }

    const productArray = products.split(',');

    const query: string[] = productArray.map(product =>
      product.trim().replace(/\b\w/g, char => char.toUpperCase())
    );

    if (query.length !== 2 || query.some(product => !product)) {
      return next(new AppError('Invalid search. Provide exactly two products.', 403));
    }

    console.log(query);

    const result = await Product.find({
      productName: {
        $in: query
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        result
      }
    });
  }
);

export const getRelatedProducts = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { productId } = req.params;

  // 1. Find the current product to get its category/tags
  const product = await Product.findById(productId);
  if (!product) {
      return next(new AppError('Product not found', 404));
  }

  // 2. Find other products in the same category, excluding this product
  const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: productId } // $ne means "not equal"
  }).limit(4); // Limit to 4 items for a clean grid

  res.status(200).json({
      status: 'success',
      size: relatedProducts.length,
      data: { products: relatedProducts }
  });
});


