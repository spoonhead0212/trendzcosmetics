import { z } from "zod";

export const productFilterSchema = z
  .object({
    category: z.string(),
    minPrice: z.number().min(0),
    maxPrice: z.number().min(0),
    minRating: z.number().min(0).max(5),
    maxRating: z.number().min(0).max(5),
    startDate: z.string(),
    endDate: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.minPrice > values.maxPrice) {
      ctx.addIssue({
        code: "custom",
        path: ["maxPrice"],
        message: "Maximum price must be at least the minimum price",
      });
    }

    if (values.minRating > values.maxRating) {
      ctx.addIssue({
        code: "custom",
        path: ["maxRating"],
        message: "Maximum rating must be at least the minimum rating",
      });
    }

    if (
      values.startDate &&
      values.endDate &&
      values.startDate > values.endDate
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must not be before start date",
      });
    }
  });

export type ProductFilterFormValues = z.infer<
  typeof productFilterSchema
>;