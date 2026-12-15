import { useGetAllUsers } from "@/Hook/tanstackHook/consume";
import { useState } from "react";
import { UserTable } from "./userTable";
import { UserFilters } from "@/types/items";
import Link from "next/link";
import { Funnel, Search, PlusCircleIcon } from "lucide-react";
import FilterSystemII from "./filterSystemII";

export function GetUser() {

  const [currentPage, setCurrentPage] = useState(0)  // react-paginate is 0 indexed
    const [activePanel, setActivePanel] = useState(false);
    // These are the filters that have actually been applied.
    const [filters, setFilters] = useState<UserFilters>({});

  const {
    data: users,
    isLoading,
    error
  } = useGetAllUsers(currentPage + 1, filters);
  
  return (
    <div>
      <div className='flex items-center justify-between mb-4 bold font-normal font-db-font'>
        <div className='flex gap-2 bold font-normal font-db-font'>
          <Link
          href='/dashboard/search-user'
          className='bg-blue-100 px-2 py-0.5 rounded-md text-blue-700 flex gap-2 items-center hover:bg-blue-200 cursor-pointer'>
            <Search width={17} color='#3a0ca3'/>
            <span className='text-[11px]'>search</span>
          </Link>
          <button
          onClick={() => setActivePanel(!activePanel)}
          className='bg-blue-100 px-2  text-blue-700 rounded-md flex gap-2 items-center hover:bg-blue-100 cursor-pointer'>
            <Funnel width={17} color='#3a0ca3'/>
            <span className='text-[11px]'>Filter</span>
          </button>
        </div>
        
      </div>
      {activePanel &&
        <div className='font-normal'>
        {/* { activePanel === 'search' && <QuerySearchBox />} */}
        <FilterSystemII
          users={users?.data ?? []}
          setFilters={setFilters}
          setCurrentPage={setCurrentPage}
        />
        </div>
      }
      <UserTable 
      users={users} 
      isLoading={isLoading} 
      error={error} 
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      />
    </div>
  )
}

