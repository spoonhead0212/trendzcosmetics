export interface CartItem {
  _id?: string;
  product: {
    _id: string;
    productName: string;
    image?: string;
    ratingsAverage?: number;
  } | string; // Handles both populated product objects and raw ObjectIds
  quantity: number;
  price: number;
}

export interface Cart {
  _id: string;
  user: string;
  cartItems: CartItem[];
  totalCartPrice: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  data: {
    cart?: Cart;
    userCart?: Cart;
    carts?: Cart[];
  } | null;
}