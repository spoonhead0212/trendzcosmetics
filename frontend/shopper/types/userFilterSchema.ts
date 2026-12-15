import { z } from "zod";

export const userFilterSchema = z
  .object({
    role: z.string(),
    active: z.boolean(),
    startDate: z.string(),
    endDate: z.string(),
  })
  .superRefine((values, ctx) => {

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

export type UserFilterFormValues = z.infer<
  typeof userFilterSchema
>;