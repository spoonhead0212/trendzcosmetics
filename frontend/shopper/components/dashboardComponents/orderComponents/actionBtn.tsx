// 'use client'
import Link from "next/link"
import { Eye, SquarePen } from 'lucide-react';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getAProduct } from "@/api/productApi/api";
import { useOrder } from "@/Hook/tanstackHook/useOrder";

interface BtnProps {
  id: string,
  optionBtn: boolean
}

export function ActionBtn({id, optionBtn}: BtnProps) {

  const queryClient = useQueryClient();

  const { singleOrder } = useOrder()
    
  return (
    <div className={`absolute bg-trendz-sky-blue bottom-[60%] right-[2%] rounded-sm px-4 py-2 ${optionBtn ? 'block' : 'hidden'}`}>
      <ul className='flex flex-col gap-2'>
        <li>
          <Link 
          className='flex items-center gap-1 cursor-pointer hover:text-white' href={`dashboard/order/${id}`}
          onClick={() => singleOrder(id)} 
          >
            <Eye size={15} />
            View
          </Link>
        </li>
        <li>
          <Link 
          className='flex items-center gap-1 cursor-pointer hover:text-white' href={`dashboard/order-status/${id}`}
          // onClick={() => mutate()} 
          >
            <SquarePen size={15} />
            Update
          </Link>
        </li>
      </ul>
    </div>
  )
}

