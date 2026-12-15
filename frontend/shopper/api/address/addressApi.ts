import { apiFetch } from "@/helperF/helper";
import { AddressesResponse, AddressPayload } from "@/types/address";


export async function createAddress(data: AddressPayload) {
  return await apiFetch<AddressPayload>('/address', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getMyAddresses(): Promise<AddressesResponse | null> {
  return await apiFetch('/address');
}

export async function updateAddress(addressId: string, data: AddressPayload) {
  return await apiFetch(`/address/${addressId}`, {
    method: 'PATCH', // or PUT depending on your backend route
    body: JSON.stringify(data),
  });
}

export async function deleteAddress(addressId: string) {
  return await apiFetch(`/address/${addressId}`, {
    method: 'DELETE',
  });
}