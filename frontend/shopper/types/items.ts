// -------------------------------USER TYPE STARTS----------------------------

import { User } from "./user";


export interface IReviewUser {
  _id: string;
  name: string;
  id: string;
}

// 2. Product reference embedded inside a Review (Can be null or a populated object)
export interface IReviewProductRef {
  _id: string;
  productName: string;
  id: string;
}

// 3. Individual Review Object
export interface IReview {
  _id: string;
  review: string;
  rating: number;
  product: IReviewProductRef | null; // Handle cases where product is null or deleted
  user: IReviewUser;
  createdAt: string; // ISO Date string
  __v: number;
  id: string;
}

export interface Product {
  _id: string;
  productName: string;
  category: 'skin care' | 'make up' | 'hair care' | 'fragrance';
  ratingAverage: number;
  ratingQuantity: number;
  price: number;
  stock: number
  image: string;
  createdAt: string;
  updatedAt: string;
  slug: string;
  id: string;
  reviews: IReview[]
}

export interface AllProduct {
  status: string
  size: number   
  total: number
  totalPages: number
  data: Product[]
}

export interface AllUser {
  status: string
  size: number   
  total: number
  totalPages: number
  data: User[]
}

export type UpdateProductData = {
  productName: string;
  category: string;
  price: number;
  image?: File;
};

export type CreateProductData = {
  productName: string;
  category: string;
  price: number;
  image: File
};

export type ProductFilters = {
  category?: string;
  "price[gte]"?: number;
  "price[lte]"?: number;
  "ratingAverage[gte]"?: number;
  "ratingAverage[lte]"?: number;
  "createdAt[gte]"?: string;
  "createdAt[lte]"?: string;
};

export type UserFilters = {
  role?: string;
  active?: boolean;
  "createdAt[gte]"?: string;
  "createdAt[lte]"?: string;
};

export interface newArrivalsProducts {
  status: string 
  size: number
  data: Product[]
}

export interface relatedProductsType {
  status: string,
  size: number,
  data: {
    products: Product[]
  }
}

export interface CompareProductsResponse {
  status: 'success';
  data: {
    result: Product[];
  };
}