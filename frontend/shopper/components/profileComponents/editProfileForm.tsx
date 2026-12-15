'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useUser } from '@/Hook/tanstackHook/consume';
import { mutateProfile } from '@/api/usersApi/api';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

interface FormInputs {
  name: string;
  email: string;
}

const userSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Invalid email'),
  name: z
    .string()
    .trim()
    .min(5, 'Username must be at least 5 characters'),
});

type UserSchemaType = z.infer<typeof userSchema>;

export default function EditProfileForm() {
  const { data: user } = useUser();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserSchemaType>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: '',
      name: '',
    },
    mode: 'onBlur',
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user, reset]);

  const queryClient = useQueryClient();
  const router = useRouter();

  const { mutate, isPending, error } = useMutation({
    mutationFn: mutateProfile,
    onSuccess: (user) => {
      queryClient.setQueryData(['user'], user);
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success('Profile Edited Successfully');
      router.push('/');
    },
  });

  const onSubmit = (data: FormInputs) => {
    mutate(data);
  };

  return (
    <div
      className="w-full font-unbounded text-slate-900 space-y-6"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-900">
          Edit Profile
        </h2>
        <p className="text-slim font-light text-slate-500 mt-1.5">
          Update your personal details and contact email.
        </p>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-slim font-light">
          {(error as Error).message || 'Something went wrong. Please try again.'}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Name Field */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
            Full Name
          </label>
          <input
            type="text"
            {...register('name')}
            className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
            placeholder="Your full name"
          />
          {errors.name && (
            <p className="text-slim font-light text-red-500 mt-1">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Email Field */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
            Email Address
          </label>
          <input
            type="email"
            {...register('email')}
            className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
            placeholder="name@example.com"
          />
          {errors.email && (
            <p className="text-slim font-light text-red-500 mt-1">
              {errors.email.message}
            </p>
          )}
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
            disabled={isPending}
            className="px-8 py-3.5 rounded-2xl bg-slate-900 text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-black transition-all shadow-lg shadow-slate-900/10 disabled:opacity-50 cursor-pointer"
          >
            {isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}