'use client';
import style from './btn.module.css'
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { logoutUserApi } from '@/api/usersApi/api';
  

export default function SignOutBtn() {

  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate: logout, isPending } = useMutation({
    mutationFn: logoutUserApi,
    onSuccess: () => {
      // 1. Reset user query cache to clear UI state immediately
      queryClient.setQueryData(['user'], null);
      queryClient.invalidateQueries({ queryKey: ['user'] });
      // 2. Redirect to login or landing page
      router.push('/');
    },
  });

  return (
    <button
     className='text-trendz-reg-font-size text-black p-3 bg-trendz-sky-blue rounded-lg cursor-pointer'
     onClick={() => logout()}
     disabled={isPending}
    //  className={style.signOutBtn}
    >
      {isPending ? 'Signing out...' : 'Sign Out'}
    </button>
  )
}
