import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Product } from "@/types/items";

import type { ProductFilters } from "@/types/items";
import { 
    productFilterSchema,
    type ProductFilterFormValues 
} from "@/types/productFilterSchema";
import { SingleRangeSlider } from "../rangeSlider";
import { useMemo } from "react";

interface FilterSystemProps {
  products: Product[];
  setFilters: React.Dispatch<React.SetStateAction<ProductFilters>>;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
}

// Adjust these limits to fit your products.
const PRICE_MIN = 0;
const PRICE_MAX = 1;
const RATING_MIN = 0;
const RATING_MAX = 5;

const defaultValues: ProductFilterFormValues = {
  category: "",
  minPrice: PRICE_MIN,
  maxPrice: PRICE_MAX,
  minRating: RATING_MIN,
  maxRating: RATING_MAX,
  startDate: "",
  endDate: "",
};

function FilterSystem({
  products,
  setFilters,
  setCurrentPage,
}: FilterSystemProps) {

    const minMax = useMemo(() => {
        const prices = products.map((item) => item.price);
        if (prices.length === 0) {
          return { min: 0, max: 100000 };
        }
        const max = Math.max(...prices);
        const min = Math.min(...prices);
        return { min, max };
    }, [products])

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProductFilterFormValues>({
    resolver: zodResolver(productFilterSchema),
    defaultValues: {
        category: "",
        minPrice: minMax.min,
        maxPrice: minMax.max,
        minRating: RATING_MIN,
        maxRating: RATING_MAX,
        startDate: "",
        endDate: "",
    },
  });

  const onSubmit = (values: ProductFilterFormValues) => {
    const appliedFilters: ProductFilters = {};

    if (values.category) {
      appliedFilters.category = values.category;
    }

    // Only send price filters if the range was narrowed.
    if (
      values.minPrice !== minMax.min ||
      values.maxPrice !== minMax.max
    ) {
      appliedFilters["price[gte]"] = values.minPrice;
      appliedFilters["price[lte]"] = values.maxPrice;
    }

    // Only send rating filters if the range was narrowed.
    if (
      values.minRating !== RATING_MIN ||
      values.maxRating !== RATING_MAX
    ) {
      appliedFilters["ratingAverage[gte]"] = values.minRating;
      appliedFilters["ratingAverage[lte]"] = values.maxRating;
    }

    if (values.startDate) {
      appliedFilters["createdAt[gte]"] = values.startDate;
    }

    if (values.endDate) {
      appliedFilters["createdAt[lte]"] = values.endDate;
    }

    // Apply everything together.
    setFilters(appliedFilters);
    setCurrentPage(0);
  };

  const handleClear = () => {
    reset(defaultValues);
    setFilters({});
    setCurrentPage(0);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mb-6 gap-5 rounded-lg font-db-font"
    >
      <div className="grid grid-cols-5 gap-2">
        {/* Category */}
        <div className="flex flex-col gap-2 w-full max-w-md p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
          <label htmlFor="category">Category</label>

          <select
            id="category"
            {...register("category")}
            className="rounded-md border p-2"
          >
            <option value="">All categories</option>
            <option value="skin care">Skin Care</option>
            <option value="make up">Make Up</option>
            <option value="hair care">Hair Care</option>
            <option value="fragrance">Fragrance</option>
          </select>
        </div>

        {/* One two-handle price slider */}
        <div className="flex flex-col gap-2 grow">
          <SingleRangeSlider
            reg={register}
            watch={watch}
            name="maxPrice"
            min={minMax.min}
            max={minMax.max}
            label="Price"
          />
          {(errors.minPrice || errors.maxPrice) && (
            <p className="text-sm text-red-600">
              {errors.maxPrice?.message || errors.minPrice?.message}
            </p>
          )}
        </div>

        {/* One two-handle rating slider */}
        <div className="flex grow flex-col gap-2">
          <SingleRangeSlider
            reg={register}
            watch={watch}
            name="maxRating"
            min={RATING_MIN}
            max={RATING_MAX}
            label="Rating"
            step={5}
          />
          {(errors.minRating || errors.maxRating) && (
            <p className="text-sm text-red-600">
              {errors.maxRating?.message || errors.minRating?.message}
            </p>
          )}
        </div>

        {/* Created-at date range */}
        <div className="flex flex-col gap-2 w-full max-w-md p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
          <label htmlFor="startDate">Created from</label>
          <input
            id="startDate"
            type="date"
            {...register("startDate")}
            max={watch("endDate") || undefined}
            className="rounded-md border p-2"
          />
        </div>

        <div className="flex flex-col gap-2 w-full max-w-md p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
          <label htmlFor="endDate">Created until</label>

          <input
            id="endDate"
            type="date"
            {...register("endDate")}
            min={watch("startDate") || undefined}
            className="rounded-md border p-2"
          />

          {errors.endDate && (
            <p className="text-sm text-red-600">
              {errors.endDate.message}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-end gap-3 w-full max-w-md py-2 space-y-3 text-[10px]">
        {/* Buttons */}
        <div className="flex items-end gap-3 w-full max-w-md text-[10px]">
          <button
            type="submit"
            className="rounded-md bg-black px-4 py-2 text-white cursor-pointer"
          >
            Apply filters
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="rounded-md border px-4 py-2 cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>
    </form>
  );
}

export default FilterSystem;