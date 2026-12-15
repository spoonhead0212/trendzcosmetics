'use client';
import { useState } from 'react';
import { useDebouncedValue } from '@/components/Queries/useDebouncedValue';
import { useQuery } from "@tanstack/react-query";
import { searchProducts } from "@/api/productApi/api";
import { SearchApiResponse } from '@/types/queryApi';
import { ShoppingSearchItemCard } from './shoppingSearchItemCard';

interface ProductSearchBoxProps {
  onSelectItem?: (id: string) => void;
} 

export const ShoppingSearchBox = ({ onSelectItem }: ProductSearchBoxProps) => {
  const [search, setSearch] = useState('');
  const itemName = useDebouncedValue(search);

  const { data: items, isPending, isError } = useQuery<SearchApiResponse>({
    queryKey: ['queryItem', itemName],
    queryFn: () => searchProducts(itemName),
    enabled: itemName.trim().length > 0,
  });

  return (
    <div 
      className="relative w-[80%] space-y-3 font-sans px-2 sm:px-0"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Search Input Bar */}
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="SEARCH PRODUCTS"
          className="w-full px-4 py-3 text-xs tracking-widest uppercase bg-white border border-white/10 rounded-none focus:outline-none focus:border-[#CCFF00] transition-colors text-mauve-950 placeholder:text-stone-500"
        />
      </div>

      {/* Results Box */}
      {itemName.trim().length > 0 && (
        <div className="absolute left-0 right-0 z-50 p-4 sm:p-6 bg-white border border-white/10 rounded-none shadow-2xl space-y-4 max-h-[80vh] sm:max-h-150 overflow-y-auto">
          
          {/* Header Bar matching reference layout */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3 text-[10px] font-mono tracking-widest uppercase text-stone-400">
            <span>
              {items?.data ? `SHOWING ${items.data.length} RESULTS` : 'SEARCH RESULTS'}
            </span>
            <span className="text-black font-semibold">GO TO STORE</span>
          </div>

          {/* Loading State */}
          {isPending && (
            <div className="p-8 text-center text-xs tracking-widest uppercase text-stone-400 font-mono">
              SEARCHING...
            </div>
          )}

          {/* Error State */}
          {isError && (
            <div className="p-8 text-center text-xs tracking-widest uppercase text-red-400 font-mono">
              ERROR LOADING SEARCH RESULTS.
            </div>
          )}

          {/* Results Grid - Responsive 1 column on mobile, 2 or 4 grid cards on larger screens */}
          {!isPending && !isError && items?.data.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {items?.data.map((item) => (
                <ShoppingSearchItemCard
                  key={item._id}
                  item={item}
                  onClick={(id) => onSelectItem?.(id)}
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isPending && !isError && items?.data.length === 0 && (
            <div className="p-8 text-center text-xs tracking-widest uppercase text-stone-400 font-mono">
              NO RESULTS FOUND FOR &quot;{itemName}&quot;
            </div>
          )}
        </div>
      )}
    </div>
  );
};