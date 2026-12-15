'use client'
import { Funnel, PlusCircleIcon, Search } from 'lucide-react';
import { useGetAllProducts } from "@/Hook/tanstackHook/consume";
import { useState } from "react";
import { ProductTable } from "./productTable";
import { ProductFilters } from "@/types/items";
import FilterSystem from "./filterSystem";
import Link from 'next/link';

type ActivePanel = 'search' | 'filter' | null;

export function GetProducts() {
  const [currentPage, setCurrentPage] = useState(0);
  const [activePanel, setActivePanel] = useState(false);
  // These are the filters that have actually been applied.
  const [filters, setFilters] = useState<ProductFilters>({});


  const {
    data: products,
    isLoading,
    error,
  } = useGetAllProducts(currentPage + 1, filters);

  return (
    <div>
      <div className='flex items-center justify-between mb-4 bold font-normal font-db-font'>
        <div className='flex gap-2 bold font-normal font-db-font'>
          <Link
          href='/dashboard/search-item'
          className='bg-blue-100 px-2 py-0.5 rounded-md text-blue-700 flex gap-2 items-center hover:bg-blue-200 cursor-pointer'>
            <Search width={17} color='#3a0ca3'/>
            <span className='text-[11px]'>search</span>
          </Link>
          <button
          onClick={() => setActivePanel(!activePanel)}
          className='bg-blue-100 px-2  text-blue-700 rounded-md flex gap-2 items-center hover:bg-blue-100 cursor-pointer'>
            <Funnel width={17} color='#3a0ca3'/>
            <span className='text-[11px]'>Filter</span>
          </button>
        </div>
        <Link
        href='/dashboard/new-product'
        className='bg-blue-100 px-2 py-0.5 rounded-md  text-blue-700 flex gap-2 items-center hover:bg-blue-200 cursor-pointer'>
          <PlusCircleIcon width={17} color='#3a0ca3'/>
          <span className='text-sm'>Add product</span>
        </Link>
      </div>
      {activePanel &&
        <div className='font-normal'>
        <FilterSystem
          products={products?.data ?? []}
          setFilters={setFilters}
          setCurrentPage={setCurrentPage}
        />
        </div>
      }
      <ProductTable
        products={products}
        isLoading={isLoading}
        error={error}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
    </div>
  );

}

