'use client'
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form'
import {z} from 'zod'
import { useRouter } from 'next/navigation';
// import style from './style.module.css'
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { loginUser } from '@/api/usersApi/api';
import { toast } from 'sonner';
import Link from 'next/link'
import { LoginCredentials } from '@/types/user';

const userSchema = z.object({
  email: z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Invalid email'),
  password: z
    .string()
    .trim() // Remove the union - just string
    .min(6, 'Password must be more than 6 characters')
    .max(20, 'Password cannot be more than 20 characters'),
})

type UserSchemaType = z.infer<typeof userSchema>;

function LoginForm() {
  
  const router = useRouter()
  const queryClient = useQueryClient();

  const {register, handleSubmit, reset, formState: {errors}} = useForm<UserSchemaType>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onBlur'
  })

  const { mutate, isPending, error } = useMutation({
    mutationFn: loginUser,

    onSuccess: (user) => {
      queryClient.setQueryData(['user'], user); //clears on refresh. (check hook file on how it constantly brought back)
      queryClient.invalidateQueries({ queryKey: ['user'] }); //"The cached ['user'] data may be stale. Go check the server again."
      toast.success('Successfully logged in');
      router.push('/');
    },
  });

  const submitLogin = (data: LoginCredentials) => {
    // GIVE USER AND PASS TO TANSTACK MUTATE/USEMUTATION
    mutate(data)
    reset()
  }
  
  return (
    // <div className={style.formWrapper}>
    <div className='min-w-full flex justify-center text-black mb-2'>

      <form action="POST"
      className='w-4/5 py-4'
      onSubmit={handleSubmit(submitLogin)}
      >
        {error && <p className='text-trendz-red font-trendz-reg-font text-trendz-reg-font-size'>{error.message}</p>}
        <div>
          <label className='text-trendz-reg-font-size font-trendz-reg-font' htmlFor="mail">Mail</label><br />
          <input
          className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue'
          {...register('email')}
          placeholder='Email'
          type="email" id="mail" />
          <br />
          {typeof errors.email?.message === "string" && (
          <small className='text-trendz-red font-trendz-reg-font'>{errors.email.message}</small>
          )}
        </div>
        <br />
        <div>
          <label className='text-trendz-reg-font-size font-trendz-reg-font' htmlFor="password">Password</label><br />
          <input
          className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue'
          {...register('password')}
          // onChange={trimVal}
          placeholder='Password'
          type="password" id="password" />
          <br />
          {typeof errors.password?.message === "string" && (
          <small className='text-trendz-red font-trendz-reg-font'>{errors.password.message}</small>
          )}
        </div>
        <div className='flex justify-end mt-3'>
          {error && <Link 
            className='text-xs text-indigo-950 font-trendz-reg-font' href="#">
            Forgot Password?
        </Link>}
        </div>
        <br />
        <button 
        disabled={isPending}
        className="w-full text-center font-trendz-reg-font text-trendz-reg-font-size py-3 bg-black text-white border-none cursor-pointer hover:bg-trendz-hover-black" 
        type='submit'>Login</button>
      </form>
    </div>
  )
}

export default LoginForm

// 1. User submits form 
//    └─> 2. You call mutate({ email, password })
//           └─> 3. TanStack runs loginUser({ email, password })
//                  └─> 4. isPending becomes 'true'
//                         └─> 5. Fetch completes successfully
//                                └─> 6. onSuccess() fires -> router.push('/')

