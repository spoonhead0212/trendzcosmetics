'use client'
import { Funnel, PlusCircleIcon, Search } from 'lucide-react';
import { useState } from "react";

import Link from 'next/link';
import { OrderTable } from './orderTable';
import { useGetAllOrders } from '@/Hook/tanstackHook/useOrder';
import { OrderFilter } from '@/types/order';
import OrderFilterSystem from './filterSystem';

type ActivePanel = 'search' | 'filter' | null;

export function GetOrders() {
  const [currentPage, setCurrentPage] = useState(0);
  const [activePanel, setActivePanel] = useState(false);

  // These are the filters that have actually been applied.
  const [filters, setFilters] = useState<OrderFilter>({});

  const {
    data: orders,
    isLoading,
    error,
  } = useGetAllOrders(currentPage + 1, filters);

  return (
    <div>
      <div className='flex items-center justify-between mb-4 bold font-normal font-db-font'>
        <div className='flex gap-2 bold font-normal font-db-font'>
          <Link
          href='/dashboard/order-item'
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
      </div>
      {activePanel &&
        <div className='font-normal'>
            <OrderFilterSystem
            orders={orders?.data.orders ?? []}
            setFilters={setFilters}
            setCurrentPage={setCurrentPage}
            />
        </div>
      }
      <OrderTable
        orders={orders}
        isLoading={isLoading}
        error={error}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
    </div>
  );

}

