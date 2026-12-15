'use client';

import { useState } from "react";
import { Pagination } from "../../pagination/pagination";
import { AllProduct } from "@/types/items";
import { Spinner } from "@/components/ui/spinner";
import { ShoppingSearchItemCard } from "./shoppingSearchItemCard";

type DataTableProps = {
  products: AllProduct | null | undefined;
  isLoading: boolean;
  error: Error | null;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  onSelectItem?: (id: string) => void;
};

export function ProductGrid({
  products,
  isLoading,
  error,
  currentPage,
  setCurrentPage,
  onSelectItem,
}: DataTableProps) {

  const pageCount = products?.totalPages ?? 0;

  const handlePageChange = ({ selected }: { selected: number }) => {
    setCurrentPage(selected);
  };

  if (isLoading) return <Spinner />;
  if (error) return <p className="text-red-500 text-xs tracking-wider">Error loading products</p>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-x-5 gap-y-10">
        {products?.data?.map((product) => (
          <ShoppingSearchItemCard
            key={product?._id}
            item={product}
            onClick={(id) => {
              onSelectItem?.(id);
            }}
          />
        ))}

        {/* Empty State */}
        {!products?.data?.length && (
          <div className="col-span-full p-12 text-center text-xs tracking-widest text-slate-400 uppercase">
            No products found.
          </div>
        )}
      </div>

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="flex justify-center pt-4">
          <Pagination
            pageCount={pageCount}
            onPageChange={handlePageChange}
            currentPage={currentPage}
          />
        </div>
      )}
    </div>
  );
}