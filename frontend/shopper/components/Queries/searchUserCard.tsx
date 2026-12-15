import { Star, User as UserIcon } from 'lucide-react';
import { Product } from '@/types/items';
import { User } from '@/types/user';
import Link from 'next/link';
import Image from 'next/image';

// Type Guard: Checks if the item is a Product at runtime & compile-time
function isProduct(item: Product | User): item is Product {
  return 'price' in item || 'productName' in item;
}

interface SearchItemCardProps {
  user: User;
  onClick?: (id: string) => void;
}

export const SearchUserCard = ({ user, onClick }: SearchItemCardProps) => {
  // Discriminate properties safely based on type guard

  return (
    <div
    onClick={() => onClick?.(user._id)}
    className="flex items-center gap-2.5 p-2 bg-blue-50 border border-slate-200 rounded-xl hover:border-blue-500 hover:shadow-sm transition-all duration-150"
    >
      <div className='w-full flex gap-3'>
        <div className="relative w-8 h-8 shrink-0 bg-slate-200 rounded-lg overflow-hidden border border-slate-200/60 flex items-center justify-center"
        >
          <UserIcon className="w-5 h-5 text-slate-400" />
        </div>
        <div className='grow'>
          <h4 className="text-[10px] font-semibold text-slate-800 truncate leading-tight group-hover:text-blue-600 transition-colors cursor-pointer">
            {user.name}
          </h4>
          <div className="flex gap-3 items-center mt-2">
           <span className="text-[10px] text-slate-500 truncate leading-none">
             {user.role || 'User'}
           </span>
          </div>
        </div>
        <div className='flex gap-2 items-center text-xs'>
          <a className='bg-blue-200 px-2 rounded-sm  hover:bg-blue-300' href={`dashboard/product/${user._id}`}>View</a>
          <a className='bg-blue-200 px-2 rounded-sm hover:bg-blue-300' href={`dashboard/edit-product/${user._id}`}>Edit</a>
        </div>
      </div> 
    </div>
  ) 
}

// href={`dashboard/product/${id}`}