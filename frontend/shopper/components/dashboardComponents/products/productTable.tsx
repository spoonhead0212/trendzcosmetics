import { useMemo, useState } from "react";
import { Pagination } from "../../pagination/pagination";
import { AllProduct } from "@/types/items";
import { TableRow } from "./tableRow";
import { Spinner } from "@/components/ui/spinner";
// import FilterSystem from "./filterSystem";

type DataTableProps = {
  products: AllProduct | null | undefined;
  isLoading: boolean;
  error: Error | null;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
};

export function ProductTable({
  products,
  isLoading,
  error,
  currentPage,
  setCurrentPage,
}: DataTableProps) {
  const [activeProductId, setActiveProductId] = useState<string | null>(null);

  const handleToggle = (productId: string) => {
    setActiveProductId((prev) =>
      prev === productId ? null : productId
    );
  };

  const pageCount = products?.totalPages ?? 0;

  const handlePageChange = ({ selected }: { selected: number }) => {
    setCurrentPage(selected);
  };

  if (isLoading) return <Spinner />
  if (error) return <p>Error loading products</p>


  return (
    <div>
      
      <table className="w-full font-db-font text-db-lt-black text-db-reg-font">
        <thead className="text-left">
          <tr>
            <th className="p-1.5 pb-2.5">Image</th>
            <th className="p-1.5 pb-2.5">Id</th>
            <th className="p-1.5 pb-2.5">Category</th>
            <th className="p-1.5 pb-2.5">Price</th>
            <th className="p-1.5 pb-2.5">Rating</th>
            <th className="p-1.5 pb-2.5">Created At</th>
            <th className="p-1.5 pb-2.5">Updated At</th>
            <th className="p-1.5 pb-2.5">Action</th>
          </tr>
        </thead>        

        <tbody>
          {products?.data?.map((product) => (
            <TableRow
              key={product?._id}
              product={product}
              isOpen={activeProductId === product._id}
              onToggle={() => handleToggle(product._id)}
            />
          ))}

          {!products?.data?.length && (
            <tr>
              <td colSpan={8} className="p-4 text-center">
                No products found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {pageCount > 1 && (
        <div className="max-h-full">
          <Pagination
            pageCount={pageCount}
            onPageChange={handlePageChange}
            currentPage={currentPage}
          />
        </div>
      )}
    </div>
  );
}