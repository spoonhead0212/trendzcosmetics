import mongoose from "mongoose";
import Product from '../models/productModel';
import AppError from '../error/appError';

export interface StockItem {
  product: mongoose.Types.ObjectId | string; // product id (ObjectId or string)
  quantity: number;
}

export async function assertInStock(items: StockItem[]) {
  if (items.length === 0) return;

  const ids = [...new Set(items.map((i) => String(i.product)))];

  const products = await Product.find({ _id: { $in: ids } }).select(
    "stock productName unreleased"
  );

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  for (const item of items) {
    const product = productMap.get(String(item.product));

    if (!product) {
      throw new AppError("A product in your order no longer exists", 404);
    }

    if (product.unreleased) {
      throw new AppError(`${product.productName} is not available yet`, 400);
    }

    if (product.stock === 0) {
      throw new AppError(`${product.productName} is out of stock`, 400);
    }

    if (product.stock < item.quantity) {
      throw new AppError(
        `Only ${product.stock} of ${product.productName} left`,
        400
      );
    }
  }
}

// Subtracts stock atomically. If any item can't be fulfilled, undoes partial changes and returns false.
export async function decrementStock(items: StockItem[]): Promise<boolean> {
  const done: StockItem[] = [];

  for (const item of items) {
    const res = await Product.updateOne(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );

    if (res.modifiedCount === 0) {
      await restoreStock(done);
      return false;
    }
    done.push(item);
  }
  return true;
}

// Adds stock back (rollback, or cancelled/refunded orders).
export async function restoreStock(items: StockItem[]) {
  for (const item of items) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
  }
}