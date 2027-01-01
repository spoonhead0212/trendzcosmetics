'use client';
import { useQuery } from '@tanstack/react-query';
import { getCurrentUser, getAllUser, getAUser, getSession } from '@/api/usersApi/api';
import type { User, AllUser, Review } from '@/types/user';
import { AllProduct, newArrivalsProducts, Product, ProductFilters, UserFilters } from '@/types/items';
import { getAllProducts, getAProduct, newArrivals, relatedProducts} from '@/api/productApi/api';
import { fetchReviews } from '@/api/reviewApi/api';

// export const useUser = () => {
//   return useQuery<User | null>({
//     queryKey: ['user'], //the data saved in this disappear on refresh
//     queryFn: getCurrentUser, // getCurrentUser resaves it to the cache. it could be any api fetch of any data you want not necessarily getCurrenUser
//     retry: false,
//   });
// };

export function useUser() {
  return useQuery({
    queryKey: ['user'],
    queryFn: getSession,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export const useGetAllUsers = (
  page: number = 1, 
  filters: UserFilters = {}) => {
  return useQuery<AllUser | null>({
    queryKey: ['Allusers', page, filters],
    queryFn: () => getAllUser(page, filters),
    retry: false,
  });
};

// PRODUCTS
export const useGetAllProducts = (
  page: number = 1,
  filters: ProductFilters = {}
) => {
  return useQuery<AllProduct>({
    queryKey: ["AllProducts", page, filters],
    queryFn: () => getAllProducts(page, filters),
    retry: false,
  });
};

export const useGetAUser = (id: string) => {
    return useQuery<User>({
        queryKey: ['singleUser', id],
        queryFn: () => getAUser(id),
        retry: false
    })
}

export const useGetAProduct = (id: string) => {
    return useQuery<Product>({
      queryKey: ['singleProduct', id],
      queryFn: () => getAProduct(id),
      retry: false
    })
}

export function useNewArrivals() {
  return useQuery<newArrivalsProducts | null>({
    queryKey: ['products', 'new-arrival'],
    queryFn: newArrivals,
  });
}

export function useReviews() {
  return useQuery<Review[] | null>({
    queryKey: ['reviews', 'list'],
    queryFn: fetchReviews,
    staleTime: 1000 * 60 * 15, // Cache for 15 minutes
  });
}

interface UseSearchOptions<T> {
  queryKeyPrefix: string;
  searchFn: (searchTerm: string) => Promise<T>;
  searchTerm: string;
}

export function useSearch<T>({ queryKeyPrefix, searchFn, searchTerm }: UseSearchOptions<T>) {
  return useQuery<T>({
    queryKey: [queryKeyPrefix, searchTerm],
    queryFn: () => searchFn(searchTerm),
    enabled: Boolean(searchTerm?.trim()),
  });
}

export function useRelated(productId: string) {
  return useQuery({
    queryKey: ['products', 'related', productId],
    queryFn: () => relatedProducts(productId),
    enabled: !!productId, // Only fetch if productId exists
  });
}