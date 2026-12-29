'use client';
import { useState, type FormEvent } from 'react';
import { useCompareProducts } from '@/Hook/tanstackHook/compare';
import { CompareTable } from '@/components/compare/compareProducts';

export default function ComparePage() {
  const [firstInput, setFirstInput] = useState('');
  const [secondInput, setSecondInput] = useState('');
  const [submittedNames, setSubmittedNames] = useState<string[]>([]);

  const formattedProducts = submittedNames.map(product =>
    product.replace(/\b\w/g, char => char.toUpperCase())
  );

  const { data: products = [], isLoading, isError, error, isFetching } =
    useCompareProducts(formattedProducts);

    console.log('DATAS:', products);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const names = [firstInput.trim(), secondInput.trim()].filter(Boolean);
    setSubmittedNames(names);
  }

  function handleClear() {
    setFirstInput('');
    setSecondInput('');
    setSubmittedNames([]);
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-neutral-900">Compare Products</h1>
        <p className="text-slim text-neutral-500">
          Enter up to 2 exact product names to compare side by side.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:grid-cols-3 text-slim"
      >
        <input
          type="text"
          value={firstInput}
          onChange={(e) => setFirstInput(e.target.value)}
          placeholder="First product name"
          className="text-slim rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-900"
        />

        <input
          type="text"
          value={secondInput}
          onChange={(e) => setSecondInput(e.target.value)}
          placeholder="Second product name (optional)"
          className="rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-900 text-slim"
        />

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isFetching}
            className="flex-1 rounded-xl bg-neutral-900 px-4 py-2.5 text-slim font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
          >
            {isFetching ? 'Comparing...' : 'Compare'}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-xl border border-neutral-300 px-3.5 py-2.5 text-slim text-neutral-700 hover:bg-neutral-50"
          >
            Reset
          </button>
        </div>
      </form>

      {isLoading && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading comparison...
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error instanceof Error ? error.message : 'Something went wrong.'}
        </div>
      )}

      {!isLoading && !isError && submittedNames.length > 0 && (
        <CompareTable products={products} />
      )}
    </main>
  );
}