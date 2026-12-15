import { z } from "zod";

export const orderFilterSchema = z.object({
  status: z.string().optional(),
  paymentStatus: z.string().optional(),
  paymentMethod: z.string().optional(),
  minTotal: z.coerce.number().min(0).optional(),
  maxTotal: z.coerce.number().min(0).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export type OrderFilterFormValues = z.infer<typeof orderFilterSchema>;

export interface OrderItem {
  _id?: string;
  product:
    | string
    | {
        _id: string;
        productName?: string;
        image?: string;
      };
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  user: {
    name: string,
    email: string
  };
  orderItems: OrderItem[];
  shippingAddress: {
    label: string;
    recipientName: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    localGovernmentArea: string;
  };
  paymentMethod: 'card' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentReference?: string;
  status: 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled';
  totalPrice: number;
  createdAt: string | Date;
  updatedAt: string | Date;
  paidAt: string | Date;
}

export interface GetOrdersResponse {
  status: string;
  data: {
    orders: Order[];
  };
}

export interface InitializePaymentResponse {
  status: string;
  data: {
    authorizationUrl: string;
    reference: string;
  };
};

export interface GetAllOrderParams {
  page?: number;
  limit?: number;
  status?: string;
  paymentStatus?: string;
  search?: string;
}

export interface GetAllOrderResponse {
  status: string;
  results: number;
  totalResults: number;
  totalPages: number;
  currentPage: number;
  data: {
    orders: Order[];
  };
}

export interface OrderFilter {
  status?: 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled';
  paymentStatus?: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod?: 'card' | 'cod';
  search?: string;
}

export interface AllOrders {
  status: string;
  results: number;
  totalResults: number;
  totalPages: number;
  currentPage: number;
  data: {
    orders: Order[];
  };
}

