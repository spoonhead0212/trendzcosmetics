'use client';

import { useQuery } from '@tanstack/react-query';
import { compareProductsApi } from '@/api/productApi/api';

export function useCompareProducts(productNames: string[]) {
  const normalized = productNames.map((n) => n.trim()).filter(Boolean).slice(0, 2);

  return useQuery({
    queryKey: ['products', 'compare', normalized],
    queryFn: () => compareProductsApi(normalized),
    enabled: normalized.length > 0,
    retry: false,
  });
}