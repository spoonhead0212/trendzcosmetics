import { useState } from "react";
import { Pagination } from "../../pagination/pagination";
import { AllUser } from "@/types/user";
import { TableRow } from "../tableRow";
import { Spinner } from "../../ui/spinner";


// typing in the component
type UserTableProps = {
    users: AllUser | null | undefined
    isLoading: boolean
    error: Error | null
    currentPage: number
    setCurrentPage: React.Dispatch<React.SetStateAction<number>>
}

export function UserTable({ users, isLoading, error, currentPage, setCurrentPage}: UserTableProps) {

    const [activeUserId, setActiveUserId] = useState<string | null>(null)

    const handleToggle = (userId: string) => {
        setActiveUserId(prev => prev === userId ? null : userId)  // toggle
        // "If the user I clicked is already open, close it. Otherwise, make the user I clicked the active/open user."
    }

  const pageCount = users?.totalPages ?? 0
  
  const handlePageChange = ({ selected }: { selected: number }) => {
    setCurrentPage(selected)
  }

  if (isLoading) return <Spinner />
  if (error) return <p>Error loading users</p>
  
  return (
    <div>
      <table className="w-full font-db-font text-db-lt-black text-db-reg-font">
          <thead className="text-left">
            <tr>
              <th className="p-1.5 pb-2.5">Name</th>
              <th className="p-1.5 pb-2.5">Id</th>
              <th className="p-1.5 pb-2.5">Email</th>
              <th className="p-1.5 pb-2.5">Role</th>
              <th className="p-1.5 pb-2.5">Created At</th>
              <th className="p-1.5 pb-2.5">Updated At</th>
              <th className="p-1.5 pb-2.5">Action</th>
            </tr>
        </thead>

        <tbody>
          {users?.data?.map((user) => (
            <TableRow 
                key={user._id} 
                user={user}
                isOpen={activeUserId === user._id}
                onToggle={() => handleToggle(user._id)}
            />
          ))}
        </tbody> 
      </table>
      <div className="max-h-full">
        <Pagination
        pageCount={pageCount}
        onPageChange={handlePageChange}
        currentPage={currentPage}
        />
      </div>
      
    </div>
  )
}

