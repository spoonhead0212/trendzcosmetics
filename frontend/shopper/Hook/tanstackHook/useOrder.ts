import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createOrderApi, CreateOrderPayload, getAllOrderApi, getOrdersApi, getSingleOrderApi, updateOrderStatusApi } from '@/api/order/orderApi';
import { toast } from 'sonner';
import { GetAllOrderParams } from '@/types/order';

export function useOrder() {
  
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['orders'],
    queryFn: getOrdersApi,
  })

  // THIS IS READ ONLY
  const getOrder = (orderId?: string) =>
    useQuery({
      queryKey: ['order', orderId],
      queryFn: () => getSingleOrderApi(orderId!),
      enabled: Boolean(orderId),
    });

  const createOrderMutation = useMutation({
    mutationFn: ({addressId, paymentMethod}: CreateOrderPayload) => createOrderApi({addressId, paymentMethod}),
    onSuccess: () => {
      // Invalidate cart cache so it reflects as empty
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Order placed successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to place order');
    },
  });

  // THIS IS USED FOR PATCH
  const singleOrder = useMutation({
    mutationFn: (orderId: string) => getSingleOrderApi(orderId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['singleOrder'] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to get order');
    },
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: ({
      orderId,
      status,
    }: {
      orderId: string;
      status: 'shipped' | 'completed' | 'processing';
    }) => updateOrderStatusApi(orderId, status),
    onSuccess: (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', updatedOrder._id] });
      toast.success(`Order marked as ${updatedOrder.status}`);
    },
    onError: (error: Error) => {
      console.log('error:', error.message);
      toast.error(error.message || 'Failed to update order status');
    },
  });

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    createOrder: createOrderMutation.mutateAsync,
    isCreatingOrder: createOrderMutation.isPending,
    singleOrder: singleOrder.mutateAsync,
    loadingSingle: query.isLoading,
    isErr: query.isError,
    err: query.error,
    updateOrderStatus: updateOrderStatusMutation.mutateAsync,
    isUpdatingOrderStatus: updateOrderStatusMutation.isPending,
    getOrder
  };
}

export function useGetAllOrders(
  page = 1,
  filters: Omit<GetAllOrderParams, 'page'> = {}
) {
  return useQuery({
    queryKey: ['admin-orders', page, filters],
    queryFn: () => getAllOrderApi({ page, ...filters }),
  });
}