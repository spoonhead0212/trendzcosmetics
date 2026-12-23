import { User } from '@/types/user'
import Image from 'next/image'
import { InfiniteSlider } from '../../globalComponent/infiniteSlider'
import { Product } from '@/types/items'
import Review from './review';
// import DBModalReview from './DBModalReview'

export default function DBViewProduct({ product }: { product?: Product }) {
    
  return (
    <div className='font-db-font p-5'>
      <div className='w-full flex gap-7'>
        <div className="basis-[45%] h-100px">
            {product?.image && (
              <Image
                src={product.image}
                width={500}
                height={500}
                loading="lazy"
                alt={`${product.productName}'s profile picture`}
                className="w-full h-full object-cover"
              />
            )}
        </div>
        <div className='py-2.5 grow'>
            <h2 className='text-2xl font-medium'>{product?.productName}</h2>
            <div className='h-px w-75 bg-[#ced4da] my-1.5'></div>
            <ul className='mt-2 flex flex-col gap-1'>
              <li className="text-xs/4 text-[#343a40] bg-[#dee2e6] w-fit pr-1 pl-2 py-2 rounded-full font-medium">
                Category
                <span className='bg-[#90e0ef] ml-2 px-2 py-1 rounded-full'>{product?.category}</span>
              </li>
              <li className="text-xs/4 text-[#343a40] bg-[#dee2e6] w-fit pr-1 pl-2 py-2 rounded-full font-medium">
                Price
                <span className='bg-[#90e0ef] ml-2 px-2 py-1 rounded-full'>{`₦${product?.price}`}</span>
              </li>
              <li className="text-xs/4 text-[#343a40] bg-[#dee2e6] w-fit pr-1 pl-2 py-1 rounded-full font-medium flex items-center">
                Ratings
                <span className="flex text-[#f5b301] text-sm bg-[#90e0ef] ml-2 px-2 py-0.5 rounded-full">
                  {Array.from({ length: product?.reviews.length ?? 0 }).map((_, index) => (
                    <span key={index}>★</span>
                  ))}
                </span>
                {/* <span className='bg-db-btn-clr ml-2 px-2 py-1 rounded-full'>{product?.ratingAverage}</span> */}
              </li>
              <li className="text-xs/4 text-[#343a40] bg-[#dee2e6] w-fit pr-1 pl-2 py-2 rounded-full font-medium">
                Quantity
                <span className='bg-[#90e0ef] ml-2 px-2 py-1 rounded-full'>{product?.ratingQuantity}</span>
              </li>
              <li className="text-xs/4 text-[#343a40] bg-[#dee2e6] w-fit pr-1 pl-2 py-2 rounded-full font-medium">
                Created
                <span className='bg-[#90e0ef] ml-2 px-2 py-1 rounded-full'>
                  {new Date(product?.createdAt ?? '').toLocaleDateString('en-NG', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </li>
              <li className="text-xs/4 text-[#343a40] bg-[#dee2e6] w-fit pr-1 pl-2 py-2 rounded-full font-medium">
                Updated
                <span className='bg-[#90e0ef] ml-2 px-2 py-1 rounded-full'>
                  {new Date(product?.updatedAt ?? '').toLocaleDateString('en-NG', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </li>
            </ul>
        </div>
      </div>
      <div className='mt-5'>
        <InfiniteSlider>
            {product?.reviews.map((review) => (
                <Review key={review.id} review={review} />
            ))}
        </InfiniteSlider>
      </div>
    </div>
  )
}

