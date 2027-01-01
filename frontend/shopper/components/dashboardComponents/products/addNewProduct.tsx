"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { createProduct } from "@/api/productApi/api";


// ─────────────────────────────────────────────
// Schema
// ─────────────────────────────────────────────

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const productSchema = z.object({
  productName: z
    .string()
    .min(1, "Product name is required"),

  category: z
  .enum(['skin care', 'make up', 'hair care', 'fragrance'], {
    message: "Please select a category",
  }),

  price: z
    .coerce
    .number()
    .positive("Price must be greater than 0"),

  stock: z.coerce
  .number({ message: "Stock must be a number" })
  .positive("Stock must be greater than 0"),

  image: z
  .instanceof(File, {
    message: "Please select an image",
  })
  .refine(
    (file) => file.size <= MAX_FILE_SIZE,
    "Image must be less than 5MB"
  )
  .refine(
    (file) => file.type.startsWith("image/"),
    "File must be an image"
  ),
});

export type ProductFormData = z.infer<typeof productSchema>;

export default function AddNewProduct() {

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),

    defaultValues: {
      productName: "",
      category: "skin care",
      price: 0,
    },
    mode: 'onBlur'
  });


  // TanStack Mutation
  const { mutate, isPending, error } = useMutation({
    mutationFn: createProduct,

    onSuccess: () => {
      reset();
    },

    onError: (error) => {
      console.error("Failed to create product:", error);
    },
  });


  // Form submit
  const onSubmit = (data: ProductFormData) => {
    mutate(data);
  };


  return (
    <div className="flex w-full justify-center">
        <form onSubmit={handleSubmit(onSubmit)}
        className="w-full space-y-3"
        >
        {/* API ERROR */}

        {error && (
            <p className="rounded-md border border-red-200 bg-red-50 p-3 text-red-600">
            {error.message}
            </p>
        )}

        {/* PRODUCT NAME */}

        <div className="space-y-2">
            <label
            htmlFor="productName"
            className="text-xs font-medium"
            >
            Product name
            </label>
            <input
            {...register("productName")}
            id="productName"
            type="text"
            placeholder="Enter product name"
            className="h-10 w-full rounded-md border border-gray-300 px-3 text-slim outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
            />

            {errors.productName && (
            <p className=" text-slim text-red-500">
                {errors.productName.message}
            </p>
            )}
        </div>

        {/* CATEGORY */}

        <div className="space-y-2">
            <label
            htmlFor="category"
            className="text-xs font-medium"
            >
            Category
            </label>

            <select
            {...register("category")}
            id="category"
            className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-slim outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
            >
            <option value="skin care">Skin Care</option>
            <option value="make up">Make Up</option>
            <option value="hair care">Hair Care</option>
            <option value="fragrance">Fragrance</option>
            </select>

            {errors.category && (
            <p className="text-slim text-red-500">
                {errors.category.message}
            </p>
            )}
        </div>

        {/* PRICE */}

        <div className="space-y-2">
            <label
            htmlFor="price"
            className="text-xs font-medium"
            >
            Price
            </label>

            <input
            {...register("price")}
            id="price"
            type="text"
            placeholder="Enter price"
            className="h-10 w-full rounded-md border border-gray-300 px-3 text-slim outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
            />

            {errors.price && (
            <p className="text-slim text-red-500">
                {errors.price.message}
            </p>
            )}
        </div>

        {/* STOCK */}
        <div className="space-y-2">
            <label
            htmlFor="stock"
            className="text-xs font-medium"
            >
            Stock
            </label>

            <input
            {...register("stock")}
            id="stock"
            type="text"
            placeholder="Enter price"
            className="h-10 w-full rounded-md border border-gray-300 px-3 text-slim outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
            />

            {errors.stock && (
            <p className="text-slim text-red-500">
                {errors.stock.message}
            </p>
            )}
        </div>

        {/* IMAGE */}

        <div className="space-y-2">
            <label
            htmlFor="stock"
            className="text-xs font-medium"
            >
            Product Image
            </label>
            <Controller
                name="image"
                control={control}
                render={({ field }) => (
                    <input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                        field.onChange(e.target.files?.[0]);
                    }}
                    className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-slim outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
                    />
                )}
            />

            {errors.image && (
                <p className=" text-slim text-red-500">
                {errors.image.message}
                </p>
            )}
        </div>

        {/* SUBMIT */}

        <button
            type="submit"
            disabled={isPending}
            className="h-10 w-full rounded-md bg-black px-4 text-xs font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
            {isPending ? "Creating product..." : "Create product"}
        </button>
        </form>
    </div>
    );
}