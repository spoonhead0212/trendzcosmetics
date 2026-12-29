'use client';
import { useState } from 'react';
import { ChevronUp } from 'lucide-react';
import type { Product } from '@/types/items';

interface CompareTableProps {
  products: Product[];
}

function formatNGN(amount: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 2,
  }).format(amount);
}

export function CompareTable({ products }: CompareTableProps) {
  const [isOpen, setIsOpen] = useState(true)

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/20 bg-[#28002b] p-8 text-center text-sm text-white/60">
        No matching products found for that comparison.
      </div>
    );
  }

  const leftProduct = products[0];
  const rightProduct = products[1];

  const rows: Array<{
    label: string;
    render: (p: Product) => React.ReactNode;
    compareValue?: (p: Product) => number;
    preferLower?: boolean;
  }> = [
    {
      label: 'Category',
      render: (p) => <span className="capitalize">{p.category}</span>,
    },
    {
      label: 'Price',
      render: (p) => formatNGN(p.price),
      compareValue: (p) => p.price,
      preferLower: true,
    },
    {
      label: 'Rating',
      render: (p) => `${p.ratingAverage?.toFixed(1) ?? '—'}`,
      compareValue: (p) => p.ratingAverage ?? 0,
    },
    {
      label: 'Reviews',
      render: (p) => `${p.ratingQuantity ?? 0}`,
      compareValue: (p) => p.ratingQuantity ?? 0,
    },
  ];

  return (
    <div className="rounded-2xl bg-neutral-900 p-5 text-white shadow-lg sm:p-6">
      {/* Top Product Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2">
        {products.slice(0, 2).map((product, index) => (
          <div
            key={product._id}
            className="rounded-2xl border border-[#5e2a64] bg-neutral-800 p-3"
          >
            <div
              className='relative flex h-32 w-full items-center justify-center bg-white overflow-hidden rounded-xl'
            >
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.productName}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-xs text-white/60">No image</span>
              )}
            </div>

            <div className="mt-3 space-y-1 px-1">
              <h3 className="truncate text-lg font-bold text-white">
                {product.productName}
              </h3>
              <div className="flex items-center justify-between text-xs text-white/80">
                <span className="capitalize">{product.category}</span>
                <span className="font-semibold uppercase tracking-wide">
                  {formatNGN(product.price)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Overview Section */}
      <div className="mt-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Overview</h2>
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? 'Collapse overview' : 'Expand overview'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4b1250] text-white transition hover:bg-[#5f1a66]"
          >
            <ChevronUp
              className={`h-4 w-4 transition-transform duration-200 ${
                isOpen ? '' : 'rotate-180'
              }`}
            />
          </button>
        </div>

        {isOpen && (
          <div className="divide-y divide-white/5">
            {rows.map((row) => {
              const leftVal =
                leftProduct && row.compareValue ? row.compareValue(leftProduct) : null;
              const rightVal =
                rightProduct && row.compareValue ? row.compareValue(rightProduct) : null;

              let leftWins = false;
              let rightWins = false;

              if (leftVal !== null && rightVal !== null && leftVal !== rightVal) {
                leftWins = row.preferLower ? leftVal < rightVal : leftVal > rightVal;
                rightWins = !leftWins;
              }

              return (
                <div
                  key={row.label}
                  className="grid grid-cols-3 items-center py-4 text-sm"
                >
                  {/* Left Value */}
                  <div className="flex items-center gap-3 text-left font-bold text-white">
                    <span
                      className={`h-5 w-1 shrink-0 rounded-full ${
                        leftWins ? 'bg-[#e60000]' : 'bg-transparent'
                      }`}
                    />
                    <span>{leftProduct ? row.render(leftProduct) : '—'}</span>
                  </div>

                  {/* Center Label */}
                  <div className="text-center text-xs font-medium text-white/80 sm:text-sm">
                    {row.label}
                  </div>

                  {/* Right Value */}
                  <div className="flex items-center justify-end gap-3 text-right font-bold text-white">
                    <span>{rightProduct ? row.render(rightProduct) : '—'}</span>
                    <span
                      className={`h-5 w-1 shrink-0 rounded-full ${
                        rightWins ? 'bg-[#9b1b42]' : 'bg-transparent'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}