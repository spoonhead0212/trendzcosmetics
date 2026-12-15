'use client'
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form'
import {z} from 'zod'
import { useMutation} from '@tanstack/react-query';
import { recoveryViaMail } from '@/api/usersApi/api';
import { toast } from 'sonner';
import { RecoveryEmailCredential } from '@/types/user';
// import Link from 'next/link'

const userSchema = z.object({
  email: z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Invalid email'),
})

type UserSchemaType = z.infer<typeof userSchema>;

function RecoveryMail() {
  
  // const router = useRouter()
  // const queryClient = useQueryClient();

  const {register, handleSubmit, reset, formState: {errors}} = useForm<UserSchemaType>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: '',
    },
    mode: 'onBlur'
  })

  const { mutate, isSuccess, isPending, error } = useMutation({
    mutationFn: recoveryViaMail,

    onSuccess: (mail) => {
      toast.success('Go to your mail to recover password');
      // router.push('/');
    },
  });

  

  const submitMail = (data: RecoveryEmailCredential) => {
    mutate(data)
    reset()
  }
  
  return (
    <div className='w-[clamp(350px,40vw,500px)] bg-trend-light-blue flex justify-center py-8'>

      <form action="POST"
      className='w-[90%]'
      onSubmit={handleSubmit(submitMail)}
      >
        <h2 className='font-trendz-reg-font text-black text-2xl'>Forgot password?</h2>
        <br />
        {error && <p className='text-trendz-red font-trendz-reg-font text-trendz-reg-font-size'>Incorrect Mail</p>}
        {isSuccess && <p className='text-emerald-400 font-trendz-reg-font text-trendz-reg-font-size'>Check Your Mail To Recover Password 📧</p>}
        <div>
          <label className='text-trendz-reg-font-size font-trendz-reg-font text-black' htmlFor="mail">Mail</label><br />
          <input
          className='w-full font-trendz-reg-font p-3 pl-1 border border-trendz-light-black mt-2 text-trendz-reg-font-size focus:outline-trendz-sky-blue text-black'
          {...register('email', {required: 'Enter your email address'} )}
          placeholder='Email'
          type="email" id="mail" />
          <br />
          {typeof errors.email?.message === "string" && (
          <small className='text-trendz-red font-trendz-reg-font'>{errors.email.message}</small>
          )}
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

export default RecoveryMail

// 1. User submits form 
//    └─> 2. You call mutate({ email, password })
//           └─> 3. TanStack runs loginUser({ email, password })
//                  └─> 4. isPending becomes 'true'
//                         └─> 5. Fetch completes successfully
//                                └─> 6. onSuccess() fires -> router.push('/')

