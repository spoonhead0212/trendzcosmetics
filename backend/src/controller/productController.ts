import Product, { IProduct } from "../models/productModel"
import { catchAsync } from "../error/catchAsync"
import { Request, Response, NextFunction } from "express";
import AppError from '../error/appError';
import { deleteOne, getAll, getNewArrival, getOne, searchItems, updateOne } from "./handlerFactory"
import { filterObj } from "../helperFunc/func";


export const getAllProducts = getAll(Product)
export const getASingleProduct = getOne(Product, {path: 'reviews'})
export const updateProduct = updateOne(
  Product,
  "productName",
  "category",
  "price"
);
export const deleteProduct = deleteOne(Product)
export const searchProducts = searchItems(Product)
export const getNewProducts = getNewArrival(Product)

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

export const addProduct = catchAsync(async (req, res, next) => {
  const filteredFields = filterObj(
    req.body,
    "productName",
    "category",
    "price"
  );

  //1. IF YOU ARE WONDERING WHERE THE IMAGE IS, THERE A MIDDLEWARE IN THE ROUTE THAT RUNS BEFORE THIS. IT IS RESPONSIBLE FOR THE IMAGE
  // 2. YOU CAN ALSO CHECK THE PRE HOOK IN THE MODEL.

  const doc = await Product.create(filteredFields);

  res.status(201).json({
    status: "success",
    data: {
      doc,
    },
  });
});

export const compareProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {

      const products = req.query.productName as string

      if (!products) {
        return next(new AppError('Cant find product', 404))
      }

      let query = products.split(',')

      if (query.length > 2) {
        return next(new AppError('invalid search', 403))
      }

      const result = await Product.find({
          productName: {
            $in: query
          }
      })

      res.status(200).json({
        status: 'success',
        data: {
          result
        }
      })
  })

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


