"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Product } from "@/types/items";
import { updateProduct } from "@/api/productApi/api";

// ------------------------------------
// 1. Schema
// ------------------------------------

const editProductSchema = z.object({
  productName: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters"),

  category: z
  .enum(['skin care', 'make up', 'hair care', 'fragrance'], {
    message: "Please select a category",
  }),

  price: z.coerce
    .number()
    .positive("Price must be greater than 0"),

  image: z
    .instanceof(File)
    .refine(
      (file) => file.size <= 5 * 1024 * 1024,
      "Image must be less than 5MB"
    )
    .refine(
      (file) => file.type.startsWith("image/"),
      "File must be an image"
    )
    .optional(), //because the user doesn't have to upload a new image.
});

// Get TypeScript type from Zod
type EditProductFormType = z.infer<
  typeof editProductSchema
>;

// ------------------------------------
// 2. Component
// ------------------------------------

export default function EditProduct({
  product,
}: {
  product?: Product;
}) {
  // ------------------------------------
  // 3. React Hook Form
  // ------------------------------------

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EditProductFormType>({
    resolver: zodResolver(editProductSchema),

    defaultValues: {
      productName: product?.productName ?? "",
      // category: product?.category ?? "skin care",
      price: product?.price ?? 0,
    },

    mode: "onBlur",
  });

  // ------------------------------------
  // 4. TanStack mutation
  // ------------------------------------

  const { mutate, isPending, error } = useMutation({
    mutationFn: ({id, productDoc}: {
      id: string; 
      productDoc: EditProductFormType;
    }) => 
    updateProduct(id, productDoc),

    onSuccess: () => {
      toast.success("Product updated successfully");
    },

    onError: (error) => {
      console.error(error)
      toast.error(error.message);
    },
  });

  // ------------------------------------
  // 5. Submit
  // ------------------------------------

  const submitProduct = (productDoc: EditProductFormType) => {
    if (!product?.id) return;

    mutate({
      id: product.id,
      productDoc,
    });
  };

  // ------------------------------------
  // 6. UI
  // ------------------------------------

  return (
    <div className="flex w-full justify-center">
      <form
        onSubmit={handleSubmit(submitProduct)}
        className="w-full space-y-6"
      >
        {/* API ERROR */}

        {error && (
          <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error.message}
          </p>
        )}

        {/* PRODUCT NAME */}

        <div className="space-y-2">
          <label
            htmlFor="productName"
            className="text-sm font-medium"
          >
            Product name
          </label>

          <input
            {...register("productName")}
            id="productName"
            type="text"
            placeholder="Enter product name"
            className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
          />

          {errors.productName && (
            <p className="text-sm text-red-500">
              {errors.productName.message}
            </p>
          )}
        </div>

        {/* CATEGORY */}

        <div className="space-y-2">
          <label
            htmlFor="category"
            className="text-sm font-medium"
          >
            Category
          </label>

          <select
            {...register("category")}
            id="category"
            className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200r"
          >
            <option value="skin care">Skin Care</option>
            <option value="make up">Make Up</option>
            <option value="hair care">Hair Care</option>
            <option value="fragrance">Fragrance</option>
          </select>

          {errors.category && (
            <p className="text-sm text-red-500">
              {errors.category.message}
            </p>
          )}
        </div>

        {/* PRICE */}

        <div className="space-y-2">
          <label
            htmlFor="price"
            className="text-sm font-medium"
          >
            Price
          </label>

          <input
            {...register("price")}
            id="price"
            type="text"
            step="0.01"
            placeholder="Enter price"
            className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
          />

          {errors.price && (
            <p className="text-sm text-red-500">
              {errors.price.message}
            </p>
          )}
        </div>

        {/* IMAGE */}
        <div className="space-y-2">
          <label
            htmlFor="image"
            className="text-sm font-medium"
          >
            Image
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
                className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
              />
            )}
          />

          {errors.image && (
            <p className="text-sm text-red-500">
              {errors.image.message}
            </p>
          )}
        </div>

        {/* SUBMIT */}

        <button
          type="submit"
          disabled={isPending}
          className="h-10 w-full rounded-md bg-black px-4 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending
            ? "Updating product..."
            : "Update product"}
        </button>
      </form>
    </div>
  );
}