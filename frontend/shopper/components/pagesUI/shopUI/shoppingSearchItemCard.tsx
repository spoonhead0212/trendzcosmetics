import { Product } from '@/types/items';
import Image from 'next/image';

interface SearchItemCardProps {
  item: Product;
  onClick?: (id: string) => void;
}

const URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export const ShoppingSearchItemCard = ({ item, onClick }: SearchItemCardProps) => {
     
  return (
    <div
      onClick={() => onClick?.(item._id)}
      className="text-slim group flex flex-col hover:border-[#CCFF00]/40 transition-all duration-200 cursor-pointer"
    >
      {/* Light Gray Clean Canvas Image Container */}
      <div className="relative aspect-square w-full bg-[#EBEBEB] overflow-hidden mb-3 flex items-center justify-center">
        <Image
          src={`${URL}${item.image}`}
          alt={item.productName}
          width={180}
          height={180}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      {/* Card Body */}
      <div className="flex flex-col grow justify-between">
        <div>
          <p className="text-slim font-medium text-shop-black truncate tracking-wide">
            {item.productName}
          </p>

          <div className="flex items-center justify-between mt-1.5">
            <span className="text-shop-light-black">
              ${item.price?.toFixed(2) ?? '0.00'}
            </span>
            <a href={`shop/product/${item._id}`}
                onClick={(e) => e.stopPropagation()}
                className="text-center text-emerald-300 transition-colors uppercase hover:border hover:bor"
                >
                  View
                </a>
          </div>
        </div>
      </div>
    </div>
  );
};