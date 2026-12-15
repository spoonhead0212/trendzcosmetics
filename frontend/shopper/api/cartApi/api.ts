import { apiFetch } from '@/helperF/helper';
import { CartResponse } from '@/types/cart';

// Get logged-in user's cart
export const getCart = async (): Promise<CartResponse | null> => {
  return await apiFetch<CartResponse>('/cart/mycart'); // Adjust route prefix as needed (e.g., /api/v1/cart)
};

// Add product to cart
export const addToCartApi = async (productId: string, quantity: number = 1): Promise<CartResponse | null> => {
  return await apiFetch<CartResponse>('/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity }),
  });
};

// Increase item quantity
export const increaseItemQuantityApi = async (productId: string): Promise<CartResponse | null> => {
  return await apiFetch<CartResponse>('/cart/increment', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
  });
};

// Decrease item quantity
export const decreaseItemQuantityApi = async (productId: string): Promise<CartResponse | null> => {
  return await apiFetch<CartResponse>('/cart/decrement', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
  });
};

// Remove single item from cart
export const removeCartItemApi = async (productId: string): Promise<CartResponse | null> => {
  return await apiFetch<CartResponse>(`/cart/${productId}`, {
    method: 'DELETE',
  });
};

// Clear entire cart
export const clearUserCartApi = async (): Promise<void> => {
  await apiFetch<void>('/cart', {
    method: 'DELETE',
  });
};

