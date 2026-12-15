'use client';

import {
  createAddress,
  updateAddress,
  getMyAddresses,
  deleteAddress,
} from '@/api/address/addressApi';
import { AddressPayload, IUserAddress } from '@/types/address';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export function useAddress() {
  const queryClient = useQueryClient();

  const addressesQuery = useQuery({
    queryKey: ['addresses'],
    queryFn: getMyAddresses,
  });

  const createAddressMutation = useMutation({
    mutationFn: (data: AddressPayload) => createAddress(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Address Added Successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to add address');
    },
  });

  const updateAddressMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: AddressPayload }) =>
      updateAddress(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Address Updated Successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update address');
    },
  });

  // Delete Address Mutation
  const deleteAddressMutation = useMutation({
    mutationFn: (id: string) => deleteAddress(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Address Deleted Successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete address');
    },
  });

  // Handles both `{ data: { addresses } }` and `{ addresses }` cleanly
  const raw = addressesQuery.data as any;
  const addresses: IUserAddress[] = raw?.data?.addresses || raw?.addresses || [];

  return {
    ...addressesQuery,
    addresses,
    createAddress: createAddressMutation.mutateAsync,
    isCreating: createAddressMutation.isPending,
    updateAddress: updateAddressMutation.mutateAsync,
    isUpdating: updateAddressMutation.isPending,
    deleteAddress: deleteAddressMutation.mutateAsync,
    isDeleting: deleteAddressMutation.isPending,
  };
}