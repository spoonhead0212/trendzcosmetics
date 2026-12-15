// 'use client';
// import { zodResolver } from '@hookform/resolvers/zod';
// import {z} from 'zod'
// import { useRouter } from 'next/navigation'
// import { useForm } from 'react-hook-form';
// import { updatePassword } from '@/api/usersApi/api';
// import { useQueryClient, useMutation } from '@tanstack/react-query';
// import { toast } from 'sonner';

// interface FormInputs {
//   currentPassword: string;
//   password: string;
//   passwordConfirm: string;
// }

// const userSchema = z.object({
//   currentPassword: z
//   .string()
//   .min(6, "Password must be at least 6 characters")
//   .max(20, 'password cannot be more than 20 characters'),
//   password: z
//   .string()
//   .min(6, "Password must be at least 6 characters")
//   .max(20, 'password cannot be more than 20 characters'),
//   passwordConfirm: z
//   .string()
//   .min(6, "Password must be at least 6 characters")
//   .max(20, 'password cannot be more than 20 characters'),
// }).refine(data => data.password === data.passwordConfirm, {
//     message: 'Passwords do not match',
//     path: ['confirmPassword'] 
// });

// type UserSchemaType = z.infer<typeof userSchema>;

// export default function EditPasswordForm() {

//   const {
//     register,
//     handleSubmit,
//     reset,
//     formState: { errors },
//   } = useForm<UserSchemaType >({
//       resolver: zodResolver(userSchema),
//       defaultValues: {
//         currentPassword: '',
//         password: '',
//         passwordConfirm: '',
//       },
//       mode: 'onBlur'
//     });

//   const queryClient = useQueryClient()
//   const router = useRouter()

//   const { mutate, isPending, error } = useMutation({
//     mutationFn: updatePassword,
//     onSuccess: (user) => {
//       queryClient.setQueryData(['user'], user);
//       queryClient.invalidateQueries({ queryKey: ['user'] });
//       toast.success('Password Updated Successfully');
//       router.push('/')
//     },
//   });

//   const onSubmit = (data: FormInputs) => {
//     mutate(data)
//     reset()
//   };

//   return (
//     <div 
//     className="w-full max-w-md bg-trend-light-blue text-black rounded-xl shadow-2xl border border-gray-100 p-6 sm:p-8 relative transition-all"
//     onClick={(e) => e.stopPropagation()} // Prevent clicks inside modal from closing it
//     >
//     {/* Close Header */}
//     <div className="flex justify-between items-center mb-6">
//         <h2 className="text-xl font-bold text-gray-900 font-trendz-reg-font">Update Password</h2>
        
//     </div>

//     {/* Global Error Banner */}
//     {error && (
//         <div className='text-trendz-red font-trendz-reg-font text-trendz-reg-font-size'>
//         Unable to reset password, Try again
//         </div>
//     )}

//     {/* 3. React Hook Form */}
//     <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

//         {/* current password Field */}
//         <div>
//           <label className='text-trendz-reg-font-size font-trendz-reg-font'>
//               Password
//           </label>
//           <input
//               type="password"
//               {...register('currentPassword')}
//               className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue'
//               placeholder="New Password"
//           />
//           {errors.currentPassword && (
//               <p className="mt-1 text-xs text-red-500">{errors.currentPassword.message}</p>
//           )}
//         </div>

//         {/* current password Field */}
//         <div>
//           <label className='text-trendz-reg-font-size font-trendz-reg-font'>
//               New Password
//           </label>
//           <input
//               type="password"
//               {...register('password')}
//               className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue'
//               placeholder="New Password"
//           />
//           {errors.password && (
//               <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
//           )}
//         </div>

//         {/* current password Field */}
//         <div>
//           <label className='text-trendz-reg-font-size font-trendz-reg-font'>
//               Confirm Password
//           </label>
//           <input
//               type="password"
//               {...register('passwordConfirm')}
//               className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue'
//               placeholder="Confirm Password"
//           />
//           {errors.passwordConfirm && (
//               <p className="mt-1 text-xs text-red-500">{errors.passwordConfirm.message}</p>
//           )}
//         </div>

//         {/* Action Buttons */}
//         <div className="flex justify-end gap-3 pt-4">
        
//         <button
//             type="submit"
//             disabled={isPending}
//             className="text-center font-trendz-reg-font text-trendz-reg-font-size p-3 bg-black text-white border-none cursor-pointer hover:bg-trendz-hover-black" 
//         >
//             {isPending ? 'Saving...' : 'Save Changes'}
//         </button>
//         </div>
//     </form>
//     </div>
//   );
// }

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { updatePassword } from '@/api/usersApi/api';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

interface FormInputs {
  currentPassword: string;
  password: string;
  passwordConfirm: string;
}

const userSchema = z.object({
  currentPassword: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(20, 'password cannot be more than 20 characters'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(20, 'password cannot be more than 20 characters'),
  passwordConfirm: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(20, 'password cannot be more than 20 characters'),
}).refine((data) => data.password === data.passwordConfirm, {
  message: 'Passwords do not match',
  path: ['passwordConfirm'],
});

type UserSchemaType = z.infer<typeof userSchema>;

export default function EditPasswordForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserSchemaType>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      currentPassword: '',
      password: '',
      passwordConfirm: '',
    },
    mode: 'onBlur',
  });

  const queryClient = useQueryClient();
  const router = useRouter();

  const { mutate, isPending, error } = useMutation({
    mutationFn: updatePassword,
    onSuccess: (user) => {
      queryClient.setQueryData(['user'], user);
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success('Password Updated Successfully');
      router.push('/');
    },
  });

  const onSubmit = (data: FormInputs) => {
    mutate(data);
    reset();
  };

  return (
    <div
      className="w-full font-unbounded text-slate-900 space-y-6"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-900">
          Update Password
        </h2>
        <p className="text-slim font-light text-slate-500 mt-1.5">
          Ensure your account is secure by updating your password regularly.
        </p>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-slim font-light">
          {(error as Error).message || 'Unable to reset password, Try again'}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Current Password Field */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
            Current Password
          </label>
          <input
            type="password"
            {...register('currentPassword')}
            className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
            placeholder="Current Password"
          />
          {errors.currentPassword && (
            <p className="text-slim font-light text-red-500 mt-1">
              {errors.currentPassword.message}
            </p>
          )}
        </div>

        {/* New Password Field */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
            New Password
          </label>
          <input
            type="password"
            {...register('password')}
            className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
            placeholder="New Password"
          />
          {errors.password && (
            <p className="text-slim font-light text-red-500 mt-1">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password Field */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
            Confirm Password
          </label>
          <input
            type="password"
            {...register('passwordConfirm')}
            className="w-full bg-[#F8F9FA] text-slate-900 text-slim font-light px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900 focus:bg-white transition-all placeholder:text-slate-400"
            placeholder="Confirm Password"
          />
          {errors.passwordConfirm && (
            <p className="text-slim font-light text-red-500 mt-1">
              {errors.passwordConfirm.message}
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
