import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserFilterFormValues, userFilterSchema } from "@/types/userFilterSchema";
import { User } from "@/types/user";
import { UserFilters } from "@/types/items";

interface FilterSystemProps {
  users: User[];
  setFilters: React.Dispatch<React.SetStateAction<UserFilters>>;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
}

const defaultValues: UserFilterFormValues = {
  role: '',
  active: true,
  startDate: "",
  endDate: "",
};

function FilterSystemII({
  users,
  setFilters,
  setCurrentPage,
}: FilterSystemProps) {


  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<UserFilterFormValues>({
    resolver: zodResolver(userFilterSchema),
    defaultValues: {
        role: "",
        active: true,
        startDate: "",
        endDate: "",
    },
  });

  const onSubmit = (values: UserFilterFormValues) => {
    
    const appliedFilters: UserFilters = {};

    if (values.role) {
      appliedFilters.role = values.role;
    }

    if (typeof values.active === "boolean") {
      appliedFilters.active = values.active;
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
      <div className="flex gap-2">
        {/* role */}
        <div className="flex flex-col gap-2 w-full max-w-md p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
          <label htmlFor="category">Category</label>

          <select
            id="role"
            {...register("role")}
            className="rounded-md border p-2"
          >
            <option value="">All roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="shop-admin">Shop admin</option>
          </select>
        </div>

        {/* active */}
        <div className="flex flex-col gap-2 w-full max-w-md p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
          <label htmlFor="status">Status</label>

          <select
            id="status"
            {...register("active", {
                setValueAs: (value) => value === "true",
            })}
            className="rounded-md border p-2"
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        {/* Created-at date range */}
        <div className="flex flex-col gap-2 w-full max-w-md p-2  bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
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

      {/* Buttons */}
      <div className="flex items-center gap-3 w-full mt-3 text-[10px]">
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
    </form>
  );
}

export default FilterSystemII;