'use client';

import { useRelated } from '@/Hook/tanstackHook/consume';
import Image from 'next/image';
import Link from 'next/link';

interface RelatedProductsProps {
  productId: string;
}

export function RelatedProducts({ productId }: RelatedProductsProps) {
  const { data: products, isLoading } = useRelated(productId);
  if (isLoading || !products || products.size === 0) return null;
  const URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  return (
    <section className="w-full py-40 border-t border-slate-200 font-unbounded">
      <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-slate-900 mb-6">
        You May Also Like
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {products.data.products.map((item) => (
          <Link href={`/shop/product/${item._id}`} key={item._id} className="group cursor-pointer space-y-3">
            <div className="relative aspect-square bg-slate-100 overflow-hidden rounded-lg">
              <Image
                src={`${URL}${item.image}`}
                alt={item.productName}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 truncate">{item.productName}</h4>
              <p className="text-xs text-slate-500 mt-1">${item.price.toFixed(2)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}