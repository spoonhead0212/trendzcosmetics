"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { User } from "@/types/user";
import { updateUser } from "@/api/usersApi/api";

// ------------------------------------
// 1. Schema
// ------------------------------------

const editUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must be at least 3 characters"),

  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email"),

  role: z.enum(["user", "admin", 'shop-admin'], {
    message: "Please select a role",
  }),
});

// Get the TypeScript type from Zod
type EditUserFormType = z.infer<typeof editUserSchema>;

// ------------------------------------
// 2. Component
// ------------------------------------

export default function EditProduct({ user }: { user?: User }) {
  // ------------------------------------
  // 3. React Hook Form
  // ------------------------------------

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditUserFormType>({
    resolver: zodResolver(editUserSchema),

    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      role: user?.role ?? "user",
    },

    mode: "onBlur",
  });

  // ------------------------------------
  // 4. TanStack mutation
  // ------------------------------------

  const {
    mutate,
    isPending,
    error,
  } = useMutation({
    mutationFn: ({ id, userDoc }: {
        id: string;
        userDoc: EditUserFormType;
    }) => updateUser(id, userDoc),

    onSuccess: () => {
      toast.success("User updated successfully");
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  // ------------------------------------
  // 5. Submit
  // ------------------------------------

  const submitUser = (userDoc: EditUserFormType) => {
    if (!user?.id) return;
     mutate({
        id: user.id,
        userDoc,
    });
  };

  // ------------------------------------
  // 6. UI
  // ------------------------------------

  return (
    <div className="flex w-full justify-center">
      <form
        onSubmit={handleSubmit(submitUser)}
        className="w-full space-y-6"
      >
        {/* API ERROR */}

        {error && (
          <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error.message}
          </p>
        )}

        {/* NAME */}

        <div className="space-y-2">
          <label
            htmlFor="name"
            className="text-sm font-medium"
          >
            Name
          </label>

          <input
            {...register("name")}
            id="name"
            type="text"
            placeholder="Enter name"
            className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
          />

          {errors.name && (
            <p className="text-sm text-red-500">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* EMAIL */}

        <div className="space-y-2">
          <label
            htmlFor="email"
            className="text-sm font-medium"
          >
            Email
          </label>

          <input
            {...register("email")}
            id="email"
            type="email"
            placeholder="Enter email"
            className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
          />

          {errors.email && (
            <p className="text-sm text-red-500">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* ROLE */}

        <div className="space-y-2">
          <label
            htmlFor="role"
            className="text-sm font-medium"
          >
            Role
          </label>

          <select
            {...register("role")}
            id="role"
            className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200r"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>

          {errors.role && (
            <p className="text-sm text-red-500">
              {errors.role.message}
            </p>
          )}
        </div>

        {/* SUBMIT */}

        <button
          type="submit"
          disabled={isPending}
          className="h-10 w-full rounded-md bg-black px-4 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Updating user..." : "Update user"}
        </button>
      </form>
    </div>
  );
}
