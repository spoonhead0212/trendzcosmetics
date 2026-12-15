// components/UsersPagination.tsx
'use client'
import ReactPaginate from 'react-paginate'

type PaginationProps = {
    pageCount: number
    onPageChange: (selectedItem: { selected: number }) => void
    currentPage: number
}

export function Pagination({ pageCount, onPageChange, currentPage }: PaginationProps) {
    return (
        <ReactPaginate
            pageCount={pageCount}
            onPageChange={onPageChange}
            forcePage={currentPage}
            previousLabel='← Prev'
            nextLabel='Next →'
            breakLabel='...'
            containerClassName='flex gap-2 items-center justify-center mt-4 font-db-font text-db-reg-font'
            pageClassName='!text-db-font px-3 py-1 rounded border border-gray-300 cursor-pointer hover:bg-trendz-light-black'
            activeClassName='bg-trendz-light-black text-white border-blue-500'
            previousClassName='!text-db-font px-3 py-1 rounded border border-gray-300 cursor-pointer hover:!bg-trendz-light-black'
            nextClassName='!text-db-font px-3 py-1 rounded border border-gray-300 cursor-pointer hover:!bg-trendz-light-black'
            disabledClassName='opacity-50 cursor-not-allowed'
        />
    )
}