import { apiFetch } from "@/helperF/helper";
import { GetAllOrderParams, GetAllOrderResponse, GetOrdersResponse, Order } from "@/types/order";

export interface CreateOrderPayload {
  addressId: string;
  paymentMethod: 'card' | 'cod';
}

export interface OrderResponseData {
  status: string;
  data: {
    order: {
      _id: string;
      totalPrice: number;
      paymentMethod: 'card' | 'cod';
      status: string;
      [key: string]: any;
    };
    authorizationUrl?: string; // Present only when paymentMethod is 'card'
  };
}

// GET CURRENT USER'S ORDER
export async function getOrdersApi(): Promise<Order[] | null> {
  const res = await apiFetch<GetOrdersResponse>('/orders', {
    method: 'GET',
  });
  return res?.data?.orders ?? [];
}

export async function createOrderApi({ addressId, paymentMethod }: CreateOrderPayload): Promise<OrderResponseData | null> {
  return await apiFetch('/orders', {
    method: 'POST',
    body: JSON.stringify({addressId, paymentMethod}),
  });
}

export async function getAllOrderApi(
  params: GetAllOrderParams = {}
): Promise<GetAllOrderResponse> {
  const query = new URLSearchParams();

  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.status) query.set('status', params.status);
  if (params.paymentStatus) query.set('paymentStatus', params.paymentStatus);
  if (params.search) query.set('search', params.search);

  const queryString = query.toString();
  const endpoint = queryString ? `/orders/allorders?${queryString}` : '/orders';

  const res = await apiFetch<GetAllOrderResponse>(endpoint, {
    method: 'GET',
  });

  return {
    status: res?.status ?? 'success',
    results: res?.results ?? res?.data?.orders?.length ?? 0,
    totalResults: res?.totalResults ?? res?.data?.orders?.length ?? 0,
    totalPages: res?.totalPages ?? 1,
    currentPage: res?.currentPage ?? params.page ?? 1,
    data: {
      orders: res?.data?.orders ?? [],
    },
  };
}

export async function getSingleOrderApi(orderId: string): Promise<Order> {
  const res = await apiFetch<{
    status: string;
    data?: { order?: Order };
  }>(`/orders/${orderId}`, {
    method: 'GET',
  });

  if (!res?.data?.order) {
    throw new Error('Order not found');
  }

  return res.data.order;
}

export async function updateOrderStatusApi(
  orderId: string,
  status: 'shipped' | 'completed' | 'processing'
): Promise<Order> {
  const res = await apiFetch<{
    status: string;
    data?: { order?: Order };
  }>(`/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

  if (!res?.data?.order) {
    throw new Error('Failed to update order status');
  }

  return res.data.order;
}
