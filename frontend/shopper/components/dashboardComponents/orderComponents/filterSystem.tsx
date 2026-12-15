"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import type { Order, OrderFilter } from "@/types/order";
import { orderFilterSchema, type OrderFilterFormValues } from "@/types/order";
import { SingleRangeSlider } from "../rangeSlider";

interface OrderFilterSystemProps {
  orders: Order[];
  setFilters: React.Dispatch<React.SetStateAction<OrderFilter>>;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
}

const defaultValues: OrderFilterFormValues = {
  status: "",
  paymentStatus: "",
  paymentMethod: "",
  minTotal: 0,
  maxTotal: 100000,
  startDate: "",
  endDate: "",
};

export default function OrderFilterSystem({
  orders,
  setFilters,
  setCurrentPage,
}: OrderFilterSystemProps) {
  const minMax = useMemo(() => {
    const totals = orders
      .map((item) => Number(item.totalPrice))
      .filter((price) => !Number.isNaN(price));

    if (totals.length === 0) {
      return { min: 0, max: 100000 };
    }

    return {
      min: Math.min(...totals),
      max: Math.max(...totals),
    };
  }, [orders]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<OrderFilterFormValues>({
    resolver: zodResolver(orderFilterSchema),
    defaultValues: {
      status: "",
      paymentStatus: "",
      paymentMethod: "",
      minTotal: minMax.min,
      maxTotal: minMax.max,
      startDate: "",
      endDate: "",
    },
  });

  const onSubmit = (values: OrderFilterFormValues) => {
    const appliedFilters: OrderFilter = {};

    if (values.status) {
      appliedFilters.status = values.status as OrderFilter["status"];
    }

    if (values.paymentStatus) {
      appliedFilters.paymentStatus =
        values.paymentStatus as OrderFilter["paymentStatus"];
    }

    if (values.paymentMethod) {
      appliedFilters.paymentMethod =
        values.paymentMethod as OrderFilter["paymentMethod"];
    }

    if (
      values.minTotal !== undefined &&
      values.maxTotal !== undefined &&
      (values.minTotal !== minMax.min || values.maxTotal !== minMax.max)
    ) {
      (appliedFilters as Record<string, unknown>)["totalPrice[gte]"] =
        values.minTotal;
      (appliedFilters as Record<string, unknown>)["totalPrice[lte]"] =
        values.maxTotal;
    }

    if (values.startDate) {
      (appliedFilters as Record<string, unknown>)["createdAt[gte]"] =
        values.startDate;
    }

    if (values.endDate) {
      (appliedFilters as Record<string, unknown>)["createdAt[lte]"] =
        values.endDate;
    }

    setFilters(appliedFilters);
    setCurrentPage(0);
  };

  const handleClear = () => {
    reset({
      ...defaultValues,
      minTotal: minMax.min,
      maxTotal: minMax.max,
    });
    setFilters({});
    setCurrentPage(0);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mb-6 gap-5 rounded-lg font-db-font"
    >
      <div className="grid grid-cols-5 gap-2">
        {/* Order Status */}
        <div className="flex flex-col gap-2 w-full max-w-md p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
          <label htmlFor="status">Order Status</label>
          <select
            id="status"
            {...register("status")}
            className="rounded-md border p-2 bg-white"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Payment Status */}
        <div className="flex flex-col gap-2 w-full max-w-md p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
          <label htmlFor="paymentStatus">Payment Status</label>
          <select
            id="paymentStatus"
            {...register("paymentStatus")}
            className="rounded-md border p-2 bg-white"
          >
            <option value="">All payment statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {/* Order Total Slider */}
        <div className="flex flex-col gap-2 grow">
          <SingleRangeSlider
            reg={register}
            watch={watch}
            name="maxTotal"
            min={minMax.min}
            max={minMax.max}
            label="Order Total"
          />
          {(errors.minTotal || errors.maxTotal) && (
            <p className="text-sm text-red-600">
              {errors.maxTotal?.message || errors.minTotal?.message}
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
            className="rounded-md border p-2 bg-white"
          />
        </div>

        <div className="flex flex-col gap-2 w-full max-w-md p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
          <label htmlFor="endDate">Created until</label>
          <input
            id="endDate"
            type="date"
            {...register("endDate")}
            min={watch("startDate") || undefined}
            className="rounded-md border p-2 bg-white"
          />

          {errors.endDate && (
            <p className="text-sm text-red-600">
              {errors.endDate.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-end gap-3 w-full max-w-md py-2 space-y-3 text-[10px]">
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
