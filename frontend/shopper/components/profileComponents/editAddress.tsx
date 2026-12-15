'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { useAddress } from '@/Hook/tanstackHook/useAddress';

const addressSchema = z.object({
  label: z.enum(['Home', 'Office', 'Other']),
  recipientName: z.string().trim().min(1, 'Recipient name is required'),
  phone: z.string().trim().min(1, 'Phone number is required'),
  street: z.string().trim().min(1, 'Street address is required'),
  city: z.string().trim().min(1, 'City is required'),
  state: z.string().trim().min(1, 'State is required'),
  localGovernmentArea: z.string().trim().min(1, 'LGA is required'),
  landmark: z.string().optional(),
  isDefault: z.boolean().optional(),
});

type AddressSchemaType = z.infer<typeof addressSchema>;

export default function EditAddress() {
  const { addresses, isLoading, updateAddress, isUpdating, deleteAddress, isDeleting, error } = useAddress();
  
  // Default to the first address or default address immediately
  const [selectedId, setSelectedId] = useState<string>('');

  // Fallback active address if selectedId isn't set yet
  const activeAddress = 
    addresses?.find(a => a._id === selectedId) || 
    addresses?.find(a => a.isDefault) || 
    addresses?.[0];

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressSchemaType>({
    resolver: zodResolver(addressSchema),
    values: activeAddress ? {
      label: activeAddress.label,
      recipientName: activeAddress.recipientName,
      phone: activeAddress.phone,
      street: activeAddress.street,
      city: activeAddress.city,
      state: activeAddress.state,
      localGovernmentArea: activeAddress.localGovernmentArea,
      landmark: activeAddress.landmark || '',
      isDefault: activeAddress.isDefault || false,
    } : undefined,
    mode: 'onBlur',
  });

  const onSubmit = async (data: AddressSchemaType) => {
    const targetId = selectedId || activeAddress?._id;
    if (!targetId) return;
    
    try {
      await updateAddress({ id: targetId, data });
    } catch (err) {
      // Handled via toast in hook
    }
  };

  const handleDelete = async () => {
  const targetId = selectedId || activeAddress?._id;
  if (!targetId) return;

  if (window.confirm('Are you sure you want to delete this address?')) {
    try {
      await deleteAddress(targetId);
      setSelectedId(''); // Reset selection after deletion
    } catch (err) {
      // Handled via toast in hook
    }
  }
};

  if (isLoading) {
    return (
      <div className="w-full font-unbounded text-slate-400 text-slim py-12 text-center uppercase tracking-wider">
        Loading addresses...
      </div>
    );
  }

  if (!addresses || addresses.length === 0) {
    return (
      <div className="w-full font-unbounded text-slate-500 text-slim py-12 text-center uppercase tracking-wider">
        No saved addresses found. Please create an address first.
      </div>
    );
  }

  return (
    <div
      className="w-full font-unbounded text-slate-900 space-y-6"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-900">
          Edit Address
        </h2>
        <p className="text-slim font-light text-slate-500 mt-1.5">
          Select a saved location to modify its details.
        </p>
      </div>

      {/* Address Selector Banner */}
      <div className="bg-[#F8F9FA] p-4 rounded-2xl border border-slate-200 space-y-2">
        <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
          Choose Address to Edit
        </label>
        <select
          value={activeAddress?._id}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full bg-white text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 transition-all cursor-pointer"
        >
          {addresses.map((addr) => (
            <option key={addr._id} value={addr._id}>
              {addr.label} — {addr.street}, {addr.city} {addr.isDefault ? '(Default)' : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-slim font-light">
          {(error as Error).message || 'Failed to update address. Try again'}
        </div>
      )}

      {/* Edit Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Label & Recipient Name */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              Address Label
            </label>
            <select
              {...register('label')}
              className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
            >
              <option value="Home">Home</option>
              <option value="Office">Office</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              Recipient Name
            </label>
            <input
              type="text"
              {...register('recipientName')}
              className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
              placeholder="Full name"
            />
            {errors.recipientName && (
              <p className="text-slim font-light text-red-500 mt-1">
                {errors.recipientName.message}
              </p>
            )}
          </div>
        </div>

        {/* Phone & Street Address */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              Phone Number
            </label>
            <input
              type="tel"
              {...register('phone')}
              className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
              placeholder="+234..."
            />
            {errors.phone && (
              <p className="text-slim font-light text-red-500 mt-1">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              Street Address
            </label>
            <input
              type="text"
              {...register('street')}
              className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
              placeholder="House no. and street"
            />
            {errors.street && (
              <p className="text-slim font-light text-red-500 mt-1">
                {errors.street.message}
              </p>
            )}
          </div>
        </div>

        {/* City, State, LGA */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              City
            </label>
            <input
              type="text"
              {...register('city')}
              className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
              placeholder="City"
            />
            {errors.city && (
              <p className="text-slim font-light text-red-500 mt-1">
                {errors.city.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              State
            </label>
            <input
              type="text"
              {...register('state')}
              className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
              placeholder="State"
            />
            {errors.state && (
              <p className="text-slim font-light text-red-500 mt-1">
                {errors.state.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              LGA
            </label>
            <input
              type="text"
              {...register('localGovernmentArea')}
              className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
              placeholder="Local Government"
            />
            {errors.localGovernmentArea && (
              <p className="text-slim font-light text-red-500 mt-1">
                {errors.localGovernmentArea.message}
              </p>
            )}
          </div>
        </div>

        {/* Landmark & Default Checkbox */}
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              Landmark (Optional)
            </label>
            <input
              type="text"
              {...register('landmark')}
              className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
              placeholder="E.g. Near the grand mall"
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              {...register('isDefault')}
              className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            <span className="text-slim font-light text-slate-700">
              Set as default delivery address
            </span>
          </label>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting || !activeAddress}
                className="px-6 py-3.5 rounded-2xl border border-red-200 bg-red-50/50 text-[10px] font-bold uppercase tracking-[0.2em] text-red-600 hover:bg-red-100 transition-all disabled:opacity-50 cursor-pointer"
            >
                {isDeleting ? 'Deleting...' : 'Delete Address'}
            </button>

            <button
                type="submit"
                disabled={isUpdating}
                className="px-8 py-3.5 rounded-2xl bg-slate-900 text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-black transition-all shadow-lg shadow-slate-900/10 disabled:opacity-50 cursor-pointer"
            >
                {isUpdating ? 'Updating...' : 'Save Changes'}
            </button>
        </div>
      </form>
    </div>
  );
}