'use client'
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form'
import {z} from 'zod'
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { resetPassword } from '@/api/usersApi/api';
import { toast } from 'sonner';
// import Link from 'next/link'

const passwordSchema = z.object({
  password: z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(20, 'password cannot be more than 20 characters'),
  passwordConfirm: z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(20, 'password cannot be more than 20 characters'),
}).refine(data => data.password === data.passwordConfirm, {
    message: 'Passwords do not match',
    path: ['confirmPassword'] 
});

type PasswordSchemaType = z.infer<typeof passwordSchema>;

export interface NewPasswords {
  password: string;
  passwordConfirm: string;
}

type NewPasswordProps = {
    token: string
}

function NewPassword({ token }: NewPasswordProps) {

  const router = useRouter()

  const {register, handleSubmit, reset, formState: {errors}} = useForm<PasswordSchemaType>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: '',
      passwordConfirm: ''
    },
    mode: 'onBlur'
  })

  const { mutate, isSuccess, isPending, error } = useMutation({
    mutationFn: resetPassword,

    onError: () => {
      toast.error('Time out or something went wront');
    },

    onSuccess: () => {
      router.push('/login')
      toast.success('You have successfully reset you password');
    },
  });

  

  const submitPasswords = (data: PasswordSchemaType) => {
    mutate({...data, token})
    reset()
  }
  
  return (
    <div className='w-[clamp(350px,40vw,500px)] bg-trend-light-blue flex justify-center py-8'>

      <form action="POST"
      className='w-[90%]'
      onSubmit={handleSubmit(submitPasswords)}
      >
        <h2 className='font-trendz-reg-font text-black text-2xl'>Forgot password?</h2>
        <br />
        {error && <p className='text-trendz-red font-trendz-reg-font text-trendz-reg-font-size'>Couldnt reset password</p>}
        {isSuccess && <p className='text-trendz-red font-trendz-reg-font text-trendz-reg-font-size'>Successful</p>}
        <div>
          <label className='text-trendz-reg-font-size font-trendz-reg-font text-black' htmlFor="mail">New Password</label><br />
          <input
          className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue text-black'
          {...register('password', {required: 'Enter your email address'} )}
          placeholder='New Password'
          type="password" id="mail" />
          <br />
          {typeof errors.password?.message === "string" && (
          <small className='text-trendz-red font-trendz-reg-font'>{errors.password.message}</small>
          )}
        </div>
        <br />
        <div>
          <label className='text-trendz-reg-font-size font-trendz-reg-font text-black' htmlFor="mail">Confirm Password</label><br />
          <input
          className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue text-black'
          {...register('passwordConfirm', {required: 'Enter new password'} )}
          placeholder='Confirm Password'
          type="password" id="mail" />
          <br />
          {typeof errors.passwordConfirm?.message === "string" && (
          <small className='text-trendz-red font-trendz-reg-font'>{errors.passwordConfirm.message}</small>
          )}
        </div>
        <br />
        <button 
        disabled={isPending}
        className="w-full text-center font-trendz-reg-font text-trendz-reg-font-size py-3 bg-black text-white border-none cursor-pointer hover:bg-trendz-hover-black"
        type='submit'>Submit</button>
      </form>
    </div>
  )
}

export default NewPassword

// 1. User submits form 
//    └─> 2. You call mutate({ email, password })
//           └─> 3. TanStack runs loginUser({ email, password })
//                  └─> 4. isPending becomes 'true'
//                         └─> 5. Fetch completes successfully
//                                └─> 6. onSuccess() fires -> router.push('/')

