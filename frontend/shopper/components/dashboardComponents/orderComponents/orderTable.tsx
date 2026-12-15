import { useState } from "react";
import { Pagination } from "../../pagination/pagination";
import { TableRow } from "./tableRow";
import { Spinner } from "@/components/ui/spinner";
import { AllOrders } from "@/types/order";
// import FilterSystem from "./filterSystem";

type DataTableProps = {
  orders: AllOrders | null | undefined;
  isLoading: boolean;
  error: Error | null;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
};

export function OrderTable({
  orders,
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

  const pageCount = orders?.totalPages ?? 0;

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
            <th className="p-1.5 pb-2.5">Id</th>
            <th className="p-1.5 pb-2.5">User</th>
            <th className="p-1.5 pb-2.5">Price</th>
            <th className="p-1.5 pb-2.5">Method</th>
            <th className="p-1.5 pb-2.5">P Status</th>
            <th className="p-1.5 pb-2.5">Status</th>
            <th className="p-1.5 pb-2.5">Created At</th>
            <th className="p-1.5 pb-2.5">Updated At</th>
            <th className="p-1.5 pb-2.5">Paid At</th>
            <th className="p-1.5 pb-2.5">Action</th>
          </tr>
        </thead>        

        <tbody>
          {orders?.data.orders.map((order) => (
            <TableRow
              key={order?._id}
              order={order}
              isOpen={activeProductId === order._id}
              onToggle={() => handleToggle(order._id)}
            />
          ))}

          {!orders?.data && (
            <tr>
              <td colSpan={8} className="p-4 text-center">
                No order found.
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