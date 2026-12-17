import { AllProduct, CreateProductData, newArrivalsProducts, Product, ProductFilters, relatedProductsType, UpdateProductData } from "@/types/items";
import { SearchApiResponse } from "@/types/queryApi";


// const API_URL = 'http://localhost:8000/api';
// const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

const apiFetchII = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),

      ...options.headers,
    },
  });

  const data = await response.json()  

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

// GET ALL PRODUCTS
export const getAllProducts = async (
  page: number,
  filters: ProductFilters = {}
): Promise<AllProduct> => {
  const params = new URLSearchParams({
    page: String(page),
    limit: "10",
  });

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.append(key, String(value));
    }
  });

  return apiFetchII(`/products?${params.toString()}`);
};

// GET A SINGLE USER
interface DBProduct {
  status: string,
  data: {doc: Product}
}

// GET A SINGLE PROUCT
export const getAProduct = async (id: string): Promise<Product> => {
  // TS HINT: WHENEVER YOU HAVE A FUNCTION YOU NEED TO TELL TS WHAT IT RETURNS
  const data = await apiFetchII<DBProduct>(`/products/${id}`, {
    method: 'GET',
  });

  return data?.data.doc
};

// UPDATE PRODUCT
export const updateProduct = async (
  id: string,
  productData: UpdateProductData
): Promise<Product> => {
  const formData = new FormData();

  formData.append("productName", productData.productName);
  formData.append("category", productData.category);
  formData.append("price", String(productData.price));

  if (productData.image) {
    formData.append("image", productData.image);
  }

  const data = await apiFetchII<{ data: { doc: Product } }>(
    `/products/${id}`,
    {
      method: "PATCH",
      body: formData,
    }
  );

  return data.data.doc;
};

// DELETE PROUCT
export const deleteProduct = async (id: string) => {
  return apiFetchII(`/products/${id}`, {
    method: "DELETE",
  });
};

export const createProduct = async (
  productData: CreateProductData
): Promise<Product> => {
  const formData = new FormData();

  formData.append("productName", productData.productName);
  formData.append("category", productData.category);
  formData.append("price", String(productData.price));
  formData.append("image", productData.image);

  const data = await apiFetchII<{ data: { doc: Product } }>(
    "/products",
    {
      method: "POST",
      body: formData,
    }
  );

  return data.data.doc;
};

// SEARCH FOR PRODUCT
export const searchProducts = async (itemName: string): Promise<SearchApiResponse> => {
  return apiFetchII(
    `/products/search?productName=${encodeURIComponent(itemName)}`
  );
};

export const newArrivals = async (): Promise<newArrivalsProducts> => {
  const response = await apiFetchII<newArrivalsProducts>('/products/new-arrival');
  return response;
};

export const relatedProducts = async (productId: string): Promise<relatedProductsType> => {
  const response = await apiFetchII<relatedProductsType>(`/products/${productId}/related`);
  return response;
}