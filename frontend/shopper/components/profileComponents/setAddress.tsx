'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { useAddress } from '@/Hook/tanstackHook/useAddress'; // Adjust path to your hook location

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

export default function SetAddress() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressSchemaType>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: 'Home',
      recipientName: '',
      phone: '',
      street: '',
      city: '',
      state: '',
      localGovernmentArea: '',
      landmark: '',
      isDefault: false,
    },
    mode: 'onBlur',
  });

  const { createAddress, isCreating, error } = useAddress();

  const onSubmit = async (data: AddressSchemaType) => {
    try {
      await createAddress(data);
      reset();
    } catch (err) {
      // Error handled by hook toast
    }
  };

  return (
    <div
      className="w-full font-unbounded text-slate-900 space-y-6"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-900">
          Add Shipping Address
        </h2>
        <p className="text-slim font-light text-slate-500 mt-1.5">
          Provide your delivery destination details.
        </p>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-slim font-light">
          {(error as Error).message || 'Failed to create address. Try again'}
        </div>
      )}

      {/* Form */}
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

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 py-3.5 rounded-2xl border border-slate-200 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600 hover:text-slate-900 hover:border-slate-900 transition-all cursor-pointer"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={isCreating}
            className="px-8 py-3.5 rounded-2xl bg-slate-900 text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-black transition-all shadow-lg shadow-slate-900/10 disabled:opacity-50 cursor-pointer"
          >
            {isCreating ? 'Saving...' : 'Save Address'}
          </button>
        </div>
      </form>
    </div>
  );
}