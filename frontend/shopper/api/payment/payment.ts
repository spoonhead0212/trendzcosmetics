import { apiFetch } from "@/helperF/helper";
import { InitializePaymentResponse } from "@/types/order";

export async function initializePayment(orderId: string) :Promise<InitializePaymentResponse | null> {
  return apiFetch<InitializePaymentResponse>('/payments/initialize', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  });
};