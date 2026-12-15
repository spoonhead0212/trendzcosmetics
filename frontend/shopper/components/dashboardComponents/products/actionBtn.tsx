// 'use client'
import Link from "next/link"
import { Eye, SquarePen } from 'lucide-react';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getAProduct } from "@/api/productApi/api";

interface BtnProps {
  id: string,
  optionBtn: boolean
}

export function ActionBtn({id, optionBtn}: BtnProps) {

  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    mutationFn: () => getAProduct(id),

    onSuccess: (singleProduct) => {
      queryClient.setQueryData(['singleProduct'], singleProduct); //clears on refresh. (check hook file on how it constantly brought back)
      queryClient.invalidateQueries({ queryKey: ['singleProduct'] });
    },
  });
    
  return (
    <div className={`absolute bg-trendz-sky-blue bottom-[60%] right-[2%] rounded-sm px-4 py-2 ${optionBtn ? 'block' : 'hidden'}`}>
      <ul className='flex flex-col gap-2'>
        <li>
          <Link 
          className='flex items-center gap-1 cursor-pointer hover:text-white' href={`dashboard/product/${id}`}
          onClick={() => mutate()} 
          >
            <Eye size={15} />
            View
          </Link>
        </li>
        <li>
          <Link 
          className='flex items-center gap-1 cursor-pointer hover:text-white' href={`dashboard/edit-product/${id}`}
          onClick={() => mutate()} 
          >
            <SquarePen size={15} />
            Edit
          </Link>
        </li>
      </ul>
    </div>
  )
}

