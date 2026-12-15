'use client'
import { useForm } from 'react-hook-form';
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from 'next/navigation';
import style from './style.module.css'
import { signUpUser } from '@/api/usersApi/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { SignUpCredentials } from '@/types/user';

const signUpSchema = z.object({
  name: z
  .string()
  .trim()
  .min(5, "Username must be at least 3 characters"),
  email: z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email("Enter a valid email"),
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

type SignUpFormType = z.infer<typeof signUpSchema>;

export default function SignUpForm() {

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitSuccessful, isSubmitting },
  } = useForm<SignUpFormType>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      passwordConfirm: ''
    },
    mode: 'onBlur',
  });

  const router = useRouter()

  const queryClient = useQueryClient()

  const { mutate, error } = useMutation({
    mutationFn: signUpUser,

    onSuccess: (newUser) => {
      queryClient.setQueryData(['newUser'], newUser);
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success('Successfully sign up');
      router.push('/');
    },
  });

  const submitSignUp = (data: SignUpCredentials) => {
    mutate(data)
    reset()
  }

  return (
    <div className='min-w-full flex justify-center text-black mb-2'>
      <form
       action="POST"
       className='flex flex-col gap-2 w-4/5 py-4'
       onSubmit={handleSubmit(submitSignUp)}>
        <div>
          {error
          && 
          <p className='text-trendz-red font-trendz-reg-font text-trendz-reg-font-size'>{error.message}</p>
          }
          <label
          className='text-trendz-reg-font-size font-trendz-reg-font'
           htmlFor='username'>Username</label>
          <input
            {...register("name")}
            id='username'
            className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue'
            placeholder="Enter username"
          />
          {errors.name && (
            <p className='text-trendz-red font-trendz-reg-font text-trendz-reg-font-size'>{errors.name.message}</p>
          )}
        </div>
        <div className={style.chill}>
          <label
          className='text-trendz-reg-font-size font-trendz-reg-font'
           htmlFor='email'>Email</label>
          <input
            {...register("email")}
            id='email'
            className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue'
            placeholder="Enter email"
          />
          {typeof errors.email?.message === "string" && (
          <small className='text-trendz-red font-trendz-reg-font text-trendz-reg-font-size'>{errors.email?.message}</small>
          )}
        </div>

        <div>
          <label
           className='text-trendz-reg-font-size font-trendz-reg-font'
           htmlFor='password'>Password</label>
          <input
            {...register("password")}
            id='password'
            type="password"
            className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue'
            placeholder="Enter password"
          />
          {typeof errors.password?.message === "string" && (
          <small className='text-trendz-red font-trendz-reg-font text-trendz-reg-font-size'>{errors.password.message}</small>
          )}
        </div>

        <div>
          <label
          className='text-trendz-reg-font-size font-trendz-reg-font'
           htmlFor='confirmPassword'>Password</label>
          <input
            {...register("passwordConfirm")}
            id='confirmPassword'
            type="password"
            className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue'
            placeholder="Enter password"
          />
          {errors.passwordConfirm && (
          <small className='text-trendz-red font-trendz-reg-font text-trendz-reg-font-size'>{errors.passwordConfirm.message}</small>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={style.submitbtn}
        >

        
        {
          isSubmitting ?
          'Submiting' 
          : isSubmitSuccessful ?
          'Sign Up' 
          :'Sign Up'
        }
        </button>
      </form>
    </div>
  );
}
