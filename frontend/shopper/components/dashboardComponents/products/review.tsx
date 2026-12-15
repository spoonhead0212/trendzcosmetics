import { IReview } from "@/types/items";

export default function Review({review }: {review: IReview}) {
  return (
    <div className="bg-[#dee2e6] text-white w-[20ch] shrink-0 py-2 px-3 rounded-sm">
      <p className="text-xs text-db-btn-clr mb-2">
        {new Date(review?.createdAt ?? '').toLocaleDateString('en-NG', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })}</p>
      <p className="text-xs/4 text-[#343a40]">{review?.review}</p>
      <p className="mt-1 flex items-center text-[#6c757d]">
        <span className="flex text-[#f5b301] text-xl">
          {Array.from({ length: review?.rating ?? 0 }).map((_, index) => (
            <span key={index}>★</span>
          ))}
        </span>
    </p>
    </div>
  )
}

