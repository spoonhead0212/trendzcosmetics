'use client';

import { addToCartApi, decreaseItemQuantityApi, getCart, increaseItemQuantityApi, removeCartItemApi } from '@/api/cartApi/api';
import { useQuery, useMutation, useQueryClient, Query } from '@tanstack/react-query';
import { toast } from 'sonner';

export function useCart() {
  const queryClient = useQueryClient();

  // Fetch Cart Query
  const cartQuery = useQuery({
    queryKey: ['cart', 'user'],
    queryFn: getCart,
  });

  // Add to Cart Mutation
  const addToCartMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity?: number }) =>
    addToCartApi(productId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', 'user'] });
    },
    onError: () => {
       toast.error('cant add new product to cart')
    },
  });

  // Remove Item Mutation
  const removeItemMutation = useMutation({
    mutationFn: (productId: string) => removeCartItemApi(productId),
    onSuccess: () => {
      toast.success('item successfully removed');
      queryClient.invalidateQueries({ queryKey: ['cart', 'user'] });
    },
  });

  // plus item
  const plusItemMutation = useMutation({
    mutationFn: (productId: string) => increaseItemQuantityApi(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', 'user'] });
    },
    onError: (error) => {
      toast.error(error.message); // backend message if step 1 threw it
    },
  })

  // minus item
  const minusItemMutation = useMutation({
    mutationFn: (productId: string) => decreaseItemQuantityApi(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', 'user'] });
    },
    onError: (error) => {
      toast.error(error.message)
    }
  })

  return {
    ...cartQuery,
    cart: cartQuery.data?.data?.cart || cartQuery.data?.data?.userCart,
    numOfCartItems: cartQuery.data?.numOfCartItems ?? 0,
    addToCart: addToCartMutation.mutateAsync,
    pending: cartQuery.isLoading,
    removeItem: removeItemMutation.mutate,
    isRemoving: removeItemMutation.isPending,
    plusItem: plusItemMutation.mutate,
    minusItem: minusItemMutation.mutate
  };
}