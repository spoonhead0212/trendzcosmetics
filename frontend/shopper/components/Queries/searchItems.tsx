import { useState } from 'react';
import { useDebouncedValue } from "./useDebouncedValue";
import { useQuery } from "@tanstack/react-query";
import { searchProducts } from "@/api/productApi/api";
import { SearchItemCard } from './searchItemCard';
import { SearchApiResponse } from '@/types/queryApi';
import { useSearch } from '@/Hook/tanstackHook/consume';

interface ProductSearchBoxProps {
  onSelectItem?: (id: string) => void;
}


export const QuerySearchBox = ({ onSelectItem }: ProductSearchBoxProps) => {
  const [search, setSearch] = useState('');
  const itemName = useDebouncedValue(search);


  const { data: items, isPending, isError } = useSearch({
    queryKeyPrefix: 'queryItem',
    searchFn: searchProducts,
    searchTerm: itemName,
  });

  return (
    <div 
    className="relative w-[clamp(500px,60vw,700px)] space-y-2 font-db-font"
    onClick={(e) => e.stopPropagation()}
    >
      {/* Search Input Bar */}
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products or users..."
          className="w-full px-3 py-2 text-[10px] bg-slate-50 border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-800 placeholder:text-slate-400"
        />
      </div>
      {/* Results Box */}
      {itemName.trim().length > 0 && (
        <div className="absolute left-0 right-0 z-50 p-2 bg-blue-100 border border-slate-200 rounded-xl shadow-lg space-y-1.5 max-h-80 overflow-y-auto">
          {/* Loading State */}
          {isPending && (
            <div className="p-3 text-center text-[10px] text-slate-400 font-medium">
              Searching...
            </div>
          )}

          {/* Error State */}
          {isError && (
            <div className="p-3 text-center text-[10px] text-red-500 font-medium">
              Error loading search results.
            </div>
          )}

          {/* Results List */}
          {!isPending && !isError && items?.data.length > 0 && (
            <div className="space-y-1.5">
              {items?.data.map((item) => (
                <SearchItemCard
                  key={item._id}
                  item={item}
                  onClick={(id) => onSelectItem?.(id)}
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isPending && !isError && items?.data.length === 0 && (
            <div className="p-3 text-center text-[10px] text-slate-400 font-medium">
              No results found for "{itemName}"
            </div>
          )}
        </div>
      )}
    </div>
  )
}