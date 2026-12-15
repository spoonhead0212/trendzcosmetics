import { Star, User as UserIcon } from 'lucide-react';
import { Product } from '@/types/items';
import { User } from '@/types/user';
import Link from 'next/link';
import Image from 'next/image';

// Type Guard: Checks if the item is a Product at runtime & compile-time
// function isProduct(item: Product | User): item is Product {
//   return 'price' in item || 'productName' in item;
// }

// interface SearchItemCardProps {
//   user: Product | User;
//   onClick?: (id: string) => void;
// }
interface SearchItemCardProps {
  item: Product;
  onClick?: (id: string) => void;
}

export const SearchItemCard = ({ item, onClick }: SearchItemCardProps) => {

  const URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  
  return (
    <div
    onClick={() => onClick?.(item._id)}
    className="flex items-center gap-2.5 p-2 bg-blue-50 border border-slate-200 rounded-xl hover:border-blue-500 hover:shadow-sm transition-all duration-150"
    >
      <div className='w-full flex gap-3'>
        <div className="relative w-8 h-8 shrink-0 bg-slate-200 rounded-lg overflow-hidden border border-slate-200/60 flex items-center justify-center"
        >
          <Image
            src={item.image}
            alt={item.productName}
            width={30}
            height={30}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        </div>
        <div className='grow'>
          <h4 className="text-[10px] font-semibold text-slate-800 truncate leading-tight group-hover:text-blue-600 transition-colors cursor-pointer">
            {item.productName}
          </h4>
          <div className="flex gap-3 items-center mt-2">
            {/* Product Details */}
            <span className="text-[10px] font-bold text-blue-600 leading-none">
              ${item.price?.toFixed(2) ?? '0.00'}
            </span>

            {item.ratingAverage !== undefined && (
              <div className="flex items-center gap-0.5 bg-amber-50 px-1.5  rounded border border-amber-200/60">
                <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                <span className="text-[10px] font-bold text-amber-700 leading-none">
                  {item.ratingQuantity.toFixed(1)}
                </span>
              </div>
            )}
          </div>
        </div>
        <div className='flex gap-2 items-center text-xs'>
          <a className='bg-blue-200 px-2 rounded-sm  hover:bg-blue-300' href={`dashboard/product/${item._id}`}>View</a>
          <a className='bg-blue-200 px-2 rounded-sm hover:bg-blue-300' href={`dashboard/edit-product/${item._id}`}>Edit</a>
        </div>
      </div> 
    </div>
  ) 
}

// href={`dashboard/product/${id}`}